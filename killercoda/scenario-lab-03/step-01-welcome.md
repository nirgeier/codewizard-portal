# Welcome to Terraform Lab 03 — CLI Workflow 👋

This **KillerCoda** scenario runs a container with everything Lab 03 needs:

| Tool | Purpose |
|------|---------|
| `terraform` | Infrastructure as Code |

The **null** provider (used by this lab) and the **Kubernetes** provider
(used by the later K8s labs) are pre-downloaded into the plugin cache, so
`terraform init` works without any downloads.

Your workspace is `~/lab-03` with a starter `main.tf`.

In this lab you will run the core Terraform loop:

```text
write → init → validate → plan → apply → show → destroy
```

Press **Next** when you are ready.