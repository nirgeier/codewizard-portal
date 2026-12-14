# Terraform CLI workflow

In `~/terraform-labs` there is a starter configuration with a variable and an
output. Practice the core Terraform loop:

```bash
cd ~/terraform-labs
terraform init
terraform validate
terraform plan
```

You should see a plan with `2 to write` (the two values will be materialized
once a real provider is added in later labs).

When `terraform plan` succeeds, mark the step done:

```bash
touch /root/.verified-step-03
```