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

- Lab 26-28 completed (provider, namespace, workloads)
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

## 05. kubernetes_manifest - the escape hatch, and its quirks

`kubernetes_manifest` applies any object using server-side apply. The
provider discovers the object's schema from the cluster at **plan** time -
which is why the CRD (or built-in type) must already exist.

```hcl
resource "kubernetes_manifest" "cm" {
  manifest = {
    apiVersion = "v1"
    kind       = "ConfigMap"
    metadata = {
      name      = "from-manifest"
      namespace = "codewizard"
    }
    data = { hello = "world" }
  }

  wait { condition { status = "True" } }   # optional readiness gate
  timeouts {
    create = "2m"
  }
}
```

Gotchas:

| Quirk | What to do |
|---|---|
| `object` attributes come back as weird lists | `kubernetes_manifest.x.object.metadata.name` may be null - use `.object.metadata[0].name` or reference plain values |
| Unknown values at plan time | fields computed in the same plan (e.g. a Service name from another resource) can fail - the schema cannot type them |
| Full object is stored in state | includes everything the API defaults - long diffs after upgrades |
| Drift on defaulted fields | provider ignores most field-manager noise, but `kubectl edit` still shows up |

!!! tip
    Prefer a typed resource (`kubernetes_namespace`, `kubernetes_secret`, ...)
    when one exists; use `kubernetes_manifest` for CRDs, RBAC, batch objects and
    everything else.

---

## 06. The RBAC model in one page

```mermaid
flowchart LR
    U[User / ServiceAccount] --> B[RoleBinding]
    B --> R[Role - namespaced rules]
    B --> CR[ClusterRole - cluster rules]
    U2[Group / User cluster-wide] --> CB[ClusterRoleBinding]
    CB --> CR
```

| Object | Scope | Purpose |
|---|---|---|
| `Role` | namespace | a set of rules in one namespace |
| `ClusterRole` | cluster | rules for cluster-scoped objects (nodes, CRDs) or reusable across namespaces |
| `RoleBinding` | namespace | grants a Role (or ClusterRole) inside that namespace |
| `ClusterRoleBinding` | cluster | grants a ClusterRole everywhere - the power move, use carefully |

A rule is `apiGroups` + `resources` + `verbs` (+ optional `resourceNames`):

```hcl
rules = [
  {
    apiGroups = [""]                     # core group
    resources = ["pods", "pods/log"]
    verbs     = ["get", "list", "watch"]
  },
  {
    apiGroups = ["apps"]
    resources = ["deployments"]
    verbs     = ["get", "list", "patch"]
  },
]
```

Verbs cheat sheet: `get`, `list`, `watch` (read), `create`, `update`, `patch`
(write), `delete`, `deletecollection` (destroy) - plus `log` via `pods/log`.

```sh
kubectl get roles,rolebindings -n codewizard
kubectl describe role pod-reader -n codewizard
kubectl auth can-i --list --as=system:serviceaccount:codewizard:deployer -n codewizard
```

!!! warning
    Every namespace has a `default` ServiceAccount - pods that do not set
    `service_account_name` get it. Grant nothing to `default`; create a
    dedicated SA per workload (Task 01).

---

## 07. Jobs and CronJobs - the knobs that matter

```hcl
spec = {
  schedule          = "0 * * * *"
  concurrency_policy = "Forbid"    # Allow | Forbid | Replace
  suspend           = false
  successful_jobs_history_limit = 3
  failed_jobs_history_limit     = 1
  time_zone         = "Etc/UTC"
  ...
}
```

| Field | Job | CronJob | Meaning |
|---|---|---|---|
| `backoff_limit` | yes | via template | retries before the Job is marked Failed (default 6) |
| `completions` | yes | - | how many successful pods end the Job |
| `active_deadline_seconds` | yes | yes | hard timeout - the Job is killed |
| `ttl_seconds_after_finished` | yes | - | auto-delete finished Jobs (keeps `kubectl get jobs` clean) |
| `concurrency_policy` | - | yes | what happens when the previous run is still going |

```sh
kubectl create job --from=cronjob/hourly-cleanup manual-run -n codewizard   # force a run now
kubectl get jobs -n codewizard
kubectl logs -n codewizard job/manual-run
kubectl wait --for=condition=complete job/manual-run -n codewizard --timeout=60s
```

!!! note
    Job pods that fail are kept for debugging (they accumulate). Set
    `ttl_seconds_after_finished` or clean them with `kubectl delete job`.

---

## 08. kubernetes_manifest: whole objects as code

`kubernetes_manifest` takes a raw Kubernetes object - the same YAML you
would `kubectl apply` - and manages it through the API:

