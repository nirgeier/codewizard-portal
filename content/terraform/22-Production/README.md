# Production & Capstone

- Production Terraform is about **conventions**: directory layout, naming,
  what gets committed, what never does, and how changes get reviewed.
- The capstone ties the whole course together: one module-based stack that
  builds a complete application environment on your local cluster -
  namespace, config, secrets, RBAC, workload, service, Helm release.
- Everything you built in Labs 12-17 appears here, composed.
- Finish this lab and you have a reusable starting point for real work.

---

## What will we learn?

- A production-grade repository layout
- The commit/no-commit rules (state, secrets, .terraform)
- Composing modules into a full stack
- The capstone: an entire app environment in one `terraform apply`
- A teardown + verification routine

---

## Prerequisites

- The whole course (this is the finale)
- Local kind cluster running (Lab 00)

---

## 01. Repository layout

```text
repo/
├── infrastructure/
│   ├── modules/
│   │   ├── namespace/        # lab 09
│   │   ├── workload/         # deployment + service (lab 13)
│   │   └── app-rbac/         # SA + Role + Binding (lab 15)
│   ├── envs/
│   │   ├── dev/              # small main.tf calling the modules
│   │   └── prod/
│   └── tests/                # *.tftest.hcl (lab 19)
├── .github/workflows/        # lab 20
└── .gitignore
```

One stack per environment; modules carry the logic.

---

## 02. The commit rules

| Commit | Never commit |
|---|---|
| `.tf` files | `terraform.tfstate*` (state!) |
| `*.tftest.hcl` | `.terraform/` (plugins) |
| `.github/workflows/` | `*.tfvars` with secrets |
| module code | `.terraform.lock.hcl`? No - **do** commit it |

```gitignore
.terraform/
*.tfstate*
*.tfplan
crash.log
```

---

## 03. The capstone stack

Compose what you know into one apply:

```text
namespace            (module: namespace)
├── configmap        (lab 14)
├── secret           (lab 14)
├── serviceaccount   (lab 15)
├── role + binding   (lab 15)
├── deployment       (module: workload, envFrom the configmap)
├── service          (module: workload)
└── helm release     (lab 16 - e.g. metrics-server or a guestbook chart)
```

---

## 04. Verification routine

After any apply:

```sh
terraform output                      # the stack's contract
kubectl get all -n <namespace>        # everything Running
kubectl auth can-i ... --as=system:serviceaccount:...   # RBAC correct
helm list -n kube-system              # release present
```

And after teardown: `kubectl get ns <namespace>` → NotFound.

---

## Hands-on Tasks

#### 01. Scaffold the production layout

Create the directory structure from section 01 in a fresh project, with a
`.gitignore` enforcing the commit rules.

#### Scenario:
  ◦ `infrastructure/modules/`, `infrastructure/envs/dev`, `tests/` exist.
  ◦ `git check-ignore` confirms state and `.terraform` are ignored.

**Hint:** `mkdir -p` + the gitignore from section 02; `git init` to test.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/22-capstone/infrastructure/{modules,envs/dev,tests} \
         ~/tf/22-capstone/.github/workflows
cd ~/tf/22-capstone

cat > .gitignore <<'EOF'
.terraform/
*.tfstate*
*.tfplan
crash.log
EOF

git init -q
touch infrastructure/envs/dev/terraform.tfstate .terraform/x
git check-ignore -v infrastructure/envs/dev/terraform.tfstate .terraform/x
# .gitignore:2:*.tfstate*	infrastructure/envs/dev/terraform.tfstate
# .gitignore:1:.terraform/	.terraform/x
rm -rf .terraform infrastructure/envs/dev/terraform.tfstate
```

</details>

#### 02. Build the capstone stack (part 1): namespace + config

Using your Lab 09 module (or inline resources), create the namespace plus
the ConfigMap and Secret from Lab 14 in one configuration.

#### Scenario:
  ◦ One `terraform apply` creates namespace + configmap + secret.
  ◦ `kubectl get ns,cm,secret -n capstone` shows all three.

**Hint:** reuse the resource blocks from labs 12-14; name the namespace
`capstone`.

<details>
<summary>Solution</summary>

```hcl
# infrastructure/envs/dev/main.tf
terraform {
  required_providers {
    kubernetes = { source = "hashicorp/kubernetes", version = "~> 2.32" }
  }
}

provider "kubernetes" {}

resource "kubernetes_namespace" "capstone" {
  metadata {
    name = "capstone"
    labels = { managed-by = "terraform", course = "capstone" }
  }
}

resource "kubernetes_config_map" "app" {
  metadata {
    name      = "app-config"
    namespace = kubernetes_namespace.capstone.metadata[0].name
  }
  data = { APP_MODE = "production", LOG_LEVEL = "info" }
}

