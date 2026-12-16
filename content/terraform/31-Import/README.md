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

- Lab 26 completed (kubernetes provider + local cluster)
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

## 04. The id format is provider-specific

`terraform import <address> <id>` - the `<id>` is whatever the provider
defines:

| Resource | Id format | Example |
|---|---|---|
| `kubernetes_namespace` | the name | `adopted-by-tf` |
| `kubernetes_config_map` | `namespace/name` | `codewizard/app-config` |
| `kubernetes_secret` | `namespace/name` | `codewizard/app-secrets` |
| `kubernetes_deployment` | `namespace/name` | `codewizard/web` |
| `kubernetes_manifest` | `apiVersion:kind:namespace:name` | see below |
| `helm_release` | `namespace/name` | `kube-system/metrics-server` |
| `aws_instance` | the instance id | `i-0123456789abcdef0` |

```hcl
# kubernetes_manifest ids are composed:
terraform import kubernetes_manifest.x 'v1:Namespace:default:adopted-by-tf'
```

The resource's own `id` attribute after import shows the canonical form:

```sh
terraform state show kubernetes_namespace.adopted | head -5
```

---

## 05. Import blocks - import as code (Terraform 1.5+)

The CLI import is a one-off command. The declarative form is committed to
git and runs during plan/apply:

```hcl
import {
  to = kubernetes_namespace.adopted
  id = "adopted-by-tf"
}
```

```sh
terraform plan
#   # kubernetes_namespace.adopted will be imported
# Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.

terraform apply -auto-approve   # performs the import
```

Options:

- `-generate-config-out=generated.tf` - Terraform writes the resource block
  for you from the live object (review it before committing: it copies
  computed/defaulted attributes too).
- Add `for_each` to the import block to import several objects at once:

```hcl
import {
  for_each = toset(["team-a", "team-b"])
  to       = kubernetes_namespace.teams[each.key]
  id       = each.value
}
```

Remove the import block after a successful apply - it is a migration
statement, not a permanent declaration.

!!! tip
    Prefer import blocks over the CLI when several people/environments must
    repeat the migration - the CLI import only changes YOUR state file.

---

## 06. Importing into modules and collections

The address can be any addressable instance:

```sh
terraform import module.namespace.kubernetes_namespace.this adopted-by-tf
terraform import 'kubernetes_namespace.env["dev"]' dev
terraform import kubernetes_namespace.env[0] dev
```

For `count`/`for_each` resources, write the indexes explicitly - the config
must already declare that instance, or Terraform errors with
`configuration for import target does not exist`.

---

## 07. Import gotchas

| Symptom | Cause | Fix |
|---|---|---|
| `Resource already managed by Terraform` | address already in state | `state rm` first, or import to a different address |
| plan shows a big diff after import | block does not match reality (defaults, labels) | add fields until the plan is clean |
| import succeeds, apply destroys things | block attributes differ - apply enforces them | NEVER apply until plan is clean |
| object recreated with a new id after apply | block missed immutable fields (e.g. `metadata[0].name`) | match immutable fields exactly |
| `Cannot import non-existent remote object` | wrong id or wrong namespace | check `kubectl get <obj> -n <ns>` |

!!! warning
    Import is read-then-record: the object's real attributes land in state,
    but the config is whatever you wrote. `terraform plan` right after import
    is a diff review - if you apply while it still shows changes, you may
    replace or destroy the thing you just adopted.

---

## 08. Import blocks and bulk import

One-off `terraform import` is command-line surgery; the **import block**
puts the same operation in config, so the next plan adopts the resource
automatically:

```hcl
import {
  to = kubernetes_namespace.adopted
  id = "legacy-ns"
}

resource "kubernetes_namespace" "adopted" {
  metadata { name = "legacy-ns" }
}
```

- `terraform plan` (or `apply`) with an import block imports the listed
  resources - adoption becomes reviewable code, not a remembered command.
- For dozens of resources, `terraform plan generate-config` writes the
  HCL for existing infrastructure: run it in a scratch dir, review, and
  merge what you need.
- After any import, the acceptance test is the same: **plan must come out
  empty** (or show only the differences you accept).

```sh
terraform import kubernetes_namespace.adopted legacy-ns   # classic form
terraform plan -generate-config-out=generated.tf          # bulk form
```

!!! warning
    Import never changes the real infrastructure - it only records it in
    state. But a wrong address or missing attribute can make the next
    *apply* destructive: always read the plan after importing.

---

## Hands-on Tasks

#### 01. Create infrastructure out-of-band

Create a namespace with plain kubectl - infrastructure Terraform knows
nothing about yet.

#### Scenario:
  ◦ `kubectl get ns adopted-by-tf` exists.
  ◦ `terraform state list` (in your project) does NOT contain it.

!!! tip "Hint"
    `kubectl create namespace adopted-by-tf`.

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

!!! tip "Hint"
    block with `metadata { name = "adopted-by-tf" }`, then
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

!!! tip "Hint"
    `terraform plan`; if it shows changes, align the block (labels,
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

!!! tip "Hint"
    `kubectl delete namespace adopted-by-tf` then `terraform plan`.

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

!!! tip "Hint"
    `terraform state rm kubernetes_namespace.adopted` + `kubectl get ns`.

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

#### 06. Adopt a hand-made resource with an import block

Create a namespace by hand (kubectl), then adopt it with an `import`
block instead of the `terraform import` command.

#### Scenario:
  ◦ The namespace exists in the cluster before Terraform runs.
  ◦ After apply, plan is empty - config and cluster agree.

!!! tip "Hint"
    `kubectl create namespace` first, then the import block.

<details>
<summary>Solution</summary>

```sh
kubectl create namespace imported-demo
```

```hcl
import {
  to = kubernetes_namespace.adopted
  id = "imported-demo"
}

resource "kubernetes_namespace" "adopted" {
  metadata { name = "imported-demo" }
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform plan | tail -2
# No changes. Infrastructure is up-to-date.
kubectl get namespace imported-demo
```

</details>

#### 07. Generate config for existing resources

Use `-generate-config-out` to let Terraform write HCL for resources that
already exist in the cluster.

#### Scenario:
  ◦ The generated file contains a resource block for an existing object.
  ◦ Reviewing it is the point - never merge blindly.

!!! tip "Hint"
    run in a scratch directory with only the provider configured.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/19-gen && cd ~/tf/19-gen
# main.tf: provider "kubernetes" {} only
terraform init >/dev/null
terraform plan -generate-config-out=generated.tf 2>&1 | tail -3
head -20 generated.tf    # a kubernetes_* resource for existing infra
```

</details>

#### 08. Import, then prove non-destructiveness

Import a resource, change nothing, and verify the plan is empty - then
deliberately drift a field and watch the plan flag exactly that.

#### Scenario:
  ◦ Clean import: plan empty.
  ◦ After `kubectl` drift: plan shows only the drifted attribute.

!!! tip "Hint"
    `kubectl label ns imported-demo owner=team-a` then plan.

<details>
<summary>Solution</summary>

```sh
kubectl label namespace imported-demo owner=team-a --overwrite
terraform plan | grep -B2 -A4 "labels\|owner" | head -10
# ~ metadata/labeled... only the drifted label appears
# (remove the import block/label to finish; keep state consistent)
```

</details>
