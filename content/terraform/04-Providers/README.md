# Providers

- A **provider** is a plugin that Terraform uses to manage APIs - clouds,
  SaaS, Kubernetes, Helm, and more.
- Declare providers in the `terraform` block with **version constraints**.
- Learn the provider plugin cache and how `init` resolves providers.
- Meet the two providers this course uses: `kubernetes` and `helm`.

---

## What will we learn?

- How `required_providers` pins provider sources and versions
- Version constraint syntax (`=`, `>=`, `~>`) and what each means
- The difference between `.terraform/` and the global plugin cache
- How to add a second provider to one configuration

---

## Prerequisites

- Terraform installed (Lab 02)
- Completed Lab 03 (the CLI loop) - this lab builds on it

---

## 01. Anatomy of a provider declaration

```hcl
terraform {
  required_version = ">= 1.9.0"

  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.32"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 2.15"
    }
  }
}
```

- `source` is the registry address: `<namespace>/<type>`.
- `version` accepts constraints:

| Constraint | Meaning |
|---|---|
| `= 2.32.0` | exactly this version |
| `>= 2.30, < 3.0` | range |
| `~> 2.32` | "pessimistic": >= 2.32, < 3.0 |
| `>= 0` | any (avoid!) |

---

## 02. What `terraform init` actually does

`terraform init` is the first command in any working directory. It prepares
the directory so that every later command can run.

```sh
terraform init
```

The full sequence:

1. **Parse the configuration** - every `.tf` file is loaded; syntax errors
   stop the run here.
2. **Collect provider requirements** - the `required_providers` blocks of the
   root module and of every module it calls.
3. **Resolve versions** - per provider: if `.terraform.lock.hcl` records a
   version that still matches the constraints, keep it; otherwise ask the
   registry for the newest version that matches.
4. **Download provider packages** - from `registry.terraform.io` (or a
   mirror / cache) into `.terraform/providers/`.
5. **Verify checksums** - downloaded packages are checked against the
   lockfile hashes (on the first download, against the registry's signed
   checksums).
6. **Write or update `.terraform.lock.hcl`** - chosen versions plus hashes
   per platform.
7. **Install modules** - `module` blocks are fetched into `.terraform/modules/`.
8. **Configure the backend** - the state backend is initialized (local by
   default).

```mermaid
flowchart TD
    A["terraform init"] --> B["Parse .tf files"]
    B --> C["Collect required_providers"]
    C --> D{"Lockfile exists and matches?"}
    D -- yes --> E["Use locked versions"]
    D -- no --> F["Query provider registry"]
    F --> G["Resolve newest matching version"]
    E --> H["Download provider packages"]
    G --> H
    H --> I["Verify checksums"]
    I --> J["Install into .terraform/providers"]
    J --> K["Write .terraform.lock.hcl"]
    K --> L["Install modules"]
    L --> M["Configure backend"]
    M --> N["Ready: plan and apply can run"]
```

`terraform init -upgrade` re-resolves versions even when the lockfile
matches; a plain `init` never changes a matching lockfile.

---

## 03. The plugin cache

Set `plugin_cache_dir` once and every project reuses downloaded providers:

```hcl
# ~/.terraformrc
provider_installation {
  filesystem_mirror {
    path    = "~/.terraform.d/plugins"
    include = ["example.com/**"]
  }
  direct {
    exclude = ["example.com/**"]
  }
}
```

A lighter alternative used in CI:

```sh
export TF_PLUGIN_CACHE_DIR=~/.terraform.d/plugin-cache
mkdir -p $TF_PLUGIN_CACHE_DIR
```

---

## 04. Provider configuration blocks

The `required_providers` block says *which* plugin; a provider **configuration**
block says *how* to connect:

```hcl
provider "kubernetes" {
  config_path = "~/.kube/config"
}
```

We configure the Kubernetes provider in depth in Lab 26.

---

## 05. What Terraform does at startup, plan and apply

`init` prepared the directory; `plan` and `apply` start by launching the
provider plugins as child processes.

```mermaid
flowchart LR
    A["terraform plan"] --> B["Load config + state"]
    B --> C["Launch provider plugins"]
    C --> D["Refresh resources"]
    D --> E["Build dependency graph"]
    E --> F["Diff desired vs current"]
    F --> G["Print plan"]
    G --> H["terraform apply"]
    H --> I["Confirm (or -auto-approve)"]
    I --> J["Walk apply graph"]
    J --> K["Provider CRUD calls"]
    K --> L["Write new state"]
```

