# Count & For-Each

- Two repetition patterns: **`count`** (index-based) and **`for_each`**
  (key-based).
- `count` is compact but fragile when items are removed from the middle.
- `for_each` keys resources stably by map key or set member - the safer
  default for named resources.
- Both work on any resource, including `null_resource` and Kubernetes
  resources.

---

## What will we learn?

- `count.index` and `var.list` patterns
- `for_each` over sets and maps, with stable keys
- The classic "removed from the middle" problem with `count`
- `terraform state mv` / planning implications of switching patterns

---

## Prerequisites

- Terraform installed; Lab 07 expressions are familiar

---

## 01. count - repeat by index

```hcl
variable "names" {
  type    = list(string)
  default = ["dev", "staging", "prod"]
}

resource "null_resource" "env" {
  count = length(var.names)

  triggers = {
    name = var.names[count.index]
  }
}
```

Address each instance: `null_resource.env[0]`, `null_resource.env[1]`, ...

---

## 02. for_each - repeat by key

```hcl
resource "null_resource" "env" {
  for_each = toset(var.names)

  triggers = {
    name = each.key
  }
}
```

Address instances by key: `null_resource.env["dev"]`.

---

## 03. The middle-removal problem

- With `count`, removing `"staging"` from the list shifts indexes: every
  resource after the hole is *replaced*, not kept.
- With `for_each`, keys are stable: removing a key destroys exactly that one
  instance.

!!! tip "Rule of thumb"
    Use `for_each` for anything with a name (namespaces, DNS records);
    `count` only for genuinely anonymous, ordered resources.


---

## 04. for_each over maps

```hcl
variable "envs" {
  type = map(object({
    replicas = number
  }))
  default = {
    dev     = { replicas = 1 }
    staging = { replicas = 2 }
  }
}

resource "null_resource" "env" {
  for_each = var.envs

  triggers = {
    replicas = each.value.replicas
  }
}
```

`each.key` / `each.value` inside the resource.

---

## 05. count in real life - conditionals, data sources, modules

The most common `count` use is not repetition at all, it is a switch:

```hcl
variable "create_bucket" {
  type    = bool
  default = false
}

resource "null_resource" "optional" {
  count = var.create_bucket ? 1 : 0
}
```

- `count = 0` means "the block exists in code but creates nothing".
- Reference instances with an index: `null_resource.optional[0].id`.
- To read "zero or one" results safely, use `one()` with a splat:

```hcl
output "optional_id" {
  value = one(null_resource.optional[*].id)
}
```

`one()` returns the single element, or `null` when the list is empty - no
index-out-of-range error.

`count` also works on `data` blocks and `module` blocks:

```hcl
module "env" {
  count  = length(var.names)
  source = "./modules/env"
  name   = var.names[count.index]
}
```

!!! warning "count must be known at plan time"
    The `count` expression cannot depend on values that are only known after
    apply (for example an ID created by another resource). Terraform needs the
    number of instances before it plans anything.

---

## 06. for_each - the rules

- `for_each` accepts a **map** or a **set of strings**. A list is rejected -
  convert it with `toset()` or build a map.
- Keys must be known at plan time, same restriction as `count`.
- You cannot use `count` and `for_each` in the same block.
- Sensitive values cannot be used as `for_each` keys.
- For a set, `each.key` and `each.value` are the same string. For a map,
  `each.key` is the map key and `each.value` is its value.
- `for_each` also works on `module` blocks: `module "env" { for_each = ... }`.

!!! danger "Sets silently drop duplicates"
    `toset(["dev", "dev", "prod"])` has two elements, not three - a set is
    unique by definition. If your list can contain duplicates, build a map
    with explicit keys instead.

```hcl
locals {
  unique_envs = { for idx, name in var.names : "${name}-${idx}" => name }
}
```

---

## 07. Building the collection with for expressions

`for` expressions turn any list into exactly the shape `for_each` wants:

