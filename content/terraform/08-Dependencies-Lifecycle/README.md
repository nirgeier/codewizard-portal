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

- Labs 01 and 06 completed (null_resource and repetition)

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

> [!tip]
> Prefer real attribute references. `depends_on` is for cases where the
> dependency is real but invisible to the graph (e.g. an external process).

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

## Hands-on Tasks

#### 01. Observe implicit ordering

Create a parent/child `null_resource` pair linked by an attribute reference,
and confirm the destroy order from the plan output.

#### Scenario:
  ◦ `terraform plan` lists the child before the parent when destroying.
  ◦ No `depends_on` was used - the graph inferred everything.

**Hint:** `terraform destroy -plan`? Simply read `terraform plan` after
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

**Hint:** `depends_on = [null_resource.slow_setup]` + local-exec provisioners.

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

**Hint:** `terraform destroy` → read the error → remove the flag → destroy.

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

**Hint:** edit the trigger value, run `terraform plan`, compare.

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

**Hint:** `lifecycle { create_before_destroy = true }` + change `triggers`.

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