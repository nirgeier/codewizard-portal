# Kubernetes Provider

- The [kubernetes provider](https://registry.terraform.io/providers/hashicorp/kubernetes/latest)
  manages Kubernetes objects as Terraform resources.
- It reads your **kubeconfig** by default - no credentials in HCL needed for
  a local cluster.
- Every Kubernetes object maps to a resource: `kubernetes_namespace`,
  `kubernetes_config_map`, `kubernetes_service`, ...
- This lab connects Terraform to the local kind cluster from Lab 02.

---

## What will we learn?

- How the provider finds your cluster (kubeconfig discovery)
- Creating namespaces as code with `kubernetes_namespace`
- The full loop: plan → apply → `kubectl get` → destroy
- Reading object attributes back into Terraform outputs

---

## Prerequisites

- Terraform installed
- A running local cluster: `kind create cluster --name tf-labs` (Lab 02)
- `kubectl get nodes` works against that cluster

---

## 01. Provider configuration

```hcl
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.32"
    }
  }
}

# Empty block = use the default kubeconfig context.
provider "kubernetes" {}
```

The provider resolves, in order: explicit block config → `KUBECONFIG` env →
`~/.kube/config`.

---

## 02. A namespace as code

```hcl
resource "kubernetes_namespace" "codewizard" {
  metadata {
    name = "codewizard"
    labels = {
      managed-by = "terraform"
    }
  }
}
```

---

## 03. Run the loop and verify with kubectl

```sh
terraform init
terraform plan     # 1 to add
terraform apply
kubectl get namespace codewizard
kubectl get namespace codewizard -o jsonpath='{.metadata.labels}'
```

---

## 04. Read attributes back

```hcl
output "namespace_uid" {
  value = kubernetes_namespace.codewizard.id
}
```

The `id` is the cluster-assigned UID - proof the object is real.

---

## 05. How the provider finds the cluster

```mermaid
flowchart LR
    TF[Terraform CLI] --> KP[kubernetes provider plugin]
    KP -->|reads kubeconfig| K[(~/.kube/config or KUBECONFIG)]
    K -->|current-context| API[Kubernetes API server]
    KP -->|REST calls| API
    API --> O[Objects: namespaces, configmaps, services...]
```

The provider builds a REST client from the kubeconfig. Resolution order:

1. Explicit HCL config - `config_path`, `config_context`, `host`,
   `client_certificate`, `token`, ...
2. `KUBECONFIG` environment variable (a `:`-separated list, merged)
3. `~/.kube/config`
4. In-cluster service account (when running inside a pod - common for CI
   runners in Kubernetes)

```hcl
provider "kubernetes" {
  config_path    = "~/.kube/config"
  config_context = "kind-tf-labs"     # pin the context explicitly
}
```

!!! tip
    Pin the context when you have several clusters in one kubeconfig - an
    apply against the wrong context is the Terraform version of
    `kubectl --context` mistakes. `kubectl config current-context` shows
    what an empty provider block would use.

Exec-based auth entries (EKS `aws eks get-token`, GKE `gke-gcloud-auth-plugin`,
kind's client certificate) work transparently - the provider runs the same
credential plugin kubectl would.

---

## 06. One provider, many clusters - aliases

```hcl
provider "kubernetes" {
  alias          = "staging"
  config_context = "staging-cluster"
}

resource "kubernetes_namespace" "staging_ns" {
  provider = kubernetes.staging
  metadata { name = "demo" }
}
```

Every resource without an explicit `provider =` uses the default (unaliased)
one. Modules receive providers from the root - never configure providers
inside a module (see Lab 11).

---

## 07. Choosing the resource type

| Resource | Use for | Notes |
|---|---|---|
| `kubernetes_namespace` | namespaces | dedicated schema |
| `kubernetes_config_map` | ConfigMaps | `data` map of strings |
| `kubernetes_secret` | Secrets | values stay in state - mark sensitive |
| `kubernetes_deployment` | Deployments | large nested schema, verbose |
| `kubernetes_manifest` | ANY object (CRDs included) | takes a plain manifest, needs the CRD present at plan time |
| `kubectl_manifest` (gavinbunney's `kubectl` provider) | manifests with unknown values | not HashiCorp; useful for CRDs created in the same apply |

```hcl
resource "kubernetes_manifest" "example_crd" {
  manifest = yamldecode(file("${path.module}/manifests/crd-object.yaml"))
}
```

!!! warning
    `kubernetes_manifest` needs the object type (CRD) to exist at **plan**
    time to build its schema - applying a CRD and an instance in one run
    fails unless you use a `kubectl_manifest`-style provider or two applies.

---

## 08. Drift, state and ordering

- Terraform stores each object's full attributes in state - for Secrets
  that means the value is in `terraform.tfstate` in plain base64. Encrypt
  your backend or keep secrets out of Terraform.
- `kubectl edit` changes create drift: the next plan shows a diff and
  offers to undo it. `ignore_changes` can silence fields managed elsewhere
  (common: `metadata[0].annotations`, deployment `spec[0].replicas` when an
  HPA owns replicas).
- Ordering: a resource that sets `metadata.namespace = kubernetes_namespace.x.metadata[0].name`
  implicitly depends on the namespace. Namespaces must exist before their
  objects - always reference the resource, never hardcode the string, or
  Terraform may race the namespace creation.

```hcl
resource "kubernetes_config_map" "cfg" {
  metadata {
    name      = "app-config"
    namespace = kubernetes_namespace.codewizard.metadata[0].name
  }
  data = { log_level = "info" }
}
```

---

## 09. kubeconfig, contexts and the exec module

The Kubernetes provider reads its connection from (in order): explicit
block arguments, then `KUBECONFIG` / `~/.kube/config`.

```hcl
provider "kubernetes" {
  config_path    = "~/.kube/config"     # which kubeconfig file
  config_context = "kind-tf-labs"       # which context inside it
  config_context_auth_info = "kind-tf-labs"
}
```

- **Contexts** bundle cluster + user + namespace; `kubectl config
  get-contexts` lists them. Pinning the context in the provider block
  makes the configuration portable across machines.
- Clusters behind short-lived certificates (EKS, GKE) use the `exec`
  module: the provider shells out to the cloud CLI to fetch credentials.

```hcl
provider "kubernetes" {
  exec {
    api_version = "client.authentication.k8s.io/v1beta1"
    command     = "aws"
    args        = ["eks", "get-token", "--cluster-name", "prod"]
  }
}
```

- `KUBECONFIG` (colon-separated list) merges several kubeconfigs - handy
  for kind + a remote cluster side by side.

---

## Hands-on Tasks

#### 01. Connect Terraform to your local cluster

Write a minimal configuration with the kubernetes provider (empty config
block) and initialize it against your kind cluster.

#### Scenario:
  ◦ `provider "kubernetes" {}` + `required_providers` pinning.
  ◦ `terraform init` succeeds; `terraform validate` passes.

!!! tip "Hint"
    the two blocks above; `terraform init && terraform validate`.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/10-k8s && cd ~/tf/10-k8s
cat > main.tf <<'EOF'
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.32"
    }
  }
}

