# Import

- **Import** adopts existing infrastructure into Terraform state - the
  bridge from "clicked in the dashboard / ran kubectl" to "managed as code".
- The flow: write the resource block → `terraform import` → `terraform plan`
  until it shows **no changes**.
- With the Kubernetes provider, anything `kubectl apply` created can be
  adopted the same way.
- Import is how teams migrate hand-made infrastructure into GitOps.

---

## What will we learn?

- The import workflow: block first, import second, plan to zero
- Importing Kubernetes objects by name
- `terraform plan` as the import verifier
- `terraform state rm` when you imported the wrong thing

---

## Prerequisites

- Lab 12 completed (kubernetes provider + local cluster)
- `kubectl` access to the kind cluster

---

## 01. The pattern

1. Create the resource **with kubectl** (simulating existing infrastructure).
2. Write the matching Terraform resource block.
3. `terraform import <address> <id>` to adopt it.
4. `terraform plan` must show **no changes** - the moment it does, the
   import is complete.

---

## 02. Importing a namespace

```sh
kubectl create namespace adopted-by-tf
```

```hcl
resource "kubernetes_namespace" "adopted" {
  metadata {
    name = "adopted-by-tf"
  }
}
```

```sh
terraform import kubernetes_namespace.adopted adopted-by-tf
terraform plan   # No changes. <- success criteria
```

---

## 03. Undo a wrong import

```sh
terraform state rm kubernetes_namespace.adopted
```

The object stays in the cluster; only Terraform's memory of it is removed.

---

## Hands-on Tasks

#### 01. Create infrastructure out-of-band

Create a namespace with plain kubectl - infrastructure Terraform knows
nothing about yet.

#### Scenario:
  ◦ `kubectl get ns adopted-by-tf` exists.
  ◦ `terraform state list` (in your project) does NOT contain it.

**Hint:** `kubectl create namespace adopted-by-tf`.

<details>
<summary>Solution</summary>

```sh
kubectl create namespace adopted-by-tf
kubectl get namespace adopted-by-tf
# NAME           STATUS   AGE
# adopted-by-tf   Active   3s

# in your terraform project:
terraform state list
# (adopted-by-tf is nowhere - Terraform is blind to it)
```

</details>

#### 02. Write the block and import

Add the matching `kubernetes_namespace` block and import the namespace into
state.

#### Scenario:
  ◦ `terraform import` reports "Import complete!".
  ◦ `state list` now shows `kubernetes_namespace.adopted`.

**Hint:** block with `metadata { name = "adopted-by-tf" }`, then
`terraform import kubernetes_namespace.adopted adopted-by-tf`.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_namespace" "adopted" {
  metadata {
    name = "adopted-by-tf"
  }
}
```

```sh
terraform import kubernetes_namespace.adopted adopted-by-tf
# kubernetes_namespace.adopted: Importing from ID "adopted-by-tf"...
# Import complete!

terraform state list
# kubernetes_namespace.adopted
```

</details>

#### 03. Verify with a clean plan

Run `terraform plan` and confirm the imported resource produces **no
changes** - the acceptance test for every import.

#### Scenario:
  ◦ Plan output ends with "No changes" / "Terraform planned no changes".
  ◦ Any diff means the HCL block does not match reality yet - fix the block.

**Hint:** `terraform plan`; if it shows changes, align the block (labels,
annotations) and re-plan.

<details>
<summary>Solution</summary>

```sh
terraform plan
# Terraform planned no changes.
# / No changes. Your infrastructure matches the configuration.
```

If it showed a diff (e.g. missing labels), add them to the block until the
plan is clean - that loop IS the import workflow.

</details>

#### 04. Prove Terraform now owns it

Delete the namespace with kubectl and show that `terraform plan` detects the
drift and wants to recreate it.

#### Scenario:
  ◦ After `kubectl delete ns`, plan shows `1 to add`.
  ◦ Terraform can restore it - proof of ownership.

**Hint:** `kubectl delete namespace adopted-by-tf` then `terraform plan`.

<details>
<summary>Solution</summary>

```sh
kubectl delete namespace adopted-by-tf
# namespace "adopted-by-tf" deleted

terraform plan
#   # kubernetes_namespace.adopted will be created
# Plan: 1 to add, 0 to change, 0 to destroy.

terraform apply -auto-approve >/dev/null   # Terraform restores it
kubectl get ns adopted-by-tf               # Active again
```

</details>

#### 05. Un-import a mistake

Remove the resource from state with `state rm` and show the cluster object
survives.

#### Scenario:
  ◦ `state rm` detaches; the namespace keeps running.
  ◦ The next plan again proposes creating it (blind spot restored).

**Hint:** `terraform state rm kubernetes_namespace.adopted` + `kubectl get ns`.

<details>
<summary>Solution</summary>

```sh
terraform state rm kubernetes_namespace.adopted
# Removed kubernetes_namespace.adopted.

kubectl get ns adopted-by-tf
# adopted-by-tf   Active   ...   <- still alive!

terraform plan
# Plan: 1 to add, 0 to change, 0 to destroy.
```

</details>