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

- Terraform installed; Labs 05 (variables) and 06 (outputs) are familiar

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
    Lab 26 - for now this module is the structure lesson.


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

## 05. Addressing module instances

```mermaid
flowchart TD
    Root["root module"] --> Dev["module.dev"]
    Root --> Prod["module.prod"]
    Dev --> R1["kubernetes_namespace.this"]
    Prod --> R2["kubernetes_namespace.this"]
    R1 --> P["provider kubernetes (configured once in the root)"]
    R2 --> P
```

- Every object inside a module is addressed with the prefix:
  `module.dev.kubernetes_namespace.this`.
- Modules support `count` and `for_each` too - then the address includes the
  key: `module.env["dev"].name`.
- `terraform state list` is the quickest way to see the real addresses.

```hcl
module "env" {
  for_each = toset(["dev", "prod"])
  source   = "./modules/namespace"
  name     = "codewizard-${each.key}"
}

output "env_names" {
  value = { for k, m in module.env : k => m.name }
}
```

---

## 06. What a module can and cannot see

- A child module sees **only its own variables** - it cannot read the
  parent's `var.foo`, locals or resources directly. Everything it needs is
  an input.
- Outputs are the only way back up: `module.<name>.<output>`.
- Provider *configuration* stays in the root (or is passed explicitly):

```hcl
# root
provider "kubernetes" {
  config_path = "~/.kube/config"
}

provider "kubernetes" {
  alias       = "dev"
  config_path = "~/.kube/dev-config"
}

# passing an aliased provider into a module
module "dev" {
  source    = "./modules/namespace"
  providers = { kubernetes = kubernetes.dev }
}
```

Inside the module you only declare requirements:

```hcl
terraform {
  required_providers {
    kubernetes = { source = "hashicorp/kubernetes", version = "~> 2.32" }
  }
}
```

!!! warning "Module sources are not all equal"
    `source = "./modules/namespace"` is a local path - no version.
    Registry modules (`registry.terraform.io/hashicorp/consul/aws`) take a
    `version` argument; git sources pin a ref in the URL:
    `git::https://github.com/org/repo.git?ref=v1.2.0`.

---

## 07. Module conventions that scale

- **One purpose per module** - a namespace module, not a "platform module".
- **Document inputs and outputs** - every variable gets `description` and
  `type`; every output gets `description`.
- **Pin provider versions inside the module** (`~>`), let the root lock
  them in `.terraform.lock.hcl`.
- **Do not put `provider` blocks inside a shared module** - the caller
  decides credentials and clusters.
- **Expose what callers need** - outputs are your public API; renaming one
  breaks callers.
- Run `terraform fmt -recursive` and `terraform validate` before sharing.

---

## 08. Debugging modules

```sh
terraform init        # installs modules listed in .terraform/modules
terraform get -update # re-fetch module sources after edits to source
terraform providers  # shows inheritance: provider <- module path
```

Common errors and their real cause:

| Error | Usually means |
|---|---|
| `Unsupported argument` | you passed an argument the module has no variable for |
| `Module not installed` | `terraform init` has not run since the module was added |
| `Reference to undeclared output` | the output name does not exist in the child module |
| `Provider configuration not present` | the root must configure the provider the module requires |

!!! tip "Validate before the cluster exists"
    `terraform init -backend=false && terraform validate` inside the module
    directory checks structure without any credentials - that is exactly
    what task 01 does.

---

## 09. Module composition: wiring modules together
Modules compose by passing outputs of one into inputs of another:

```hcl
module "network" {
  source = "./modules/network"
  cidr   = "10.0.0.0/16"
}

module "app" {
  source     = "./modules/app"
  subnet_id  = module.network.subnet_id   # output of the first module
  app_name   = "shop"
}
```

- A module call is just another address: `module.app.output_name`.
- Outputs of a nested module must be re-exported by the parent module to
  be visible to the caller (module outputs are not transitive).
- Calling the same module several times with different inputs is the
  cheapest form of reuse - no duplication, independent state per call.

```hcl
module "web"  { source = "./modules/server"; name = "web" }
module "worker" { source = "./modules/server"; name = "worker" }

output "web_ip" { value = module.web.ip }
```

---

## Hands-on Tasks

#### 01. Build the namespace module

Create the three-file module structure with a `name` variable, a
`kubernetes_namespace` resource and a `name` output.

#### Scenario:
  ◦ The module must be structurally valid even before the cluster labs.
  ◦ `terraform validate` in the module directory passes.

!!! tip "Hint"
    `modules/namespace/{variables.tf,main.tf,outputs.tf}`, then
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

!!! tip "Hint"
    two `module` blocks; root output using `module.dev.name`.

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

!!! tip "Hint"
    new optional variable + label merge inside the resource.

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

!!! tip "Hint"
    `terraform state list | head`.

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

#### 05. Call the same module twice with different inputs

Build a tiny local module and instantiate it twice with different `name`
inputs; both instances must appear in state under their own addresses.

#### Scenario:
  ◦ Two `module.` addresses in `terraform state list`.
  ◦ Each instance carries its own input.

!!! tip "Hint"
    `modules/server/main.tf` with a `name` variable and an output.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/11-mod/modules/server && cd ~/tf/11-mod
cat > modules/server/main.tf <<'EOF'
variable "name" { type = string }

resource "null_resource" "this" {
  triggers = { name = var.name }
}

output "id" { value = null_resource.this.id }
EOF
cat > main.tf <<'EOF'
module "web" {
  source = "./modules/server"
  name   = "web"
}

module "worker" {
  source = "./modules/server"
  name   = "worker"
}
EOF
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
terraform state list | grep module
# module.web.null_resource.this
# module.worker.null_resource.this
terraform destroy -auto-approve >/dev/null
```

</details>

#### 06. Wire one module's output into another's input

Pass `module.a` output into `module.b` input and prove the dependency
graph connects them (b waits for a).

#### Scenario:
  ◦ `terraform graph` (or plan ordering) shows a -> b.
  ◦ Apply succeeds with the chained value.

!!! tip "Hint"
    module b declares `variable "from_a"` used in a trigger.

<details>
<summary>Solution</summary>

```hcl
module "a" {
  source = "./modules/server"
  name   = "producer"
}

module "b" {
  source = "./modules/server"
  name   = module.a.id      # chained: b depends on a
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform state list
terraform graph | grep -c "module.a"   # a appears in the graph
terraform destroy -auto-approve >/dev/null
```

</details>

#### 07. Re-export a nested module output

Expose a value that lives two levels deep: the child module outputs it,
the parent module re-exports it, the root reads it.

#### Scenario:
  ◦ Root `terraform output` shows the re-exported value.
  ◦ Reading `module.child.module.grandchild.x` directly also works but is
    discouraged - re-export is the clean contract.

!!! tip "Hint"
    parent `output "leaf" { value = module.grandchild.leaf }`.

<details>
<summary>Solution</summary>

```hcl
# modules/mid/main.tf
module "leaf_mod" {
  source = "./leaf"
}

output "leaf" {
  value = module.leaf_mod.leaf
}
```

```hcl
# root main.tf
module "mid" {
  source = "./modules/mid"
}

output "leaf" {
  value = module.mid.leaf
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform output leaf
```

</details>
