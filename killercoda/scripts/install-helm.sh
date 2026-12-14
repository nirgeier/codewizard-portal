#!/usr/bin/env bash
# Install Helm. Usage: install-helm.sh [version] (default: v3.16.3)
set -euo pipefail

HELM_VERSION="${1:-v3.16.3}"

echo "==> Installing Helm ${HELM_VERSION}"
curl -fsSL "https://get.helm.sh/helm-${HELM_VERSION}-linux-amd64.tar.gz" \
  | tar -xz -C /tmp
mv /tmp/linux-amd64/helm /usr/local/bin/helm
chmod +x /usr/local/bin/helm
rm -rf /tmp/linux-amd64

helm completion bash > /etc/bash_completion.d/helm 2>/dev/null || true

echo "==> Helm $(helm version --short) installed"