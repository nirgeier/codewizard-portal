# State Backends

- The **backend** decides where state lives and how concurrent runs are
  coordinated. The default is a local file; teams need shared, locked state.
- A `backend` block inside `terraform` configures it: S3 + DynamoDB, GCS,
  Azure, HTTP, PostgreSQL, or an explicitly configured local backend.
- **State locking** prevents two applies from corrupting state at once.
- `terraform init -migrate-state` moves state between backends safely.

---

## What will we learn?

- The backend block and `-backend-config`
- What each major backend provides (storage + locking)
- Locking mechanics: `.terraform.tfstate.lock.info`
- Migrating state with `-migrate-state`
- `terraform state pull` / `state push` for manual surgery

---

## Prerequisites

- Any working Terraform project (Lab 03 or later)

---

## 01. Backends at a glance

| Backend | Storage | Locking |
|---|---|---|
| `local` (default) | file on disk | none (file locks only) |
| `s3` | S3 bucket | DynamoDB table |
| `gcs` | GCS bucket | built-in (object generations) |
| `azurerm` | Blob container | leases |
| `http` | any HTTP endpoint | endpoint-dependent |
| `pg` | PostgreSQL | advisory locks |

---

## 02. Configuring a backend

```hcl
terraform {
  backend "s3" {
    bucket       = "my-tf-state"
    key          = "prod/terraform.tfstate"
    region       = "us-east-1"
    use_lockfile = true   # S3-native locking (Terraform 1.10+)
  }
}
```

Secrets/region can stay out of HCL:

```sh
terraform init -backend-config="bucket=other-bucket" -reconfigure
```

---

## 03. Locking in action

While an apply holds the lock, a second run fails fast:

```sh
terraform apply &
sleep 1 && terraform plan
# Error: Error acquiring the state lock
# Lock Info: ... ID: ... Operation: OperationTypeApply
```

---

## 04. Migrating state

```sh
terraform init -migrate-state
# Do you want to copy existing state to the new backend? "yes"
```

---

## 05. state pull / push

```sh
terraform state pull > backup.tfstate     # snapshot
terraform state push backup.tfstate       # restore (dangerous - use with care)
```

---

## 06. How backend configuration is actually applied

The backend is configured at `terraform init` time, not at plan time:

```text
.terraform/
└── terraform.tfstate    # remembers which backend this working dir uses
```

```sh
cat .terraform/terraform.tfstate
# {"backend": {"type": "local", "config": {"path": "states/prod.tfstate"}}}
```

Rules that follow from this:

- The `backend` block **cannot use variables or locals** - only literal
  values. That is why partial configuration exists:

```hcl
terraform {
  backend "s3" {
    key    = "prod/terraform.tfstate"
    region = "us-east-1"
    # bucket comes from -backend-config
  }
}
```

```sh
terraform init -backend-config="bucket=my-tf-state"
terraform init -backend-config=backend.hcl     # or a file with the rest
```

- Changing the backend block requires `terraform init` again:
  - `-reconfigure` - use the new backend, ignore existing state
  - `-migrate-state` - copy existing state to the new backend (asks first)
  - `-upgrade` - also update providers to the newest allowed versions

```sh
terraform init -migrate-state -backend-config=backend.hcl
```

!!! warning
    Forgetting to re-init after changing the backend means Terraform keeps
    using the OLD backend silently - the `.terraform/terraform.tfstate` file
    wins until init rewrites it.

---

## 07. Locking in detail

When a backend supports locking, an operation takes a lock and writes its
details:

```sh
cat .terraform.tfstate.lock.info
# {"ID":"8f2c...","Operation":"OperationTypeApply","Who":"nir@host",
#  "Version":"1.17.3","Created":"2026-12-16T10:00:00Z","Info":""}
```

```sh
terraform plan
# Error: Error acquiring the state lock
# Lock Info:
#   ID:        8f2c...
#   Path:      states/prod.tfstate
#   Operation: OperationTypeApply
#   Who:       nir@host
#   Version:   1.17.3
#   Created:   2026-12-16 ...
```

Options:

| Flag | Effect |
|---|---|
| `-lock-timeout=5m` | wait up to 5m for the lock instead of failing |
| `-lock=false` | do not lock at all - only for read-only inspection, dangerous for apply |
| `terraform force-unlock <ID>` | break a lock left by a crashed run - only after verifying nobody is actually running |

!!! warning
    `force-unlock` while another apply is genuinely running = two writers on
    one state file = corruption. Check `Who`/`Created` in the lock info first.

---

## 08. The kubernetes backend - fits this course

