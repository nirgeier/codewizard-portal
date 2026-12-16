# Create and initialize a configuration

Your workspace `~/lab-03` contains a minimal `main.tf` with a
`null_resource` and a `local-exec` provisioner.

Initialize it:

```bash
cd ~/lab-03
terraform init
```

After `init`, both `.terraform/` and `.terraform.lock.hcl` must exist:

```bash
ls -d .terraform .terraform.lock.hcl
```

> **Hint:** the providers come from the plugin cache — `init` succeeds even
> without downloading anything.

Mark this step as done:

```bash
touch /root/.verified-step-02
```