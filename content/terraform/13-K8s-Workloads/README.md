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

- Lab 12 completed (provider connection + namespace)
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

## Hands-on Tasks

#### 01. Deploy nginx with Terraform

Create the namespace, deployment and service from the patterns above, apply,
and verify the pods are Running.

#### Scenario:
  ◦ 2 nginx pods Running in namespace `codewizard`.
  ◦ `kubectl get deploy,svc,pods -n codewizard` shows all three objects.

**Hint:** copy the resource blocks, `terraform apply`, then kubectl.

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

**Hint:** `-var="replicas=4"`; then `kubectl rollout status deploy/web -n codewizard`.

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

**Hint:** `kubectl scale` then `terraform plan`; apply to reconcile.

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

**Hint:** `kubectl port-forward svc/web -n codewizard 8080:80 &` then curl.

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

**Hint:** `terraform destroy -auto-approve`; Terraform destroys dependents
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