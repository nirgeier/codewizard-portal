---

# Ingress

- In this lab we will learn about the Kubernetes `Ingress` API - the standard,
  controller-agnostic way to expose HTTP(S) routes from outside the cluster to
  services inside it - and we will build a complete routing setup by hand.

---

## What will we learn?

- The difference between `Service`, `Ingress` and an `Ingress controller`
- How to install an Ingress controller (the nginx one, via addon or manifest)
- Host-based routing (virtual hosting on one external IP)
- Path-based routing (one host, many services)
- The `defaultBackend` catch-all
- TLS/SSL termination with your own certificate
- Useful nginx annotations (rewrite, regex paths, rate limiting)
- How to verify and troubleshoot an Ingress from `kubectl` and `curl`

---

## The Big Picture

A `Service` of type `ClusterIP` (the default) is only reachable inside the
cluster. `NodePort` and `LoadBalancer` expose one service each, which gets
expensive fast. An `Ingress` instead gives you a single entry point:

- The `Ingress` resource is **routing configuration** - DNS-like rules that say
  "traffic for host `myapp.local` on path `/api` goes to service `api` on port
  8080".
- The `Ingress` object does nothing on its own. It only takes effect when an
  **Ingress controller** - a real proxy running in the cluster (nginx,
  Traefik, HAProxy, Envoy/Gateway API, ...) - watches Ingress objects and
  programs itself to match them.
- In this lab we use the **nginx Ingress controller**, the most widely deployed
  one, but every step except the controller installation itself is
  controller-agnostic.

```mermaid
graph LR
    client["External Client\n(curl / browser)"]
    ctrl["Ingress Controller\n(nginx proxy)"]
    ing["Ingress Object\n(routing rules)"]
    web["Service: web\n(Deployment: web-pods)"]
    api["Service: api\n(Deployment: api-pods)"]

    client -->|"myapp.local / api"| ctrl
    ctrl -.->|watches & implements| ing
    ing --> web
    ing --> api
```

---

## Prerequisites

- A running Kubernetes cluster (`kubectl cluster-info` should work)
- `kubectl` configured against the cluster
- A local cluster - **kind** (used below), minikube, or any cluster where you
  can install a controller

!!! warning "Important"
    On a local cluster (`localhost`) the Ingress will not get an external IP.
    We simulate external DNS by adding host entries and using
    `kubectl port-forward` (or `minikube tunnel` on minikube) - see step 04.

---

## 01. Deploy the Sample Apps

- We will deploy two tiny apps - a "web" frontend and an "api" backend - so we
  can practice both host-based and path-based routing:

```sh
# The frontend (3 replicas)
kubectl create deployment web-pods --image=nirgeier/k8s-secrets-sample --replicas=3

# The backend - the same image works fine for the demo
kubectl create deployment api-pods --image=nirgeier/k8s-secrets-sample --replicas=2

# Expose both inside the cluster
kubectl expose deployment web-pods --port=5000
kubectl expose deployment api-pods --port=5000
```

- Verify the services exist and are backed by pods:

```sh
kubectl get deployments,services,pods -l app=web-pods
kubectl get endpoints web-pods api-pods
```

- The resources for this step are in
  [resources/web-api-deploy.yaml](resources/web-api-deploy.yaml) if you prefer
  `kubectl apply -f`.

---

## 02. Install the Ingress Controller

- The `Ingress` API is inert until a controller implements it. On **kind** the
  recommended way is the kind nginx ingress manifest - it creates an
  `ingress-nginx` namespace, deploys the controller, and wires the extra
  port mappings the cluster needs:

```sh
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/master/deploy/static/provider/kind/deploy.yaml
```

- If your kind cluster was created without the extra port mappings
  (`127.0.0.1:80` and `127.0.0.1:443` -> node ports), add them to your
  `kind-config.yaml` and recreate the cluster:

```yaml
# kind-config.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 80
        protocol: TCP
      - containerPort: 443
        hostPort: 443
        protocol: TCP
```

```sh
kind delete cluster --name <cluster-name>
kind create cluster --config kind-config.yaml
```

- Wait until the controller pod is running - it usually lands in the
  `ingress-nginx` namespace:

```sh
kubectl get pods -n ingress-nginx
kubectl get deployment ingress-nginx-controller -n ingress-nginx
```

- Check which controller class it serves (Ingresses can select it with the
  `kubernetes.io/ingress.class` annotation, or the newer
  `spec.ingressClassName` field):

