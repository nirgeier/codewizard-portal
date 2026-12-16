# K8s Workloads

- Deploy real workloads with Terraform: `kubernetes_deployment` and
  `kubernetes_service`.
- Parameterize replicas and image with variables - the same configuration
  scales any environment.
- Verify with kubectl: pods Running, service reachable, rollout correct.
- Learn the drift story: what happens when kubectl and Terraform disagree.

---

## What will we learn?

- Writing a Deployment + Service pair in HCL
- Variable-driven replicas and images
- `terraform plan` after an out-of-band `kubectl scale` (drift detection)
- Clean teardown with destroy

---

## Prerequisites

- Lab 26 completed (provider connection + namespace)
- Local kind cluster running

---

## 01. The resources

```hcl
variable "image" {
  type    = string
  default = "nginx:1.27"
}

variable "replicas" {
  type    = number
  default = 2
}

resource "kubernetes_deployment" "web" {
  metadata {
    name      = "web"
    namespace = kubernetes_namespace.codewizard.metadata[0].name
    labels    = { app = "web" }
  }

  spec {
    replicas = var.replicas

    selector {
      match_labels = { app = "web" }
    }

    template {
      metadata {
        labels = { app = "web" }
      }
      spec {
        container {
          name  = "nginx"
          image = var.image

          port {
            container_port = 80
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "web" {
  metadata {
    name      = "web"
    namespace = kubernetes_namespace.codewizard.metadata[0].name
  }

  spec {
    selector = { app = "web" }

    port {
      port        = 80
      target_port = 80
    }
  }
}
```

---

## 02. Reference the namespace

`kubernetes_namespace.codewizard.metadata[0].name` chains resources: the
namespace must exist first (Terraform infers the dependency automatically).

---

## 03. Drift detection

```sh
kubectl scale deployment web -n codewizard --replicas=5
terraform plan
# ~ replicas : "2" -> "5"   <- Terraform sees the out-of-band change
```

---

## 04. How a Deployment actually rolls out

```mermaid
flowchart TD
    D[Deployment web] --> RS1[ReplicaSet rev 1]
    D --> RS2[ReplicaSet rev 2]
    RS1 --> P1[pods old]
    RS2 --> P2[pods new]
    AP[terraform apply / kubectl set image] --> D
```

A Deployment owns ReplicaSets; each template change creates a new
ReplicaSet and shifts pods from the old one to the new one according to the
strategy:

```hcl
spec {
  replicas = var.replicas
  strategy {
    type = "RollingUpdate"
    rolling_update {
      max_surge       = 1     # extra pods allowed during rollout
      max_unavailable = 0     # pods that may go down (0 = no downtime)
    }
  }
  revision_history_limit = 3
  ...
}
```

- `max_surge = 1`, `max_unavailable = 0` - zero downtime, needs one spare slot.
- `type = "Recreate"` - kills everything first; brief downtime, fine for
  single-replica workloads that cannot run two versions at once.

```sh
kubectl rollout history deploy/web -n codewizard
kubectl rollout undo deploy/web -n codewizard     # kubectl-side rollback
```

!!! note
    `kubectl rollout undo` changes the cluster, not HCL. The next
    `terraform plan` will see the difference and propose to roll forward
    again - Terraform always reconciles toward the code.

`kubernetes_deployment` waits for the rollout to complete by default
(`wait_for_rollout = true`): apply only finishes when the new pods are
ready. A broken image therefore fails the apply - with a timeout error
after the default 10 minute wait.

```hcl
wait_for_rollout = false   # apply returns as soon as the API accepts it
```

---

## 05. Probes, resources and limits

A container without a readiness probe is "ready" as soon as it starts - the
Service will send traffic before the app can answer. Add probes:

```hcl
container {
  name  = "nginx"
  image = var.image

  port {
    container_port = 80
  }

  readiness_probe {
    http_get {
      path = "/"
      port = 80
    }
    initial_delay_seconds = 2
    period_seconds        = 5
  }

  liveness_probe {
    http_get {
      path = "/"
      port = 80
    }
    initial_delay_seconds = 10
  }

  resources {
    requests = { cpu = "50m", memory = "64Mi" }
    limits   = { cpu = "200m", memory = "128Mi" }
  }
}
```

| Field | Meaning |
|---|---|
| `requests` | what the scheduler reserves - determines if the pod fits |
| `limits` | hard ceiling - CPU throttles, memory gets OOMKilled |
| `readiness_probe` | decides if the pod receives Service traffic |
| `liveness_probe` | restarts the container when it fails |

