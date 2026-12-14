# Variables and outputs

Try overriding a variable without editing the files:

```bash
cd ~/terraform-labs
terraform plan -var='environment=prod' -var='instance_count=5'
terraform output -json
```

Then persist a default in a `terraform.tfvars` file and run `terraform plan`
again — the plan should now show `environment = "prod"` without any `-var`
flags.

When you are happy with the result:

```bash
touch /root/.verified-step-04
```