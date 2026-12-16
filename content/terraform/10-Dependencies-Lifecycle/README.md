# Dependencies & Lifecycle

- Terraform builds a **dependency graph** from attribute references - order
  of execution is inferred, not written.
- When no reference exists, `depends_on` declares an explicit dependency.
- The `lifecycle` block controls the hard cases: `prevent_destroy`,
  `ignore_changes`, `create_before_destroy`, `replace_triggered_by`.
- Understanding these two mechanisms is what separates fragile
  configurations from robust ones.

---

## What will we learn?

- Implicit dependencies (attribute references) vs `depends_on`
- `prevent_destroy` as a safety rail
- `ignore_changes` for fields managed out-of-band
- `create_before_destroy` for zero-downtime replacement
- `replace_triggered_by` for conditional replacement

---

## Prerequisites

- Labs 03 and 08 completed (null_resource and repetition)

---

## 01. Implicit dependencies

```hcl
resource "null_resource" "parent" {
  triggers = { id = "parent" }
}

resource "null_resource" "child" {
  triggers = {
    parent_id = null_resource.parent.id   # <- implicit dependency
  }
}
```

Terraform destroys `child` before `parent`, and creates `parent` first.

---

## 02. depends_on - when there is no reference

```hcl
resource "null_resource" "slow_setup" {
  provisioner "local-exec" {
    command = "sleep 2 && echo setup-done"
  }
}

resource "null_resource" "dependent" {
  depends_on = [null_resource.slow_setup]

  provisioner "local-exec" {
    command = "echo this runs strictly after slow_setup"
  }
}
```

!!! tip "Prefer references over depends_on"
    Prefer real attribute references. `depends_on` is for cases where the
    dependency is real but invisible to the graph (e.g. an external process).

---

## 03. lifecycle rules

```hcl
resource "null_resource" "guarded" {
  triggers = { id = "precious" }

  lifecycle {
    prevent_destroy = true          # apply/destroy refuses to remove it
    ignore_changes  = [triggers]    # never plan changes to triggers
  }
}
```

| Rule | Effect |
|---|---|
| `prevent_destroy` | destroy is rejected while the flag is true |
| `ignore_changes` | listed attributes never trigger a plan change |
| `create_before_destroy` | new instance created before old is removed |
| `replace_triggered_by` | replace when a referenced object changes |

---

## 04. create_before_destroy

```hcl
resource "null_resource" "blue_green" {
  triggers = { color = "blue" }

  lifecycle {
    create_before_destroy = true
  }
}
```

On replacement: green is created, then blue is destroyed - the resource is
never absent.

---

## 05. The dependency graph

Every reference becomes an edge in a directed acyclic graph (DAG). Terraform
walks it in parallel waves - by default up to 10 nodes at once
(`-parallelism`).

```mermaid
flowchart TD
    V["variable names"] --> R1["null_resource.env (count)"]
    N["data kubernetes_namespace.app"] --> R3["null_resource.consumer"]
    R1 --> O["output env_ids"]
    D["depends_on"] -. "explicit edge" .-> R3
```

Inspect the real graph with:

```sh
terraform graph          # Graphviz DOT on stdout
terraform graph | dot -Tsvg > graph.svg
```

!!! tip "No cycles"
    A cycle (A needs B, B needs A) is a hard error: Terraform refuses to
    plan. The fix is usually to split one resource into two or move a value
    into a variable.

---

## 06. replace_triggered_by

`create_before_destroy` controls *how* a replacement happens;
`replace_triggered_by` controls *when*:

```hcl
resource "terraform_data" "config" {
  input = file("${path.module}/app.yaml")
}

resource "null_resource" "app" {
  triggers = { config_hash = terraform_data.config.id }

  lifecycle {
    replace_triggered_by = [terraform_data.config]
  }
}
```

When `app.yaml` changes, `terraform_data.config` is replaced and `app` is
forced to replace even though its own triggers did not change. The referenced
object must be able to change on its own - it takes resource addresses, not
arbitrary expressions.

---

## 07. Preconditions and postconditions

The lifecycle block also holds assertion logic that fails early with your own
message instead of a cryptic provider error:

```hcl
variable "enabled" {
  type    = bool
  default = true
}

resource "null_resource" "validated" {
  triggers = { v = "1" }

  lifecycle {
    precondition {
      condition     = var.enabled
      error_message = "Set enabled = true first."
    }

    postcondition {
      condition     = self.id != ""
      error_message = "The resource was created without an id."
    }
  }
}
```

