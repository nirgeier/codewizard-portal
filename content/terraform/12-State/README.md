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

- Terraform installed; a project from Lab 03 (or rebuild it in 2 minutes)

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

## 05. What is actually inside the state file

The state file is JSON with a versioned schema (current format version `4`):

| Field | Meaning |
|---|---|
| `version` | state format version (`4` today) |
| `terraform_version` | the Terraform that last wrote it |
| `serial` | increments on every write - backends use it to detect conflicts |
| `lineage` | a UUID identifying this state's history - never reused across states |
| `outputs` | root module output values |
| `resources` | every managed and data resource entry |
| `check_results` | results of `check` blocks (Terraform 1.5+) |

Each entry in `resources` has a `mode` (`managed` or `data`), `type`,
`name`, `provider`, and an `instances` array - one instance per real object
(`count` indexes, `for_each` keys). Each instance holds `attributes` (the
object's full property values as last read), plus `schema_version`,
`sensitive_attributes`, and optionally `dependencies`.

```sh
# the interesting parts, without the attribute noise:
jq '{version, terraform_version, serial, lineage,
     resources: [.resources[] | {mode, type, name, provider}]}' terraform.tfstate
```

!!! note
    `attributes` is a full copy of what Terraform last read from the
    provider - that is why the state file can grow large, and why secrets
    can end up in it.

---

## 06. The plan cycle - where state fits in

```mermaid
flowchart TD
    A[Config .tf files] --> P[terraform plan]
    S[(terraform.tfstate)] --> R[Refresh: read real objects from providers]
    R --> S2[Updated in-memory state]
    S2 --> P
    P --> D{Desired vs actual}
    D -->|diff| PLAN[Plan: add / change / destroy]
    PLAN --> AP[terraform apply]
    AP --> PR[Provider executes changes]
    PR --> W[Write new state: serial + 1]
    W --> S
```

- **Refresh** happens at the start of every plan: Terraform asks each
  provider for the current attributes of each object in state.
- If a real object has disappeared, the plan offers to recreate it; if it
  changed outside Terraform, the plan shows the difference (that is drift).
- **Apply** writes a new state file with `serial` incremented - and keeps
  the previous version as `terraform.tfstate.backup`.

!!! tip
    `terraform plan -refresh=false` skips the provider round trips - faster,
    but it trusts stale state. Useful when the API is slow or unreachable.

---

## 07. State as a team artifact - locking and backends

Local state is fine for one person on one machine. The moment two people (or
two CI jobs) can apply, you need a remote backend (Lab 13):

- **Shared storage** - state lives in S3, GCS, Azure Blob, Terraform Cloud,
  or PG instead of your laptop.
- **Locking** - the backend takes a lock during plan/apply so two applies
  cannot interleave. You have met the message:
  `Error acquiring the state lock` - it means someone else is running.
- **Versioning** - most backends keep history, so a corrupted state is
  recoverable.

```sh
terraform state pull            # print the state from the backend
terraform state push file      # overwrite the backend state (dangerous)
```

!!! warning
    `state push` can destroy your team's state. It refuses by default when
    `serial` or `lineage` do not match - do not defeat those checks casually.

Workspaces (Lab 25) store state per workspace: with the local backend the
files live in `terraform.tfstate.d/<workspace>/terraform.tfstate`, and
`terraform.tfstate` is the `default` workspace.

---

## 08. Operations that need state, not config

Config can only say "this resource should exist with these attributes".
Some operations say "the bookkeeping changed":

| Situation | Command |
|---|---|
| Renamed a resource label | `terraform state mv old new` (or a `moved` block) |
| Moved a resource into a module | `terraform state mv null_resource.x module.m.null_resource.x` |
| Stop managing, keep the real thing | `terraform state rm address` (then `import` if you regret it) |
| Adopt something Terraform did not create | `terraform import address id` (Lab 31) |
| Config-driven adoption (Terraform 1.5+) | an `import` block + `plan -generate-config-out=generated.tf` |

```sh
terraform state list -state=path/to/other.tfstate   # inspect any state file
terraform show -json | jq '.values.root_module.resources[] | .address'
```

!!! warning
    `state rm` is not `destroy`. After `state rm` the real infrastructure
    keeps running (and costing money) but Terraform no longer tracks it -
    your only ways back are `import` or manual cleanup.

!!! tip
    Prefer `moved` blocks over `state mv` when the rename should persist for
    the whole team: the move is committed to git and applied by everyone's
    next plan, while `state mv` only fixes your local state.

---

## 09. State surgery: mv, rm and force-unlock
State is data - and like data it can be moved and pruned:

```sh
terraform state mv null_resource.old null_resource.new   # rename an address
terraform state rm null_resource.orphan                  # stop managing it
terraform state list -json | jq '.resources[].type'      # machine-readable
```

- `state mv` is how you rename a resource *without* destroying it: move
  the state entry, rename it in config, plan again - "0 changes".
- `state rm` orphans a resource: Terraform stops managing it, the real
  thing stays alive. Use it when adopting or decommissioning by hand.
- A stale lock (interrupted apply) is cleared with `terraform force-unlock`.

!!! warning
    Always back up `terraform.tfstate` before surgery - it is a plain file
    and `cp terraform.tfstate terraform.tfstate.bak` is the cheapest
    insurance there is.

---

## Hands-on Tasks

#### 01. Read the state file

Apply a small configuration and open the raw state JSON. Identify the
`resources` array and the resource's attributes.

#### Scenario:
  ◦ `terraform.tfstate` exists after apply.
  ◦ `jq` (or python) shows `terraform_version`, `resources`.

!!! tip "Hint"
    `cat terraform.tfstate | python3 -m json.tool | head -30`.

<details>
<summary>Solution</summary>

```sh
# reuse Lab 03's project or recreate quickly:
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

!!! tip "Hint"
    `terraform state mv old new` + edit main.tf + `terraform plan`.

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

!!! tip "Hint"
    `terraform state rm <address>` then `terraform plan`.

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

!!! tip "Hint"
    `terraform import null_resource.greeting <id>` - for null_resource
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

#### 05. Rename a resource with state mv

Create a resource, rename it in config *and* state, and prove the plan
stays empty - no destroy, no recreate.

#### Scenario:
  ◦ After mv + config rename: "No changes."
  ◦ `state list` shows the new address.

!!! tip "Hint"
    `terraform state mv null_resource.a null_resource.b` then edit
    the config.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/12-state && cd ~/tf/12-state
cat > main.tf <<'EOF'
resource "null_resource" "a" {
  triggers = { x = "1" }
}
EOF
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
terraform state mv null_resource.a null_resource.b
# now rename in main.tf: resource "null_resource" "b" { ... }
terraform plan | tail -2
# No changes. Infrastructure is up-to-date.
terraform destroy -auto-approve >/dev/null
```

</details>

#### 06. Orphan a resource with state rm

Remove a resource from state while leaving it in config commented out -
and confirm the resource itself was NOT destroyed.

#### Scenario:
  ◦ `state list` no longer shows the resource.
  ◦ The plan is empty afterwards (config and state agree).

!!! tip "Hint"
    `terraform state rm` then delete the block from config.

<details>
<summary>Solution</summary>

```sh
terraform apply -auto-approve >/dev/null
terraform state rm null_resource.a
# delete the resource block from main.tf
terraform plan | tail -2
# No changes. Infrastructure is up-to-date.
# (null_resource.a still exists in the cloud/provider - it is just
#  no longer managed)
```

</details>

#### 07. Read state as JSON

Dump the state in JSON and extract resource types and IDs with jq - the
shape CI scripts and audit tools consume.

#### Scenario:
  ◦ `state list -json` parses as valid JSON.
  ◦ jq extracts type names and the provider-assigned IDs.

!!! tip "Hint"
    `terraform state list -json | jq ...`.

<details>
<summary>Solution</summary>

```sh
terraform state list -json | jq -r '.resources[] | "\(.type).\(.name)"'
terraform show -json | jq -r '.values.root_module.resources[] | "\(.address): \(.id)"'
```

</details>
