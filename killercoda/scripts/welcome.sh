#!/bin/bash
# Show the Matrix MOTD for every interactive shell (docker exec, ssh, etc.)
if [ -x /etc/update-motd.d/00-matrix ]; then
  /etc/update-motd.d/00-matrix
fi
if [ -f /etc/motd ]; then
  echo ""
  cat /etc/motd
fi