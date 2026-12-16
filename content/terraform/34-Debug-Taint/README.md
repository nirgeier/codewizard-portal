# Debug & Taint

- `terraform fmt` and `terraform validate` are the first line of defense.
- Reading error messages precisely is a Terraform skill - this lab drills it.
- `terraform graph` visualizes dependencies; `taint`/`-replace` force
  recreation when in-place updates are not enough.
- Debug logging (`TF_LOG`) exposes what the provider actually does.

---

## What will we learn?

- Formatting and validating like a pro
- Reading and fixing the three most common error classes
- `terraform graph` for dependency visualization
- Forcing replacement with `taint` (legacy) / `-replace` (modern)
- `TF_LOG=DEBUG` for provider-level debugging

---

## Prerequisites

- Lab 26 or 27 completed (a project with Kubernetes resources)

---

## 01. fmt and validate

```sh
terraform fmt          # rewrites files canonically
terraform fmt -check   # CI mode: fails if anything is unformatted
terraform validate     # static analysis of the whole configuration
```

---

## 02. Common error classes

| Error | Typical cause |
|---|---|
| `Reference to undeclared input variable` | typo in `var.name` |
| `Invalid condition` / validation failures | your own `validation` block fired |
| `Provider configuration not present` | missing `provider` block or `init` |
| `Duplicate object key` / count-index errors | repetition misuse (Lab 08) |

---

## 03. graph

```sh
terraform graph -type=plan | dot -Tsvg > graph.svg
# or simply:
terraform graph | grep -E "kubernetes_" | head
```

---

## 04. taint and -replace

```sh
terraform apply -replace="kubernetes_namespace.codewizard"
# legacy equivalent: terraform taint <address> (deprecated since 0.15.2,
# -replace is the modern form)
```

---

## 05. TF_LOG

```sh
TF_LOG=DEBUG terraform plan 2>&1 | grep -i "provider" | head
TF_LOG_PATH=tflog.txt terraform apply   # full log to file
```

---

## 06. Log levels and subsystems

```sh
TF_LOG=TRACE terraform plan            # most verbose - hcl traces, API bodies
TF_LOG=DEBUG terraform plan            # provider requests/responses
TF_LOG=INFO terraform plan

TF_LOG_CORE=DEBUG terraform plan      # only Terraform core logs
TF_LOG_PROVIDER=TRACE terraform plan  # only provider logs
TF_LOG_PATH=tflog.txt terraform plan  # write to file instead of stderr
```

Levels, from most to least verbose: `TRACE`, `DEBUG`, `INFO`, `WARN`,
`ERROR`, `OFF`.

!!! warning
    Logs include provider request bodies - which can contain secret values
    and tokens. Never attach a TF_LOG file to a public issue; scrub it first
    (`sed` out base64 blobs, tokens, kubeconfig data).

Useful greps:

```sh
grep -E "provider\.kubernetes: (GET|POST|PUT|DELETE|PATCH)" tflog.txt | head
grep -iE "error|panic|retry" tflog.txt | head -20
```

---

## 07. Reading plans like a pro

The plan symbols tell you exactly what will happen:

| Symbol | Meaning |
|---|---|
| `+` | create |
| `~` | update in place |
| `-` | destroy |
| `-/+` | replace: destroy then create (default) |
| `+/-` | replace: create then destroy (`create_before_destroy`) |
| `<=` | read a data source |
| `(known after apply)` | value only known after the operation |

```sh
terraform plan -json | jq 'select(.type == "change_summary")'
terraform show -json tf.plan | jq '.resource_changes[] | {address, actions: .change.actions}'
```

The `actions` array is exactly what the symbols mean:
`["create"]`, `["update"]`, `["delete"]`, `["delete", "create"]` (replace),
`["read"]`.

When an error appears, read it bottom-up:

```text
Error: Unsupported argument
  on main.tf line 12, in resource "kubernetes_deployment" "web":
  12:   replicas = 2
```
file, line, block, then the offending argument - fix one error at a time,
re-run validate.

---

## 08. When to force replacement

| Situation | Tool |
|---|---|
| provider bug leaves an object half-created | `-replace=<addr>` |
| immutable field changed (name, namespace) | automatic `-/+` - no action needed |
| object was deleted outside Terraform | plain apply recreates it |
| you just want to restart pods | `kubectl rollout restart` - not a Terraform job |
| resource stuck in state with `Tainted` status | `-replace` clears it |

