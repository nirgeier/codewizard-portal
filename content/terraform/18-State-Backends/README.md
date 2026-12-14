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

- Any working Terraform project (Lab 01 or later)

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

## Hands-on Tasks

#### 01. Configure an explicit local backend

Move from the implicit default to an explicit `local` backend block with a
custom path, and re-init.

#### Scenario:
  ◦ After `init -reconfigure`, state lives at the configured path.
  ◦ `terraform plan` still works unchanged.

**Hint:** `backend "local" { path = "states/prod.tfstate" }` + `init -reconfigure`.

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

**Hint:** `(terraform apply -auto-approve &); sleep 0.3; ls .terraform*lock*`.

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

**Hint:** change `path`, run `init -migrate-state`, answer yes.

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

**Hint:** `terraform state pull | python3 -m json.tool | head`.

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

**Hint:** no commands needed beyond recalling section 01 - write your answer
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