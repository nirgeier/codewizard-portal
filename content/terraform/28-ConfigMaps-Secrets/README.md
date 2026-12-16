# ConfigMaps & Secrets

- **ConfigMaps** carry non-sensitive configuration as key/value data;
  **Secrets** carry the sensitive kind (base64-encoded at rest, RBAC-
  protected in the API).
- Both can be built in HCL (`data`, `binary_data`) or sourced from files
  (`file()`, `fileset()`).
- Workloads consume them via `env`, `envFrom`, or mounted volumes.
- This lab builds the full pattern: config as code → workload → verification.

---

## What will we learn?

- `kubernetes_config_map` and `kubernetes_secret` in HCL
- Loading content from files with `file()` / `fileset()`
- Consuming config in a Deployment (`envFrom`, `env`, volumes)
- The verification loop: kubectl exec + env inspection

---

## Prerequisites

- Lab 27 completed (kubernetes provider + a namespace + a workload)
- Local kind cluster running

---

## 01. A ConfigMap in HCL

```hcl
resource "kubernetes_config_map" "app" {
  metadata {
    name      = "app-config"
    namespace = kubernetes_namespace.codewizard.metadata[0].name
  }

  data = {
    APP_MODE    = "production"
    LOG_LEVEL   = "info"
    FEATURE_X   = "true"
  }
}
```

---

## 02. From files

```hcl
resource "kubernetes_config_map" "scripts" {
  metadata {
    name      = "app-scripts"
    namespace = kubernetes_namespace.codewizard.metadata[0].name
  }

  # single file:
  binary_data = {
    "startup.sh" = file("${path.module}/files/startup.sh")
  }

  # or a whole directory:
  # data = { for f in fileset(path.module, "files/*.conf") :
  #   basename(f) => file(f) }
}
```

---

## 03. A Secret in HCL

```hcl
resource "kubernetes_secret" "app" {
  metadata {
    name      = "app-secrets"
    namespace = kubernetes_namespace.codewizard.metadata[0].name
  }

  data = {
    DB_PASSWORD = "s3cr3t-from-terraform"
    API_KEY     = "key-abc-123"
  }
}
```

!!! warning
    Values in HCL land in **state** (unencrypted unless you use a secure
    backend). For real secrets prefer external secret stores + the
    `kubernetes` provider's data sources, or sealed-secrets / SOPS.

---

## 04. Consume in a Deployment

```hcl
      spec {
        container {
          name  = "nginx"
          image = "nginx:1.27"

          env_from {
            config_map_ref { name = kubernetes_config_map.app.metadata[0].name }
          }

          env {
            name = "DB_PASSWORD"
            value_from {
              secret_key_ref {
                name = kubernetes_secret.app.metadata[0].name
                key  = "DB_PASSWORD"
              }
            }
          }
        }
      }
```

---

## 05. ConfigMap and Secret anatomy

```hcl
resource "kubernetes_config_map" "app" {
  metadata { name = "app-config" }

  data        = { LOG_LEVEL = "info" }                  # strings
  binary_data = { logo.png = filebase64("logo.png") }   # base64

  immutable = false   # true = the object can never change again
}
```

```hcl
resource "kubernetes_secret" "app" {
  metadata { name = "app-secrets" }

  data        = { DB_PASSWORD = "s3cr3t" }   # Terraform base64-encodes it
  string_data = { API_KEY = "key-abc" }      # plain text, provider encodes it
  type        = "Opaque"                     # Opaque | kubernetes.io/tls | kubernetes.io/dockerconfigjson ...
}
```

| Field | Stored in state | Notes |
|---|---|---|
| `data` (Secret) | plain text | provider encodes to base64 on the wire |
| `string_data` | plain text | same result, clearer intent |
| `binary_data` | base64 | use for non-UTF8 files (`filebase64`) |
| `type` | yes | `kubernetes.io/tls` expects `tls.crt`/`tls.key`; `kubernetes.io/dockerconfigjson` expects `.dockerconfigjson` |

!!! note
    `kubectl get secret` hides values, but `-o yaml` shows base64 - and base64
    is encoding, not encryption. Anyone with `get secret` RBAC can read it.

