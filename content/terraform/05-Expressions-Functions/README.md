# Expressions & Functions

- Everything in Terraform is an **expression**; values combine with functions.
- Built-in functions cover strings, numbers, collections, encoding and files.
- `templatefile()` renders templates with your values - the standard way to
  generate manifests, kubeconfigs and scripts.
- Conditionals (`condition ? true : false`) and `can()`/`try()` make
  configurations adaptive.

---

## What will we learn?

- The function families you use daily: string, numeric, collection, filesystem
- `templatefile()` for generating files from templates
- Conditional expressions and `try()` / `can()` for safe evaluation
- Where expressions may appear (arguments, blocks, counts...)

---

## Prerequisites

- Terraform installed; Labs 01-03 are familiar

---

## 01. Everyday functions

```hcl
locals {
  name        = "codewizard"
  upper_name  = upper(local.name)              # CODEWIZARD
  title_name  = title(local.name)              # Codewizard
  padded      = format("%-10s|", local.name)   # codewizard |
  joined      = join("-", ["tf", "labs", "2026"])
  split_rev   = element(split("-", joined), 1) # labs
  length_ok   = length(local.name) > 5
}
```

---

## 02. templatefile - generation as code

`config.tpl`:

```text
apiVersion: v1
kind: Namespace
metadata:
  name: ${namespace}
  labels:
    team: ${team}
```

`main.tf`:

```hcl
resource "local_file" "ns_manifest" {
  content  = templatefile("${path.module}/config.tpl", {
    namespace = "codewizard"
    team      = "platform"
  })
  filename = "${path.module}/generated/ns.yaml"
}
```

---

## 03. Conditionals and safe evaluation

```hcl
env        = var.env
is_prod    = var.env == "prod"
replicas   = is_prod ? 5 : 1
safe_index = can(tolist(var.m)) ? var.m[0] : null
```

`try()` evaluates alternatives until one works:

```hcl
value = try(var.nested.deep.value, "fallback")
```

---

## 04. Collection manipulation

```hcl
locals {
  names    = ["a", "b", "c"]
  merged   = merge({ a = 1 }, { b = 2 })
  filtered = [for n in local.names : upper(n) if n != "b"]
  zip      = zipmap(["x", "y"], [1, 2])
}
```

---

## Hands-on Tasks

#### 01. Format strings with functions

Use at least four string functions (`upper`, `title`, `format`, `join`) to
build a label string from variables.

#### Scenario:
  ◦ Produce `Team:Platform / Env:PROD / 2026` from three inputs.
  ◦ The result must be a single `locals` value.

**Hint:** `format("Team:%s / Env:%s / %s", title(var.team), upper(var.env), var.year)`.

<details>
<summary>Solution</summary>

```hcl
variable "team" { default = "platform" }
variable "env"  { default = "prod" }
variable "year" { default = 2026 }

locals {
  label = format("Team:%s / Env:%s / %s", title(var.team), upper(var.env), var.year)
}

output "label" { value = local.label }
```

```sh
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
terraform output -raw label
# Team:Platform / Env:PROD / 2026
```

</details>

#### 02. Generate a Kubernetes manifest with templatefile

Render a Namespace manifest from a template and write it with the `local_file`
provider.

#### Scenario:
  ◦ The template takes `namespace` and `team` variables.
  ◦ The generated file must be valid YAML with those values.

**Hint:** `local_file` provider + `templatefile()` + a `.tpl` file.

<details>
<summary>Solution</summary>

```hcl
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}

resource "local_file" "ns" {
  filename = "${path.module}/generated/ns.yaml"
  content  = templatefile("${path.module}/ns.tpl", {
    namespace = "codewizard"
    team      = "platform"
  })
}
```

`ns.tpl`:

```text
apiVersion: v1
kind: Namespace
metadata:
  name: ${namespace}
  labels:
    team: ${team}
```

```sh
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
cat generated/ns.yaml
```

</details>

#### 03. Build an adaptive replica count

Given an `env` variable, compute `replicas` with a conditional expression:
5 in prod, 1 otherwise - and prove both branches.

#### Scenario:
  ◦ `replicas = var.env == "prod" ? 5 : 1`.
  ◦ Running with two different `-var` values shows both results.

**Hint:** ternary in a `locals` block; output it.

<details>
<summary>Solution</summary>

```hcl
variable "env" { type = string, default = "dev" }

locals {
  replicas = var.env == "prod" ? 5 : 1
}

output "replicas" { value = local.replicas }
```

```sh
terraform plan -var="env=prod" 2>&1 | grep replicas   # 5
terraform plan -var="env=dev"  2>&1 | grep replicas   # 1
```

</details>

#### 04. Transform a list with a for-expression

Take a list of service names and produce a map of `<name>-svc` endpoints
using `zipmap` + a `for` expression.

#### Scenario:
  ◦ Input: `["api", "web", "worker"]`.
  ◦ Output map: `{ api = "api.internal", web = "web.internal", ... }`.

**Hint:** `{ for s in var.services : "${s}-svc" => "${s}.internal" }`.

<details>
<summary>Solution</summary>

```hcl
variable "services" {
  type    = list(string)
  default = ["api", "web", "worker"]
}

locals {
  endpoints = { for s in var.services : "${s}-svc" => "${s}.internal" }
}

output "endpoints" { value = local.endpoints }
```

```sh
terraform apply -auto-approve >/dev/null
terraform output endpoints
# {
#   "api-svc"  = "api.internal"
#   "web-svc"  = "web.internal"
#   "worker-svc" = "worker.internal"
# }
```

</details>

#### 05. Fail safely with try/can

Evaluate an expression that may not exist (a missing map key) and fall back
to a default instead of crashing the plan.

#### Scenario:
  ◦ `var.config["missing"]` would abort the plan.
  ◦ `try(..., "default")` or `can(...)` keeps it alive.

**Hint:** `try(var.config["missing"], "default")`.

<details>
<summary>Solution</summary>

```hcl
variable "config" {
  type    = map(string)
  default = { team = "platform" }
}

locals {
  safe    = try(var.config["missing"], "default-value")
  present = can(var.config["team"])
}

output "safe"    { value = local.safe }
output "present" { value = local.present }
```

```sh
terraform apply -auto-approve >/dev/null
terraform output safe     # "default-value"
terraform output present  # true
```

</details>