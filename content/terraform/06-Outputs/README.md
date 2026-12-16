# Outputs

- **Output values** expose information about your infrastructure - names,
  IDs, endpoints, kubeconfig snippets.
- Outputs are the contract between configurations: modules publish them,
  parents consume them.
- `sensitive = true` keeps secrets out of plan/apply logs.
- `terraform output` reads them from state without re-applying.

---

## What will we learn?

- Declaring outputs, including computed ones from resources
- Marking outputs sensitive and what changes in the CLI output
- Consuming outputs of another configuration via `terraform remote_state`
  (the data source pattern)
- Filtering and formatting output from the CLI

---

## Prerequisites

- Terraform installed; Lab 05 variables are familiar

---

## 01. Declare an output

```hcl
output "namespace_name" {
  description = "The namespace Terraform created"
  value       = "codewizard"
}

output "cluster_endpoint" {
  description = "Computed from a resource attribute"
  value       = null_resource.hello.id
}
```

---

## 02. Sensitive outputs

```hcl
output "api_token" {
  value     = var.api_token
  sensitive = true
}
```

```sh
terraform output api_token
# (sensitive value - pass -json or read the state directly if you must)
```

---

## 03. CLI usage

```sh
terraform output                 # all outputs, human-readable
terraform output -json           # machine-readable
terraform output namespace_name  # one output, raw value
terraform output -raw namespace_name   # no quotes / no type wrapper
```

---

## 04. Outputs as a contract

A module's outputs are its public API. The parent references them:

```hcl
module "ns" {
  source = "./modules/namespace"
}

output "ns_name" {
  value = module.ns.name
}
```

Module outputs are namespaced: `module.<name>.<output>`.

---

## 05. Every output attribute

```hcl
output "kubeconfig" {
  description = "Kubeconfig for the created cluster"
  value       = kind_cluster.this.kubeconfig
  sensitive   = true
  depends_on  = [kind_cluster.this]

  precondition {
    condition     = length(kind_cluster.this.endpoint) > 0
    error_message = "Cluster endpoint is empty - did the cluster fail to start?"
  }
}
```

- `value` is the only required attribute.
- `depends_on` makes the output wait for something it does not reference
  (rarely needed - references already create dependencies).
- `precondition` asserts something before the output is evaluated and fails
  the run with your message.
- `sensitive` propagates to consumers: a parent that re-exports it must mark
  its own output sensitive too.

---

## 06. Outputs in scripts and pipelines

```sh
terraform output -json | jq -r 'keys[]'                   # all names
terraform output -json | jq -r '.cluster_endpoint.value'  # one value (note .value)
NAMESPACE=$(terraform output -raw namespace_name)
```

- `-json` keeps types (numbers stay numbers); each entry is
  `{ "sensitive": bool, "type": ..., "value": ... }`.
- `-raw` prints the bare string without quoting.
- A missing output exits non-zero - guard with
  `terraform output -json | jq -e '.name'`.
- `terraform output` reads from state only; it never re-plans or re-applies.

---

## 07. Sensitive outputs and JSON consumption

- `sensitive = true` on an output masks it in plan/apply console output -
  the value still lands in the state file (that is where backends and
  encryption matter, see Lab 13).
- `terraform output -json` is the CI-friendly form: every output becomes a
  JSON value, parseable with `jq` or any tool.

```hcl
output "endpoint" {
  value     = "https://${var.host}"
  sensitive = true
}
```

```sh
terraform output -json | jq -r '.endpoint.value'
terraform output -json | jq 'keys'          # list output names
```

- Outputs are also the *only* way one configuration reads another's data -
  remote state outputs are covered in Lab 13.

---

## Hands-on Tasks

#### 01. Publish values from a configuration

Create a configuration with two outputs - one literal, one computed from a
resource - and read both from the CLI.

#### Scenario:
  ◦ After apply, `terraform output` must show both values.
  ◦ The computed one comes from `null_resource`'s `id`.

!!! tip "Hint"
    `output` blocks referencing `null_resource.x.id`.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "hello" {
  triggers = { message = "outputs lab" }
}

output "greeting" {
  description = "Literal output"
  value       = "hello from outputs"
}

