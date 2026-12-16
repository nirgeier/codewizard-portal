# Helm Provider

- The [helm provider](https://registry.terraform.io/providers/hashicorp/helm/latest)
  manages Helm releases as Terraform resources.
- `helm_release` installs, upgrades and uninstalls charts - the repository is
  just a URL, no separate repository resource exists in provider v2.
- Chart values pass through HCL - no YAML files required.
- Combined with the kubernetes provider, this is the standard "platform
  install" pattern: namespaces + releases in one apply.

---

## What will we learn?

- Declaring both providers in one configuration
- `helm_release` from a repository URL with values blocks
- Upgrading a release by changing the version
- Verifying a release with `helm` and `kubectl`

---

## Prerequisites

- Lab 26 completed (kubernetes provider + local cluster)
- `helm` CLI installed (optional but useful for verification)

---

## 01. Both providers

```hcl
terraform {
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

provider "kubernetes" {}

provider "helm" {
  kubernetes {
    config_path = "~/.kube/config"
  }
}
```

---

## 02. Release from a repository URL

```hcl
resource "helm_release" "metrics_server" {
  name       = "metrics-server"
  repository = "https://kubernetes-sigs.github.io/metrics-server/"
  chart      = "metrics-server"
  version    = "3.12.1"
  namespace  = "kube-system"

  values = [
    yamlencode({
      replicas = 1
    })
  ]
}
```

!!! note
    Older tutorials use a `helm_repository` resource - it does not exist in
    the Helm provider v2 (`The provider hashicorp/helm does not support
    resource type "helm_repository"`). Pass the URL straight to
    `helm_release.repository`.

---

## 03. Values as HCL

Use `yamlencode()` to build nested values in HCL, or `templatefile()` when
you prefer a `.yaml` template:

```hcl
  values = [
    templatefile("${path.module}/values.yaml.tpl", {
      replicas = 2
    })
  ]
```

---

## 04. Upgrade and uninstall

- Change `version` → plan shows an in-place upgrade of the release.
- `terraform destroy` uninstalls the release (Helm deletes the chart).

---

## 05. The knobs that matter on helm_release

| Attribute | Default | What it does |
|---|---|---|
| `wait` | `true` | apply waits until the chart's resources are ready |
| `timeout` | `300` | seconds per operation - raise for slow images |
| `atomic` | `false` | on failure, purge the failed release (implies `wait`) |
| `cleanup_on_fail` | `false` | delete new resources when an upgrade fails |
| `force_update` | `false` | delete/recreate resources when an update is impossible |
| `recreate_pods` | `false` | restart pods after an upgrade |
| `dependency_update` | `false` | run `helm dependency update` before install |
| `max_history` | `0` (no limit) | revisions kept - set 5 to keep history tidy |
| `lint` | `false` | run `helm lint` at plan time |
| `create_namespace` | `false` | create the target namespace if missing |
| `upgrade_install` | `false` | adopt a release that exists but was not created by this provider |
| `reuse_values` / `reset_values` | `false` | merge or drop the previous revision's values on upgrade |

```hcl
resource "helm_release" "metrics_server" {
  # ...
  wait            = true
  timeout         = 600
  atomic          = true
  cleanup_on_fail = true
  max_history     = 5
}
```

!!! tip
    `wait = true` + a broken image = the apply blocks until `timeout`.
    `atomic = true` at least leaves no half-installed release behind.

---

## 06. Values - three ways to set them

```hcl
resource "helm_release" "app" {
  # 1. raw YAML strings - merged in order, later entries win
  values = [
    file("${path.module}/values/common.yaml"),
    yamlencode({ replicas = 2 }),
  ]

  # 2. set blocks - flat name/value pairs, dots for nesting
  set {
    name  = "replicaCount"
    value = "2"
  }

  # 3. secrets - value is hidden from plan output
  set_sensitive {
    name  = "db.password"
    value = var.db_password
  }

  set_list {
    name  = "imagePullSecrets"
    value = ["regcred"]
  }
}
```

Precedence: the chart's defaults are lowest, `values` entries merge over them
in list order, and `set` / `set_sensitive` / `set_list` override everything.
All of it lands in state - `set_sensitive` hides plan output, not the state
file.

To see what will actually be applied without installing:

```sh
helm template metrics-server \
  --repo https://kubernetes-sigs.github.io/metrics-server/ \
  --version 3.12.1 -n kube-system
```

---

## 07. Lifecycle, drift and common failures

- Terraform owns the release: `terraform destroy` runs `helm uninstall`.
- `helm upgrade` / `helm rollback` run outside Terraform = drift. The next
  plan shows the release being updated back to the HCL state.
- `terraform apply -replace=helm_release.x` forces uninstall + install when
  an upgrade is stuck.
- The provider needs the Kubernetes connection too: it is configured in the
  `kubernetes {}` block inside `provider "helm"`.

```sh
helm list -A
helm status metrics-server -n kube-system
helm history metrics-server -n kube-system
```

| Symptom | Cause | Fix |
|---|---|---|
| `Kubernetes cluster unreachable` | no kubeconfig in the helm provider block | add `kubernetes { config_path = ... }` |
| `cannot re-use a name that is still in use` | release exists, not managed by this state | `upgrade_install = true`, or `helm uninstall` first |
| `values don't meet the specifications` | wrong YAML shape for the chart | check `helm show values <chart>` |
| apply hangs in `wait` | pods not ready (image, resources) | `kubectl describe pod`, raise `timeout` |
| `failed to download <chart>` | repository URL or version wrong | `helm search repo`, pin a real version |

---

## 08. Values, upgrades and atomic installs

`helm_release` has three ways to feed values - in increasing order of
complexity:

```hcl
resource "helm_release" "nginx" {
  name       = "nginx"
  repository = "https://charts.bitnami.com/bitnami"
  chart      = "nginx"
  version    = "15.x.x"
  namespace  = "app"
  create_namespace = true

  # 1. single values
  set = [
    { name = "service.type", value = "NodePort" },
  ]

  # 2. sensitive single values (masked in output)
  set_sensitive = [
    { name = "auth.password", value = var.admin_password },
  ]

  # 3. whole files (yaml/json)
  values = [
    file("${path.module}/values-nginx.yaml"),
  ]
}
```

- `atomic = true` + `timeout` make installs/updates all-or-nothing: a
  failed release rolls back automatically.
- `cleanup_on_fail = true` removes a failed release instead of leaving it
  broken.
- Upgrades are just re-applies: change `values`/`set`, plan shows the
  release update, and Helm performs the upgrade.

```sh
helm -n app list                 # releases the provider manages
helm -n app get nginx            # release detail (revision, status)
```

---

## Hands-on Tasks

#### 01. Install metrics-server as code

Add the helm provider and install the metrics-server chart with
`helm_release` straight from its repository URL.

#### Scenario:
  ◦ `terraform apply` installs the release into `kube-system`.
  ◦ `kubectl get deploy metrics-server -n kube-system` shows pods Running.

!!! tip "Hint"
    the `helm_release` block above; `terraform init` picks up both providers.

<details>
<summary>Solution</summary>

```hcl
# main.tf (extend your lab-12 project)
terraform {
  required_providers {
    kubernetes = { source = "hashicorp/kubernetes", version = "~> 2.32" }
    helm       = { source = "hashicorp/helm", version = "~> 2.15" }
  }
}

provider "kubernetes" {}

provider "helm" {
  kubernetes {
    config_path = "~/.kube/config"
  }
}

resource "helm_release" "metrics_server" {
  name       = "metrics-server"
  repository = "https://kubernetes-sigs.github.io/metrics-server/"
  chart      = "metrics-server"
  version    = "3.12.1"
  namespace  = "kube-system"
}
```

```sh
terraform init
terraform apply -auto-approve
# Apply complete! Resources: 1 added, ...
```

```sh
kubectl get deploy -n kube-system
# metrics-server   1/1   1   1   30s
```

</details>

#### 02. Pass values through HCL

Add a `values` block with `yamlencode` (e.g. set `replicas` or args) and
apply; verify the change landed in the live release.

#### Scenario:
  ◦ Plan shows the release being upgraded with your values.
  ◦ `helm get values metrics-server -n kube-system` reflects them.

!!! tip "Hint"
    `values = [yamlencode({ ... })]`; install `helm` CLI to verify.

<details>
<summary>Solution</summary>

```hcl
resource "helm_release" "metrics_server" {
  # ... same as before, plus:
  values = [
    yamlencode({
      replicas = 2
      args = [
        "--kubelet-insecure-tls"
      ]
    })
  ]
}
```

```sh
terraform apply -auto-approve
helm get values metrics-server -n kube-system
# USER-SUPPLIED VALUES:
# replicas: 2
# args:
# - --kubelet-insecure-tls
```

</details>

#### 03. Upgrade by version bump

Change the chart `version` in HCL, apply, and confirm the release upgraded
(Helm revision increments).

#### Scenario:
  ◦ `helm history metrics-server -n kube-system` shows REVISION 2.
  ◦ Terraform plan beforehand announced an in-place update.

!!! tip "Hint"
    edit `version = "3.12.1"` → `"3.12.2"` (or latest patch), apply.

<details>
<summary>Solution</summary>

```sh
# edit main.tf: version = "3.12.2"
terraform plan
#   # helm_release.metrics_server will be updated in-place
#   ~ version : "3.12.1" -> "3.12.2"

terraform apply -auto-approve >/dev/null
helm history metrics-server -n kube-system
# REVISION  UPDATED  STATUS  CHART  APP VERSION  DESCRIPTION
# 1         ...      superseded  metrics-server  3.12.1  Install complete
# 2         ...      deployed    metrics-server  3.12.2  Upgrade complete
```

</details>

#### 04. Uninstall cleanly

Destroy the stack and prove the release is gone from the cluster.

#### Scenario:
  ◦ `helm list -n kube-system` no longer shows metrics-server.
  ◦ The release's pods are terminated.

!!! tip "Hint"
    `terraform destroy -auto-approve` + `helm list`.

<details>
<summary>Solution</summary>

```sh
terraform destroy -auto-approve
# Apply complete! Resources: 0 added, 0 changed, 3 destroyed.

helm list -n kube-system
# NAME  NAMESPACE  REVISION  UPDATED  STATUS  CHART  APP VERSION
# (no metrics-server)
```

</details>

#### 05. Install with a values file

Write a small values YAML, feed it to `helm_release` with `values =
[file(...)]`, and verify a chart value took effect.

#### Scenario:
  ◦ The release installs with the file's settings.
  ◦ `helm get values` shows them.

!!! tip "Hint"
    `values = [file("${path.module}/values.yaml")]`.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/18-helm && cd ~/tf/18-helm
cat > values.yaml <<'EOF'
service:
  type: ClusterIP
EOF
# helm_release with:
#   values = [file("${path.module}/values.yaml")]
terraform apply -auto-approve >/dev/null
helm -n app get nginx | grep -A3 "User-supplied"
# service:
#   type: ClusterIP
```

</details>

#### 06. Upgrade a release and inspect the revision

Change a value, re-apply, and confirm the release revision incremented
and the new value is live.

#### Scenario:
  ◦ Plan shows "1 to change" on the helm_release.
  ◦ `helm history` lists a new revision; `helm get values` shows it.

!!! tip "Hint"
    change `service.type` (or any value) and re-apply.

<details>
<summary>Solution</summary>

```sh
# edit values.yaml: service.type -> NodePort (or any change)
terraform plan | tail -3
# Plan: 0 to add, 1 to change, 0 to destroy.
terraform apply -auto-approve >/dev/null
helm -n app history nginx | tail -2     # revision 2
helm -n app get nginx | grep -A3 "User-supplied"
```

</details>

#### 07. Fail-safe install with atomic

Install a release with `atomic = true` and a short timeout; then verify
a successful install leaves the release in place, and explain what would
happen on failure (automatic rollback + `cleanup_on_fail`).

#### Scenario:
  ◦ Successful atomic install works like any install.
  ◦ You can describe the rollback behavior on failure.

!!! tip "Hint"
    `atomic = true`, `timeout = 300`, `cleanup_on_fail = true`.

<details>
<summary>Solution</summary>

```hcl
resource "helm_release" "nginx" {
  # ... name/repository/chart/namespace as before ...
  atomic           = true
  timeout          = 300
  cleanup_on_fail  = true
}
```

```sh
terraform apply -auto-approve >/dev/null
helm -n app list          # release deployed = 1, status = deployed
# On failure Helm rolls the release back to the previous revision and
# (with cleanup_on_fail) removes a first-time failed release entirely.
```

</details>
