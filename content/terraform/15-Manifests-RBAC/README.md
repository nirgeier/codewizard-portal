# Manifests & RBAC

- The `kubernetes_manifest` provider resource manages **any** Kubernetes
  object - including ones with no dedicated Terraform resource.
- You write the object as HCL (or load it from a template), and Terraform
  applies server-side diffs like any other resource.
- This lab covers the security backbone of every namespace:
  ServiceAccounts, Roles and RoleBindings - plus scheduled workloads.
- `kubectl auth can-i` is the verification tool for RBAC.

---

## What will we learn?

- `kubernetes_manifest` syntax: apiVersion, kind, metadata, spec/object
- ServiceAccount + Role + RoleBinding as code (least-privilege RBAC)
- CronJob / Job via manifests
- Verifying permissions with `kubectl auth can-i`

---

## Prerequisites

- Lab 12-14 completed (provider, namespace, workloads)
- Local kind cluster running

---

## 01. kubernetes_manifest basics

```hcl
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.32"
    }
  }
}

resource "kubernetes_manifest" "sa" {
  manifest = {
    apiVersion = "v1"
    kind       = "ServiceAccount"
    metadata = {
      name      = "deployer"
      namespace = "codewizard"
    }
  }
}
```

Any object works the same way - swap `kind` and fields.

---

## 02. RBAC trio

```hcl
resource "kubernetes_manifest" "role" {
  manifest = {
    apiVersion = "rbac.authorization.k8s.io/v1"
    kind       = "Role"
    metadata = {
      name      = "pod-reader"
      namespace = "codewizard"
    }
    rules = [
      {
        apiGroups = [""]
        resources = ["pods"]
        verbs     = ["get", "list", "watch"]
      }
    ]
  }
}

resource "kubernetes_manifest" "binding" {
  manifest = {
    apiVersion = "rbac.authorization.k8s.io/v1"
    kind       = "RoleBinding"
    metadata = {
      name      = "deployer-reads-pods"
      namespace = "codewizard"
    }
    role_ref = {
      apiGroup = "rbac.authorization.k8s.io"
      kind     = "Role"
      name     = kubernetes_manifest.role.object.metadata[0].name
    }
    subjects = [
      {
        kind      = "ServiceAccount"
        name      = "deployer"
        namespace = "codewizard"
      }
    ]
  }
}
```

---

## 03. A CronJob via manifest

```hcl
resource "kubernetes_manifest" "cleanup" {
  manifest = {
    apiVersion = "batch/v1"
    kind       = "CronJob"
    metadata = {
      name      = "hourly-cleanup"
      namespace = "codewizard"
    }
    spec = {
      schedule = "0 * * * *"
      job_template = {
        spec = {
          template = {
            spec = {
              restart_policy = "OnFailure"
              container = {
                name    = "cleanup"
                image   = "busybox:1.36"
                command = ["sh", "-c", "echo cleanup $(date)"]
              }
            }
          }
        }
      }
    }
  }
}
```

---

## 04. Verify RBAC

```sh
kubectl auth can-i list pods \
  --as=system:serviceaccount:codewizard:deployer \
  -n codewizard
# yes

kubectl auth can-i delete pods \
  --as=system:serviceaccount:codewizard:deployer \
  -n codewizard
# no
```

---

## Hands-on Tasks

#### 01. Create a ServiceAccount as code

Manage a ServiceAccount named `deployer` in your namespace with
`kubernetes_manifest`, and verify it exists.

#### Scenario:
  ◦ `kubectl get sa deployer -n codewizard` shows it.
  ◦ Changing a metadata label produces an in-place update plan.

