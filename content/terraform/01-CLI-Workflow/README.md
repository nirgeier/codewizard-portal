# CLI Workflow

- Learn the **core Terraform loop**: write → `init` → `validate` → `plan` → `apply`.
- Inspect what Terraform did with `show` and the state file.
- Tear everything down with `destroy` - and prove it is really gone.
- Understand the artifacts Terraform leaves behind (`.terraform/`, state, lock).

---

## What will we learn?

- The purpose of every command in the daily Terraform loop
- How `plan` is a dry-run and why you should always read it
- Where state lives and what `terraform show` prints
- How `destroy` reverses `apply` exactly

---

## Prerequisites

- Terraform installed (Lab 00)
- A text editor and a terminal

---

## 01. The configuration

- Terraform configuration is written in **HCL** (HashiCorp Configuration
  Language) inside `.tf` files.
- The smallest useful configuration declares providers and resources.

Create a directory and a `main.tf`:

```sh
mkdir terraform-cli && cd terraform-cli
```

```hcl
# main.tf
terraform {
  required_providers {
    null = {
      source  = "hashicorp/null"
      version = "~> 3.2"
    }
  }
}

resource "null_resource" "hello" {
  triggers = {
    message = "hello terraform"
  }

  provisioner "local-exec" {
    command = "echo '${self.triggers.message}'"
  }
}
```

!!! note
    `null_resource` is the canonical "no cloud needed" resource - it exists to
    be triggered, and its `local-exec` provisioner lets us see apply/destroy
    visibly.


---

## 02. init - install providers

```sh
terraform init
# Initializing modules...
# - Downloading hashicorp/null 3.2.x
# Terraform has been successfully initialized!
```

- `init` downloads provider plugins into `.terraform/` and writes
  `.terraform.lock.hcl` (dependency locking).

---

## 03. validate - static checks

```sh
terraform validate
# Success! The configuration is valid.
```

---

## 04. plan - the dry run

```sh
terraform plan
# Terraform will perform the following actions:
#   # null_resource.hello will be created
# Plan: 1 to add, 0 to change, 0 to destroy.
```

---

## 05. apply - make it real

```sh
terraform apply
# null_resource.hello: Creation complete after 0s
# Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
```

---

## 06. show and state

```sh
terraform show          # human-readable state
terraform state list    # addresses of managed resources
```

---

## 07. destroy - tear it down

```sh
terraform destroy
# Apply complete! Resources: 0 added, 0 changed, 1 destroyed.
```

---

## Hands-on Tasks

#### 01. Create and initialize a configuration

Create a project directory with a minimal `null_resource` configuration and
initialize it.

#### Scenario:
  ◦ You have an empty directory and want the smallest working setup.
  ◦ After init, `.terraform/` and `.terraform.lock.hcl` must exist.

**Hint:** `mkdir`, write `main.tf` with the `null` provider, then `terraform init`.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/01-cli && cd ~/tf/01-cli
cat > main.tf <<'EOF'
terraform {
  required_providers {
    null = {
      source  = "hashicorp/null"
      version = "~> 3.2"
    }
  }
}

resource "null_resource" "hello" {
  triggers = {
    message = "hello terraform"
  }
  provisioner "local-exec" {
    command = "echo ${self.triggers.message}"
  }
}
EOF
terraform init
ls -d .terraform .terraform.lock.hcl
```

</details>

#### 02. Run the full loop and read the plan

Run validate, plan and apply in order. Confirm the plan output before
applying, and confirm the provisioner echoed your message during apply.

#### Scenario:
  ◦ You want to see the create plan (1 to add) and the apply output.
  ◦ The `local-exec` provisioner prints your trigger message.

**Hint:** `terraform validate && terraform plan && terraform apply`.

<details>
<summary>Solution</summary>

```sh
terraform validate      # Success! The configuration is valid.
terraform plan          # Plan: 1 to add, 0 to change, 0 to destroy.
terraform apply         # hello terraform
                        # Apply complete! Resources: 1 added, ...
```

</details>

#### 03. Inspect the state

List what Terraform now manages and dump the state.

#### Scenario:
  ◦ After apply, the resource exists in `terraform.tfstate`.
  ◦ `state list` prints resource addresses like `null_resource.hello`.

**Hint:** `terraform state list` and `terraform show`.

<details>
<summary>Solution</summary>

```sh
terraform state list
# null_resource.hello

terraform show | head -20
# # null_resource.hello:
#   resource "null_resource" "hello" { ... }
```

</details>

#### 04. Destroy and verify the state is empty

Remove everything and prove the state no longer contains the resource.

#### Scenario:
  ◦ `destroy` must remove the resource from state.
  ◦ After destroy, `state list` prints nothing.

**Hint:** `terraform destroy -auto-approve` then `terraform state list`.

<details>
<summary>Solution</summary>

```sh
terraform destroy -auto-approve
# Apply complete! Resources: 0 added, 0 changed, 1 destroyed.

terraform state list
# (no output - nothing is managed anymore)
```

</details>

#### 05. Re-apply from a saved plan

Save a plan to a file and apply exactly that saved plan - the pattern used
in CI pipelines.

#### Scenario:
  ◦ Pipelines separate planning from applying for auditability.
  ◦ `terraform plan -out` + `terraform apply <file>` replays the same plan.

**Hint:** `terraform plan -out=tf.plan` then `terraform apply tf.plan`.

<details>
<summary>Solution</summary>

```sh
terraform plan -out=tf.plan
terraform show tf.plan | head   # review the saved plan
terraform apply tf.plan
terraform state list            # null_resource.hello is back
terraform destroy -auto-approve # cleanup
rm tf.plan
```

</details>