!!! warning
    With `max_unavailable = 0` and no requests set, a kind cluster with tight
    resources can leave the new pod Pending forever - apply then times out
    waiting for the rollout.

---

## 06. Services - types and what they map to

```hcl
spec {
  type     = "ClusterIP"   # default
  selector = { app = "web" }
  port {
    port        = 80      # the service port
    target_port = 80      # the container port
  }
}
```

| Type | Reachable from | On kind |
|---|---|---|
| `ClusterIP` | inside the cluster | use `kubectl port-forward` |
| `NodePort` | node IP + 30000-32767 | works via `docker exec` into the node, awkward |
| `LoadBalancer` | external IP | stays `<pending>` without MetalLB - port-forward instead |
| headless (`cluster_ip = "None"`) | per-pod DNS | for StatefulSets / direct pod addressing |

```sh
kubectl get endpointslices -n codewizard   # which pods back the service
kubectl get svc web -n codewizard -o wide
```

An empty endpoint list means the selector matches no **ready** pods - check
the labels on `template.metadata.labels`, not just the deployment's own.

---

## 07. Drift, refresh and HPA - what Terraform should not own

The drift task shows the core loop: `kubectl scale` then plan then apply.

In production, a HorizontalPodAutoscaler changes `spec.replicas` continuously.
If Terraform also manages it, every plan fights the HPA. The standard fix:

```hcl
lifecycle {
  ignore_changes = [spec[0].replicas]
}
```

Then Terraform owns the template (image, env, probes) and the HPA owns the
replica count. Same pattern for fields set by admission webhooks (Istio sidecar
injection, defaulting) - otherwise plan always shows phantom diffs.

```sh
terraform plan   # after kubectl edit: shows drift
terraform apply  # reconciles back, unless ignore_changes covers the field
```

---

## 08. Probes, restarts and reading workloads back

Two attributes make a Deployment production-shaped:

```hcl
resource "kubernetes_deployment" "api" {
  metadata { name = "api"; namespace = kubernetes_namespace.app.metadata[0].name }
  spec {
    replicas = 2
    selector { match_labels = { app = "api" } }
    template {
      metadata { labels = { app = "api" } }
      spec {
        container {
          name  = "api"
          image = "nginx:1.27"
          readiness_probe {
            http_get { path = "/"; port = 80 }
            initial_delay_seconds = 5
          }
          liveness_probe {
            http_get { path = "/"; port = 80 }
          }
        }
      }
    }
  }
}
```

- **readiness** gates traffic: pods leave the Service until ready.
- **liveness** restarts hung pods.
- `kubernetes_service` + `kubectl get,endpoints` prove the wiring: the
  endpoints list shows exactly the ready pods.

Read a workload back with the provider too:

```hcl
data "kubernetes_service_v1" "api" {
  metadata { name = "api"; namespace = "app" }
}

output "cluster_ip" { value = data.kubernetes_service_v1.api.spec[0].cluster_ip }
```

---

## Hands-on Tasks

#### 01. Deploy nginx with Terraform

Create the namespace, deployment and service from the patterns above, apply,
and verify the pods are Running.

#### Scenario:
  ◦ 2 nginx pods Running in namespace `codewizard`.
  ◦ `kubectl get deploy,svc,pods -n codewizard` shows all three objects.

!!! tip "Hint"
    copy the resource blocks, `terraform apply`, then kubectl.

<details>
<summary>Solution</summary>

```sh
# in your lab-12 project (namespace already there), add:
terraform apply -auto-approve
# Apply complete! Resources: 3 added, 0 changed, 0 destroyed.

kubectl get deploy,svc,pods -n codewizard
# NAME                  READY   UP-TO-DATE   AVAILABLE   AGE
# deployment.apps/web   2/2     2            2           10s
# NAME         TYPE        CLUSTER-IP    PORT(S)
# service/web  ClusterIP   10.96.x.x     80/TCP
# NAME                 READY   STATUS    RESTARTS   AGE
# pod/web-xxxxx        1/1     Running   0          8s
# pod/web-yyyyy        1/1     Running   0          8s
```

</details>

#### 02. Scale through a variable

Change `replicas` to 4 via `-var`, apply, and watch the rollout through
kubectl - including the rollout history.

#### Scenario:
  ◦ `terraform apply -var="replicas=4"` scales the deployment.
  ◦ `kubectl rollout status` confirms completion.

!!! tip "Hint"
    `-var="replicas=4"`; then `kubectl rollout status deploy/web -n codewizard`.

<details>
<summary>Solution</summary>