output "resource_id" {
  description = "Computed output"
  value       = null_resource.hello.id
}
```

```sh
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
terraform output
# greeting     = "hello from outputs"
# resource_id  = "..."
```

</details>

#### 02. Extract a single output in a shell

Use the CLI to capture one output into a shell variable - the glue pattern
for scripts and CI.

#### Scenario:
  ◦ A deploy script needs exactly one value, unquoted.
  ◦ `-raw` gives the bare string; without it you get JSON quoting.

!!! tip "Hint"
    `NAME=$(terraform output -raw greeting)`.

<details>
<summary>Solution</summary>

```sh
GREETING=$(terraform output -raw greeting)
echo "$GREETING"
# hello from outputs

terraform output -json | jq -r '.resource_id.value'
# the id, unquoted (jq required)
```

</details>

#### 03. Redact a secret output

Make an output sensitive and prove the CLI redacts it in both human and JSON
modes.

#### Scenario:
  ◦ `terraform output` shows `(sensitive value)`.
  ◦ `-json` shows the value only with `-json` + explicit reading of state.

!!! tip "Hint"
    `sensitive = true` on the output block.

<details>
<summary>Solution</summary>

```hcl
variable "api_token" {
  type    = string
  default = "s3cr3t"
}

output "token" {
  value     = var.api_token
  sensitive = true
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform output token
# (sensitive value)

terraform output -json token
# "s3cr3t"   <- JSON mode reveals it; treat -json with care
```

</details>

#### 04. Chain outputs across two configurations

Create a child directory with an output, then consume it from a parent
configuration using a `terraform_remote_state`-style local data source
pattern (two directories, one output chain).

#### Scenario:
  ◦ The child publishes `message`; the parent must print it.
  ◦ Local state consumption uses the `terraform_remote_state` data source.

!!! tip "Hint"
    parent needs `data "terraform_remote_state" "child"` with backend
    "local" pointing at the child's state file.

<details>
<summary>Solution</summary>

```sh
mkdir -p child parent && cd child
cat > main.tf <<'EOF'
output "message" {
  value = "chained from child"
}
resource "null_resource" "c" { triggers = { m = "1" } }
EOF
terraform init >/dev/null && terraform apply -auto-approve >/dev/null

cd ../parent
cat > main.tf <<'EOF'
data "terraform_remote_state" "child" {
  backend = "local"
  config = {
    path = "${abspath(path.module)}/../child/terraform.tfstate"
  }
}

output "child_message" {
  value = data.terraform_remote_state.child.outputs.message
}
EOF
terraform init >/dev/null
terraform output -raw child_message
# chained from child
```

</details>

#### 05. Mask an output and read it anyway

Create a sensitive output, confirm it is masked in normal output, then
read its value with `terraform output -json`.

#### Scenario:
  ◦ Plain `terraform output` shows `(sensitive value)`.
  ◦ `-json` mode still carries the real value.

!!! tip "Hint"
    `terraform output` vs `terraform output -json`.

<details>
<summary>Solution</summary>

```hcl
output "greeting" {
  value     = "hello terraform"
  sensitive = true
}
```

```sh
terraform output greeting        # (sensitive value)
terraform output -json greeting | jq -r .value
# "hello terraform"
```

</details>

#### 06. Derive an output from resource data

Build an output by transforming resource attributes with functions -
names, IDs and endpoints are rarely used raw.

#### Scenario:
  ◦ The output is computed from another output or a local, not hardcoded.
  ◦ `join`/`format` produce a clean string.

!!! tip "Hint"
    `output "list" { value = join(", ", [...]) }`.

<details>
<summary>Solution</summary>

```hcl
locals {
  servers = ["web-1", "web-2", "db-1"]
}

output "inventory" {
  value = format("servers: %s", join(" | ", local.servers))
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform output inventory
# servers: web-1 | web-2 | db-1
```

</details>

#### 07. Parse outputs with jq in a pipeline

Export all outputs as JSON and use them in a shell pipeline - the shape
CI scripts use to react to Terraform results.

#### Scenario:
  ◦ `terraform output -json` parses as valid JSON.
  ◦ A jq expression extracts a list of names and values.

!!! tip "Hint"
    `terraform output -json | jq -r 'to_entries[] | "\(.key)=\(.value.value)"'`.

<details>
<summary>Solution</summary>

```sh
terraform output -json | jq -r 'to_entries[] | "\(.key)=\(.value.value)"'
# greeting=hello terraform
# inventory=servers: web-1 | web-2 | db-1
```

</details>