Terraform has a native `kubernetes` backend: state is stored as a Secret in
your cluster.

```hcl
terraform {
  backend "kubernetes" {
    namespace     = "terraform-state"
    secret_suffix = "tf-labs"
    config_path   = "~/.kube/config"
  }
}
```

```sh
kubectl create namespace terraform-state
terraform init
kubectl get secrets -n terraform-state
# tfstate-default-tf-labs   Opaque   1   5s
```

Locking is lease-based, so two runs cannot apply at once. Good for this lab
environment and for teams whose CI already runs in the cluster.

---

## 09. Consuming another project's state

State is also an API between projects: the `terraform_remote_state` data
source reads another state's outputs.

```hcl
data "terraform_remote_state" "network" {
  backend = "local"        # or s3, gcs, ...
  config = {
    path = "${path.module}/../network/terraform.tfstate"
  }
}

# data.terraform_remote_state.network.outputs.vpc_id
```

!!! note
    The data source reads the state file directly - it needs read access to
    the backend and sees only `outputs` (not resources). Declare the outputs
    you want to share in the producing project.

---

## 10. Choosing a backend - checklist

1. **Shared** - every teammate and CI job reads the same state.
2. **Locked** - the backend supports locking (or a lock table/lease).
3. **Encrypted at rest** - state contains secrets in plaintext.
4. **Versioned** - object versioning or backend history for recovery.
5. **Access-controlled** - only the apply role can write; plan roles read.
6. **Backed up** - `state pull` snapshots before risky surgery.

| Team shape | Reasonable backend |
|---|---|
| solo / course labs | `local` |
| AWS | `s3` + `use_lockfile` (or DynamoDB) |
| GCP | `gcs` |
| Azure | `azurerm` |
| already in a k8s cluster | `kubernetes` |
| GitLab / plain HTTP runner | `http` |
| Terraform Cloud users | `cloud` / `remote` |

---

## 11. Partial configuration and state migration

A backend block can be completed at init time without editing code -
**partial configuration**:

```hcl
terraform {
  backend "s3" {}   # empty: filled by -backend-config
}
```

```sh
terraform init   -backend-config="bucket=my-tf-state"   -backend-config="key=team/dev.tfstate"   -backend-config="region=eu-west-1"
```

- Credentials and buckets stay out of the repository; each environment
  supplies its own `-backend-config` (or a `backend.config` file).
- Moving state between backends is `terraform init -migrate-state`:
  Terraform copies the state and asks for confirmation.
- The local backend supports locking too (`.terraform.tfstate.lock.info`)
  - enough for a single writer, never for a team.

```sh
terraform init -migrate-state     # copy state to the new backend
terraform state pull > backup.json  # always snapshot before migrating
```

---

## Hands-on Tasks

#### 01. Configure an explicit local backend

Move from the implicit default to an explicit `local` backend block with a
custom path, and re-init.

#### Scenario:
  ◦ After `init -reconfigure`, state lives at the configured path.
  ◦ `terraform plan` still works unchanged.

!!! tip "Hint"
    `backend "local" { path = "states/prod.tfstate" }` + `init -reconfigure`.

<details>
<summary>Solution</summary>

```hcl
terraform {
  backend "local" {
    path = "states/prod.tfstate"
  }
}
```

```sh
mkdir -p states
terraform init -reconfigure
ls states/
# prod.tfstate

terraform plan | tail -2   # works as before
```

</details>

#### 02. Watch the lock file appear

Start a slow apply in the background and inspect the lock file while it
runs; then show a second command is rejected.

#### Scenario:
  ◦ `.terraform.tfstate.lock.info` exists during the apply.
  ◦ A concurrent plan/apply reports "Error acquiring the state lock"
    (for backends with locking; for local, the file is the mechanism).

!!! tip "Hint"
    `(terraform apply -auto-approve &); sleep 0.3; ls .terraform*lock*`.

<details>
<summary>Solution</summary>

```sh
# a slow apply keeps the lock briefly:
(terraform apply -auto-approve >/dev/null 2>&1 &)
sleep 0.3
ls -la .terraform.tfstate.lock.info 2>/dev/null || echo "apply already finished"

# wait for it to end:
while pgrep -f "terraform apply" >/dev/null; do sleep 0.5; done
ls .terraform.tfstate.lock.info 2>/dev/null || echo "lock released after apply"
```

With a locking backend (s3+lockfile / gcs), a concurrent run instead fails
with `Error acquiring the state lock` and prints the Lock Info block.

</details>

#### 03. Migrate state between backends

Switch the backend block from one local path to another and migrate the
existing state into it.

