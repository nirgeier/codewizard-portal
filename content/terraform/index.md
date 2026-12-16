# Terraform Labs

A complete, hands-on Terraform course: from installing Terraform on your
machine to running a full infrastructure stack on a local Kubernetes
cluster - and then testing and automating it all. No cloud account required.

## 🗂️ The course at a glance

| Part | Theme | Labs |
|---|---|---|
| **I** | [Terraform Foundations](#i--terraform-foundations) | 01-10 |
| **II** | [Structure & State](#ii--structure--state) | 11-13 |
| **III** | [Kubernetes](#iii--kubernetes) | 25-29 |
| **IV** | [Advanced & Automation](#iv--advanced--automation) | 30-35 |

Every lab ends with hands-on tasks (scenarios, hints and solutions) you can
tick off - progress is stored in your browser.

---

## I · Terraform Foundations

| Lab | Topic |
|---|---|
| [01](01-HCL-Syntax/README.md) | The HCL language: blocks, values, operators, functions |
| [02](02-Setup/README.md) | Setup - install Terraform, Docker, kind, kubectl |
| [03](03-CLI-Workflow/README.md) | The CLI loop: init → validate → plan → apply → destroy |
| [04](04-Providers/README.md) | Providers, version constraints, plugin cache |
| [05](05-Variables/README.md) | Typed variables, validation, tfvars, precedence |
| [06](06-Outputs/README.md) | Outputs, sensitive values, cross-config chaining |
| [07](07-Expressions-Functions/README.md) | Functions, templatefile, conditionals, for-expressions |
| [08](08-Count-ForEach/README.md) | count vs for_each and the middle-removal problem |
| [09](09-Data-Sources/README.md) | Reading existing infrastructure with data sources |
| [10](10-Dependencies-Lifecycle/README.md) | Dependency graph, depends_on, lifecycle rules |

## II · Structure & State

| Lab | Topic |
|---|---|
| [11](11-Modules/README.md) | Modules: inputs, outputs, reusable packages |
| [12](12-State/README.md) | State internals, state mv / rm / import |
| [13](13-State-Backends/README.md) | Backends, state locking, remote state |

## III · Kubernetes

| Lab | Topic |
|---|---|
| [25](25-Workspaces/README.md) | Workspaces: isolated state for dev/prod |
| [26](26-Kubernetes-Provider/README.md) | The kubernetes provider against a local kind cluster |
| [27](27-K8s-Workloads/README.md) | Deployments & services as code, drift detection |
| [28](28-ConfigMaps-Secrets/README.md) | ConfigMaps, Secrets, consuming them in workloads |
| [29](29-Manifests-RBAC/README.md) | kubernetes_manifest: ServiceAccounts, Roles, CronJobs |

## IV · Advanced & Automation

| Lab | Topic |
|---|---|
| [30](30-Helm-Provider/README.md) | Helm repositories and releases as code |
| [31](31-Import/README.md) | Adopting hand-made infrastructure into Terraform |
| [32](32-Terraform-Test/README.md) | Native testing: terraform test with assertions |
| [33](33-CI-CD/README.md) | GitHub Actions pipelines: plan gates and applies |
| [34](34-Debug-Taint/README.md) | fmt, error classes, graph, taint, TF_LOG |
| [35](35-Production/README.md) | Production practices + full-stack capstone |

---

## 🧰 What you need

| Tool | Purpose |
|---|---|
| Terraform | The tool this course is about (Lab 02 walks you through installing it) |
| Docker | Runs the local kind cluster |
| kind | Local Kubernetes cluster for the hands-on labs |
| kubectl | Inspect and verify what Terraform created |
| Helm (optional) | Only for verifying releases in Lab 30 |

## ✅ How the labs work

- Every lab is **self-contained** - no lab requires the previous one, though
  the numbered order is the natural learning path.
- Each lab ends with a **Hands-on Tasks** section: multiple exercises with
  hints and reveal-able solutions.
- All Kubernetes hands-on runs against a **local kind cluster** created in
  Lab 02 - through the `kubernetes` and `helm` providers, no cloud account.