```sh
kubectl get ingressclass
```

---

## 03. Your First Ingress (Host-Based)

- Create an Ingress that routes everything for the host `myapp.local` to the
  `web-pods` service:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: my-first-ingress
spec:
  rules:
    - host: myapp.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-pods
                port:
                  number: 5000
```

- Apply it and inspect the result:

```sh
kubectl apply -f resources/ingress-host.yaml
kubectl get ingress
kubectl describe ingress my-first-ingress
```

- Notes on the modern `networking.k8s.io/v1` API (the lab used to use the
  removed `extensions/v1beta1` one):
  - `pathType` is now **required**: `Prefix`, `Exact` or `ImplementationSpecific`
  - the backend is `service.name` + `service.port.number` (or `.name`), no more
    `servicePort`
  - the class can be `spec.ingressClassName: nginx` instead of the annotation

---

## 04. Reach It From Outside the Cluster

- The controller needs an address. On **kind**, if you created the cluster with
  the extra port mappings from step 02, ports 80/443 on `localhost` are already
  wired to the controller - nothing else to run. Otherwise forward the
  controller service ports:

```sh
# In one terminal - keep it running
kubectl port-forward -n ingress-nginx svc/ingress-nginx-controller 80:80 443:443
```

- Then map the virtual hostnames to `127.0.0.1` in your hosts file:

```sh
# /etc/hosts (macOS/Linux)  or  C:\Windows\System32\drivers\etc\hosts
127.0.0.1  myapp.local
127.0.0.1  api.myapp.local
```

- Test the routing:

```sh
curl http://myapp.local
# -> the web app response

kubectl get ingress -o wide   # ADDRESS column should show the controller address
```

- On a cloud cluster the controller gets a real `LoadBalancer` IP instead, and
  you point your DNS `A` record at it.

---

## 05. Path-Based Routing (One Host, Many Services)

- Extend the same host with a second rule so `/api` goes to the backend
  service. Longest prefix wins:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: myapp-routing
spec:
  rules:
    - host: myapp.local
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-pods
                port:
                  number: 5000
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-pods
                port:
                  number: 5000
```

- Apply and test both paths:

```sh
kubectl apply -f resources/ingress-paths.yaml

curl http://myapp.local/api    # -> api-pods
curl http://myapp.local/       # -> web-pods
```

- Order does not matter in the file - the controller always matches the
  **longest** matching prefix, so `/api` beats `/`.

---

## 06. The Default Backend (Catch-All 404)

- Requests that match no rule get a `404` from the controller's built-in
  default backend. You can replace it with your own friendly page:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: default-http-backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: default-http-backend
  template:
    metadata:
      labels:
        app: default-http-backend
    spec:
      containers:
        - name: default-http-backend
          image: registry.k8s.io/defaultbackend-amd64:1.5
          ports:
            - containerPort: 8080
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8080
              scheme: HTTP
          resources:
            limits:
              cpu: 10m
              memory: 20Mi
            requests:
              cpu: 10m
              memory: 20Mi
---
apiVersion: v1
kind: Service
metadata:
  name: default-http-backend
spec:
  selector:
    app: default-http-backend
  ports:
    - protocol: TCP
      port: 80
      targetPort: 8080
```

- Then reference it from an Ingress:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: myapp-with-default-backend
spec:
  defaultBackend:
    service:
      name: default-http-backend
      port:
        number: 80
  rules:
    - host: myapp.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-pods
                port:
                  number: 5000
```

- Everything that does not match `/` now lands on your custom backend:

```sh
kubectl apply -f resources/default-backend.yaml
kubectl apply -f resources/ingress-default-backend.yaml

curl -i http://unknown.myapp.local/   # -> 200 from default backend
```

---

## 07. TLS: Secure the Ingress

- TLS is terminated **at the controller**: the Ingress references a Kubernetes
  `tls` secret holding the certificate, and the controller serves it for the
  listed hosts.

- First generate a self-signed certificate for our demo host:

```sh
# The Common Name (CN) is the hostname from the Ingress rule
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout tls.crt.key -out tls.crt \
  -subj "/CN=myapp.local"

# DH parameters (nice to have for forward secrecy)
openssl dhparam -out tls.pem 2048
```

- Store both in the cluster:

