# Terraform Labs

## 📋 Lab Overview

Welcome to the hands-on Terraform labs! This series takes you from installing
Terraform on your machine to managing real infrastructure - a local Kubernetes
cluster - as code. Every lab is standalone and ends with practice tasks you
can tick off as you complete them.

## 🧰 What you need

| Tool | Purpose |
|---|---|
| Terraform | The tool this course is about (Lab 00 walks you through installing it) |
| Docker | Runs the local kind cluster |
| kind | Local Kubernetes cluster for the hands-on labs |
| kubectl | Inspect and verify what Terraform created |

## 🗂️ Available Labs

### Foundations

| Lab | Topic | Description |
|---|---|---|
| [00](00-Setup/README.md) | Setup | Install Terraform, kind and kubectl, verify everything works |
| [01](01-CLI-Workflow/README.md) | CLI Workflow | init, validate, plan, apply, show, destroy - the core loop |
| [02](02-Providers/README.md) | Providers | The `terraform` block, version constraints, provider cache |
| [03](03-Variables/README.md) | Variables | Input variables, types, validation, tfvars, overrides |
| [04](04-Outputs/README.md) | Outputs | Output values, sensitive data, wiring between configurations |
| [05](05-Expressions-Functions/README.md) | Expressions | Built-in functions, templatefile, conditionals |
| [06](06-Count-ForEach/README.md) | Count & For-Each | Repetition patterns and their differences |

### State & Structure

| Lab | Topic | Description |
|---|---|---|
| [07](07-Modules/README.md) | Modules | Reusable local modules with inputs and outputs |
| [08](08-State/README.md) | State | Inspecting, moving and removing resources in state |
| [09](09-Workspaces/README.md) | Workspaces | Isolated state for dev / prod from one configuration |

### Kubernetes Provider

| Lab | Topic | Description |
|---|---|---|
| [10](10-Kubernetes-Provider/README.md) | Kubernetes Provider | Manage a local cluster: namespaces as code |
| [11](11-K8s-Workloads/README.md) | K8s Workloads | Deployments and services with Terraform |
| [12](12-Helm-Provider/README.md) | Helm Provider | Repositories and releases as code |
| [13](13-Import/README.md) | Import | Adopt resources created with kubectl into Terraform |

### Advanced

| Lab | Topic | Description |
|---|---|---|
| [14](14-Debug-Taint/README.md) | Debug & Taint | fmt, validate errors, graph, taint and replace |

## ✅ How the labs work

- Every lab is **self-contained** - no lab requires the previous one, though
  the numbered order is the natural learning path.
- Each lab ends with a **Hands-on Tasks** section: multiple exercises with
  hints and reveal-able solutions.
- All Kubernetes hands-on runs against a **local kind cluster** created in
  Lab 00 - no cloud account required.