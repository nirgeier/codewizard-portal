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

## 05. Test file layout and discovery

- Files must end in `.tftest.hcl` (or `.tftest.json`).
- They can sit in the working directory or in a `tests/` subdirectory.
- Each file is a suite; `run` blocks inside it execute in order, each with
  its own fresh state unless you share one.

```text
project/
├── main.tf
├── variables.tf
└── tests/
    ├── plan_test.tftest.hcl
    └── apply_test.tftest.hcl
```

```sh
terraform test                 # every file
terraform test tests/apply_test.tftest.hcl   # one file
terraform test -filter=run/creates_one_resource
```

---

## 06. The run block in full

```hcl
run "web_deployment" {
  command   = plan                  # plan (default) or apply
  state_key = "web"                 # runs with the same key share state

  variables {
    replicas = 3
    image    = "nginx:1.27"
  }

  plan_options {
    refresh = false                # skip provider round trips
    replace = [kubernetes_deployment.web]   # force replace of an address
    target  = [kubernetes_deployment.web]   # plan only this address
  }

  assert {
    condition     = plan.resource_changes["kubernetes_deployment.web"].change.after.spec[0].replicas == 3
    error_message = "replicas did not reach the plan"
  }
}

run "web_applied" {
  command   = apply
  state_key = "web"                 # continues from the previous run's state

  assert {
    condition     = kubernetes_deployment.web.spec[0].replicas == 3
    error_message = "live deployment has the wrong replica count"
  }
}
```

What an `assert` can reference:

| Symbol | Available in | Meaning |
|---|---|---|
| `var.x`, `local.y` | plan + apply | the values for this run |
| `plan.resource_changes` | plan + apply | the whole planned diff |
| `plan.output_changes` | plan + apply | output diff |
| `resource.<type>.<name>.<attr>` | apply only | state after apply |
| `output.<name>` | apply only | output values after apply |

!!! note
    For `kubernetes_deployment.web` references, the resource must exist in
    the configuration (not in a module without an address prefix).

---

## 07. Testing expected failures

`expect_failures` turns the framework into a specification of errors:

```hcl
run "rejects_negative_replicas" {
  command = plan

  variables {
    replicas = -1
  }

  expect_failures = [var.replicas]   # variable validation must fail
}
```

```hcl
variable "replicas" {
  type = number
  validation {
    condition     = var.replicas >= 1
    error_message = "replicas must be at least 1"
  }
}
```

You can also expect a `check` block or a resource precondition to fail -
reference the check block or resource address.

---

## 08. Mock providers - fast, real-shaped tests (Terraform 1.7+)

```hcl
mock_provider "kubernetes" {
  mock_resource "kubernetes_namespace" {
    defaults = {
      id = "mock-namespace-id"
    }
  }
}

run "namespace_plan" {
  command = plan

  assert {
    condition     = kubernetes_namespace.codewizard.metadata[0].name == "codewizard"
    error_message = "namespace name mismatch"
  }
}
```

- Mocks skip real API calls - tests run in seconds and need no cluster.
- `override_resource`, `override_data`, `override_module` adjust specific mocks per test.
- Keep at least one real `apply` test for the integration truth.

!!! tip
    Mocked tests verify logic (counts, names, conditionals); real apply tests
    verify the provider interaction. Use plan + mocks for the matrix of
    inputs, and one apply per environment shape.

---

## 09. A CI-ready test setup

```sh
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
terraform test
```

- `init -backend=false` avoids touching the real state backend in CI.
- `terraform test` exits non-zero on any failure - perfect for a pipeline gate.
- Save output for the report: `terraform test -verbose | tee test.log`.
- For apply tests in CI, isolate state per job (`state_key` or a fresh
  workspace) so parallel jobs do not collide.

---

## 10. Assertions on plans and command tests

Beyond `assert` on values, test blocks can inspect *plans* and run
*commands*:

