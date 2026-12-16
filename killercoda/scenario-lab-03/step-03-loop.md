# Run the full loop and read the plan

Run validate, plan and apply in order:

```bash
terraform validate   # Success! The configuration is valid.
terraform plan       # Plan: 1 to add, 0 to change, 0 to destroy.
terraform apply      # hello terraform
```

Confirm the plan output before applying, and confirm the `local-exec`
provisioner echoed `hello terraform` during apply.

Mark this step as done:

```bash
touch /root/.verified-step-03
```

> **Hint:** `plan` is a dry run — always read it before applying.