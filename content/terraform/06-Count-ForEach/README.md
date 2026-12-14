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

- Terraform installed; Lab 05 expressions are familiar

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

## Hands-on Tasks

#### 01. Create three instances with count

Use `count` + `count.index` to create one `null_resource` per environment
name from a list variable.

#### Scenario:
  ◦ List `["dev", "staging", "prod"]` → three resources.
  ◦ `terraform state list` shows `[0]`, `[1]`, `[2]`.

**Hint:** `count = length(var.names)`, `triggers = { name = var.names[count.index] }`.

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

**Hint:** `for_each = toset(var.names)`, use `each.key`.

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

**Hint:** edit the default list (or pass `-var`), run `terraform plan`, read the actions.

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

**Hint:** `for_each = var.envs`, `triggers = { replicas = each.value.replicas }`.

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