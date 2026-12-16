#!/usr/bin/env bash
# KillerCoda run-hook: greet the learner, check the toolchain and mark
# step 1 complete.
set -euo pipefail

touch /root/.verified-step-01

echo ""
echo "Environment ready. You are working as: $(whoami)"
echo "Workspace: $(cd /root/lab-03 && pwd)"
echo "Terraform: $(terraform version | head -n1)"
echo ""
echo "The null provider is pre-cached, so 'terraform init' works offline."
echo "Follow the steps in the left pane to get started."