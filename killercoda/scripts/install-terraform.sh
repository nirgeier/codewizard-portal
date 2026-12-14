#!/usr/bin/env bash
# Install Terraform from the official HashiCorp binary releases.
# Usage: install-terraform.sh [version]   (default: 1.9.9)
set -euo pipefail

TERRAFORM_VERSION="${1:-1.9.8}"
ARCH="$(dpkg --print-architecture)"   # amd64 or arm64

echo "==> Installing Terraform ${TERRAFORM_VERSION} (${ARCH})"

curl -fsSL -o /tmp/terraform.zip \
  "https://releases.hashicorp.com/terraform/${TERRAFORM_VERSION}/terraform_${TERRAFORM_VERSION}_linux_${ARCH}.zip"

unzip -o /tmp/terraform.zip terraform -d /usr/local/bin/
chmod +x /usr/local/bin/terraform
rm -f /tmp/terraform.zip

# Shell completions
terraform -install-autocomplete || true

echo "==> Terraform $(terraform version | head -n1) installed"