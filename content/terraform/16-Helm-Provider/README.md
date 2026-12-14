# Helm Provider

- The [helm provider](https://registry.terraform.io/providers/hashicorp/helm/latest)
  manages Helm releases as Terraform resources.
- `helm_repository` registers chart repos; `helm_release` installs, upgrades
  and uninstalls charts.
- Chart values pass through HCL - no YAML files required.
- Combined with the kubernetes provider, this is the standard "platform
  install" pattern: namespaces + releases in one apply.

---

## What will we learn?

- Declaring both providers in one configuration
- `helm_repository` + `helm_release` with values blocks
- Upgrading a release by changing the version
- Verifying a release with `helm` and `kubectl`

---

## Prerequisites

- Lab 12 completed (kubernetes provider + local cluster)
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

## 02. Repository and release

```hcl
resource "helm_repository" "metrics" {
  name = "metrics-server"
  url  = "https://kubernetes-sigs.github.io/metrics-server/"
}

resource "helm_release" "metrics_server" {
  name       = "metrics-server"
  repository = helm_repository.metrics.metadata[0].name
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

## Hands-on Tasks

#### 01. Install metrics-server as code

Add the helm provider, register the stable metrics-server repository and
install the chart with `helm_release`.

#### Scenario:
  ◦ `terraform apply` installs the release into `kube-system`.
  ◦ `kubectl get deploy metrics-server -n kube-system` shows pods Running.

**Hint:** the two resource blocks above; `terraform init` picks up both providers.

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

resource "helm_repository" "metrics" {
  name = "metrics-server"
  url  = "https://kubernetes-sigs.github.io/metrics-server/"
}

resource "helm_release" "metrics_server" {
  name       = "metrics-server"
  repository = helm_repository.metrics.metadata[0].name
  chart      = "metrics-server"
  version    = "3.12.1"
  namespace  = "kube-system"
}
```

```sh
terraform init
terraform apply -auto-approve
# Apply complete! Resources: 3 added, ...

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

**Hint:** `values = [yamlencode({ ... })]`; install `helm` CLI to verify.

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

**Hint:** edit `version = "3.12.1"` → `"3.12.2"` (or latest patch), apply.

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

**Hint:** `terraform destroy -auto-approve` + `helm list`.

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