#### Scenario:
  ◦ `init -migrate-state` copies state to the new path.
  ◦ Resources survive: `state list` is identical before and after.

!!! tip "Hint"
    change `path`, run `init -migrate-state`, answer yes.

<details>
<summary>Solution</summary>

```sh
terraform state list > /tmp/before.txt

# edit backend block: path = "states/dev.tfstate"
terraform init -migrate-state
# Do you want to continue? yes / Copy complete.

ls states/
# dev.tfstate  prod.tfstate

terraform state list > /tmp/after.txt
diff /tmp/before.txt /tmp/after.txt && echo "state migrated intact"
```

</details>

#### 04. Snapshot and inspect state with state pull

Pull the state to a file, pretty-print it, and confirm the resource entries
are all there - the backup pattern before risky operations.

#### Scenario:
  ◦ `state pull > backup.tfstate` produces valid JSON.
  ◦ `jq`/python shows `terraform_version` and every resource.

!!! tip "Hint"
    `terraform state pull | python3 -m json.tool | head`.

<details>
<summary>Solution</summary>

```sh
terraform state pull > backup.tfstate
python3 -m json.tool backup.tfstate | head -8
# {
#     "version": 4,
#     "terraform_version": "1.9.x",
#     "serial": 3,
#     ...

# count managed resources:
python3 -c "import json; print(len(json.load(open('backup.tfstate'))['resources']))"
```

</details>

#### 05. Compare the backends you would choose

Answer the design question: which backend for which team shape? Verify your
reasoning by checking what each backend supports (docs or the table above).

#### Scenario:
  ◦ Solo/local lab → `local` is fine.
  ◦ Team on AWS → `s3` + locking; on GCP → `gcs`; heterogeneous CI → `http`
    or `pg`.

!!! tip "Hint"
    no commands needed beyond recalling section 01 - write your answer
    as a comment in the lab directory.

<details>
<summary>Solution</summary>

Decision rules of thumb:

- **Local backend**: single user, no CI - exactly this course's labs.
- **S3 + lockfile / DynamoDB**: AWS teams; mature locking, versioning.
- **GCS**: GCP teams; object-generation locking is built in.
- **PostgreSQL**: when you already run it and want one less cloud service.
- **HTTP**: cheap self-hosted option (e.g. a small state server) - locking
  depends on the implementation, evaluate carefully.

Whatever you pick: state is the source of truth - back it up, lock it, and
never commit it to git.

</details>

#### 06. Drive a backend with partial configuration

Write an empty `backend "local" {}` block and complete it at init time
with `-backend-config`, keeping the repo free of environment specifics.

#### Scenario:
  ◦ init succeeds with backend values supplied on the command line.
  ◦ The state file lands where the config pointed.

!!! tip "Hint"
    `backend "local" {}` + `-backend-config="path=remote.tfstate"`.

<details>
<summary>Solution</summary>

```hcl
terraform {
  backend "local" {}
}

resource "null_resource" "remote" {
  triggers = { x = "1" }
}
```

```sh
terraform init -backend-config="path=my-remote.tfstate"
terraform apply -auto-approve >/dev/null
ls my-remote.tfstate    # state lives here, not terraform.tfstate
```

</details>

#### 07. Migrate state between backends

Snapshot the state, switch the backend (local path A -> path B) and
migrate - then verify the resources survived.

#### Scenario:
  ◦ `init -migrate-state` copies the state.
  ◦ `state list` shows the same resources afterwards.

!!! tip "Hint"
    `terraform state pull > backup.json` first.

<details>
<summary>Solution</summary>

```sh
terraform state pull > backup.json
# edit the backend block / init flags to a new path
terraform init -migrate-state -backend-config="path=migrated.tfstate"
terraform state list          # null_resource.remote still there
ls migrated.tfstate
```

</details>

#### 08. Simulate a lock and recover

Take a lock (an apply interrupted mid-flight, or `force-unlock` practice):
observe the locked-state error and clear it safely.

#### Scenario:
  ◦ A second init/apply while locked fails with the lock info.
  ◦ `terraform force-unlock <ID>` clears it.

!!! tip "Hint"
    the error message prints the lock ID; force-unlock accepts it.

<details>
<summary>Solution</summary>

```sh
# with the local backend, a stale lock file simulates this:
echo '{"ID":"deadbeef","Operation":"operate","Info":"","Version":1}' > .terraform.tfstate.lock.info
terraform plan 2>&1 | grep -i "lock" | head -2
terraform force-unlock deadbeef
terraform plan >/dev/null && echo "unlocked"
```

</details>