- `precondition` runs before the resource is created (can reference
  variables, data sources, other resources).
- `postcondition` runs after - it can use `self` to inspect the result.

!!! note "One lifecycle block per resource"
    `precondition` / `postcondition` live *inside* the same `lifecycle`
    block as `prevent_destroy`, `ignore_changes`, etc. You cannot write two
    `lifecycle` blocks in one resource.

---

## 08. Pitfalls that bite in practice

- **`ignore_changes` does not freeze refresh**: Terraform still updates
  state from the real object; it only ignores *configuration* changes.
- **`prevent_destroy` is not a backup**: `terraform state rm` removes the
  resource from state without asking, and the guard only protects
  destroy/replace plans.
- **`create_before_destroy` needs capacity for two**: same-name resources
  (DNS records, fixed ports) fail while both copies exist. Plan for a unique
  name per instance.
- **`depends_on` affects the whole resource**: it delays creation *and*
  reorders destruction of every instance.
- **Provisioners are outside the graph's guarantees**: a failed `local-exec`
  taints the resource; `depends_on` still orders it, but nothing retries it.

!!! tip "terraform_data over null_resource"
    Since Terraform 1.4, `terraform_data` is built in - no provider to
    download - and it supports `triggers_replace` plus the full lifecycle
    block. Prefer it for experiments; `null_resource` needs the `null`
    provider.

---

## 09. create_before_destroy, prevent_destroy and ignore_changes
The `lifecycle` block tunes *how* Terraform replaces and protects
resources:

```hcl
resource "null_resource" "api" {
  triggers = { version = var.version }

  lifecycle {
    create_before_destroy = true   # new resource first, old removed after
    prevent_destroy       = true   # destroy attempts error out
    ignore_changes        = [triggers]  # config changes do not force replace
  }
}
```

- `create_before_destroy` - zero-downtime replacement for single-instance
  services (the replacement gets a temporary name).
- `prevent_destroy` - a seatbelt for stateful resources: `terraform destroy`
  refuses to touch it.
- `ignore_changes` - drift-tolerant fields: values managed outside
  Terraform (autoscaler replicas, manual tags).

!!! warning
    `prevent_destroy` only guards `destroy`. It does not stop a replacement
    triggered by config changes - pair it with `ignore_changes` when both
    matter.

---

## Hands-on Tasks

#### 01. Observe implicit ordering

Create a parent/child `null_resource` pair linked by an attribute reference,
and confirm the destroy order from the plan output.

#### Scenario:
  ◦ `terraform plan` lists the child before the parent when destroying.
  ◦ No `depends_on` was used - the graph inferred everything.

!!! tip "Hint"
    `terraform destroy -plan`? Simply read `terraform plan` after
    editing a trigger, or run destroy verbosely.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "parent" {
  triggers = { id = "parent" }
}

resource "null_resource" "child" {
  triggers = { parent_id = null_resource.parent.id }
}
```

```sh
terraform init >/dev/null && terraform apply -auto-approve >/dev/null

terraform plan -destroy | grep -E "null_resource"
#   # null_resource.child must be destroyed
#   # null_resource.parent must be destroyed
# (child first - dependents go before their dependencies)
```

</details>

#### 02. Order with depends_on

Two `null_resource`s where the second must run strictly after the first,
with **no** attribute reference between them.

#### Scenario:
  ◦ `slow_setup` sleeps 2s; `dependent` prints after it.
  ◦ Apply output shows setup-done BEFORE the dependent message.

!!! tip "Hint"
    `depends_on = [null_resource.slow_setup]` + local-exec provisioners.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "slow_setup" {
  provisioner "local-exec" {
    command = "sleep 2 && echo setup-done"
  }
}

resource "null_resource" "dependent" {
  depends_on = [null_resource.slow_setup]

  provisioner "local-exec" {
    command = "echo dependent-ran-after"
  }
}
```

```sh
terraform apply -auto-approve
# null_resource.slow_setup: Provisioning with 'local-exec'...
# setup-done
# null_resource.dependent: Provisioning with 'local-exec'...
# dependent-ran-after
```

</details>

#### 03. Guard a resource with prevent_destroy

Mark a resource `prevent_destroy = true` and show that both apply-replace
and destroy are rejected.