provider "kubernetes" {}
EOF
terraform init
terraform validate   # Success!
```

Make sure the kind cluster from Lab 02 is running:
`kubectl get nodes` must return a Ready node.

</details>

#### 02. Create a namespace as code

Add a `kubernetes_namespace` resource named `codewizard` with a
`managed-by = terraform` label, apply it, and verify with kubectl.

#### Scenario:
  ◦ `terraform apply` reports 1 added.
  ◦ `kubectl get namespace codewizard` shows it with the label.

!!! tip "Hint"
    `resource "kubernetes_namespace" "codewizard"` + metadata block.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_namespace" "codewizard" {
  metadata {
    name = "codewizard"
    labels = {
      managed-by = "terraform"
    }
  }
}
```

```sh
terraform apply -auto-approve
# Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

kubectl get namespace codewizard
# NAME         STATUS   AGE
# codewizard   Active   5s

kubectl get namespace codewizard -o jsonpath='{.metadata.labels.managed-by}'
# terraform
```

</details>

#### 03. Change it in place

Change the namespace label value in HCL, apply, and show that Terraform
updates the live object - no replace involved.

#### Scenario:
  ◦ Plan shows `~ metadata` in-place update (1 to change).
  ◦ kubectl confirms the new label value.

!!! tip "Hint"
    edit the label, `terraform plan`, read the `# will be updated in-place` block.