```hcl
variable "names" { default = ["dev", "staging", "prod"] }

locals {
  # name => replicas
  replicas = { for name in var.names : name => 1 }

  # name => position in the list
  indexed = { for idx, name in var.names : name => idx }

  # pair two lists positionally
  pairs = zipmap(var.names, [1, 2, 5])
}
```

```sh
terraform console
> local.pairs
{ "dev" = 1, "prod" = 5, "staging" = 2 }
```

This keeps the resource block boring: `for_each = local.pairs` and
`each.value` carries whatever structure you built.

---

## 08. Migrating from count to for_each without destroying everything

Switching patterns changes every instance address, so a naive plan wants to
destroy and recreate everything. Move the existing objects in state instead:

```sh
terraform state list
# null_resource.env[0]
# null_resource.env[1]
# null_resource.env[2]

terraform state mv 'null_resource.env[0]' 'null_resource.env["dev"]'
terraform state mv 'null_resource.env[1]' 'null_resource.env["staging"]'
terraform state mv 'null_resource.env[2]' 'null_resource.env["prod"]'
```

Or declare the moves in code with `moved` blocks - plan reports
`has moved to` and zero changes, and you can delete the blocks after apply:

```hcl
moved {
  from = null_resource.env[0]
  to   = null_resource.env["dev"]
}
```

!!! tip "Plan is the referee"
    After the move, `terraform plan` must say **0 to add, 0 to change, 0 to
    destroy**. If it still proposes replacements, the addresses do not match -
    check `terraform state list` again.

---

## 09. Patterns and pitfalls
- **The middle-removal problem** is why `for_each` exists: with `count`,
  removing item 1 of 3 shifts indexes 2→1, so Terraform wants to replace
  everything after the gap.
- `for_each` keys are stable: removing a key removes exactly that resource.
- Rule of thumb: use `count` for ordered, homogeneous lists; use `for_each`
  for maps and anything addressed by name.

```hcl
# stable: keys survive removal of other entries
resource "null_resource" "server" {
  for_each = toset(["web", "db", "cache"])
  triggers = { name = each.key }
}
```

- `toset()` converts a list to a set (unique, unordered) for `for_each`.
- `each.key` / `each.value` are only available inside `for_each` resources.

---

## Hands-on Tasks

#### 01. Create three instances with count

Use `count` + `count.index` to create one `null_resource` per environment
name from a list variable.

#### Scenario:
  ◦ List `["dev", "staging", "prod"]` → three resources.
  ◦ `terraform state list` shows `[0]`, `[1]`, `[2]`.

!!! tip "Hint"
    `count = length(var.names)`, `triggers = { name = var.names[count.index] }`.

<details>
<summary>Solution</summary>

```hcl
variable "names" {
  type    = list(string)
  default = ["dev", "staging", "prod"]
}

resource "null_resource" "env" {
  count = length(var.names)
  triggers = { name = var.names[count.index] }
}
```

```sh
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
terraform state list
# null_resource.env[0]
# null_resource.env[1]
# null_resource.env[2]
```

</details>

#### 02. Recreate the same three with for_each

Rewrite task 01 with `for_each = toset(...)` and compare the addresses.

#### Scenario:
  ◦ Keys are the names themselves, not indexes.
  ◦ `state list` shows `["dev"]`, `["staging"]`, `["prod"]`.