**Hint:** apiVersion `v1`, kind `ServiceAccount`, metadata block.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_manifest" "sa" {
  manifest = {
    apiVersion = "v1"
    kind       = "ServiceAccount"
    metadata = {
      name      = "deployer"
      namespace = kubernetes_namespace.codewizard.metadata[0].name
      labels = { managed-by = "terraform" }
    }
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
kubectl get sa deployer -n codewizard
# NAME       SECRETS   AGE
# deployer   0         5s
```

</details>

#### 02. Grant read-only pod access

Create a Role (get/list/watch on pods) and a RoleBinding to the
ServiceAccount, then verify with `kubectl auth can-i`.

#### Scenario:
  ◦ `can-i list pods --as=system:serviceaccount:...` → **yes**.
  ◦ `can-i delete pods` → **no** (least privilege proven).

**Hint:** the Role + RoleBinding blocks from section 02; `--as` impersonation.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_manifest" "role" {
  manifest = {
    apiVersion = "rbac.authorization.k8s.io/v1"
    kind       = "Role"
    metadata = {
      name      = "pod-reader"
      namespace = "codewizard"
    }
    rules = [
      {
        apiGroups = [""]
        resources = ["pods"]
        verbs     = ["get", "list", "watch"]
      }
    ]
  }
}

resource "kubernetes_manifest" "binding" {
  manifest = {
    apiVersion = "rbac.authorization.k8s.io/v1"
    kind       = "RoleBinding"
    metadata = {
      name      = "deployer-reads-pods"
      namespace = "codewizard"
    }
    role_ref = {
      apiGroup = "rbac.authorization.k8s.io"
      kind     = "Role"
      name     = "pod-reader"
    }
    subjects = [
      {
        kind      = "ServiceAccount"
        name      = "deployer"
        namespace = "codewizard"
      }
    ]
  }
}
```

```sh
terraform apply -auto-approve >/dev/null

kubectl auth can-i list pods \
  --as=system:serviceaccount:codewizard:deployer -n codewizard
# yes

kubectl auth can-i delete pods \
  --as=system:serviceaccount:codewizard:deployer -n codewizard
# no
```

</details>

#### 03. Schedule a CronJob

Create an hourly CronJob via manifest and confirm the scheduler picked it
up (schedule + lastScheduleTime visible).

#### Scenario:
  ◦ `kubectl get cronjob -n codewizard` shows `0 * * * *`.
  ◦ After the next hourly boundary (or by forcing a job), a Job appears.

**Hint:** batch/v1 CronJob with `schedule` and `job_template`.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_manifest" "cleanup" {
  manifest = {
    apiVersion = "batch/v1"
    kind       = "CronJob"
    metadata = {
      name      = "hourly-cleanup"
      namespace = "codewizard"
    }
    spec = {
      schedule = "0 * * * *"
      job_template = {
        spec = {
          template = {
            spec = {
              restart_policy = "OnFailure"
              container = {
                name    = "cleanup"
                image   = "busybox:1.36"
                command = ["sh", "-c", "echo cleanup $(date)"]
              }
            }
          }
        }
      }
    }
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
kubectl get cronjob -n codewizard
# NAME           SCHEDULE      SUSPEND   ACTIVE   LAST SCHEDULE   AGE
# hourly-cleanup 0 * * * *     False     0        <none>          5s
```

</details>

#### 04. Run a one-off Job and read its logs

Create a Job (batch/v1) that prints a message, wait for completion, and
read the pod logs.

#### Scenario:
  ◦ `kubectl wait --for=condition=complete` returns true.
  ◦ The log contains your message.

**Hint:** same shape as CronJob but `kind = "Job"`, no schedule.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_manifest" "job" {
  manifest = {
    apiVersion = "batch/v1"
    kind       = "Job"
    metadata = {
      name      = "hello-job"
      namespace = "codewizard"
    }
    spec = {
      template = {
        spec = {
          restart_policy = "OnFailure"
          container = {
            name    = "hello"
            image   = "busybox:1.36"
            command = ["sh", "-c", "echo job-ran-successfully"]
          }
        }
      }
    }
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
kubectl wait --for=condition=complete job/hello-job -n codewizard --timeout=60s
# job.batch/hello-job condition met

kubectl logs -n codewizard job/hello-job
# job-ran-successfully
```

</details>

#### 05. Clean up the RBAC and workloads

Destroy the stack and verify every object is gone - especially the
RoleBinding, which is the security-critical piece.

#### Scenario:
  ◦ `kubectl get rolebinding,sa,cronjob -n codewizard` → NotFound/empty.
  ◦ `can-i` for the removed SA now fails (subject unknown).

**Hint:** `terraform destroy -auto-approve`; then list the objects.

<details>
<summary>Solution</summary>

```sh
terraform destroy -auto-approve >/dev/null

kubectl get rolebinding,sa,cronjob,job -n codewizard 2>/dev/null
# No resources found / NotFound errors

kubectl auth can-i list pods \
  --as=system:serviceaccount:codewizard:deployer -n codewizard
# Error from server (NotFound): serviceaccounts "deployer" not found
```

</details>