```hcl
resource "kubernetes_manifest" "cronjob" {
  manifest = {
    apiVersion = "batch/v1"
    kind       = "CronJob"
    metadata = {
      name      = "cleanup"
      namespace = "app"
    }
    spec = {
      schedule = "*/10 * * * *"
      jobTemplate = {
        spec = {
          template = {
            spec = {
              restart_policy = "OnFailure"
              container = {
                name    = "cleanup"
                image   = "bitnami/kubectl:1.31"
                command = ["kubectl", "delete", "pod", "--all", "-n", "app"]
              }
            }
          }
        }
      }
    }
  }

  # wait until the object is reported ready
  wait_for {
    field {
      key   = "status.active"
      value = null
    }
  }
}
```

- Use manifests for object types the typed resources do not cover yet
  (CronJob, NetworkPolicy, CRDs) - or when you have the YAML already.
- `field_manager` controls which manager owns the fields during
  server-side apply; defaults are fine for single-writer setups.
- `wait_for` blocks the apply until a status field matches - the
  replacement for polling with kubectl in scripts.

!!! note
    Manifest keys are case-sensitive and must match the API exactly
    (`apiVersion`, not `api_version`). `terraform validate` catches HCL
    syntax, not API shapes - `terraform plan` is where wrong fields show
    up as server errors.

---

## Hands-on Tasks

#### 01. Create a ServiceAccount as code

Manage a ServiceAccount named `deployer` in your namespace with
`kubernetes_manifest`, and verify it exists.

#### Scenario:
  ◦ `kubectl get sa deployer -n codewizard` shows it.
  ◦ Changing a metadata label produces an in-place update plan.

!!! tip "Hint"
    apiVersion `v1`, kind `ServiceAccount`, metadata block.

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

!!! tip "Hint"
    the Role + RoleBinding blocks from section 02; `--as` impersonation.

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

!!! tip "Hint"
    batch/v1 CronJob with `schedule` and `job_template`.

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

!!! tip "Hint"
    same shape as CronJob but `kind = "Job"`, no schedule.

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

!!! tip "Hint"
    `terraform destroy -auto-approve`; then list the objects.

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

#### 06. Manage a CronJob with kubernetes_manifest

Create a CronJob through a manifest resource and verify the schedule is
registered in the cluster.

#### Scenario:
  ◦ Apply succeeds; `kubectl get cronjob` shows it.
  ◦ The schedule matches the manifest.

!!! tip "Hint"
    copy the CronJob manifest above into your project.

<details>
<summary>Solution</summary>

```sh
# add the kubernetes_manifest resource from the section above to main.tf
terraform apply -auto-approve >/dev/null
kubectl get cronjob cleanup -n app -o jsonpath='{.spec.schedule}'
echo
# */10 * * * *
kubectl get cronjob cleanup -n app
```

</details>

#### 07. Change the schedule and watch the in-place update

Edit the CronJob schedule in the manifest; plan must show a single
update (no replacement) and the cluster reflects it.

#### Scenario:
  ◦ Plan: "1 to change".
  ◦ `kubectl get cronjob` shows the new schedule.

!!! tip "Hint"
    change `schedule` in the manifest, re-apply.

<details>
<summary>Solution</summary>

```sh
# edit schedule = "0 */2 * * *" in the resource
terraform plan | tail -3
# Plan: 0 to add, 1 to change, 0 to destroy.
terraform apply -auto-approve >/dev/null
kubectl get cronjob cleanup -n app -o jsonpath='{.spec.schedule}'
# 0 */2 * * *
```

</details>

#### 08. Wait for readiness with wait_for

Add a `wait_for` block on a workload manifest (or use one on a Job) and
confirm the apply blocks until the condition holds.

#### Scenario:
  ◦ The apply does not return before the condition is met.
  ◦ Removing `wait_for` makes the same apply return immediately.

!!! tip "Hint"
    `wait_for { field { key = "status.readyReplicas" value = 1 } }`
    on a Deployment manifest.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_manifest" "api_wait" {
  manifest = {
    apiVersion = "apps/v1"
    kind       = "Deployment"
    metadata   = { name = "api-wait"; namespace = "app" }
    spec = {
      replicas = 1
      selector = { match_labels = { app = "api-wait" } }
      template = {
        metadata = { labels = { app = "api-wait" } }
        spec = {
          container = {
            name  = "api-wait"
            image = "nginx:1.27"
          }
        }
      }
    }
  }

  wait_for {
    field {
      key   = "status.readyReplicas"
      value = 1
    }
  }
}
```

```sh
time terraform apply -auto-approve >/dev/null
# the apply took several seconds (it waited for the pod)
kubectl get deployment api-wait -n app -o jsonpath='{.status.readyReplicas}'
# 1
```

</details>
