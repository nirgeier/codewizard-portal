#!/usr/bin/env bash
# Verify the Terraform lab installation:
#   1. terraform binary + version
#   2. provider plugins are pre-cached (offline init works)
#   3. the full lab loop: init -> validate -> plan -> apply -> show -> destroy
#   4. the Kubernetes provider is available for the later K8s labs
set -euo pipefail

echo "== 1. Terraform binary =="
terraform version
command -v terraform >/dev/null

echo
echo "== 2. Plugin cache =="
for p in null kubernetes; do
  if ls "${TF_PLUGIN_CACHE_DIR:-/tf-plugin-cache}"/registry.terraform.io/hashicorp/${p}/* >/dev/null 2>&1; then
    echo "cached: ${p} provider OK"
  else
    echo "FAIL: ${p} provider not found in plugin cache" >&2
    exit 1
  fi
done

echo
echo "== 3. Lab loop (offline) =="
LAB_DIR=$(mktemp -d)
cp /lab/main.tf "${LAB_DIR}/"
cd "${LAB_DIR}"
terraform init -input=false
terraform validate
terraform plan -input=false -out=lab.tfplan
terraform apply -input=false -auto-approve lab.tfplan
terraform state list | grep -q "null_resource.hello" && echo "state: null_resource.hello present"
terraform show | head -5
terraform destroy -input=false -auto-approve
[ -z "$(terraform state list)" ] && echo "state: empty after destroy"

echo
echo "== 4. Kubernetes provider =="
cd /tmp && rm -rf k8s-check && mkdir k8s-check && cd k8s-check
cat > main.tf <<'EOF'
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.33"
    }
  }
}
EOF
terraform init -input=false
echo "kubernetes provider initialized: OK"

echo
echo "ALL CHECKS PASSED - the lab environment is ready."