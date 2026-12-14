# Kubernetes Provider

- The [kubernetes provider](https://registry.terraform.io/providers/hashicorp/kubernetes/latest)
  manages Kubernetes objects as Terraform resources.
- It reads your **kubeconfig** by default - no credentials in HCL needed for
  a local cluster.
- Every Kubernetes object maps to a resource: `kubernetes_namespace`,
  `kubernetes_config_map`, `kubernetes_service`, ...
- This lab connects Terraform to the local kind cluster from Lab 00.

---

## What will we learn?

- How the provider finds your cluster (kubeconfig discovery)
- Creating namespaces as code with `kubernetes_namespace`
- The full loop: plan → apply → `kubectl get` → destroy
- Reading object attributes back into Terraform outputs

---

## Prerequisites

- Terraform installed
- A running local cluster: `kind create cluster --name tf-labs` (Lab 00)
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

## Hands-on Tasks

#### 01. Connect Terraform to your local cluster

Write a minimal configuration with the kubernetes provider (empty config
block) and initialize it against your kind cluster.

#### Scenario:
  ◦ `provider "kubernetes" {}` + `required_providers` pinning.
  ◦ `terraform init` succeeds; `terraform validate` passes.

**Hint:** the two blocks above; `terraform init && terraform validate`.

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

Make sure the kind cluster from Lab 00 is running:
`kubectl get nodes` must return a Ready node.

</details>

#### 02. Create a namespace as code

Add a `kubernetes_namespace` resource named `codewizard` with a
`managed-by = terraform` label, apply it, and verify with kubectl.

#### Scenario:
  ◦ `terraform apply` reports 1 added.
  ◦ `kubectl get namespace codewizard` shows it with the label.

**Hint:** `resource "kubernetes_namespace" "codewizard"` + metadata block.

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

**Hint:** edit the label, `terraform plan`, read the `# will be updated in-place` block.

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

**Hint:** `value = kubernetes_namespace.codewizard.id`.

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

**Hint:** `terraform destroy -auto-approve` + `kubectl get ns codewizard`.

<details>
<summary>Solution</summary>

```sh
terraform destroy -auto-approve
# Apply complete! Resources: 0 added, 0 changed, 1 destroyed.

kubectl get namespace codewizard
# Error from server (NotFound): namespaces "codewizard" not found
```

</details>