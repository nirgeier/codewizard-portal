#!/usr/bin/env bash
# Install kubectl. Usage: install-kubectl.sh [version] (default: v1.31.4)
set -euo pipefail

KUBECTL_VERSION="${1:-v1.31.4}"
ARCH="$(dpkg --print-architecture)"

echo "==> Installing kubectl ${KUBECTL_VERSION} (${ARCH})"
curl -fsSL -o /usr/local/bin/kubectl \
  "https://dl.k8s.io/release/${KUBECTL_VERSION}/bin/linux/${ARCH}/kubectl"
chmod +x /usr/local/bin/kubectl

echo "==> kubectl $(kubectl version --client | head -n1) installed"