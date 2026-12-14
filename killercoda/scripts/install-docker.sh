#!/usr/bin/env bash
# Install Docker Engine + CLI (docker.io from Ubuntu repos) so that the
# Kubernetes/Helm provider labs can run kind inside the container.
# When the container is started with a mounted host socket
# (/var/run/docker.sock) the same CLI also talks to the host daemon.
set -euo pipefail

echo "==> Installing Docker Engine and CLI"

install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
  | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg

# shellcheck disable=SC1091
. /etc/os-release
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
  > /etc/apt/sources.list.d/docker.list

apt-get update
apt-get install -y --no-install-recommends \
  docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin \
  || apt-get install -y --no-install-recommends docker.io   # fallback

systemctl enable docker 2>/dev/null || true   # no-op inside containers, kept for parity
rm -rf /var/lib/apt/lists/*

echo "==> Docker $(docker --version) installed"