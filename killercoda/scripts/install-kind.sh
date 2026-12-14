#!/usr/bin/env bash
# Install kind (Kubernetes IN Docker). Usage: install-kind.sh [version] (default: v0.25.0)
set -euo pipefail

KIND_VERSION="${1:-v0.25.0}"
ARCH="$(uname -m)"
case "${ARCH}" in
  x86_64) ARCH=amd64 ;;
  aarch64) ARCH=arm64 ;;
esac

echo "==> Installing kind ${KIND_VERSION} (${ARCH})"
curl -fsSL -o /usr/local/bin/kind \
  "https://kind.sigs.k8s.io/dl/${KIND_VERSION}/kind-linux-${ARCH}"
chmod +x /usr/local/bin/kind

echo "==> kind $(kind version) installed"