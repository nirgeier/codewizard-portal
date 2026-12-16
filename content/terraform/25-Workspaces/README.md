# Workspaces

- **Workspaces** are isolated state containers within one configuration -
  the quick way to run dev / staging / prod from identical code.
- Each workspace keeps its own `terraform.tfstate.d/<name>` (local backend).
- `terraform workspace` manages them: new, select, list, show, delete.
- Workspaces share a configuration; *variable values* differ per workspace.

---

## What will we learn?

- Creating and switching workspaces
- Why each workspace has its own state (and its own real infrastructure)
- The `terraform.workspace` interpolation function
- When workspaces are the right tool - and when modules + separate state are not

---

## Prerequisites

- Terraform installed; a working project (Lab 03's or any)

---

## 01. Workspace commands

```sh
terraform workspace new dev
terraform workspace new prod
terraform workspace list
#   default
# * dev
#   prod

terraform workspace show   # dev
terraform workspace select prod
```

---

## 02. What changes per workspace

With the local backend, each workspace gets its own state directory:

```text
terraform.tfstate.d/
├── dev/
│   └── terraform.tfstate
└── prod/
    └── terraform.tfstate
```

`default` keeps the legacy `terraform.tfstate` at the root.

---

## 03. Per-workspace values

```hcl
output "whoami" {
  value = "this state belongs to workspace: ${terraform.workspace}"
}
```

Combine with `TF_VAR_*` per shell, or tfvars per workspace, to parameterize
the same code differently per environment.

---

## 04. When to use workspaces

- ✅ Small teams, quick env splits, identical infra shapes
- ❌ Different providers/regions per env at scale, strict isolation,
  different code per env → prefer separate directories or modules with
  remote backends

!!! warning
    Workspaces do **not** isolate variables by themselves - every workspace
    still reads the same tfvars unless you wire values per workspace.

---

## 05. How the current workspace is tracked

Terraform remembers the selected workspace inside the working directory:

```text
.terraform/
└── environment        # one line: the name of the selected workspace
```

```sh
cat .terraform/environment
# dev
```

That file is why `workspace select` "sticks" between commands - and why
`TF_WORKSPACE=prod terraform plan` overrides it in CI without any select.

```sh
TF_WORKSPACE=prod terraform plan     # acts on the prod workspace
terraform workspace show           # dev (unchanged on disk)
```

!!! tip
    Never commit `.terraform/` (it is in `.gitignore` by default) - it also
    holds downloaded providers, and the workspace selection is per-machine.

---

## 06. Per-workspace variable values - the common pattern

Workspaces change *state*, not *variables*. To actually get different
values per environment, combine a lookup with `terraform.workspace`:

```hcl
locals {
  env = terraform.workspace == "default" ? "dev" : terraform.workspace

  sizes = {
    dev  = "small"
    prod = "large"
  }
  size = local.sizes[local.env]
}

output "size" {
  value = local.size
}
```

Or keep one tfvars file per workspace and pass it explicitly:

```sh
terraform workspace select prod
terraform apply -var-file="environments/prod.tfvars"
```

| Approach | Values live in | Risk |
|---|---|---|
| `terraform.workspace` lookups | HCL code | typos in workspace name |
| one tfvars per workspace | `environments/*.tfvars` | forgetting `-var-file` |
| `TF_VAR_*` per shell/CI | environment | invisible in the repo |

!!! warning
    If you forget `-var-file`, the defaults silently apply - possibly to
    prod. Add a `precondition` or an `!` check on the workspace name when
    the stakes are high:

    ```hcl
    check "workspace_sanity" {
      assert {
        condition     = terraform.workspace != "prod" || var.replicas > 1
        error_message = "prod must have more than one replica."
      }
    }
    ```

---

## 07. Workspaces with a remote backend

With a remote backend, each workspace is just a separate state object in
the same backend - for S3, the state key gets the
`workspace_key_prefix` (default `env:`) and the workspace name:

```text
s3://my-bucket/terraform/state/env:/prod/terraform.tfstate
s3://my-bucket/terraform/state/env:/dev/terraform.tfstate
```

```hcl
terraform {
  backend "s3" {
    bucket               = "my-bucket"
    key                  = "terraform/state"
    region               = "eu-west-1"
    workspace_key_prefix = "env"
  }
}
```

Terraform Cloud and Terraform Enterprise treat workspaces differently:
there, a "workspace" is a full object with its own variables, VCS
connection and run history - and `terraform workspace` commands do not
apply.

---

## 08. Workspaces vs other isolation strategies

| Strategy | Isolation | Reuse | Best for |
|---|---|---|---|
| One directory per env copied | full (code + state) | none - drift between copies | when envs diverge a lot |
| One config, separate backends via `-backend-config` | full state, same code | high | teams that want explicit prod state |
| Workspaces | state only, same backend | highest | quick splits, ephemeral PR envs |
| Modules + separate root per env | full, code shared via registry | high | large orgs, prod vs dev with different providers |

```mermaid
flowchart LR
    subgraph "Workspaces (this lab)"
        C[Same config] --> S1[(state: dev)]
        C --> S2[(state: prod)]
    end
    subgraph "Separate roots"
        R1[root dev/] --> T1[(state: dev)]
        R2[root prod/] --> T2[(state: prod)]
    end
```

Rule of thumb: use workspaces for **short-lived or identical** environments
(PR previews, test matrix), and separate state + explicit config for
**long-lived production** where a mistake in one workspace must not be one
`select` away from prod.

---

## 09. Workspaces in practice: the dev/prod pattern

The classic two-workspace flow keeps one configuration with isolated
state per environment:

```sh
terraform workspace new dev
terraform workspace new prod
terraform workspace select dev
terraform apply -var-file=dev.tfvars     # state: env:/dev
terraform workspace select prod
terraform apply -var-file=prod.tfvars    # state: env:/prod
```

- Each workspace stores its own state under `env:/<name>` - the same
  `terraform.tfstate` file location, different data per workspace.
- `terraform workspace show` prints the current one; forgetting to select
  is the classic footgun, so make it part of every command wrapper.
- Workspaces are *not* a substitute for real environments when isolation
  matters (separate backends are, see Lab 13) - they shine for trials,
  experiments and per-branch state.

!!! tip
    Pair workspaces with `-var-file` or `TF_VAR_*`: the workspace picks
    the state, the var-file picks the configuration values.

---

## Hands-on Tasks

#### 01. Create and switch workspaces

Create `dev` and `prod` workspaces, list them, and confirm the active one
with `workspace show`.

#### Scenario:
  ◦ `workspace list` marks the current workspace with `*`.
  ◦ Switching changes `workspace show` immediately.

!!! tip "Hint"
    `terraform workspace new dev && terraform workspace new prod`.

<details>
<summary>Solution</summary>

```sh
terraform workspace new dev
terraform workspace new prod
terraform workspace list
#   default
#   dev
# * prod
terraform workspace show
# prod

terraform workspace select dev
terraform workspace show
# dev
```

</details>

#### 02. Prove state isolation

Apply a marker resource in `dev`, switch to `prod`, and show the resource
does not exist there - then apply it in `prod` too.

#### Scenario:
  ◦ Same config, two workspaces, two independent states.
  ◦ `state list` in each workspace shows its own resources.

!!! tip "Hint"
    apply in dev → `workspace select prod` → `state list` is empty.

<details>
<summary>Solution</summary>

```sh
terraform workspace select dev
terraform apply -auto-approve >/dev/null
terraform state list
# null_resource.env[0]  (or whatever your config manages)

terraform workspace select prod
terraform state list
# (empty - prod has its own, fresh state)

terraform apply -auto-approve >/dev/null
terraform state list
# null_resource.env[0]  <- prod now has its own copy
```

</details>

#### 03. Find the state directories on disk

Show where each workspace's state lives with the local backend.

#### Scenario:
  ◦ `terraform.tfstate.d/<workspace>/terraform.tfstate` per workspace.
  ◦ `default` uses the root `terraform.tfstate`.

!!! tip "Hint"
    `find . -name "terraform.tfstate*"`.

<details>
<summary>Solution</summary>

```sh
find . -name "terraform.tfstate*" | sort
# ./terraform.tfstate                     <- default workspace
# ./terraform.tfstate.d/dev/terraform.tfstate
# ./terraform.tfstate.d/prod/terraform.tfstate
```

</details>

#### 04. Read the workspace name from HCL

Use `terraform.workspace` in an output so the same configuration announces
which workspace it is running in.

#### Scenario:
  ◦ `output "whoami"` prints the workspace name.
  ◦ Switching workspaces changes the output without editing code.

!!! tip "Hint"
    `value = "workspace: ${terraform.workspace}"`.

<details>
<summary>Solution</summary>

```hcl
output "whoami" {
  value = "this state belongs to workspace: ${terraform.workspace}"
}
```

```sh
terraform workspace select dev && terraform apply -auto-approve >/dev/null
terraform output -raw whoami
# this state belongs to workspace: dev

terraform workspace select prod && terraform apply -auto-approve >/dev/null
terraform output -raw whoami
# this state belongs to workspace: prod
```

</details>

#### 05. Delete a workspace safely

Terraform refuses to delete a workspace that still holds state. Empty it
first, then delete - and show the guard rail.

#### Scenario:
  ◦ Deleting a non-empty workspace fails with an error.
  ◦ After destroying resources (or `state list` is empty), delete works.

!!! tip "Hint"
    try `workspace delete prod` first, read the error, then clean up.

<details>
<summary>Solution</summary>

```sh
terraform workspace select prod
terraform workspace delete prod
# Error: Workspace "prod" isn't empty.  <- the guard rail

terraform destroy -auto-approve >/dev/null
terraform workspace delete prod
# Workspace deleted.

terraform workspace list
#   default
# * dev
```

</details>

#### 06. Create and switch between two workspaces

Create `dev` and `prod` workspaces, apply in each with a different
variable value, and verify the states are isolated.

#### Scenario:
  ◦ `workspace list` shows both; `select` switches.
  ◦ The same resource address holds different data per workspace.

!!! tip "Hint"
    `terraform workspace new dev`, then repeat for prod.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/13-ws && cd ~/tf/13-ws
cat > main.tf <<'EOF'
variable "env" { type = string, default = "dev" }

resource "null_resource" "who" {
  triggers = { env = var.env }
}
EOF
terraform init >/dev/null
terraform workspace new dev && terraform workspace new prod
terraform workspace select dev
terraform apply -auto-approve -var='env=dev' >/dev/null
terraform workspace select prod
terraform apply -auto-approve -var='env=prod' >/dev/null
terraform show -json | jq -r '.values.root_module.resources[0].values.triggers.env'
# "prod"   <- isolated from dev
terraform workspace select dev
terraform show -json | jq -r '.values.root_module.resources[0].values.triggers.env'
# "dev"
terraform workspace list
```

</details>

#### 07. Print the workspace inside the configuration

Expose the active workspace as an output and as a resource trigger -
configurations that adapt per environment.

#### Scenario:
  ◦ `terraform workspace show` and the output agree.
  ◦ Changing the workspace changes the planned value.

!!! tip "Hint"
    `terraform.workspace` is the meta-variable.

<details>
<summary>Solution</summary>

```hcl
output "workspace" {
  value = terraform.workspace
}

resource "null_resource" "tagged" {
  triggers = { ws = terraform.workspace }
}
```

```sh
terraform workspace select dev && terraform apply -auto-approve >/dev/null
terraform output workspace    # "dev"
terraform workspace select prod && terraform plan | grep -A2 triggers
# ~ triggers = { ws = "prod" }   <- change detected
```

</details>

#### 08. Clean up workspaces safely

Delete a workspace only after its state is empty - Terraform refuses to
delete a workspace that still holds resources (a feature, not a bug).

#### Scenario:
  ◦ destroy empties the state first.
  ◦ `workspace delete` then succeeds; the other workspace is untouched.

!!! tip "Hint"
    `terraform destroy` in the workspace, then `workspace delete`.

<details>
<summary>Solution</summary>

```sh
terraform workspace select prod
terraform destroy -auto-approve >/dev/null
terraform workspace delete prod
terraform workspace list     # only dev (and default) remain
terraform workspace select dev
terraform destroy -auto-approve >/dev/null
terraform workspace delete dev
```

</details>