!!! warning
    Mark secret attributes sensitive in Terraform so they do not print in
    plan output or CI logs:

    ```hcl
    output "db_password" {
      value     = kubernetes_secret.app.data["DB_PASSWORD"]
      sensitive = true
    }
    ```

    The value is still stored in state - `sensitive` only hides it from
    output.

---

## 06. How config reaches the container

Three mechanisms, different update behaviour:

```mermaid
flowchart LR
    CM[ConfigMap / Secret] --> E[env / envFrom]
    CM --> V[volume mount]
    E --> C[container process]
    V --> C
```

| Mechanism | Update without pod restart? | Notes |
|---|---|---|
| `env` / `env_from` | NO | env is fixed at container start - pod must be recreated |
| volume mount | YES (eventually) | kubelet syncs the files, ~1 minute; `subPath` mounts do NOT update |

- `env_from` pulls **all** keys of the referenced object; `env` sets one key
  explicitly. If both define the same name, the explicit `env` wins.
- Mounting hides the directory contents: mounting over `/etc/nginx/conf.d`
  replaces what the image had there.

Because env vars need a pod restart, a ConfigMap change in Terraform does not
restart your pods by itself. Common trigger:

```hcl
spec {
  template {
    metadata {
      annotations = {
        config-hash = sha1(jsonencode(kubernetes_config_map.app.data))
      }
    }
```

Changing the hash changes the pod template, so the Deployment rolls out.

---

## 07. Secrets the production way

Terraform writing the secret value is fine for labs, but in production the
value should come from a dedicated store:

| Pattern | How it works | Terraform's role |
|---|---|---|
| External Secrets Operator | pulls from AWS/GCP/Azure/Vault into k8s Secrets | manage the `ExternalSecret` object |
| Sealed Secrets | controller decrypts sealed blobs committed to git | commit the sealed secret |
| SOPS + age/GPG | encrypts values in git, decrypt before apply | none at apply time |
| HashiCorp Vault provider | Terraform reads from Vault at plan time | value still lands in state |

```hcl
# read a secret that ALREADY exists in the cluster:
data "kubernetes_secret" "db" {
  metadata {
    name      = "db-credentials"
    namespace = "default"
  }
}

# use it without writing a new value:
# db_url = "postgres://${data.kubernetes_secret.db.data["user"]}@..."
```

```sh
# check who can read secrets in the cluster:
kubectl auth can-i get secrets -n codewizard
kubectl auth can-i get secrets -n codewizard --as=system:serviceaccount:codewizard:default
```

---

## 08. Consuming config two ways: envFrom and volumes

The same ConfigMap/Secret can feed a container in two shapes:

```hcl
# 1. environment variables (all keys at once)
spec {
  container {
    name  = "app"
    image = "nginx:1.27"
    env_from {
      config_map_ref { name = kubernetes_config_map.app.metadata[0].name }
      secret_ref { name = kubernetes_secret.db.metadata[0].name }
    }
  }
}

# 2. mounted files (keys become filenames)
spec {
  volume {
    name = "creds"
    secret {
      secret_name = kubernetes_secret.db.metadata[0].name
      mount_path  = "/etc/creds"
      read_only_only = true
    }
  }
}
```

- `envFrom` is coarse but convenient; individual `env` entries give
  per-key control (`value_from` with `config_map_key_ref`).
- Volume mounts update when the object changes (eventually); `envFrom`
  does NOT - the pod must restart to pick up new values. That is why
  secret rotation usually pairs with a rollout restart.
- `data` keys with dots/dashes are fine for volumes, but env var names
  must be valid identifiers - prefer camelCase keys for envFrom.

---

## Hands-on Tasks

#### 01. Create a ConfigMap as code

Build a ConfigMap with three keys, apply it, and dump it with kubectl.

#### Scenario:
  ◦ `kubectl get configmap app-config -n codewizard -o yaml` shows the keys.
  ◦ Changing a value in HCL produces an in-place update plan.