!!! tip "Hint"
    `for_each = toset(var.names)`, use `each.key`.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "env2" {
  for_each = toset(var.names)
  triggers = { name = each.key }
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform state list | grep env2
# null_resource.env2["dev"]
# null_resource.env2["prod"]
# null_resource.env2["staging"]
```

</details>

#### 03. Demonstrate the middle-removal problem

With the `count` version, remove `"staging"` from the list and observe that
two resources are replaced. Then show `for_each` destroys exactly one.

#### Scenario:
  ◦ Plan with the shortened list: count shows 1 destroy + 1 replace pattern.
  ◦ for_each shows exactly 1 destroy, nothing else.

!!! tip "Hint"
    edit the default list (or pass `-var`), run `terraform plan`, read the actions.

<details>
<summary>Solution</summary>

```sh
# count version - "staging" removed from the middle:
terraform plan -var='names=["dev","prod"]'
# Plan: 0 to add, 0 to change, 1 to destroy, 1 to replace.
#   # null_resource.env[1] must be replaced   <- staging gone, prod shifted!

# for_each version - same removal:
terraform plan -var='names=["dev","prod"]' -target=null_resource.env2 2>/dev/null || true
# With for_each only null_resource.env2["staging"] is destroyed.
```

</details>

#### 04. Map of objects with for_each

Create resources from a `map(object)` where each instance reads a different
`replicas` value from `each.value`.

#### Scenario:
  ◦ Two envs with different replica counts, both from one resource block.
  ◦ `each.value.replicas` differs per instance.

!!! tip "Hint"
    `for_each = var.envs`, `triggers = { replicas = each.value.replicas }`.

<details>
<summary>Solution</summary>

```hcl
variable "envs" {
  type = map(object({ replicas = number }))
  default = {
    dev     = { replicas = 1 }
    staging = { replicas = 2 }
    prod    = { replicas = 5 }
  }
}

resource "null_resource" "scaled" {
  for_each = var.envs
  triggers = { replicas = each.value.replicas }
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform show | grep -A2 'replicas'
# "replicas" = "1"  (dev)
# "replicas" = "2"  (staging)
# "replicas" = "5"  (prod)
```

</details>

#### 05. Watch the middle-removal problem happen

Create three resources with `count`, remove the *middle* entry, and read
the plan: Terraform proposes replacing the resources after the gap.

#### Scenario:
  ◦ Plan after removal shows destroys/replacements, not one clean remove.
  ◦ You can explain why (indexes shift).

!!! tip "Hint"
    `count = 3` with `triggers = { i = count.index }`, then drop the
    middle element from the list.

<details>
<summary>Solution</summary>

```hcl
variable "items" {
  type    = list(string)
  default = ["a", "b", "c"]
}

resource "null_resource" "item" {
  count  = length(var.items)
  triggers = { i = count.index, name = var.items[count.index] }
}
```

```sh
terraform apply -auto-approve >/dev/null
# edit default to ["a", "c"]  (remove the middle)
terraform plan | grep -c "must be replaced"
# > 0  - the resources after the gap are replaced
```

</details>

#### 06. Convert the same list to for_each and remove cleanly

Rewrite the previous configuration with `for_each = toset(...)`; removing
an entry now destroys exactly one resource.

#### Scenario:
  ◠ Plan after removal: "1 to destroy", nothing replaced.
  ◦ `each.key` names the resource.

!!! tip "Hint"
    `for_each = toset(var.items)` and `triggers = { name = each.key }`.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "item" {
  for_each = toset(var.items)
  triggers = { name = each.key }
}
```

```sh
terraform apply -auto-approve >/dev/null
# edit default to ["a", "c"] again
terraform plan | tail -3
# Plan: 0 to add, 0 to change, 1 to destroy.
terraform destroy -auto-approve >/dev/null
```

</details>

#### 07. Build a map with a for-expression and iterate it

Produce a `map(string)` with a for-expression and drive `for_each` from
it - names become stable keys.

#### Scenario:
  ◦ The for-expression builds `{ name => value }` pairs.
  ◦ `for_each` over the map creates one resource per pair.

!!! tip "Hint"
    `{for n in var.items : n => "${n}-cfg"}`.

<details>
<summary>Solution</summary>

```hcl
locals {
  configs = { for n in ["web", "db"] : n => "${n}-cfg" }
}

resource "null_resource" "cfg" {
  for_each = local.configs
  triggers = { value = each.value }
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform state list
# null_resource.cfg["db"]
# null_resource.cfg["web"]
terraform destroy -auto-approve >/dev/null
```

</details>
