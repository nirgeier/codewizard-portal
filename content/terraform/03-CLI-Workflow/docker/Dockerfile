# Terraform lab image for Lab 03 (CLI Workflow).
#
# The official Terraform image plus the provider plugins the lab needs,
# pre-downloaded into a plugin cache so `terraform init` works offline
# and the Kubernetes provider is ready for the later K8s labs.
FROM hashicorp/terraform:1.9

# The official Terraform image is Alpine-based and has no bash;
# the lab scripts and interactive shell use it.
RUN apk add --no-cache bash

# Plugins are cached here; TF_PLUGIN_CACHE_DIR makes Terraform reuse them
# on every `init` instead of hitting the registry again.
ENV TF_PLUGIN_CACHE_DIR=/tf-plugin-cache

# Pre-download the providers used across the course into the cache:
#   null       - lab 01 (the CLI loop itself)
#   kubernetes - labs 12+ (the K8s provider)
WORKDIR /tmp/prewarm
COPY prewarm.tf .
RUN terraform init && rm -rf /tmp/prewarm

# The lab workspace; docker-compose mounts nothing over it, so the
# image is fully self-contained when run without volumes.
WORKDIR /lab