!!! tip "Hint"
    `resource "kubernetes_config_map"` + `data` block.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_config_map" "app" {
  metadata {
    name      = "app-config"
    namespace = kubernetes_namespace.codewizard.metadata[0].name
  }

  data = {
    APP_MODE  = "production"
    LOG_LEVEL = "info"
    FEATURE_X = "true"
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
kubectl get configmap app-config -n codewizard -o jsonpath='{.data}'
# {"APP_MODE":"production","FEATURE_X":"true","LOG_LEVEL":"info"}
```

</details>

#### 02. Build a ConfigMap from a file

Write a config file locally and load it into a ConfigMap with `file()`; then
verify the content byte-for-byte.

#### Scenario:
  ◦ `files/app.conf` exists locally with arbitrary content.
  ◦ The ConfigMap key holds the exact file content.

!!! tip "Hint"
    `binary_data = { "app.conf" = file("${path.module}/files/app.conf") }`.

<details>
<summary>Solution</summary>

```sh
mkdir -p files
cat > files/app.conf <<'EOF'
server {
  listen 8080;
  server_name codewizard.local;
}
EOF
```

```hcl
resource "kubernetes_config_map" "nginx_conf" {
  metadata {
    name      = "nginx-conf"
    namespace = kubernetes_namespace.codewizard.metadata[0].name
  }

  binary_data = {
    "app.conf" = file("${path.module}/files/app.conf")
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
kubectl get configmap nginx-conf -n codewizard -o jsonpath='{.data.app\.conf}' | head -3
# server {
#   listen 8080;
```

</details>

#### 03. Create a Secret and verify its encoding

Create a Secret with two keys, then confirm the API stores it base64-encoded
while `kubectl` decodes it for you.

#### Scenario:
  ◦ `kubectl get secret` shows base64 in raw JSON.
  ◦ `kubectl get secret -o jsonpath` with base64 -d reveals the original.

!!! tip "Hint"
    `resource "kubernetes_secret"` + `data`; compare raw vs decoded.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_secret" "app" {
  metadata {
    name      = "app-secrets"
    namespace = kubernetes_namespace.codewizard.metadata[0].name
  }

  data = {
    DB_PASSWORD = "s3cr3t-from-terraform"
    API_KEY     = "key-abc-123"
  }
}
```

```sh
terraform apply -auto-approve >/dev/null

# raw storage is base64:
kubectl get secret app-secrets -n codewizard -o jsonpath='{.data.DB_PASSWORD}'
# czNjUjN0LWZyb20tdGVycmFmb3Jt

# decoded:
kubectl get secret app-secrets -n codewizard -o jsonpath='{.data.DB_PASSWORD}' | base64 -d
# s3cr3t-from-terraform
```

</details>

#### 04. Inject config into a running pod

Update your Deployment (Lab 27) to consume both the ConfigMap (`envFrom`)
and the Secret (`env` + `secret_key_ref`), then verify inside the pod.

#### Scenario:
  ◦ The pod starts with the env vars from both objects.
  ◦ `kubectl exec ... printenv` shows them.

!!! tip "Hint"
    `env_from { config_map_ref { ... } }` + `env { value_from { secret_key_ref {...} } }`.

<details>
<summary>Solution</summary>

Add to the container spec in your `kubernetes_deployment`:

```hcl
          env_from {
            config_map_ref { name = kubernetes_config_map.app.metadata[0].name }
          }

          env {
            name = "DB_PASSWORD"
            value_from {
              secret_key_ref {
                name = kubernetes_secret.app.metadata[0].name
                key  = "DB_PASSWORD"
              }
            }
          }
```

```sh
terraform apply -auto-approve >/dev/null
kubectl rollout status deployment/web -n codewizard >/dev/null

POD=$(kubectl get pod -n codewizard -l app=web -o jsonpath='{.items[0].metadata.name}')
kubectl exec -n codewizard $POD -- printenv APP_MODE LOG_LEVEL DB_PASSWORD
# production
# info
# s3cr3t-from-terraform
```

</details>

#### 05. Mount config as a volume

Mount the file-based ConfigMap into the pod at `/etc/nginx/conf.d` and
verify the file exists inside the container.

#### Scenario:
  ◦ `volume` + `volume_mount` wire the ConfigMap into the filesystem.
  ◦ `kubectl exec ... cat /etc/nginx/conf.d/app.conf` shows the content.

!!! tip "Hint"
    `volume { config_map { name = ... } }` + `volume_mounts`.

<details>
<summary>Solution</summary>

```hcl
      spec {
        volume {
          name = "conf"
          config_map {
            name = kubernetes_config_map.nginx_conf.metadata[0].name
          }
        }

        container {
          # ... existing fields ...
          volume_mounts {
            name       = "conf"
            mount_path = "/etc/nginx/conf.d"
          }
        }
      }
```

```sh
terraform apply -auto-approve >/dev/null
kubectl rollout status deployment/web -n codewizard >/dev/null
POD=$(kubectl get pod -n codewizard -l app=web -o jsonpath='{.items[0].metadata.name}')
kubectl exec -n codewizard $POD -- cat /etc/nginx/conf.d/app.conf | head -2
# server {
#   listen 8080;
```

</details>

#### 06. Mount a Secret as files and read them in the pod

Mount a Secret into a container and prove the keys appear as files with
the right content.

#### Scenario:
  ◦ The pod starts and the mount exists.
  ◦ `kubectl exec` shows the file content matches the Secret.

!!! tip "Hint"
    add a `volume` + `volume_mount` to the container spec.

<details>
<summary>Solution</summary>

```sh
# in the deployment container spec add:
#   volume { name = "creds"; secret { secret_name = kubernetes_secret.db.metadata[0].name } }
#   volume_mount { name = "creds"; mount_path = "/etc/creds"; read_only = true }
terraform apply -auto-approve >/dev/null
POD=$(kubectl get pod -l app=api -o jsonpath='{.items[0].metadata.name}')
kubectl exec "$POD" -- ls /etc/creds
kubectl exec "$POD" -- cat /etc/creds/<key>   # matches the secret value
```

</details>

#### 07. Pick individual keys with env value_from

Instead of `envFrom`, map single keys into env vars with `value_from` -
and give one of them a fallback with `optional`.

#### Scenario:
  ◦ Two env vars appear, each bound to one key.
  ◦ A missing key with `optional = true` does not block the pod.

!!! tip "Hint"
    `env { name = "X"; value_from { config_map_key_ref { name = ...; key = "x" } } }`.

<details>
<summary>Solution</summary>

```hcl
env {
  name = "APP_ENV"
  value_from {
    config_map_key_ref {
      name = kubernetes_config_map.app.metadata[0].name
      key  = "env"
    }
  }
}

env {
  name = "OPTIONAL_KEY"
  value_from {
    config_map_key_ref {
      name     = kubernetes_config_map.app.metadata[0].name
      key      = "missing-key"
      optional = true
    }
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
POD=$(kubectl get pod -l app=api -o jsonpath='{.items[0].metadata.name}')
kubectl exec "$POD" -- printenv APP_ENV     # the mapped value
kubectl exec "$POD" -- printenv OPTIONAL_KEY || echo "unset - optional worked"
```

</details>

#### 08. Rotate a Secret and observe the restart requirement

Change a Secret's value, then prove: the mounted file eventually updates,
but an `envFrom` consumer keeps the old value until the pod restarts.

#### Scenario:
  ◦ Volume mount shows the new value.
  ◦ envFrom consumer shows the old value until `rollout restart`.

!!! tip "Hint"
    apply the change, wait, then `kubectl rollout restart`.

<details>
<summary>Solution</summary>

```sh
# change data in the kubernetes_secret resource, then:
terraform apply -auto-approve >/dev/null
sleep 20
POD=$(kubectl get pod -l app=api -o jsonpath='{.items[0].metadata.name}')
kubectl exec "$POD" -- cat /etc/creds/<key>     # NEW value (volume updates)
kubectl exec "$POD" -- printenv <ENV_NAME>      # OLD value (env is frozen)
kubectl rollout restart deployment/api && kubectl rollout status deployment/api
# after the restart, printenv shows the NEW value
```

</details>
