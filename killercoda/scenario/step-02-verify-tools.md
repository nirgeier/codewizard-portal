# Verify the toolchain

Run each command below and confirm you get a version back:

```bash
terraform version
docker --version
kind version
kubectl version --client
helm version --short
semaphore version
```

If everything prints a version, mark this step as done by running:

```bash
touch /root/.verified-step-02
```

> **Hint:** `terraform -install-autocomplete` is already baked into the image,
> so `terraform <TAB>` works out of the box.