```sh
kubectl create secret tls tls-certificate \
  --key tls.crt.key --cert tls.crt
secret/tls-certificate created

kubectl create secret generic tls-dhparam --from-file=tls.pem
secret/tls-dhparam created
```

- Reference the secret from the Ingress:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: myapp-tls
  annotations:
    nginx.org/ssl-services: "web-pods,api-pods"
spec:
  tls:
    - hosts:
        - myapp.local
      secretName: tls-certificate
  rules:
    - host: myapp.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-pods
                port:
                  number: 5000
```

- Apply and test over HTTPS (the self-signed cert needs `-k`):

```sh
kubectl apply -f resources/ingress-tls.yaml

curl -k https://myapp.local
# -> 200 over TLS
```

- In production you would use a real certificate instead - either issued by
  your CA or automatically by
  [cert-manager](https://cert-manager.io/docs/) with Let's Encrypt:

```sh
# Optional: automatic certificates with cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/latest/download/cert-manager.yaml
# then create a ClusterIssuer + Certificate and reference them - cert-manager
# writes the tls secret for you
```

---

## 08. nginx Annotations Worth Knowing

- Annotations are controller-specific knobs the core API does not standardize.
  The most useful nginx ones:

```yaml
metadata:
  annotations:
    # Strip a prefix before forwarding (path rewriting)
    nginx.ingress.kubernetes.io/rewrite-target: /$2
    # Use regex paths
    nginx.ingress.kubernetes.io/use-regex: "true"
    # Limit requests per second per client IP
    nginx.ingress.kubernetes.io/limit-rps: "10"
    # Force HTTPS redirects
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    # Increase the body size limit (uploads)
    nginx.ingress.kubernetes.io/proxy-body-size: "10m"
```

- Example: serve `/api/<anything>` on the backend with the prefix stripped:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: myapp-rewrite
  annotations:
    nginx.ingress.kubernetes.io/use-regex: "true"
    nginx.ingress.kubernetes.io/rewrite-target: /$2
spec:
  rules:
    - host: myapp.local
      http:
        paths:
          - path: /api(/|$)(.*)
            pathType: ImplementationSpecific
            backend:
              service:
                name: api-pods
                port:
                  number: 5000
```

- Full list:
  [nginx.ingress.kubernetes.io annotations](https://kubernetes.github.io/ingress-nginx/user-guide/nginx-configuration/annotations/)

---

## 09. Verify and Troubleshoot

- The commands you will use constantly:

```sh
# All ingresses and their addresses
kubectl get ingress -A -o wide

# Detailed rules, backend and events for one ingress
kubectl describe ingress my-first-ingress

# Controller logs - the first place to look when routing misbehaves
kubectl logs -n ingress-nginx -l app.kubernetes.io/name=ingress-nginx --tail=50

# What the controller actually generated (nginx config)
kubectl exec -n ingress-nginx deploy/ingress-nginx-controller -- \
  cat /etc/nginx/nginx.conf | head -50
```

- Common pitfalls:

| Symptom                       | Usual cause                                          |
| ----------------------------- | ----------------------------------------------------- |
| `ADDRESS` column is empty     | controller has no address (check `kubectl get svc -n ingress-nginx`) |
| `404` from default backend    | host/path does not match any rule (check `-n` casing) |
| `502/503`                     | backend service has no ready endpoints                |
| TLS handshake fails           | secret missing, or `tls.hosts` does not match rule    |
| changes ignored               | wrong `ingressClassName`/class annotation             |

---

## Summary

- An `Ingress` is routing configuration; an `Ingress controller` is the engine
  that implements it. Neither works without the other.
- The `networking.k8s.io/v1` API is stable: `rules[].host`, `paths[].path` +
  `pathType`, and `backend.service`.
- One external entry point can front many services - by host (virtual hosting)
  and by path - with a `defaultBackend` for everything else.
- TLS is a secret reference; the controller terminates it. For production,
  automate certificates with cert-manager.
- nginx-specific behavior (rewrites, regex, rate limits) lives in annotations -
  powerful, but portability-sensitive.

---

## Next Steps

- [Lab 05: Services](../05-Services/README.md) - the object model underneath
- [Lab 33: NetworkPolicies](../33-NetworkPolicies/README.md) - restricting traffic once it is in
- [Lab 18: ArgoCD](../18-ArgoCD/README.md) - GitOps-managed Ingresses
- [Lab 10: Istio](../10-Istio/README.md) - when you outgrow Ingress and need a service mesh