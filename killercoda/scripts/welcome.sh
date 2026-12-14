#!/bin/bash
# Show the CodeWizard MOTD for every interactive shell (docker exec, ssh, etc.)
if [ -x /etc/update-motd.d/00-codewizard ]; then
  /etc/update-motd.d/00-codewizard
fi
if [ -f /etc/motd ]; then
  echo ""
  cat /etc/motd
fi