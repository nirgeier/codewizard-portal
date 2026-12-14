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

- Lab 12 or 13 completed (a project with Kubernetes resources)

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
| `Duplicate object key` / count-index errors | repetition misuse (Lab 06) |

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
# legacy equivalent: terraform taint <address> (deprecated since 1.9-ish,
# -replace is the modern form)
```

---

## 05. TF_LOG

```sh
TF_LOG=DEBUG terraform plan 2>&1 | grep -i "provider" | head
TF_LOG_PATH=tflog.txt terraform apply   # full log to file
```

---

## Hands-on Tasks

#### 01. Format and validate a messy file

Write a deliberately mis-formatted configuration, fix it with `terraform fmt`,
and prove `fmt -check` passes afterwards.

#### Scenario:
  ◦ Before: `fmt -check` reports the file needs formatting.
  ◦ After `fmt`: check exits 0.

**Hint:** use tabs/spaces mixed and missing newline; `terraform fmt -check; echo $?`.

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

**Hint:** write `var.nope` somewhere; run validate; then fix it.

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

In a project with a namespace + deployment (Lab 13), print the graph and
identify the dependency edge between them.

#### Scenario:
  ◦ The graph contains both resource nodes and an edge between them.
  ◦ `grep` finds `kubernetes_deployment` referencing the namespace.

**Hint:** `terraform graph | grep -E "namespace|deployment"`.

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

**Hint:** `terraform apply -replace="kubernetes_namespace.codewizard"`.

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

**Hint:** `TF_LOG=DEBUG TF_LOG_PATH=tflog.txt terraform plan >/dev/null`.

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