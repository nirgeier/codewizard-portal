# Data Sources

- A **data source** is a read-only lookup: Terraform fetches information
  about infrastructure it does not manage.
- `data "<provider>_<type>" "<name>"` queries the provider; the result is
  available as `<type>.<name>.<attribute>`.
- Data sources bridge "what exists" and "what we declare" - the foundation
  of every import-and-extend workflow.
- This lab reads real objects from your local kind cluster.

---

## What will we learn?

- The difference between `resource` and `data`
- Looking up existing Kubernetes objects (namespaces, services)
- Consuming data source attributes in resources and outputs
- Data source dependencies and re-reads on every plan

---

## Prerequisites

- Lab 12 completed (kubernetes provider + local cluster)
- A namespace created by Terraform or kubectl to look up

---

## 01. resource vs data

| | `resource` | `data` |
|---|---|---|
| Ownership | Terraform manages it | Terraform only reads it |
| Changes | plan/apply creates/updates | never modified |
| Lifecycle | in state, destroyable | re-read on every plan |

---

## 02. Look up an existing namespace

```hcl
data "kubernetes_namespace" "existing" {
  metadata {
    name = "kube-system"
  }
}

output "kube_system_uid" {
  value = data.kubernetes_namespace.existing.id
}
```

---

## 03. Look up a service

```hcl
data "kubernetes_service" "web" {
  metadata {
    name      = "web"
    namespace = "codewizard"
  }
}

output "service_ip" {
  value = data.kubernetes_service.web.spec[0].cluster_ip
}
```

---

## 04. List namespaces

```hcl
data "kubernetes_namespaces" "all" {}

output "namespace_count" {
  value = length(data.kubernetes_namespaces.all.names)
}
```

---

## Hands-on Tasks

#### 01. Look up a built-in namespace

Query `kube-system` with a data source and print its cluster-assigned UID.

#### Scenario:
  ◦ `data "kubernetes_namespace"` with `metadata { name = ... }`.
  ◦ The output shows a UUID that matches `kubectl get ns kube-system`.

**Hint:** copy the block from section 02; verify the UID with kubectl.

<details>
<summary>Solution</summary>

```hcl
data "kubernetes_namespace" "existing" {
  metadata {
    name = "kube-system"
  }
}

output "kube_system_uid" {
  value = data.kubernetes_namespace.existing.id
}
```

```sh
terraform init >/dev/null
terraform apply -auto-approve >/dev/null
terraform output -raw kube_system_uid
kubectl get ns kube-system -o jsonpath='{.metadata.uid}'
# identical UUIDs
```

</details>

#### 02. List every namespace in the cluster

Use the list-form data source and output the count plus the full list.

#### Scenario:
  ◦ `data "kubernetes_namespaces" "all" {}` returns every namespace.
  ◦ The output shows at least `default`, `kube-system`, `kube-node-lease`,
    `kube-public`.

**Hint:** `length(data.kubernetes_namespaces.all.names)` and the list itself.

<details>
<summary>Solution</summary>

```hcl
data "kubernetes_namespaces" "all" {}

output "namespace_count" {
  value = length(data.kubernetes_namespaces.all.names)
}

output "namespaces" {
  value = data.kubernetes_namespaces.all.names
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform output namespaces
# [ "default", "kube-node-lease", "kube-public", "kube-system", ... ]
```

</details>

#### 03. Read a service that someone else created

Create a service with kubectl (out-of-band), then read its ClusterIP with a
data source - without ever managing it in Terraform.

#### Scenario:
  ◦ `kubectl create service` first; Terraform only reads it.
  ◦ `terraform state list` still shows nothing for the service.

**Hint:** `kubectl create service clusterip ...`; then `data "kubernetes_service"`.

<details>
<summary>Solution</summary>

```sh
kubectl create namespace data-lab
kubectl create service clusterip lookup-me -n data-lab \
  --tcp=80:80 >/dev/null
```

```hcl
data "kubernetes_service" "lookup" {
  metadata {
    name      = "lookup-me"
    namespace = "data-lab"
  }
}

output "service_ip" {
  value = data.kubernetes_service.lookup.spec[0].cluster_ip
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform output -raw service_ip     # 10.9x.x.x
terraform state list | grep lookup    # (empty - read-only, not managed)

kubectl delete ns data-lab            # cleanup
```

</details>

#### 04. Consume a data source in a resource

Use the looked-up namespace name inside a `null_resource` trigger - data
sources feed resources just like variables do.

#### Scenario:
  ◦ A resource references `data.kubernetes_namespace.existing.id`.
  ◦ Plan orders the data read before the resource creation.

**Hint:** `triggers = { ns_uid = data.kubernetes_namespace.existing.id }`.

<details>
<summary>Solution</summary>

```hcl
resource "null_resource" "ns_consumer" {
  triggers = {
    ns_uid = data.kubernetes_namespace.existing.id
  }
}
```

```sh
terraform plan
# data.kubernetes_namespace.existing will be read
# null_resource.ns_consumer will be created

terraform apply -auto-approve >/dev/null
terraform show | grep -A3 ns_consumer
```

</details>