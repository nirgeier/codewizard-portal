# Ansible Labs

A hands-on course that takes you from ad-hoc commands to reusable, secret-
protected automation: inventories, playbooks, templates, roles, Vault and a
capstone project.

Every lab ends with hands-on tasks (scenarios, hints and solutions) you can
tick off - progress is stored in your browser.

## What you need

- [Ansible](https://docs.ansible.com/ansible/latest/installation_guide/)
  installed (`ansible --version`)
- A control node (Linux/macOS/WSL) - one machine is enough for the labs
- SSH access to a target, or a local connection for the early labs

## The labs

| Lab | Topic |
|---|---|
| [01](01-Install-Inventory/README.md) | Install Ansible and define an inventory |
| [02](02-Ad-Hoc-Commands/README.md) | Ad-hoc commands: ping, command, copy |
| [03](03-First-Playbook/README.md) | Your first playbook: tasks and plays |
| [04](04-Variables-Loops/README.md) | Variables, facts and loops |
| [05](05-Conditionals-Handlers/README.md) | conditionals, handlers and notified services |
| [06](06-Templates/README.md) | Jinja2 templates and config management |
| [07](07-Roles/README.md) | Reusable roles: structure and dependencies |
| [08](08-Vault-Secrets/README.md) | Encrypting secrets with ansible-vault |
| [09](09-Dynamic-Inventory/README.md) | Dynamic inventory and cloud/cluster sources |
| [10](10-Capstone/README.md) | Capstone: automate a full server setup |