- Each provider is a separate executable under `.terraform/providers/`
  (for example `terraform-provider-kubernetes_v2.32.0...`). Terraform talks
  to it over gRPC - the provider is not a shell wrapper around `kubectl`.
- `plan` = read state, refresh real resources, compare with the desired
  configuration, print the diff.
- `apply` = execute the diff in dependency order, calling the provider's
  create / update / delete functions, then persist the new state.
- `TF_LOG=DEBUG terraform plan` prints the plugin handshake and every
  request when something misbehaves.

!!! note
    Provider binaries are platform-specific. The lockfile stores hashes per
    platform, which is why one `.terraform.lock.hcl` can be shared between a
    laptop (for example `darwin_arm64`) and CI (for example `linux_amd64`).

---

## 06. The registry, the docs and inspection commands

Every public provider lives in the Terraform Registry:

```sh
terraform providers                    # tree of providers required by the config
terraform providers schema -json       # full schema (resources, attributes) of the plugins
```

Official documentation:

- Providers overview: <https://developer.hashicorp.com/terraform/language/providers>
- Provider requirements and constraints: <https://developer.hashicorp.com/terraform/language/providers/requirements>
- Provider registry: <https://registry.terraform.io/browse/providers>
- `kubernetes` provider: <https://registry.terraform.io/providers/hashicorp/kubernetes/latest>
- `helm` provider: <https://registry.terraform.io/providers/hashicorp/helm/latest>
- How Terraform works (plugin architecture): <https://developer.hashicorp.com/terraform/plugin/how-terraform-works>

`terraform providers schema -json` is the ground truth for what a provider
can do - when a resource argument is unclear, read the schema or the
provider docs page instead of guessing.

---

## 07. Provider aliases and multiple configurations

One provider block configures the default (`provider "kubernetes"`). When
you need *two* connections - two clusters, two contexts - declare
**aliased** provider blocks and point resources at them:

```hcl
provider "kubernetes" {
  alias    = "east"
  config_path = "~/.kube/config-east"
}

provider "kubernetes" {
  alias         = "west"
  config_path   = "~/.kube/config-west"
}

resource "kubernetes_namespace" "app-east" {
  provider = kubernetes.east     # explicit: use the aliased provider
  metadata { name = "app-east" }
}
```

- Without an explicit `provider` argument a resource uses the *default*
  (unaliased) configuration.
- Aliases are how multi-region and multi-cluster setups stay in one
  configuration.

Inspect a provider's full argument schema with:

```sh
terraform providers schema -json | jq '.provider_schemas["registry.terraform.io/hashicorp/kubernetes"]' | head -30
```

---

## Hands-on Tasks

#### 01. Pin two providers with constraints

Write a configuration that requires the `kubernetes` and `helm` providers
with pessimistic version constraints, and initialize it.

#### Scenario:
  ◦ A team policy: providers must be declared with `~>` constraints.
  ◦ After init, both plugins must exist under `.terraform/providers`.

!!! tip "Hint"
    `required_providers` with `source = "hashicorp/kubernetes"` and `"hashicorp/helm"`.

<details>
<summary>Solution</summary>

```hcl
# main.tf
terraform {
  required_version = ">= 1.9.0"
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.32"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 2.15"
    }
  }
}
```

```sh
terraform init
find .terraform/providers -maxdepth 3 -type d | sort
# .terraform/providers/registry.terraform.io/hashicorp/kubernetes/2.32.x/...
# .terraform/providers/registry.terraform.io/hashicorp/helm/2.15.x/...
```

</details>

#### 02. Read the lockfile

Inspect `.terraform.lock.hcl` and explain what it locks.

#### Scenario:
  ◦ The lockfile records chosen versions and platform hashes.
  ◦ `init -upgrade` may change it; a plain `init` must not.

!!! tip "Hint"
    open the file; run `terraform init` twice and diff the lockfile.

<details>
<summary>Solution</summary>

```sh
cat .terraform.lock.hcl
# provider "registry.terraform.io/hashicorp/kubernetes" {
#   version     = "2.32.0"
#   constraints = "~> 2.32"
#   hashes = [ ... per-platform ... ]
# }

cp .terraform.lock.hcl /tmp/lock.before
terraform init >/dev/null
diff /tmp/lock.before .terraform.lock.hcl && echo "lockfile unchanged"
```

