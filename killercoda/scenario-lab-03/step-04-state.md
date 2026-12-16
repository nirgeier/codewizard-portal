# Inspect the state

List what Terraform now manages and dump the state:

```bash
terraform state list   # null_resource.hello
terraform show | head -20
```

You should see `null_resource.hello` in both outputs — after `apply`, the
resource exists in `terraform.tfstate`.

Mark this step as done:

```bash
touch /root/.verified-step-04
```