<details>
<summary>Solution</summary>

```hcl
    labels = {
      managed-by = "terraform"
      env        = "lab"     # <- added
    }
```

```sh
terraform plan
#   # kubernetes_namespace.codewizard will be updated in-place
#   ~ metadata { ... }
# Plan: 0 to add, 1 to change, 0 to destroy.

terraform apply -auto-approve >/dev/null
kubectl get namespace codewizard -o jsonpath='{.metadata.labels}'
# {"env":"lab","managed-by":"terraform"}
```

</details>

#### 04. Output the cluster-assigned UID

Expose the namespace UID as an output and show it matches what kubectl
reports.

#### Scenario:
  ◦ `terraform output namespace_uid` equals the UID from the cluster.
  ◦ This proves Terraform reads live attributes back.

!!! tip "Hint"
    `value = kubernetes_namespace.codewizard.id`.

<details>
<summary>Solution</summary>

```hcl
output "namespace_uid" {
  value = kubernetes_namespace.codewizard.id
}
```

```sh
terraform output -raw namespace_uid
# 3f2b1c... (a UUID)

kubectl get namespace codewizard -o jsonpath='{.metadata.uid}'
# the same UUID
```

</details>

#### 05. Destroy and verify the cluster is clean

Tear everything down and prove the namespace is gone from the cluster.

#### Scenario:
  ◦ `terraform destroy` removes the resource from the cluster.
  ◦ `kubectl get namespace codewizard` returns NotFound.

!!! tip "Hint"
    `terraform destroy -auto-approve` + `kubectl get ns codewizard`.

<details>
<summary>Solution</summary>

```sh
terraform destroy -auto-approve
# Apply complete! Resources: 0 added, 0 changed, 1 destroyed.

kubectl get namespace codewizard
# Error from server (NotFound): namespaces "codewizard" not found
```

</details>

#### 06. Point the provider at a specific context

Parameterize the kubeconfig context with a variable so the same
configuration works against any cluster.

#### Scenario:
  ◦ The provider block reads `var.kube_context`.
  ◦ With a valid context, plan succeeds against the cluster.

!!! tip "Hint"
    `config_context = var.kube_context` plus a variable with a
    default of your kind cluster name.

<details>
<summary>Solution</summary>

```hcl
variable "kube_context" {
  type    = string
  default = "kind-tf-labs"
}

provider "kubernetes" {
  config_path    = "~/.kube/config"
  config_context = var.kube_context
}
```

```sh
kubectl config get-contexts        # find the real context name
terraform plan -var="kube_context=$(kubectl config current-context)"
# Terraform will perform... (no connection errors)
```

</details>

#### 07. Merge two kubeconfigs with KUBECONFIG

Set `KUBECONFIG` to a colon-separated pair and confirm kubectl (and the
provider) can address both clusters through the merged view.

#### Scenario:
  ◦ `kubectl config get-contexts` lists contexts from both files.
  ◦ The provider still connects using the merged file.

!!! tip "Hint"
    `export KUBECONFIG=~/.kube/config:~/other.config`.

<details>
<summary>Solution</summary>

```sh
# make a second (empty) kubeconfig and merge the view
kubectl config view --raw > /tmp/second.yaml
export KUBECONFIG=~/.kube/config:/tmp/second.yaml
kubectl config get-contexts | wc -l    # contexts from both files
# unset KUBECONFIG to go back to the default
```

</details>

#### 08. Verify what the provider sees

After connecting, list the namespaces the provider can see - and compare
with kubectl to prove both tools read the same cluster.

#### Scenario:
  ◦ A `kubernetes_namespaces` data source (or a manifest plan) succeeds.
  ◦ Names match `kubectl get namespaces`.

!!! tip "Hint"
    create a namespace with the provider, then read it back.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_namespace" "check" {
  metadata { name = "provider-check" }
}
```

```sh
terraform apply -auto-approve >/dev/null
kubectl get namespace provider-check     # exists
terraform destroy -auto-approve >/dev/null
kubectl get namespace provider-check 2>&1 | grep -i not | head -1
# (Error from Server... not found - Terraform removed it)
```

</details>