resource "kubernetes_secret" "app" {
  metadata {
    name      = "app-secrets"
    namespace = kubernetes_namespace.capstone.metadata[0].name
  }
  data = { DB_PASSWORD = "capstone-secret" }
}
```

```sh
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
kubectl get ns,configmap,secret -n capstone
# NAME                    STATUS   AGE      (namespace Active)
# configmap/app-config    (data)
# secret/app-secrets      (data)
```

</details>

#### 03. Build the capstone stack (part 2): RBAC + workload

Add the ServiceAccount/Role/RoleBinding (Lab 15) and a Deployment+Service
(Lab 13) that consumes the config via `envFrom`.

#### Scenario:
  ◦ The deployment runs with `APP_MODE` injected from the ConfigMap.
  ◦ `can-i list pods` for the SA returns yes.

**Hint:** copy the blocks from labs 13/15; wire `env_from` in the container.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_manifest" "sa" {
  manifest = {
    apiVersion = "v1"
    kind       = "ServiceAccount"
    metadata = { name = "deployer", namespace = "capstone" }
  }
}

resource "kubernetes_manifest" "role" {
  manifest = {
    apiVersion = "rbac.authorization.k8s.io/v1"
    kind       = "Role"
    metadata = { name = "pod-reader", namespace = "capstone" }
    rules = [{
      apiGroups = [""]
      resources = ["pods"]
      verbs     = ["get", "list", "watch"]
    }]
  }
}

resource "kubernetes_manifest" "binding" {
  manifest = {
    apiVersion = "rbac.authorization.k8s.io/v1"
    kind       = "RoleBinding"
    metadata = { name = "deployer-reads-pods", namespace = "capstone" }
    role_ref = {
      apiGroup = "rbac.authorization.k8s.io"
      kind     = "Role"
      name     = "pod-reader"
    }
    subjects = [{
      kind      = "ServiceAccount"
      name      = "deployer"
      namespace = "capstone"
    }]
  }
}

resource "kubernetes_deployment" "web" {
  metadata {
    name      = "web"
    namespace = kubernetes_namespace.capstone.metadata[0].name
    labels    = { app = "web" }
  }
  spec {
    replicas = 2
    selector { match_labels = { app = "web" } }
    template {
      metadata { labels = { app = "web" } }
      spec {
        container {
          name  = "nginx"
          image = "nginx:1.27"
          port { container_port = 80 }
          env_from {
            config_map_ref { name = kubernetes_config_map.app.metadata[0].name }
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "web" {
  metadata {
    name      = "web"
    namespace = kubernetes_namespace.capstone.metadata[0].name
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

```sh
terraform apply -auto-approve >/dev/null
kubectl rollout status deployment/web -n capstone >/dev/null

kubectl auth can-i list pods \
  --as=system:serviceaccount:capstone:deployer -n capstone
# yes

POD=$(kubectl get pod -n capstone -l app=web -o jsonpath='{.items[0].metadata.name}')
kubectl exec -n capstone $POD -- printenv APP_MODE
# production
```

</details>

#### 04. Add a Helm release to the stack

Install one chart via the helm provider (Lab 16) as part of the same
configuration - e.g. metrics-server into kube-system.

#### Scenario:
  ◦ One apply now manages namespace + RBAC + workload + Helm release.
  ◦ `helm list -A` (or the release's pods) shows it.

**Hint:** add the helm provider block + `helm_release` (see Lab 16).

<details>
<summary>Solution</summary>

```hcl
# add to required_providers + provider blocks (Lab 16 pattern):
provider "helm" {
  kubernetes { config_path = "~/.kube/config" }
}

resource "helm_repository" "metrics" {
  name = "metrics-server"
  url  = "https://kubernetes-sigs.github.io/metrics-server/"
}

resource "helm_release" "metrics_server" {
  name       = "metrics-server"
  repository = helm_repository.metrics.metadata[0].name
  chart      = "metrics-server"
  version    = "3.12.1"
  namespace  = "kube-system"
}
```

```sh
terraform apply -auto-approve
# Apply complete! Resources: N added ...

kubectl get deploy -n kube-system | grep metrics
# metrics-server   1/1   1   1   ...
```

</details>

#### 05. Full verification + teardown of the capstone

Run the complete verification routine (section 04), then tear the entire
stack down and prove the cluster is clean.

#### Scenario:
  ◦ Every check passes before destroy.
  ◦ After destroy: namespace NotFound, no orphaned releases.

**Hint:** the four verification commands + `terraform destroy`.

<details>
<summary>Solution</summary>

```sh
# --- verify ---
kubectl get all -n capstone                       # deployment 2/2, service up
kubectl auth can-i list pods \
  --as=system:serviceaccount:capstone:deployer -n capstone   # yes
kubectl get deploy -n kube-system | grep metrics  # present

# --- teardown ---
terraform destroy -auto-approve
# Apply complete! Resources: 0 added, 0 changed, N destroyed.

kubectl get ns capstone
# Error from server (NotFound): namespaces "capstone" not found
kubectl get deploy -n kube-system | grep metrics || echo "helm release gone"
```

You just built - and retired - a complete, managed application environment
with one configuration. That is Terraform in production. 🎓

</details>