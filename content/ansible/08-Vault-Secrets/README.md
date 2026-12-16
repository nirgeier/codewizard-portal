# Vault and Secrets

- Encrypt sensitive variables with `ansible-vault`.
- Store secrets in `group_vars`/`host_vars` and encrypt the file.
- Prompt for the vault password at runtime.
- Never commit plaintext secrets.

---

## What will we learn?

- `ansible-vault encrypt` / `view` / `edit` / `rekey`
- `--ask-vault-pass` and `--vault-password-file`
- Vaulted variables in playbooks
- The difference between vaulting a file and encrypting a variable

---

## Prerequisites

- Lab 04 completed (variables)

---

## 01. Encrypt a file

```sh
ansible-vault encrypt group_vars/webservers/secrets.yml
ansible-vault view group_vars/webservers/secrets.yml
ansible-vault edit group_vars/webservers/secrets.yml
```

`encrypt` rewrites the file encrypted; `view`/`edit` decrypt on the fly.

---

## 02. Use vaulted variables

`group_vars/webservers/secrets.yml` (encrypted):

```yaml
vault_db_password: s3cr3t
```

```yaml
- hosts: webservers
  tasks:
    - debug:
        msg: "db password is {{ vault_db_password }}"
```

```sh
ansible-playbook site.yml --ask-vault-pass
```

---

## 03. Vault password file

For CI, keep the password in a file readable only by the pipeline:

```sh
echo "$VAULT_PASSWORD" > /run/secrets/vault_pass
ansible-playbook site.yml --vault-password-file /run/secrets/vault_pass
```

---

## 04. Encrypt a single variable

```sh
ansible-vault encrypt_string 's3cr3t' --name 'vault_db_password'
```

Paste the result into a YAML file - the rest of the file stays readable.

---

## 05. Rekey

Rotate the vault password without decrypting by hand:

```sh
ansible-vault rekey group_vars/webservers/secrets.yml
```

---

## Hands-on Tasks

#### 01. Encrypt and view a file

Create a secrets file, encrypt it, and view it back.

#### Scenario:
  ◦ The file on disk is encrypted (starts with `$ANSIBLE_VAULT`).
  ◦ `view` shows the plaintext.

**Hint:** `ansible-vault encrypt`, `ansible-vault view`.

<details>
<summary>Solution</summary>

```sh
echo "vault_db_password: s3cr3t" > secrets.yml
ansible-vault encrypt secrets.yml
head -1 secrets.yml        # $ANSIBLE_VAULT;1.1;AES256
ansible-vault view secrets.yml
```

</details>

#### 02. Use a vaulted variable

Reference an encrypted variable in a playbook and run with
`--ask-vault-pass`.

#### Scenario:
  ◦ The playbook prints the secret only with the right password.

**Hint:** `{{ vault_db_password }}` + `--ask-vault-pass`.

<details>
<summary>Solution</summary>

```yaml
- hosts: local
  tasks:
    - debug:
        msg: "db password is {{ vault_db_password }}"
```

```sh
ansible-playbook site.yml --ask-vault-pass
```

</details>

#### 03. Encrypt a single variable

Use `encrypt_string` to encrypt one value and paste it into a YAML file.

#### Scenario:
  ◦ The file mixes readable keys with one encrypted value.

**Hint:** `ansible-vault encrypt_string 'value' --name name`.

<details>
<summary>Solution</summary>

```sh
ansible-vault encrypt_string 's3cr3t' --name 'vault_db_password'
```

```yaml
# secrets.yml
db_user: app
vault_db_password: !vault |
  $ANSIBLE_VAULT;1.1;AES256
  ...
```

</details>