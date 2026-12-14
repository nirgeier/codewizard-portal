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

- Terraform installed (Lab 00)
- Completed Lab 01 (the CLI loop) - this lab builds on it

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

## 02. What init actually does

```sh
terraform init
```

1. Reads `required_providers`
2. Resolves the latest version matching each constraint
3. Downloads plugins into `.terraform/providers/`
4. Writes `.terraform.lock.hcl` - a lockfile with hashes per platform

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

We configure the Kubernetes provider in depth in Lab 10.

---

## Hands-on Tasks

#### 01. Pin two providers with constraints

Write a configuration that requires the `kubernetes` and `helm` providers
with pessimistic version constraints, and initialize it.

#### Scenario:
  ◦ A team policy: providers must be declared with `~>` constraints.
  ◦ After init, both plugins must exist under `.terraform/providers`.

**Hint:** `required_providers` with `source = "hashicorp/kubernetes"` and `"hashicorp/helm"`.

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

**Hint:** open the file; run `terraform init` twice and diff the lockfile.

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

**Hint:** `terraform init -upgrade` then re-read the lockfile.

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

**Hint:** export the env var before init; inspect the cache dir afterwards.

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