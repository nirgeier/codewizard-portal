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

- Terraform installed; Lab 03 variables are familiar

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

---

## Hands-on Tasks

#### 01. Publish values from a configuration

Create a configuration with two outputs - one literal, one computed from a
resource - and read both from the CLI.

#### Scenario:
  ◦ After apply, `terraform output` must show both values.
  ◦ The computed one comes from `null_resource`'s `id`.

**Hint:** `output` blocks referencing `null_resource.x.id`.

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

**Hint:** `NAME=$(terraform output -raw greeting)`.

<details>
<summary>Solution</summary>

```sh
GREETING=$(terraform output -raw greeting)
echo "$GREETING"
# hello from outputs

terraform output -json | jq -r '.resource_id'
# the id, unquoted (jq required)
```

</details>

#### 03. Redact a secret output

Make an output sensitive and prove the CLI redacts it in both human and JSON
modes.

#### Scenario:
  ◦ `terraform output` shows `(sensitive value)`.
  ◦ `-json` shows the value only with `-json` + explicit reading of state.

**Hint:** `sensitive = true` on the output block.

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

**Hint:** parent needs `data "terraform_remote_state" "child"` with backend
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