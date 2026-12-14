# Terraform Labs

A 24-hour, hands-on Terraform course in three 8-hour days: from installing
Terraform on your machine to running a full infrastructure stack on a local
Kubernetes cluster - and then automating it all. No cloud account required.

## 🗓️ The course at a glance

| Day | Theme | Hours | Labs |
|---|---|---|---|
| **Day 1** | [Terraform Foundations](#day-1--terraform-foundations) | 8h | 00-08 |
| **Day 2** | [Structure & Kubernetes](#day-2--structure--kubernetes) | 8h | 09-15 |
| **Day 3** | [Advanced & Automation](#day-3--advanced--automation) | 8h | 16-22 |

Every lab ends with hands-on tasks (scenarios, hints and solutions) you can
tick off - progress is stored in your browser.

---

## Day 1 · Terraform Foundations (8h)

| Lab | Topic | Hours |
|---|---|---|
| [00](00-Setup/README.md) | Setup - install Terraform, Docker, kind, kubectl | 1h |
| [01](01-CLI-Workflow/README.md) | The CLI loop: init → validate → plan → apply → destroy | 1h |
| [02](02-Providers/README.md) | Providers, version constraints, plugin cache | 0.5h |
| [03](03-Variables/README.md) | Typed variables, validation, tfvars, precedence | 1h |
| [04](04-Outputs/README.md) | Outputs, sensitive values, cross-config chaining | 0.5h |
| [05](05-Expressions-Functions/README.md) | Functions, templatefile, conditionals, for-expressions | 1h |
| [06](06-Count-ForEach/README.md) | count vs for_each and the middle-removal problem | 1.5h |
| [07](07-Data-Sources/README.md) | Reading existing infrastructure with data sources | 0.5h |
| [08](08-Dependencies-Lifecycle/README.md) | Dependency graph, depends_on, lifecycle rules | 1h |

## Day 2 · Structure & Kubernetes (8h)

| Lab | Topic | Hours |
|---|---|---|
| [09](09-Modules/README.md) | Modules: inputs, outputs, reusable packages | 1.5h |
| [10](10-State/README.md) | State internals, state mv / rm / import | 1h |
| [11](11-Workspaces/README.md) | Workspaces: isolated state for dev/prod | 0.5h |
| [12](12-Kubernetes-Provider/README.md) | The kubernetes provider against a local kind cluster | 1h |
| [13](13-K8s-Workloads/README.md) | Deployments & services as code, drift detection | 1.5h |
| [14](14-ConfigMaps-Secrets/README.md) | ConfigMaps, Secrets, consuming them in workloads | 1.5h |
| [15](15-Manifests-RBAC/README.md) | kubernetes_manifest: ServiceAccounts, Roles, CronJobs | 1h |

## Day 3 · Advanced & Automation (8h)

| Lab | Topic | Hours |
|---|---|---|
| [16](16-Helm-Provider/README.md) | Helm repositories and releases as code | 1h |
| [17](17-Import/README.md) | Adopting hand-made infrastructure into Terraform | 1h |
| [18](18-State-Backends/README.md) | Backends, state locking, remote state | 1h |
| [19](19-Terraform-Test/README.md) | Native testing: terraform test with assertions | 1h |
| [20](20-CI-CD/README.md) | GitHub Actions pipelines: plan gates and applies | 1.5h |
| [21](21-Debug-Taint/README.md) | fmt, error classes, graph, taint, TF_LOG | 1h |
| [22](22-Production/README.md) | Production practices + full-stack capstone | 1.5h |

---

## 🧰 What you need

| Tool | Purpose |
|---|---|
| Terraform | The tool this course is about (Lab 00 walks you through installing it) |
| Docker | Runs the local kind cluster |
| kind | Local Kubernetes cluster for the hands-on labs |
| kubectl | Inspect and verify what Terraform created |
| Helm (optional) | Only for verifying releases in Lab 16 |

## ✅ How the labs work

- Every lab is **self-contained** - no lab requires the previous one, though
  the numbered order is the natural learning path (and the 24h schedule).
- Each lab ends with a **Hands-on Tasks** section: multiple exercises with
  hints and reveal-able solutions.
- All Kubernetes hands-on runs against a **local kind cluster** created in
  Lab 00 - through the `kubernetes` and `helm` providers, no cloud account.