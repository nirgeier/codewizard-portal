# Variables

- **Input variables** parameterize a configuration without editing HCL.
- Every variable can declare a `type`, a `default`, a `description` and a
  `validation` rule.
- Values arrive from `.tfvars` files, the CLI (`-var`), or the environment
  (`TF_VAR_*`) - with a strict precedence order.
- Variables are the backbone of reusable, environment-aware modules.

---

## What will we learn?

- Declaring typed variables: string, number, bool, list, map, object
- `validation` blocks that fail fast with your own message
- `.tfvars` files vs `-var` vs `TF_VAR_` - and who wins
- Sensitive variables and how to keep values out of logs

---

## Prerequisites

- Terraform installed and the CLI loop from Lab 01 is familiar

---

## 01. Declare variables

```hcl
variable "namespace" {
  description = "Namespace for the lab resources"
  type        = string
  default     = "codewizard"
}

variable "replicas" {
  description = "How many pods to run"
  type        = number
  default     = 2

  validation {
    condition     = var.replicas >= 1 && var.replicas <= 10
    error_message = "replicas must be between 1 and 10."
  }
}

variable "labels" {
  description = "Common labels"
  type        = map(string)
  default     = { team = "platform" }
}
```

Reference them anywhere with `var.<name>`.

---

## 02. Supply values - three ways

=== "tfvars file"

    ```sh
    # production.tfvars
    namespace  = "prod"
    replicas   = 5
    labels = { team = "sre", env = "prod" }
    ```

    ```sh
    terraform plan -var-file=production.tfvars
    ```

=== "CLI"

    ```sh
    terraform plan -var="namespace=demo" -var="replicas=3"
    ```

=== "Environment"

    ```sh
    export TF_VAR_namespace=from-env
    export TF_VAR_replicas=4
    terraform plan
    ```

!!! important "Precedence (weakest → strongest)"
    defaults → tfvars files → `TF_VAR_*` env → explicit `-var` / `-var-file`
    on the command line.


---

## 03. Automatic tfvars

Terraform loads these files **automatically** (no `-var-file` needed):

- `terraform.tfvars`
- `terraform.tfvars.json`
- any `*.auto.tfvars` / `*.auto.tfvars.json`

Everything else must be passed explicitly with `-var-file`.

---

## 04. Sensitive variables

```hcl
variable "api_token" {
  type      = string
  default   = ""
  sensitive = true
}
```

Sensitive values are redacted in plan/apply output.

---

## Hands-on Tasks

#### 01. Define a typed, validated variable

Create a configuration with a `string` variable that has a validation rule
rejecting empty values, and prove the rule fires.

#### Scenario:
  ◦ `namespace` must never be empty - fail fast with a clear message.
  ◦ Passing `""` must produce the validation error, not a confusing plan error.

**Hint:** `validation { condition = length(trimspace(var.namespace)) > 0 ... }`.

<details>
<summary>Solution</summary>

```hcl
# main.tf
variable "namespace" {
  description = "Target namespace"
  type        = string

  validation {
    condition     = length(trimspace(var.namespace)) > 0
    error_message = "namespace must not be empty."
  }
}

resource "null_resource" "ns" {
  triggers = { ns = var.namespace }
}
```

```sh
terraform init >/dev/null
terraform plan -var="namespace=" 
# Error: Invalid value for variable
#   on main.tf line X, in variable "namespace":
#   namespace must not be empty.
```

</details>

#### 02. Feed values through three channels

Supply `namespace` via (a) `terraform.tfvars`, (b) `TF_VAR_` env, (c) `-var`,
and confirm which value wins each time.

#### Scenario:
  ◦ You must demonstrate the precedence order empirically.
  ◦ The final winner with all three set is the explicit `-var`.

**Hint:** run `terraform plan` (no flags) after writing tfvars + env, then add `-var`.

<details>
<summary>Solution</summary>

```sh
echo 'namespace = "from-tfvars"' > terraform.tfvars

# (a) tfvars wins over the default:
terraform plan 2>&1 | grep -A1 'namespace'   # "from-tfvars"

# (b) env beats tfvars:
TF_VAR_namespace=from-env terraform plan 2>&1 | grep -A1 'namespace'
# "from-env"

# (c) explicit -var beats env:
TF_VAR_namespace=from-env terraform plan -var="namespace=from-cli" 2>&1 | grep 'from-'
# "from-cli"
```

</details>

#### 03. Use a map variable for labels

Declare a `map(string)` variable with a default, override the whole map from
a tfvars file, and render it into a `null_resource` trigger.

#### Scenario:
  ◦ Common labels differ per environment (team, env, cost-center).
  ◦ A full-map override replaces - never merges with - the default.

**Hint:** `type = map(string)`; overrides in tfvars are whole-value.

<details>
<summary>Solution</summary>

```hcl
variable "labels" {
  type    = map(string)
  default = { team = "platform" }
}

resource "null_resource" "labels" {
  triggers = var.labels
}
```

```sh
cat > overrides.tfvars <<'EOF'
labels = { team = "sre", env = "prod", cost_center = "cc-42" }
EOF
terraform plan -var-file=overrides.tfvars
# triggers = { "cost_center" = "cc-42", "env" = "prod", "team" = "sre" }
```

</details>

#### 04. Hide a secret from the output

Mark a variable as sensitive and verify Terraform redacts it in plan output.

#### Scenario:
  ◦ You pass an API token through a variable.
  ◦ Plan/apply must show `(sensitive value)` instead of the token.

**Hint:** `sensitive = true` on the variable block.

<details>
<summary>Solution</summary>

```hcl
variable "api_token" {
  type      = string
  sensitive = true
}

resource "null_resource" "auth" {
  triggers = { token = var.api_token }
}
```

```sh
terraform plan -var="api_token=super-secret-123" | grep -i token
#      token = (sensitive value)
```

</details>

#### 05. Auto-loaded tfvars

Create a file that Terraform must pick up **without** any `-var-file` flag,
then one that it must ignore.

#### Scenario:
  ◦ `dev.auto.tfvars` is loaded automatically.
  ◦ `extra.tfvars` is NOT - proving auto-loading is name-based.

**Hint:** name one file `*.auto.tfvars`, the other something else.

<details>
<summary>Solution</summary>

```sh
echo 'namespace = "auto-loaded"' > dev.auto.tfvars
echo 'namespace = "should-be-ignored"' > extra.tfvars

terraform plan 2>&1 | grep 'namespace'
# "auto-loaded"   <- only dev.auto.tfvars was read
```

</details>