```sh
terraform plan -replace="kubernetes_namespace.codewizard"
terraform apply -replace="kubernetes_namespace.codewizard"
```

!!! note
    Replacement destroys dependents' inputs too: replacing a namespace can
    cascade into everything inside it. Always read the plan before applying
    a replacement.

---

## 09. Debugging provider-level problems

```sh
terraform providers                     # what is installed
terraform providers lock -platform=linux_amd64   # add another platform's hashes
terraform version                       # CLI + provider versions
```

- **Provider crash**: Terraform writes `crash.log` next to your working dir -
  keep it, it has the Go stack trace.
- **Hang**: raise verbosity, watch for a request that never returns; add
  `-parallelism=1` to rule out concurrency.
- **Weird diff**: `terraform plan -refresh=false` shows whether the diff comes
  from refresh or from config.
- **Suspicious state**: `terraform state show <addr>` and
  `terraform show -json | jq`.

```sh
ls crash.log 2>/dev/null && head -30 crash.log
```

---

## 10. TF_LOG: reading what Terraform actually does

When a provider misbehaves, the logs are the source of truth:

```sh
TF_LOG=INFO  terraform apply          # terminal noise
TF_LOG=DEBUG terraform apply          # everything (huge!)
TF_LOG=TRACE terraform apply          # API-level detail

TF_LOG_PATH=tf.log terraform plan     # write to a file instead
TF_LOG_CORE=1 terraform plan          # core-only logs
```

Levels, loudest first: `TRACE` > `DEBUG` > `INFO` > `ERROR`. Start at
`DEBUG` with `TF_LOG_PATH` and grep for the failing resource.

What to look for:

- `provider registry.terraform.io/...` lines - plugin traffic and errors
- HTTP request/response dumps (with `TRACE`) - API payloads
- `[ERROR]` lines - the actual failure, usually with a fix hint

```sh
grep -n "ERROR\|error" tf.log | head       # find the failure
grep -n "kubernetes_namespace" tf.log | head  # trace one resource
```

!!! tip
    `terraform providers schema -json` and `terraform state pull` are the
    other two debug primitives: schema for "what arguments exist", state
    for "what Terraform thinks exists".

---

## Hands-on Tasks

#### 01. Format and validate a messy file

Write a deliberately mis-formatted configuration, fix it with `terraform fmt`,
and prove `fmt -check` passes afterwards.

#### Scenario:
  ◦ Before: `fmt -check` reports the file needs formatting.
  ◦ After `fmt`: check exits 0.

!!! tip "Hint"
    use tabs/spaces mixed and missing newline; `terraform fmt -check; echo $?`.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/14-debug && cd ~/tf/14-debug
printf 'resource "null_resource" "x" {\ntriggers={a=1}\n}\n' > main.tf

terraform fmt -check
# main.tf
# Exit: 1  <- needs formatting

terraform fmt        # rewrites canonically
terraform fmt -check && echo "clean"
# clean
```

</details>

#### 02. Break it on purpose and read the error

Introduce an unknown variable reference, run `terraform validate`, and
identify the error class from the message.

#### Scenario:
  ◦ validate fails with "Reference to undeclared input variable".
  ◦ The message points at file and line.

!!! tip "Hint"
    write `var.nope` somewhere; run validate; then fix it.

<details>
<summary>Solution</summary>

```sh
cat >> main.tf <<'EOF'
output "bad" {
  value = var.nope
}
EOF

terraform validate
# ╷
# │ Error: Reference to undeclared input variable
# │
# │   on main.tf line 5, in output "bad":
# │    5:   value = var.nope
# │ The given input variable name is not declared...

# fix:
sed -i '' '/output "bad"/,+2d' main.tf 2>/dev/null || sed -i '/output "bad"/,+2d' main.tf
terraform validate   # Success!
```

</details>

#### 03. Visualize the dependency graph

In a project with a namespace + deployment (Lab 27), print the graph and
identify the dependency edge between them.

#### Scenario:
  ◦ The graph contains both resource nodes and an edge between them.
  ◦ `grep` finds `kubernetes_deployment` referencing the namespace.

!!! tip "Hint"
    `terraform graph | grep -E "namespace|deployment"`.

<details>
<summary>Solution</summary>

```sh
terraform graph | grep -E "kubernetes_(namespace|deployment)" | head -5
# ... "kubernetes_namespace.codewizard" ...
# ... "kubernetes_deployment.web" ...
# (edges show deployment depends on namespace)

