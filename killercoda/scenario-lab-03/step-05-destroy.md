# Destroy and verify the state is empty

Remove everything and prove the state no longer contains the resource:

```bash
terraform destroy -auto-approve
# Apply complete! Resources: 0 added, 0 changed, 1 destroyed.

terraform state list
# (no output - nothing is managed anymore)
```

Mark this step as done:

```bash
touch /root/.verified-step-05
```

> **Hint:** `destroy` reverses `apply` exactly.