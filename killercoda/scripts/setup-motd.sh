#!/usr/bin/env bash
# Install the "Welcome to CodeWizard Terraform Labs" MOTD.
#  - /etc/update-motd.d/00-codewizard  : dynamic MOTD shown on SSH/console login
#  - /etc/motd                         : static MOTD (docker exec / non-login shells)
set -euo pipefail

mkdir -p /etc/update-motd.d

cat > /etc/update-motd.d/00-codewizard <<'EOF'
#!/bin/sh
cat <<'BANNER'
  ___          _      __        __ _                     _
 / __| ___  __| | ___ \ \      / _(_)__ _ __ _ __ _ __ | |_
| (_ / _ \/ _` |/ -_(_)\ V  \ V  /| / _` / _` / _` |\ \/ /
 \___/\___/\__,_|\___(__/\_/\_/\_/_|_\__,_\__,_\__,_| \__/

  Codewizard Terraform Labs — interactive environment
  ---------------------------------------------------
  Tools ready:  terraform · docker · kind · kubectl · helm · semaphore
  Start here:   cd ~/terraform-labs && terraform --version
  Follow the lab steps and have fun! 🚀
BANNER
EOF
chmod 755 /etc/update-motd.d/00-codewizard

# Static MOTD so `docker exec` sessions and tools that read /etc/motd show it too
cat > /etc/motd <<'EOF'
==================================================================
   Welcome to the Codewizard Terraform Labs!

   Terraform environment with docker, kind, kubectl, helm and
   Semaphore UI pre-installed. Work inside ~/terraform-labs.
==================================================================
EOF

echo "==> MOTD installed"