#### Scenario:
  ◦ `terraform destroy` fails with "denied because of the prevent_destroy
    lifecycle flag".
  ◦ After removing the flag, destroy succeeds.

!!! tip "Hint"
    `terraform destroy` → read the error → remove the flag → destroy.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "precious" {
  triggers = { id = "precious" }

  lifecycle {
    prevent_destroy = true
  }
}
```

```sh
terraform apply -auto-approve >/dev/null

terraform destroy -auto-approve
# Error: Resource null_resource.precious has prevent_destroy = true in
# its lifecycle block ... to allow this resource to be destroyed, either
# remove the lifecycle block or disable the flag

# remove the flag, then:
terraform destroy -auto-approve   # succeeds
```

</details>

#### 04. Freeze fields with ignore_changes

Add `ignore_changes = [triggers]`, then change the trigger in HCL - and show
the plan stays empty for that resource.

#### Scenario:
  ◦ Editing `triggers` produces NO plan change for the resource.
  ◦ Removing the lifecycle rule makes the change visible again.

!!! tip "Hint"
    edit the trigger value, run `terraform plan`, compare.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "frozen" {
  triggers = { version = "1" }

  lifecycle {
    ignore_changes = [triggers]
  }
}
```

```sh
terraform apply -auto-approve >/dev/null

# change the trigger in HCL: version = "2"
terraform plan
# No changes.   <- frozen!

# remove the lifecycle block -> plan shows the update again
terraform plan | grep -c frozen
```

</details>

#### 05. Zero-downtime replacement with create_before_destroy

Enable `create_before_destroy`, change the trigger, and observe from the
provisioner output that the new instance is created BEFORE the old is
destroyed.

#### Scenario:
  ◦ Apply output shows: create new → destroy old (not the reverse).
  ◦ Without the rule, Terraform would destroy first.

!!! tip "Hint"
    `lifecycle { create_before_destroy = true }` + change `triggers`.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "bg" {
  triggers = { color = "blue" }

  lifecycle {
    create_before_destroy = true
  }

  provisioner "local-exec" {
    command = "echo CREATING ${self.triggers.color}"
  }
  provisioner "local-exec" {
    when    = destroy
    command = "echo DESTROYING ${self.triggers.color}"
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
# CREATING blue

# change color = "green", apply:
terraform apply -auto-approve
# CREATING green        <- new first
# DESTROYING blue       <- old removed after
```

</details>

#### 06. Guard a resource with prevent_destroy

Add `prevent_destroy` to a resource and watch `terraform destroy` refuse
to remove it.

#### Scenario:
  ◦ destroy errors with the prevent_destroy message.
  ◦ Removing the lifecycle block allows destroy.

!!! tip "Hint"
    `terraform destroy -auto-approve` then read the error.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "precious" {
  triggers = { keep = "me" }

  lifecycle {
    prevent_destroy = true
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform destroy -auto-approve 2>&1 | grep -i "prevent"
# Error: Resource null_resource.precious has prevent_destroy = true...
# remove the lifecycle block, then:
terraform destroy -auto-approve >/dev/null && echo "destroyed"
```

</details>

#### 07. Observe create_before_destroy ordering

Give a resource `create_before_destroy` and a trigger that forces
replacement; the plan must show the new resource created *before* the old
one is destroyed.

#### Scenario:
  ◦ Plan shows both create and destroy actions.
  ◦ The created resource carries a temporary identity (id prefix).

!!! tip "Hint"
    bump a `version` trigger after applying.

<details>
<summary>Solution</summary>

```hcl
variable "version" {
  default = "v1"
}

resource "null_resource" "api" {
  triggers = { version = var.version }

  lifecycle {
    create_before_destroy = true
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform apply -auto-approve -var='version=v2' | grep -E "Creation|Destruction"
# Destruction of null_resource.api[...] happens AFTER Creation complete
```

</details>

#### 08. Freeze a field with ignore_changes

Mark a trigger as ignored; changing it in config must NOT plan a change.

#### Scenario:
  ◦ Plan after the config edit: "0 to add, 0 to change, 0 to destroy".
  ◦ Un-ignoring the field brings the change back.

!!! tip "Hint"
    `ignore_changes = [triggers]`.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "frozen" {
  triggers = { note = "original" }

  lifecycle {
    ignore_changes = [triggers]
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
# edit triggers to { note = "changed" }
terraform plan | tail -2
# No changes. Infrastructure is up-to-date.
```

</details>
