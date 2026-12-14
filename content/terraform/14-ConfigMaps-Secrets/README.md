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

- Lab 13 completed (kubernetes provider + a namespace + a workload)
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

> [!warning]
> Values in HCL land in **state** (unencrypted unless you use a secure
> backend). For real secrets prefer external secret stores + the
> `kubernetes` provider's data sources, or sealed-secrets / SOPS.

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

## Hands-on Tasks

#### 01. Create a ConfigMap as code

Build a ConfigMap with three keys, apply it, and dump it with kubectl.

#### Scenario:
  ◦ `kubectl get configmap app-config -n codewizard -o yaml` shows the keys.
  ◦ Changing a value in HCL produces an in-place update plan.

**Hint:** `resource "kubernetes_config_map"` + `data` block.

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

**Hint:** `binary_data = { "app.conf" = file("${path.module}/files/app.conf") }`.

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

**Hint:** `resource "kubernetes_secret"` + `data`; compare raw vs decoded.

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

Update your Deployment (Lab 13) to consume both the ConfigMap (`envFrom`)
and the Secret (`env` + `secret_key_ref`), then verify inside the pod.

#### Scenario:
  ◦ The pod starts with the env vars from both objects.
  ◦ `kubectl exec ... printenv` shows them.

**Hint:** `env_from { config_map_ref { ... } }` + `env { value_from { secret_key_ref {...} } }`.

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

**Hint:** `volume { config_map { name = ... } }` + `volume_mounts`.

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