```sh
terraform apply -var="replicas=4" -auto-approve
# ~ replicas : "2" -> "4"

kubectl rollout status deployment/web -n codewizard
# deployment "web" successfully rolled out

kubectl get pods -n codewizard --no-headers | wc -l
# 4
```

</details>

#### 03. Spot drift created by kubectl

Scale the deployment to 7 **with kubectl**, then run `terraform plan` and
identify the drift in the output.

#### Scenario:
  ◦ Plan shows `~ replicas : "4" -> "7"` with no config change.
  ◦ Applying reverts the cluster to the configured value.

!!! tip "Hint"
    `kubectl scale` then `terraform plan`; apply to reconcile.

<details>
<summary>Solution</summary>

```sh
kubectl scale deployment web -n codewizard --replicas=7

terraform plan
#   # kubernetes_deployment.web will be updated in-place
#   ~ replicas : "4" -> "7"

terraform apply -auto-approve >/dev/null   # reconcile back to 4
kubectl get deploy web -n codewizard -o jsonpath='{.spec.replicas}'
# 4
```

</details>

#### 04. Reach the service

Expose the service locally and prove nginx answers through it.

#### Scenario:
  ◦ `kubectl port-forward` tunnels to the service.
  ◦ `curl` returns the nginx welcome page.

!!! tip "Hint"
    `kubectl port-forward svc/web -n codewizard 8080:80 &` then curl.

<details>
<summary>Solution</summary>

```sh
kubectl port-forward svc/web -n codewizard 8080:80 >/dev/null 2>&1 &
PF_PID=$!
sleep 2
curl -s http://localhost:8080 | head -3
# <!DOCTYPE html>
# <html>
# <head><title>Welcome to nginx!</title>

kill $PF_PID
```

</details>

#### 05. Full teardown

Destroy the whole stack and verify the namespace (and everything in it) is
gone.

#### Scenario:
  ◦ Destroy removes service, deployment and namespace in dependency order.
  ◦ `kubectl get ns codewizard` → NotFound.

!!! tip "Hint"
    `terraform destroy -auto-approve`; Terraform destroys dependents
    first automatically.

<details>
<summary>Solution</summary>

```sh
terraform destroy -auto-approve
# Apply complete! Resources: 0 added, 0 changed, 3 destroyed.

kubectl get ns codewizard
# Error from server (NotFound): namespaces "codewizard" not found
```

</details>

#### 06. Add probes and watch the rollout

Take an existing Deployment, add readiness and liveness probes, and
confirm the pods roll out and become ready.

#### Scenario:
  ◦ Plan shows an in-place container spec update (or replacement).
  ◦ `kubectl get pods` shows all pods Ready after the rollout.

!!! tip "Hint"
    `kubectl rollout status deployment/<name>` waits for completion.

<details>
<summary>Solution</summary>

```sh
# add to the container block of your deployment resource:
#   readiness_probe { http_get { path = "/"; port = 80 } }
#   liveness_probe  { http_get { path = "/"; port = 80 } }
terraform apply -auto-approve >/dev/null
kubectl rollout status deployment/api --timeout=120s
kubectl get pods -l app=api -o custom-columns=NAME:.metadata.name,READY:.status.containerStatuses[0].ready
# NAME...   READY
# api-...   true
```

</details>

#### 07. Prove Service endpoints match the pods

Read the Service's endpoints and compare with the pod list - the
endpoints are exactly the ready pods of the selector.

#### Scenario:
  ◦ `kubectl get endpoints <svc>` lists pod IPs.
  ◦ The count equals the ready pods.

!!! tip "Hint"
    `kubectl get endpoints api -o wide`.

<details>
<summary>Solution</summary>

```sh
kubectl get endpoints api -o jsonpath='{.subsets[*].addresses[*].ip}'
echo
kubectl get pods -l app=api -o jsonpath='{.items[*].status.podIP}'
echo
# both lists contain the same pod IPs
```

</details>

#### 08. Read cluster data back with a data source

Use `data.kubernetes_service_v1` (or the pods variant) to pull an
existing resource's attributes into outputs.

#### Scenario:
  ◦ The data source resolves against the running cluster.
  ◦ An output prints a real cluster value (cluster IP, pod name...).

!!! tip "Hint"
    `data "kubernetes_service_v1"` with metadata name/namespace.

<details>
<summary>Solution</summary>

```hcl
data "kubernetes_service_v1" "api" {
  metadata { name = "api"; namespace = "app" }
}

output "cluster_ip" {
  value = data.kubernetes_service_v1.api.spec[0].cluster_ip
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform output cluster_ip    # a real ClusterIP
kubectl get svc api            # same IP
```

</details>