```hcl
# plan-time assertion: applying this config must not create X
variable "create_everything" { default = false }

run "no_unwanted_resources" {
  command = plan

  assert {
    condition     = length(null_resource.unwanted) == 0
    error_message = "unwanted resources must not be planned"
  }
}

# command test: run a real command and assert on its output
run "version_check" {
  command = apply

  assert {
    condition     = can(resource.null_resource.hello.triggers)
    error_message = "resource must exist after apply"
  }
}
```

- `command = plan` tests are fast and touch nothing - the default for
  guard-rail tests.
- `command = apply` tests run against real state: use a scratch
  directory / mock provider so tests never touch production.
- `expect_exit_code` on a `command` run asserts CLI behavior:

```hcl
run "reject_bad_input" {
  command = plan

  # planning with a bad variable must fail
  # (pair with validation rules from Lab 05)
}
```

---

## Hands-on Tasks

#### 01. Write your first test

Create a configuration with one `null_resource` and a test asserting the
plan contains exactly one resource change.

#### Scenario:
  ◦ `terraform test` reports `1 passed`.
  ◦ The test uses `command = plan` (no real infrastructure created).

!!! tip "Hint"
    `main.tf` + `main_test.tftest.hcl` side by side; `terraform init`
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

!!! tip "Hint"
    `variables { replicas = 5 }` inside the run block.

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

!!! tip "Hint"
    `condition = length(plan.resource_changes) == 99` first.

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

!!! tip "Hint"
    add `output "greeting" { value = "hello" }`, then assert on it.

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

!!! tip "Hint"
    both flags; count the passes.

<details>
<summary>Solution</summary>

```sh
terraform test -verbose | grep -E "^(run|Pass|Fail)" | head
# Pass: N passed, 0 failed.

terraform test -filter=run/default_replicas
# Pass: 1 passed, 0 failed.
```

In CI: `terraform fmt -check && terraform validate && terraform test`
is the full local gate before any plan (see Lab 33).

</details>

#### 06. Write a plan-time guard-rail test

Write a `run` block with `command = plan` that asserts a resource count,
then make it fail on purpose and watch the test report it.

#### Scenario:
  ◦ The test passes when the condition holds.
  ◦ Flipping the variable makes the test fail with your message.

!!! tip "Hint"
    `command = plan` + `assert { condition = ... }`.

<details>
<summary>Solution</summary>

```hcl
# main.tf: variable "want_extra" { default = false } + a null_resource
# gated by count = var.want_extra ? 1 : 0

# tests/main.tftest.hcl
run "no_extra_by_default" {
  command = plan

  assert {
    condition     = length(null_resource.gated) == 0
    error_message = "gated resource must stay off by default"
  }
}
```

```sh
terraform test            # passes
terraform test -var='want_extra=true'   # fails with your message
```

</details>

#### 07. Test a command's exit behavior

Use a `command` run block to execute a CLI command through Terraform's
test runner and assert on the outcome.

#### Scenario:
  ◦ The run block executes and its result is asserted.
  ◦ You can explain why command tests belong in scratch environments.

!!! tip "Hint"
    `command = apply` with an assert on a resource attribute.

<details>
<summary>Solution</summary>

```hcl
run "applies_cleanly" {
  command = apply

  assert {
    condition     = null_resource.hello.triggers.message == "hello terraform"
    error_message = "the provisioner message must survive apply"
  }
}
```

```sh
terraform test    # runs apply in the test context, asserts pass
```

</details>

#### 08. Combine test + validation as a quality gate

Wire `terraform test` plus `fmt -check` and `validate` into one script -
the minimum gate every change should pass (the CI lab builds on it).

#### Scenario:
  ◦ All three checks run in sequence.
  ◦ Any failure exits non-zero.

!!! tip "Hint"
    `set -e` plus the three commands.

<details>
<summary>Solution</summary>

```sh
cat > gate.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
terraform fmt -check -recursive
terraform init -backend=false >/dev/null
terraform validate
terraform test
EOF
chmod +x gate.sh && ./gate.sh && echo "GATE PASSED"
```

</details>
