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

- Terraform installed; a working project (Lab 01's or any)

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

## Hands-on Tasks

#### 01. Create and switch workspaces

Create `dev` and `prod` workspaces, list them, and confirm the active one
with `workspace show`.

#### Scenario:
  ◦ `workspace list` marks the current workspace with `*`.
  ◦ Switching changes `workspace show` immediately.

**Hint:** `terraform workspace new dev && terraform workspace new prod`.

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

**Hint:** apply in dev → `workspace select prod` → `state list` is empty.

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

**Hint:** `find . -name "terraform.tfstate*"`.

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

**Hint:** `value = "workspace: ${terraform.workspace}"`.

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

**Hint:** try `workspace delete prod` first, read the error, then clean up.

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