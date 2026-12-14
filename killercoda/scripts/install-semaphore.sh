#!/usr/bin/env bash
# Install Semaphore UI (semaphoreui/semaphore) — lightweight CI/CD web UI.
# Usage: install-semaphore.sh [version] (default: 2.20.23)
set -euo pipefail

SEMAPHORE_VERSION="${1:-2.20.23}"
ARCH="$(uname -m)"
case "${ARCH}" in
  x86_64) ARCH=amd64 ;;
  aarch64) ARCH=arm64 ;;
esac

echo "==> Installing Semaphore UI v${SEMAPHORE_VERSION} (${ARCH})"

curl -fsSL -o /tmp/semaphore.tar.gz \
  "https://github.com/semaphoreui/semaphore/releases/download/v${SEMAPHORE_VERSION}/semaphore_${SEMAPHORE_VERSION}_linux_${ARCH}.tar.gz"

tar -xzf /tmp/semaphore.tar.gz -C /tmp semaphore
install -m 0755 /tmp/semaphore /usr/local/bin/semaphore
rm -f /tmp/semaphore /tmp/semaphore.tar.gz

# Data lives here when the container runs
mkdir -p /var/lib/semaphore /etc/semaphore

echo "==> Semaphore $(semaphore version | head -n1) installed"