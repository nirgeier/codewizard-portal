#!/usr/bin/env bash
# KillerCoda run-hook: greet the learner and mark step 1 complete.
set -euo pipefail

touch /root/.verified-step-01

echo ""
echo "Environment ready. You are working as: $(whoami)"
echo "Workspace: $(pwd)"
echo "Terraform: $(terraform version | head -n1)"
echo ""
echo "Follow the steps in the left pane to get started."