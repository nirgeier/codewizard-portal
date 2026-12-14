# Modules

- A **module** is a reusable package of Terraform code with its own variables
  (inputs) and outputs.
- Local modules live in folders and are referenced with `source = "./path"`.
- Modules give your configuration a public API and hide implementation.
- This lab builds a `namespace` module and consumes it twice.

---

## What will we learn?

- Creating a local module: `variables.tf`, `main.tf`, `outputs.tf`
- Calling a module with `source` and passing arguments
- Reading `module.<name>.<output>` from the parent
- Why modules beat copy-paste for multi-environment setups

---

## Prerequisites

- Terraform installed; Labs 03 (variables) and 04 (outputs) are familiar

---

## 01. Module anatomy

```text
modules/namespace/
├── variables.tf    # inputs
├── main.tf         # resources
└── outputs.tf      # public API
```

```hcl
# modules/namespace/variables.tf
variable "name" {
  description = "Namespace name"
  type        = string
}

variable "labels" {
  description = "Extra labels"
  type        = map(string)
  default     = {}
}
```

---

## 02. Resources inside the module

```hcl
# modules/namespace/main.tf
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.32"
    }
  }
}

resource "kubernetes_namespace" "this" {
  metadata {
    name   = var.name
    labels = var.labels
  }
}
```

!!! note
    The module declares the provider it needs; the parent configuration
    configures the provider connection. We do the full Kubernetes setup in
    Lab 10 - for now this module is the structure lesson.


---

## 03. Publish outputs

```hcl
# modules/namespace/outputs.tf
output "name" {
  description = "The created namespace"
  value       = kubernetes_namespace.this.metadata[0].name
}
```

---

## 04. Consume the module

```hcl
# root main.tf
module "dev" {
  source = "./modules/namespace"

  name   = "codewizard-dev"
  labels = { team = "platform", env = "dev" }
}

module "prod" {
  source = "./modules/namespace"

  name   = "codewizard-prod"
  labels = { team = "platform", env = "prod" }
}

output "namespaces" {
  value = [module.dev.name, module.prod.name]
}
```

---

## Hands-on Tasks

#### 01. Build the namespace module

Create the three-file module structure with a `name` variable, a
`kubernetes_namespace` resource and a `name` output.

#### Scenario:
  ◦ The module must be structurally valid even before the cluster labs.
  ◦ `terraform validate` in the module directory passes.

**Hint:** `modules/namespace/{variables.tf,main.tf,outputs.tf}`, then
`cd modules/namespace && terraform init -backend=false && terraform validate`.

<details>
<summary>Solution</summary>

```sh
mkdir -p modules/namespace
```

`modules/namespace/variables.tf`:

```hcl
variable "name"   { type = string }
variable "labels" { type = map(string), default = {} }
```

`modules/namespace/main.tf`:

```hcl
terraform {
  required_providers {
    kubernetes = { source = "hashicorp/kubernetes", version = "~> 2.32" }
  }
}

resource "kubernetes_namespace" "this" {
  metadata {
    name   = var.name
    labels = var.labels
  }
}
```

`modules/namespace/outputs.tf`:

```hcl
output "name" {
  value = kubernetes_namespace.this.metadata[0].name
}
```

```sh
cd modules/namespace
terraform init -backend=false >/dev/null
terraform validate   # Success!
```

</details>

#### 02. Call the module twice from the root

Consume the module for `dev` and `prod` with different names and labels, and
publish both names through a root output.

#### Scenario:
  ◦ Two module calls, one module source.
  ◦ `terraform output namespaces` lists both namespaces after apply.

**Hint:** two `module` blocks; root output using `module.dev.name`.

<details>
<summary>Solution</summary>

Root `main.tf`:

```hcl
terraform {
  required_providers {
    kubernetes = { source = "hashicorp/kubernetes", version = "~> 2.32" }
  }
}

module "dev" {
  source = "./modules/namespace"
  name   = "codewizard-dev"
  labels = { team = "platform", env = "dev" }
}

module "prod" {
  source = "./modules/namespace"
  name   = "codewizard-prod"
  labels = { team = "platform", env = "prod" }
}

output "namespaces" {
  value = [module.dev.name, module.prod.name]
}
```

```sh
terraform init >/dev/null
terraform apply -auto-approve >/dev/null
terraform output namespaces
# [ "codewizard-dev", "codewizard-prod" ]
```

</details>

#### 03. Prove the abstraction: change the module, not the callers

Add a `team` label inside the module (derived from a new module variable with
a default) and show both callers pick it up without any edits.

#### Scenario:
  ◦ Adding `variable "team"` with a default inside the module changes both
    instances at once.
  ◦ Plan shows 2 in-place updates, no replaces.

**Hint:** new optional variable + label merge inside the resource.

<details>
<summary>Solution</summary>

Add to `modules/namespace/variables.tf`:

```hcl
variable "team" {
  type    = string
  default = "platform"
}
```

Change the resource labels in `modules/namespace/main.tf`:

```hcl
    labels = merge(var.labels, { team = var.team })
```

```sh
terraform plan
# Plan: 0 to add, 2 to change, 0 to destroy.
terraform apply -auto-approve >/dev/null
kubectl get namespaces -L team   # both namespaces carry the team label
```

</details>

#### 04. Inspect the module tree

Use the CLI to see how Terraform resolved the module structure.

#### Scenario:
  ◦ `terraform graph` or `terraform providers` shows the module relationship.
  ◦ State entries are prefixed with `module.dev.` / `module.prod.`.

**Hint:** `terraform state list | head`.

<details>
<summary>Solution</summary>

```sh
terraform state list
# module.dev.kubernetes_namespace.this
# module.prod.kubernetes_namespace.this

terraform graph | grep -c module
# > 0  (module nodes appear in the graph)
```

</details>