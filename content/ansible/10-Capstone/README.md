# Capstone: Automate a Full Server Setup

- Combine everything into one reusable, secret-protected automation.
- Structure a real project: inventory, roles, templates, vault.
- Prove idempotence and secret protection end to end.
- Run the whole setup with a single command.

---

## What will we learn?

- How the course pieces fit into one project
- A realistic directory layout
- Verifying idempotence and secret handling
- A one-command experience

---

## Prerequisites

- Labs 01-09 completed

---

## 01. The project

```text
ansible-project/
├── ansible.cfg
├── inventory.ini
├── site.yml
├── group_vars/
│   └── all/
│       ├── vars.yml
│       └── secrets.yml        # encrypted
└── roles/
    ├── common/                # users, packages, baseline
    ├── webserver/             # nginx + templated config
    └── app/                   # the application + service
```

`site.yml`:

```yaml
- name: Full server setup
  hosts: all
  become: true
  roles:
    - common
    - webserver
    - app
```

---

## 02. Secrets

`group_vars/all/secrets.yml` is encrypted with vault; the app role reads
`vault_db_password` and renders it into a config via a template. The
plaintext never touches disk or git.

---

## 03. Run it

```sh
ansible-playbook site.yml --ask-vault-pass
```

One command: baseline, webserver and app are configured.

---

## 04. Verify

```sh
# idempotence: second run changes nothing
ansible-playbook site.yml --ask-vault-pass   # changed=0

# secrets: the file on disk is encrypted
head -1 group_vars/all/secrets.yml           # $ANSIBLE_VAULT;...
```

---

## Hands-on Tasks

#### 01. Assemble the project

Create the directory layout and a `site.yml` that calls three roles.

#### Scenario:
  ◦ The playbook runs all three roles in order.

**Hint:** `roles: [common, webserver, app]`.

<details>
<summary>Solution</summary>

```yaml
- name: Full server setup
  hosts: local
  become: false
  roles:
    - common
    - webserver
    - app
```

</details>

#### 02. Prove idempotence

Run the project twice and confirm the second run changes nothing.

#### Scenario:
  ◦ Second run: `changed=0`.

**Hint:** use idempotent modules (`file`, `copy`, `template`, `package`).

<details>
<summary>Solution</summary>

```sh
ansible-playbook site.yml   # changed: N
ansible-playbook site.yml   # changed: 0
```

</details>

#### 03. Protect a secret

Store a secret in an encrypted `group_vars` file and reference it from a
template.

#### Scenario:
  ◦ The secrets file is encrypted on disk.
  ◦ The playbook runs only with the vault password.

**Hint:** `ansible-vault encrypt` + `--ask-vault-pass`.

<details>
<summary>Solution</summary>

```sh
ansible-vault encrypt group_vars/all/secrets.yml
ansible-playbook site.yml --ask-vault-pass
```

</details>

#### 04. One-command teardown

Add a teardown path (or tag) that reverses the setup.

#### Scenario:
  ◦ A tagged teardown removes what the setup created.

**Hint:** a `teardown` tag with `state: absent` tasks.

<details>
<summary>Solution</summary>

```yaml
    - file: { path: /tmp/ansible-demo, state: absent }
      tags: [teardown]
```

```sh
ansible-playbook site.yml --tags teardown
```

</details>