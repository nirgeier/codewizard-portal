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

- Terraform installed (Lab 02) and the HCL syntax from Lab 01 is familiar
- A text editor and a terminal
- Or: [Docker](https://docs.docker.com/get-docker/) - everything below also
  runs in a container, see "Run the lab in Docker"

---

## Run the lab in Docker

!!! note
    - Prefer not to install anything?
    - This lab ships with a ready-made Docker image.
    - The following is built into the image:
    - **Terraform** installed and on the `PATH`
    - the **null** and **Kubernetes** provider plugins, already downloaded
      and cached (no network needed for `init`)
    - a `verify` service that checks the whole installation for you

    Build the image and run the installation check:

    ```sh
    docker compose run --rm verify
    ```

    Or drop into an interactive shell with Terraform ready:

    ```sh
    docker compose run --rm terraform
    ```

From this lab's `docker/` folder:

```sh
# Build the image and run the installation check
docker compose run --rm verify

# Drop into an interactive shell with Terraform ready
docker compose run --rm terraform
```

Inside the container the lab configuration lives in `/lab` (`main.tf`).
Work through the loop right there:

```sh
terraform init        # plugins come from the pre-built cache - no downloads
terraform validate
terraform plan
terraform apply
terraform destroy
```

The `verify` service runs the same checks the lab tasks do - `terraform
version`, plugin cache contents, the full `init → validate → plan → apply →
show → destroy` loop, and a Kubernetes provider init - and prints
`ALL CHECKS PASSED` when the environment is ready.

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

## 08. The order of commands

The commands form a strict loop - each step assumes the previous one:

```mermaid
flowchart LR
    F[fmt] --> I[init]
    I --> V[validate]
    V --> P[plan]
    P --> A[apply]
    A --> S[show / state / output]
    S --> D[destroy]
    D -.-> I
```

| # | Command | What it does | When to run |
|---|---|---|---|
| 0 | `terraform fmt -recursive` | rewrites files in canonical style | any time - also commits hygiene |
| 1 | `terraform init` | downloads providers/modules, configures the backend | once per project, and after any provider/backend change (`-upgrade` to update) |
| 2 | `terraform validate` | parses the whole config against provider schemas | after every edit - cheapest failure |
| 3 | `terraform plan -out=tf.plan` | refresh + diff, saved for review | before every apply |
| 4 | `terraform apply tf.plan` | executes exactly the reviewed plan | after reading the plan |
| 5 | `terraform show` / `state list` / `output` | inspect state and results | after apply |
| 6 | `terraform destroy` | deletes everything in state | when done with the environment |

Rules of thumb:

- **init first, always** - nothing works before it (except `fmt`, `version`).
- **validate before plan** - a typo found now costs seconds, not a failed apply.
- **plan before apply** - and actually read it; `apply` without a plan re-plans.
- **apply the saved plan** in anything shared - what you reviewed is what runs.
- **destroy is an apply of "nothing"** - it shows a plan too; read it when the state is large.
- `terraform console` sits outside the loop - an interactive expression evaluator.

---

## 09. Under the hood: what each command writes

Every command in the loop leaves a trace; knowing them makes debugging
easy.

| Command | Artifacts |
|---|---|
| `init` | `.terraform/` (plugins), `.terraform.lock.hcl` |
| `plan` | nothing on disk unless `-out=FILE` (a binary plan) |
| `apply` | `terraform.tfstate` (+ `.tfstate.backup`) |
| `destroy` | updated `terraform.tfstate` |

- The state file is JSON: `terraform show -json` prints the machine-readable
  form that CI tools parse.
- `terraform console` is available in any initialized project - test
  expressions against the real configuration without applying anything.

```sh
terraform show -json | jq '.values.outputs'   # outputs, machine-readable
terraform console                              # interactive expression shell
```

---

## Hands-on Tasks

#### 01. Create and initialize a configuration

Create a project directory with a minimal `null_resource` configuration and
initialize it.

#### Scenario:
  ◦ You have an empty directory and want the smallest working setup.
  ◦ After init, `.terraform/` and `.terraform.lock.hcl` must exist.

!!! tip "Hint"
    `mkdir`, write `main.tf` with the `null` provider, then `terraform init`.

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

!!! tip "Hint"
    `terraform validate && terraform plan && terraform apply`.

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

!!! tip "Hint"
    `terraform state list` and `terraform show`.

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

!!! tip "Hint"
    `terraform destroy -auto-approve` then `terraform state list`.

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

!!! tip "Hint"
    `terraform plan -out=tf.plan` then `terraform apply tf.plan`.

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

#### 06. Use terraform console inside the lab project

Open `terraform console` in your lab project and evaluate the trigger
expression from the configuration - see the resource's data before
applying anything.

#### Scenario:
  ◦ Console connects to the initialized project.
  ◦ Expressions about the configuration evaluate correctly.

!!! tip "Hint"
    `terraform console` in the project directory; `exit` to leave.

<details>
<summary>Solution</summary>

```sh
cd ~/tf/01-cli 2>/dev/null || mkdir -p ~/tf/01-cli && cd ~/tf/01-cli
# (create the lab main.tf if you have not yet)
terraform init >/dev/null
terraform console
> "message is: ${"hello terraform"}"
> upper("hello terraform")     # "HELLO TERRAFORM"
> exit
```

</details>

#### 07. Inspect the lockfile hashes

The lockfile records a hash per provider per platform. Read it and explain
what each field protects.

#### Scenario:
  ◦ `.terraform.lock.hcl` lists the provider, chosen version, constraint
    and platform hashes.
  ◦ You can explain why the hashes matter (tamper detection).

!!! tip "Hint"
    `cat .terraform.lock.hcl` right after init.

<details>
<summary>Solution</summary>

```sh
cat .terraform.lock.hcl
# provider "registry.terraform.io/hashicorp/null" {
#   version     = "3.2.x"
#   constraints = "~> 3.2"
#   hashes      = [ "h1:...", ... ]   <- one per platform
# }
# The hashes let a later init detect a substituted plugin binary.
```

</details>

#### 08. Prove apply is idempotent

Apply twice: the second apply must report that nothing changed - Terraform
only acts on differences between config and state.

#### Scenario:
  ◦ First apply: 1 added.
  ◦ Second apply: "Apply complete! Resources: 0 added, 0 changed, 0 destroyed."

!!! tip "Hint"
    run `terraform apply` again without changing anything.

<details>
<summary>Solution</summary>

```sh
terraform apply -auto-approve | tail -2
# Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

terraform apply -auto-approve | tail -2
# Apply complete! Resources: 0 added, 0 changed, 0 destroyed.

terraform destroy -auto-approve >/dev/null
```

</details>