</details>

#### 03. Force an upgrade within the constraint

Upgrade the resolved providers to the newest versions allowed by the
constraints, and watch the lockfile change.

#### Scenario:
  ◦ `~> 2.32` allows 2.33 - you want the newest allowed version.
  ◦ `init -upgrade` re-resolves; the lockfile version bumps.

!!! tip "Hint"
    `terraform init -upgrade` then re-read the lockfile.

<details>
<summary>Solution</summary>

```sh
terraform init -upgrade
grep -A1 'provider "registry' .terraform.lock.hcl | grep version
# version = "2.33.0"   <- newest matching ~> 2.32
```

</details>

#### 04. Set up a plugin cache and prove it works

Enable the `TF_PLUGIN_CACHE_DIR` cache, initialize a throwaway project, then
initialize it again with the network blocked-ish (simulate by checking the
cache contents instead).

#### Scenario:
  ◦ CI machines download each provider once and reuse it.
  ◦ The cache directory must contain the downloaded plugin archives.

!!! tip "Hint"
    export the env var before init; inspect the cache dir afterwards.

<details>
<summary>Solution</summary>

```sh
export TF_PLUGIN_CACHE_DIR=~/.terraform.d/plugin-cache
mkdir -p $TF_PLUGIN_CACHE_DIR

mkdir -p /tmp/tf-cache-test && cd /tmp/tf-cache-test
cat > main.tf <<'EOF'
terraform {
  required_providers {
    null = { source = "hashicorp/null", version = "~> 3.2" }
  }
}
EOF
terraform init >/dev/null

find $TF_PLUGIN_CACHE_DIR -name "*null*" | head -3
# ~/.terraform.d/plugin-cache/registry.terraform.io/hashicorp/null/3.2.x/...
```

</details>

#### 05. Declare two aliased kubernetes providers

Write a configuration with two aliased `kubernetes` providers (two
different `config_path` values) and confirm `init` + `validate` accept it.

#### Scenario:
  ◦ Two provider blocks with `alias` set; no errors from validate.
  ◦ You can explain which provider a resource would use by default.

!!! tip "Hint"
    `provider "kubernetes" { alias = "east" ... }` twice.

<details>
<summary>Solution</summary>

```hcl
# main.tf
terraform {
  required_providers {
    kubernetes = { source = "hashicorp/kubernetes", version = "~> 2.32" }
  }
}

provider "kubernetes" {
  alias       = "east"
  config_path = "~/.kube/config-east"
}

provider "kubernetes" {
  alias       = "west"
  config_path = "~/.kube/config-west"
}
```

```sh
terraform init && terraform validate
# Success! The configuration is valid.
```

</details>

#### 06. Dump a provider's schema as JSON

Use `terraform providers schema` to discover a provider's resources and
their arguments without leaving the terminal.

#### Scenario:
  ◦ The JSON output lists resource types (e.g. `kubernetes_namespace`).
  ◦ You can find one resource's block arguments.

!!! tip "Hint"
    `terraform providers schema -json` (needs an initialized project).

<details>
<summary>Solution</summary>

```sh
terraform providers schema -json > schema.json
# list resource types:
jq -r '.provider_schemas[] | .resource_schemas | keys[]' schema.json | grep namespace | head
# block arguments of one resource:
jq '.provider_schemas[] | .resource_schemas["kubernetes_namespace"].block.attributes | keys' schema.json
```

</details>

#### 07. Pin an exact provider version

Switch a constraint from `~>` to an exact `=` pin, re-init with
`-upgrade`, and watch what the lockfile records.

#### Scenario:
  ◦ `version = "= 3.2.2"` (or any exact version you resolve) resolves.
  ◦ The lockfile shows the pinned version; a plain init cannot change it.

!!! tip "Hint"
    edit `required_providers`, then `terraform init -upgrade`.

<details>
<summary>Solution</summary>

```hcl
    null = {
      source  = "hashicorp/null"
      version = "= 3.2.2"
    }
```

```sh
terraform init -upgrade
grep -A2 'provider "registry' .terraform.lock.hcl | grep version
# version = "3.2.2"
```

</details>
