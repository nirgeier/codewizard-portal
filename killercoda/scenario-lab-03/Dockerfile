# Terraform Lab 03 (CLI Workflow) — KillerCoda scenario image.
#
# Official Terraform image + bash + the null & kubernetes provider plugins
# pre-cached, so `terraform init` works offline inside the scenario.

FROM hashicorp/terraform:1.9

# The official Terraform image is Alpine-based and has no bash;
# the scenario hooks and shell use it.
RUN apk add --no-cache bash

# Plugins are cached here; TF_PLUGIN_CACHE_DIR makes Terraform reuse them
# on every `init` instead of hitting the registry again.
ENV TF_PLUGIN_CACHE_DIR=/tf-plugin-cache

# Pre-download the providers used by this lab (null) and the later
# K8s labs (kubernetes) into the cache.
WORKDIR /tmp/prewarm
COPY prewarm.tf .
RUN terraform init && rm -rf /tmp/prewarm

# Learner workspace with the starter configuration
COPY workspace/ /root/lab-03/

# KillerCoda scenario run-hook
COPY run-hook.sh /usr/local/bin/lab-03-run-hook.sh
RUN chmod +x /usr/local/bin/lab-03-run-hook.sh

WORKDIR /root/lab-03

CMD ["/bin/bash"]