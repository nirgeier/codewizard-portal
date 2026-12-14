# Terraform Test

- Terraform ships a **native test framework**: `*.tftest.hcl` files with
  `run` blocks, variable overrides and `assert` conditions.
- Tests run against a real plan/apply - no mocks needed for most cases.
- `command = plan` tests are fast and side-effect free; `command = apply`
  tests exercise provisioners and real infrastructure.
- Testing is how you keep refactors, modules and variables honest.

---

## What will we learn?

- The `.tftest.hcl` file structure: `run`, `command`, `assert`
- Overriding variables per test run
- Testing failures: reading assertion diffs
- `terraform test -verbose` and `-filter`

---

## Prerequisites

- Terraform ≥ 1.6 (native testing); any working project

---

## 01. Anatomy of a test

```hcl
# main_test.tftest.hcl
run "creates_one_resource" {
  command = plan

  assert {
    condition     = length(plan.resource_changes) == 1
    error_message = "expected exactly one planned resource change"
  }
}
```

```sh
terraform test
# main_test.tftest.hcl...
# Pass: 1 passed, 0 failed.
```

---

## 02. Override variables per run

```hcl
run "prod_replicas" {
  command = plan

  variables {
    replicas = 5
  }

  assert {
    condition     = var.replicas == 5
    error_message = "replicas override failed"
  }
}
```

---

## 03. What plan exposes

Inside `assert`, `plan` is a full plan object:

- `plan.resource_changes` - every planned change
- `plan.resource_changes[address].change.after` - the target values
- `plan.output_changes` - output diffs

---

## 04. Filter and verbosity

```sh
terraform test -filter=run/prod_replicas
terraform test -verbose
```

---

## Hands-on Tasks

#### 01. Write your first test

Create a configuration with one `null_resource` and a test asserting the
plan contains exactly one resource change.

#### Scenario:
  ◦ `terraform test` reports `1 passed`.
  ◦ The test uses `command = plan` (no real infrastructure created).

**Hint:** `main.tf` + `main_test.tftest.hcl` side by side; `terraform init`
first, then `terraform test`.

<details>
<summary>Solution</summary>

```hcl
# main.tf
terraform {
  required_providers {
    null = { source = "hashicorp/null", version = "~> 3.2" }
  }
}

resource "null_resource" "tested" {
  triggers = { v = "1" }
}
```

```hcl
# main_test.tftest.hcl
run "one_change" {
  command = plan

  assert {
    condition     = length(plan.resource_changes) == 1
    error_message = "expected exactly one planned resource change"
  }
}
```

```sh
terraform init >/dev/null
terraform test
# main_test.tftest.hcl... in progress
# Running plan...
# main_test.tftest.hcl... pass
# Pass: 1 passed, 0 failed.
```

</details>

#### 02. Test a variable override

Add a `replicas`-style variable to the configuration and a test run that
overrides it, asserting the planned value matches.

#### Scenario:
  ◦ The test's `variables { }` block changes the value for that run only.
  ◦ Both the default run and the override run pass.

**Hint:** `variables { replicas = 5 }` inside the run block.

<details>
<summary>Solution</summary>

```hcl
# add to main.tf:
variable "replicas" {
  type    = number
  default = 1
}

resource "null_resource" "scaled" {
  count  = var.replicas
  triggers = { n = count.index }
}
```

```hcl
# main_test.tftest.hcl - add a second run:
run "default_replicas" {
  command = plan
  assert {
    condition     = length(plan.resource_changes) == 2   # tested + scaled[0]
    error_message = "default run should plan 2 changes"
  }
}

run "override_replicas" {
  command = plan
  variables {
    replicas = 3
  }
  assert {
    condition     = length(plan.resource_changes) == 4   # tested + scaled[0..2]
    error_message = "override run should plan 4 changes"
  }
}
```

```sh
terraform test -verbose | tail -6
# Pass: 2 passed, 0 failed.
```

</details>

#### 03. Make a test fail on purpose

Write an assertion that is false, run the test, and read the failure output
- then fix the assertion.

#### Scenario:
  ◦ `terraform test` exits non-zero with the error_message printed.
  ◦ After correcting the condition, it passes again.

**Hint:** `condition = length(plan.resource_changes) == 99` first.

<details>
<summary>Solution</summary>

```hcl
run "wrong_on_purpose" {
  command = plan

  assert {
    condition     = length(plan.resource_changes) == 99
    error_message = "this assertion is deliberately false"
  }
}
```

```sh
terraform test
# ... fail
# Failure message: this assertion is deliberately false
echo $?   # 1

# fix the condition, rerun:
terraform test   # Pass again
```

</details>

#### 04. Test an output value

Assert on `plan.output_changes` - e.g. that a greeting output exists and
has the expected value.

#### Scenario:
  ◦ The test plans the configuration and checks the output diff.
  ◦ `plan.output_changes["greeting"].change.after` equals your string.

**Hint:** add `output "greeting" { value = "hello" }`, then assert on it.

<details>
<summary>Solution</summary>

```hcl
# main.tf:
output "greeting" {
  value = "hello terraform"
}
```

```hcl
run "greeting_output" {
  command = plan

  assert {
    condition     = plan.output_changes["greeting"].change.after == "hello terraform"
    error_message = "greeting output is wrong"
  }
}
```

```sh
terraform test -filter=run/greeting_output
# Pass: 1 passed, 0 failed.
```

</details>

#### 05. Run the whole suite like CI does

Run all tests with verbose output and the filter flag, as a pipeline would.

#### Scenario:
  ◦ `terraform test -verbose` shows every run block's result.
  ◦ `-filter=run/<name>` executes a single run.

**Hint:** both flags; count the passes.

<details>
<summary>Solution</summary>

```sh
terraform test -verbose | grep -E "^(run|Pass|Fail)" | head
# Pass: N passed, 0 failed.

terraform test -filter=run/default_replicas
# Pass: 1 passed, 0 failed.
```

In CI: `terraform fmt -check && terraform validate && terraform test`
is the full local gate before any plan (see Lab 20).

</details>