# nicer, if graphviz is installed:
terraform graph -type=plan | dot -Tpng -o graph.png
```

</details>

#### 04. Force replacement with -replace

Force the namespace (or deployment) to be recreated without changing the
configuration, and verify the cluster object is new (new UID).

#### Scenario:
  ◦ Plan shows `1 to destroy, 1 to add` (replacement).
  ◦ After apply, `kubectl get ns -o jsonpath uid` changed.

!!! tip "Hint"
    `terraform apply -replace="kubernetes_namespace.codewizard"`.

<details>
<summary>Solution</summary>

```sh
OLD_UID=$(kubectl get ns codewizard -o jsonpath='{.metadata.uid}')

terraform apply -replace="kubernetes_namespace.codewizard" -auto-approve
# Plan: 1 to add, 0 to change, 1 to destroy.

NEW_UID=$(kubectl get ns codewizard -o jsonpath='{.metadata.uid}')
echo "$OLD_UID"; echo "$NEW_UID"   # different UIDs = replaced
```

</details>

#### 05. Capture provider debug logs

Run a plan with `TF_LOG=DEBUG` redirected to a file, then find the provider
HTTP/API calls in the log.

#### Scenario:
  ◦ `TF_LOG_PATH` writes the full debug log to disk.
  ◦ Grepping the log finds provider request lines.

!!! tip "Hint"
    `TF_LOG=DEBUG TF_LOG_PATH=tflog.txt terraform plan >/dev/null`.

<details>
<summary>Solution</summary>

```sh
TF_LOG=DEBUG TF_LOG_PATH=tflog.txt terraform plan > /dev/null 2>&1

grep -iE "provider|http" tflog.txt | head -5
# 2026-12-14... [DEBUG] provider.kubernetes: GET https://127.0.0.1:.../api/v1/...
# 2026-12-14... [DEBUG] ... POST/PUT ...

wc -l tflog.txt   # thousands of lines - filter aggressively!
rm tflog.txt
```

</details>

#### 06. Capture and read a DEBUG log

Run a plan with `TF_LOG_PATH` at DEBUG level and find the provider
traffic for one resource.

#### Scenario:
  ◦ A log file is written (not just terminal noise).
  ◦ Grepping it shows provider activity.

!!! tip "Hint"
    `TF_LOG=DEBUG TF_LOG_PATH=tf.log terraform plan`.

<details>
<summary>Solution</summary>

```sh
TF_LOG=DEBUG TF_LOG_PATH=tf.log terraform plan >/dev/null 2>&1
wc -l tf.log                      # thousands of lines
grep -c "provider" tf.log         # provider traffic captured
grep -n "ERROR" tf.log | head -3  # (usually none on a clean plan)
```

</details>

#### 07. Visualize the dependency graph

Render the graph in DOT and count the edges - understanding the graph is
half of debugging ordering problems.

#### Scenario:
  ◦ `terraform graph` outputs valid DOT.
  ◦ The edge count grows when you add a dependency.

!!! tip "Hint"
    `terraform graph | grep -c '\->'`.

<details>
<summary>Solution</summary>

```sh
terraform graph | grep -c '\->'          # baseline edges
# add: depends_on = [null_resource.other]  (or a real reference)
terraform graph | grep -c '\->'          # more edges
terraform graph | head -5                 # digraph { ... }
```

</details>

#### 08. Replace instead of taint

Force a replacement of one resource with `apply -replace` (the modern
form of `terraform taint`) and verify only that resource is replaced.

#### Scenario:
  ◦ Plan shows exactly one destroy + one create.
  ◦ The other resources are untouched.

!!! tip "Hint"
    `terraform apply -replace='null_resource.hello' -auto-approve`.

<details>
<summary>Solution</summary>

```sh
terraform apply -auto-approve >/dev/null   # two or more resources
terraform plan -replace='null_resource.hello' | tail -3
# Plan: 1 to add, 0 to change, 1 to destroy.
terraform apply -replace='null_resource.hello' -auto-approve >/dev/null
terraform state list    # everything still managed
```

</details>
