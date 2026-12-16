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

- Lab 26 completed (kubernetes provider + local cluster)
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

## 05. When Terraform reads a data source

```mermaid
flowchart LR
    A[terraform plan] --> B[refresh: read every data source]
    B --> C[attributes known to provider]
    C --> D[resources referencing them get ordered after the read]
    D --> E[terraform apply]
    E --> F[data source read again if its dependencies changed]
```

- Data sources are read during **plan**, not only apply - a slow or broken
  lookup slows every plan.
- They re-read on every plan; they are never destroyed and never "drift".
- A data source can depend on a managed resource in the same configuration:

```hcl
resource "kubernetes_namespace" "app" {
  metadata { name = "app" }
}

data "kubernetes_namespace" "app" {
  metadata { name = kubernetes_namespace.app.metadata[0].name }
}
```

Terraform orders the namespace creation before the read. Without the
reference, the read may run first and fail with "not found".

!!! warning "depends_on is the explicit fallback"
    When the ordering is not visible through an attribute reference, add
    `depends_on = [kubernetes_namespace.app]` to the data block.

---

## 06. Data sources that generate values

Not every data source looks up existing infrastructure. Several compute or
fetch something during plan:

```hcl
data "local_file" "config" {
  filename = "${path.module}/config.yaml"
}

data "external" "whoami" {
  program = ["sh", "-c", "echo '{\"user\":\"'\$(whoami)'\"}'"]
}

data "terraform_remote_state" "network" {
  backend = "local"
  config = {
    path = "../network/terraform.tfstate"
  }
}
```

- `local_file` - read a file from disk at plan time.
- `external` - run any command that prints a JSON object.
- `terraform_remote_state` - read another configuration's outputs from its
  state file (see the State Backends lab).

Use them sparingly: they run on every plan and make plans less predictable.

---

## 07. Filtering results

Most registry providers expose filters on their list lookups. The pattern is
always the same - the provider does the selection, you consume one object:

```hcl
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-*-amd64-server-*"]
  }
}
```

```hcl
output "ami" {
  value = data.aws_ami.ubuntu.id
}
```

Prefer a narrow filter over fetching everything and indexing in HCL - the
provider request stays small and the result is stable.

---

## 08. Gotchas

- **Credentials**: data sources authenticate like resources. No kubeconfig,
  no plan.
- **State holds the results**: data attributes are stored in state, so
  secrets read this way (e.g. a `kubernetes_secret` data source) land in the
  state file in plaintext.
- **Chicken-and-egg**: reading something that this same configuration is
  about to create needs the explicit reference (or `depends_on`) shown above.
- **count / for_each work here too**: a data block can repeat, and instances
  are addressed like resources - `data.kubernetes_namespace.ns["dev"]`.

---

## 09. Chaining sources: local_file, external and jsondecode
Data sources compose: one source's result feeds the next.

```hcl
data "local_file" "config" {
  filename = "${path.module}/config.json"
}

locals {
  parsed = jsondecode(data.local_file.config.content)
}

data "external" "whoami" {
  program = ["bash", "-c", "echo '{\"user\": \"$(whoami)\"}'"]
}
```

- `local_file` reads any file at plan time - handy for seeding from JSON,
  YAML or certs.
- `external` runs a program that prints a JSON object on stdout; its keys
  become attributes. Perfect for values Terraform cannot compute itself
  (current user, cluster info from a script).
- `jsondecode` turns a JSON *string* into a map/list you can index.

!!! note
    Data sources are re-read on every plan. If the underlying data changes,
    the next plan shows the difference - that is drift detection for free.

---

## Hands-on Tasks

#### 01. Look up a built-in namespace

Query `kube-system` with a data source and print its cluster-assigned UID.

#### Scenario:
  ◦ `data "kubernetes_namespace"` with `metadata { name = ... }`.
  ◦ The output shows a UUID that matches `kubectl get ns kube-system`.

!!! tip "Hint"
    copy the block from section 02; verify the UID with kubectl.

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

!!! tip "Hint"
    `length(data.kubernetes_namespaces.all.names)` and the list itself.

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

!!! tip "Hint"
    `kubectl create service clusterip ...`; then `data "kubernetes_service"`.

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

!!! tip "Hint"
    `triggers = { ns_uid = data.kubernetes_namespace.existing.id }`.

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

#### 05. Read and decode a JSON file with a data source

Create a JSON file, read it with `local_file`, decode it and index into
the result.

#### Scenario:
  ◦ `jsondecode` turns the file content into a map.
  ◦ An output exposes one decoded field.

!!! tip "Hint"
    write `config.json` with `{"name": "lab", "replicas": 2}`.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/09-data && cd ~/tf/09-data
echo '{"name": "lab", "replicas": 2}' > config.json
cat > main.tf <<'EOF'
data "local_file" "config" {
  filename = "${path.module}/config.json"
}

locals {
  parsed = jsondecode(data.local_file.config.content)
}

output "name" {
  value = local.parsed.name
}

output "replicas" {
  value = local.parsed.replicas
}
EOF
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
terraform output name        # "lab"
terraform output replicas    # 2
```

</details>

#### 06. Run a command with the external data source

Use `external` to capture shell output (the current user) as Terraform
data.

#### Scenario:
  ◦ The program prints a JSON object; its keys become attributes.
  ◦ An output shows the captured value.

!!! tip "Hint"
    `program = ["bash", "-c", "echo '{\"user\": \"$(whoami)\"}'"]`.

<details>
<summary>Solution</summary>

```hcl
data "external" "whoami" {
  program = ["bash", "-c", "echo '{\"user\": \"$(whoami)\"}'"]
}

output "user" {
  value = data.external.whoami.result.user
}
```

```sh
terraform apply -auto-approve >/dev/null
terraform output user    # your username
```

</details>

#### 07. Prove data sources re-read on every plan

Change the underlying file and re-plan: the plan must show the new value
without any resource change - drift detection via data sources.

#### Scenario:
  ◦ Edit config.json; plan reflects the change.
  ◦ No resource is replaced (only data moved).

!!! tip "Hint"
    apply, edit the file, plan again.

<details>
<summary>Solution</summary>

```sh
echo '{"name": "renamed", "replicas": 3}' > config.json
terraform plan | grep -A2 "name\|replicas" | head -6
# outputs show the new values; no replacements needed
```

</details>
