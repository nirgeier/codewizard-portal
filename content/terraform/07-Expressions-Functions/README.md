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

- Terraform installed; Labs 03-06 are familiar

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

## 05. Heredocs and encoding functions

```hcl
locals {
  manifest = <<-EOT
    apiVersion: v1
    kind: ConfigMap
    metadata:
      name: ${local.name}
    data:
      env: ${var.env}
  EOT

  as_json = jsonencode({ name = local.name, env = var.env })
  as_yaml = yamlencode({ name = local.name, env = var.env })
}
```

- `<<-EOT` strips the common leading indentation of the block.
- `jsonencode` / `yamlencode` are the safe way to build Kubernetes
  manifests - quoting and escaping are handled for you.

---

## 06. More function families

| Family | Examples | Use for |
|---|---|---|
| Collection | `flatten([[1, 2], [3]])` -> `[1, 2, 3]`, `distinct`, `sort`, `keys`, `values`, `lookup` | reshaping data |
| Encoding | `jsonencode`, `yamlencode`, `base64encode`, `base64decode` | manifests, Secrets |
| Filesystem | `file("${path.module}/x")`, `fileexists(...)`, `abspath`, `pathexpand("~/x")` | reading files |
| Type conversion | `tostring`, `tonumber`, `tolist`, `toset`, `tomap` | normalizing inputs |
| Hash | `md5`, `sha256`, `base64sha256` | change detection, triggers |
| Regex | `replace("a-b-c", "-", "/")` -> `a/b/c`, `regexall("[a-z]+", "ab 12 cd")` -> `["ab", "cd"]` | parsing strings |

Full reference: <https://developer.hashicorp.com/terraform/language/functions>

---

## 07. Splat expressions and `for` grouping

```hcl
# splat: attribute access across a list (same as a for-expression)
ids = [for i in aws_instance.web : i.id]   # explicit form
ids = aws_instance.web[*].id               # splat shorthand

# for-expression with grouping: ... collects into a map of lists
by_team = { for m in var.members : m.team => m.name... }
```

Use `terraform console` to experiment with any expression against real
values before committing it to a file:

```sh
terraform console
> upper("tf")
"TF"
```

---

## 08. templatefile: rendering files from templates
`templatefile(path, vars)` renders a file whose text uses the same
`"${...}"` / `"%{...}"` syntax as strings, with a map of variables:

```hcl
# templates/inventory.tmpl
%{ for name in servers }
${name} runs ${upper(name)}
%{ endfor }
```

```hcl
output "inventory" {
  value = templatefile("${path.module}/templates/inventory.tmpl", {
    servers = ["web-1", "web-2"]
  })
}
```

- `path.module` is the directory of the current module - templates ship
  with the module, not with the caller.
- `fileset(path, "*.cfg")` lists files matching a glob - pair it with
  `for_each` to render one file per config.
- `templatefile` is the standard way to generate kubeconfigs, nginx
  vhosts, and CI files from Terraform data.

---

## Hands-on Tasks

#### 01. Format strings with functions

Use at least four string functions (`upper`, `title`, `format`, `join`) to
build a label string from variables.

#### Scenario:
  ◦ Produce `Team:Platform / Env:PROD / 2026` from three inputs.
  ◦ The result must be a single `locals` value.

!!! tip "Hint"
    `format("Team:%s / Env:%s / %s", title(var.team), upper(var.env), var.year)`.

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

!!! tip "Hint"
    `local_file` provider + `templatefile()` + a `.tpl` file.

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

!!! tip "Hint"
    ternary in a `locals` block; output it.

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

!!! tip "Hint"
    `{ for s in var.services : "${s}-svc" => "${s}.internal" }`.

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

!!! tip "Hint"
    `try(var.config["missing"], "default")`.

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

#### 06. Render a file with templatefile

Write a small template and render it with `templatefile`, passing a list
and a string.

#### Scenario:
  ◦ The rendered output contains one line per list item.
  ◦ The string variable is interpolated correctly.

!!! tip "Hint"
    create `templates/msg.tmpl` next to main.tf.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/07-tpl/templates && cd ~/tf/07-tpl
cat > templates/msg.tmpl <<'EOF'
%{ for h in hosts }
provision ${h} as ${role}
%{ endfor }
EOF
cat > main.tf <<'EOF'
output "msg" {
  value = templatefile("${path.module}/templates/msg.tmpl", {
    hosts = ["a", "b"]
    role  = "worker"
  })
}
EOF
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
terraform output -raw msg
# provision a as worker
# provision b as worker
```

</details>

#### 07. Handle missing keys with try() and lookup()

Evaluate an expression that may fail (missing map key) and recover
gracefully instead of erroring.

#### Scenario:
  ◦ `lookup` returns a default for a missing key.
  ◦ `try` catches the error expression and falls back.

!!! tip "Hint"
    `lookup(map, key, default)` and `try(expr, fallback)`.

<details>
<summary>Solution</summary>

```sh
terraform console
> lookup({ env = "dev" }, "missing", "default")   # "default"
> try(jsondecode("not json"), "parse failed")     # "parse failed"
> jsondecode("{\"a\": 1}")["a"]                   # 1
> exit
```

</details>

#### 08. Flatten and merge maps in one expression

Combine two maps and produce a sorted key list - the shape used when
merging default and user-supplied provider configuration.

#### Scenario:
  ◦ `merge` overlays the second map on the first.
  ◦ `sort(keys(...))` gives a deterministic list.

!!! tip "Hint"
    build both maps inline in the console.

<details>
<summary>Solution</summary>

```sh
terraform console
> merge({ a = 1, b = 2 }, { b = 3 })              # { a = 1, b = 3 }
> sort(keys(merge({ a = 1, b = 2 }, { b = 3 })))  # ["a", "b"]
> exit
```

</details>
