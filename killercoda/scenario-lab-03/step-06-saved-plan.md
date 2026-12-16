# Re-apply from a saved plan

Save a plan to a file and apply exactly that saved plan — the pattern used
in CI pipelines:

```bash
terraform plan -out=tf.plan
terraform show tf.plan | head   # review the saved plan
terraform apply tf.plan
terraform state list            # null_resource.hello is back
terraform destroy -auto-approve # cleanup
rm tf.plan
```

Mark this step as done:

```bash
touch /root/.verified-step-06
```