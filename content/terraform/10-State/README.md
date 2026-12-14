# State

- **State** (`terraform.tfstate`) is Terraform's database: the mapping
  between your config and real infrastructure.
- Terraform refuses to work on infrastructure it cannot see in state - and
  should not touch infrastructure state does not know about.
- `state` subcommands move, remove and inspect entries when the config alone
  cannot express the change.
- This lab uses the local state file and safe, reversible operations.

---

## What will we learn?

- What is actually inside `terraform.tfstate`
- `state list`, `state show`, `state mv`, `state rm`
- Why `state rm` alone leaves real infrastructure orphaned
- The mental model: config = desired, state = actual, plan = the diff

---

## Prerequisites

- Terraform installed; a project from Lab 01 (or rebuild it in 2 minutes)

---

## 01. Where state lives

For local backends, state is `terraform.tfstate` next to your config -
**JSON**, human-readable, and the single source of truth for what Terraform
manages.

!!! warning
    Never edit `terraform.tfstate` by hand unless you know exactly why.
    Corrupt state means Terraform loses track of real infrastructure.


---

## 02. Inspect state

```sh
terraform state list          # every managed resource address
terraform state show null_resource.hello   # one entry in detail
terraform show                # full state, human-readable
```

---

## 03. Move and remove

```sh
# rename a resource in state (then rename it in config too)
terraform state mv null_resource.hello null_resource.greeting

# remove from state ONLY (real infra stays - that is the point)
terraform state rm null_resource.greeting
```

---

## 04. The three-way mental model

| Artifact | Role |
|---|---|
| `.tf` files | desired state |
| `terraform.tfstate` | actual state |
| `terraform plan` | the diff between the two |

---

## Hands-on Tasks

#### 01. Read the state file

Apply a small configuration and open the raw state JSON. Identify the
`resources` array and the resource's attributes.

#### Scenario:
  ◦ `terraform.tfstate` exists after apply.
  ◦ `jq` (or python) shows `terraform_version`, `resources`.

**Hint:** `cat terraform.tfstate | python3 -m json.tool | head -30`.

<details>
<summary>Solution</summary>

```sh
# reuse Lab 01's project or recreate quickly:
mkdir -p ~/tf/08-state && cd ~/tf/08-state
cat > main.tf <<'EOF'
terraform {
  required_providers {
    null = { source = "hashicorp/null", version = "~> 3.2" }
  }
}
resource "null_resource" "hello" {
  triggers = { message = "state lab" }
}
EOF
terraform init >/dev/null && terraform apply -auto-approve >/dev/null

python3 -m json.tool terraform.tfstate | head -25
# {
#   "version": 4,
#   "terraform_version": "1.9.x",
#   "resources": [ { "mode": "managed", "type": "null_resource", ... } ],
#   ...
# }
```

</details>

#### 02. Move a resource with state mv

Rename `null_resource.hello` to `null_resource.greeting` - in state and in
config - and prove plan stays empty afterwards.

#### Scenario:
  ◦ After the move, `state list` shows the new address.
  ◦ `terraform plan` reports no changes (config and state agree).

**Hint:** `terraform state mv old new` + edit main.tf + `terraform plan`.

<details>
<summary>Solution</summary>

```sh
terraform state mv null_resource.hello null_resource.greeting
# Moved null_resource.hello to null_resource.greeting.

# rename in config too:
sed -i '' 's/null_resource\.hello/null_resource.greeting/' main.tf 2>/dev/null || \
  sed -i 's/null_resource\.hello/null_resource.greeting/' main.tf

terraform state list
# null_resource.greeting

terraform plan
# Terraform planned no changes / No changes.
```

</details>

#### 03. Detach a resource with state rm

Remove a resource from state while the real thing keeps existing, then show
that the next plan wants to *create* it again.

#### Scenario:
  ◦ `state rm` forgets the resource; it is NOT destroyed.
  ◦ The following plan proposes adding it back (1 to add).

**Hint:** `terraform state rm <address>` then `terraform plan`.

<details>
<summary>Solution</summary>

```sh
terraform state rm null_resource.greeting
# Removed null_resource.greeting.

terraform plan
# Plan: 1 to add, 0 to change, 0 to destroy.
#   # null_resource.greeting will be created
```

The real `null_resource` was never touched - only Terraform's memory of it.

</details>

#### 04. Reconcile: import back what you removed

Bring the detached resource back under management without creating a
duplicate - using `import`.

#### Scenario:
  ◦ `terraform import` adopts the existing real resource by address.
  ◦ After import, plan is clean again.

**Hint:** `terraform import null_resource.greeting <id>` - for null_resource
any id works; for cloud resources use the provider's id format.

<details>
<summary>Solution</summary>

```sh
terraform import null_resource.greeting recovered-id
# null_resource.greeting: Importing from ID "recovered-id"...
# Import complete!

terraform plan
# No changes.   <- config and state agree again
```

</details>