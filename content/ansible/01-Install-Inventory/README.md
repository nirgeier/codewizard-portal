# Install Ansible and Define an Inventory

- Install Ansible on a control node and verify it works.
- Understand what an **inventory** is and why it is the heart of Ansible.
- Define hosts and groups in an INI inventory.
- Test connectivity with `ansible all -m ping`.

---

## What will we learn?

- Installing Ansible and the `ansible` / `ansible-playbook` tools
- INI vs YAML inventories
- Groups, group variables and host variables
- The `-i` flag and `ansible.cfg`

---

## Prerequisites

- A control node: Linux, macOS or WSL

---

## 01. Install

```sh
# macOS
brew install ansible
# Debian/Ubuntu (official PPA gives the latest)
sudo apt update && sudo apt install -y software-properties-common
sudo add-apt-repository --yes --update ppa:ansible/ansible
sudo apt install -y ansible
ansible --version
```

!!! note
    The community distribution is fine for learning. For production, pin a
    version and install collections as needed.

---

## 02. Your first inventory

Create `inventory.ini`:

```ini
[webservers]
web1 ansible_host=192.0.2.10
web2 ansible_host=192.0.2.11

[dbservers]
db1 ansible_host=192.0.2.20

[prod:children]
webservers
dbservers
```

- A **group** is a named set of hosts.
- `[prod:children]` makes `prod` a parent of two groups.
- `ansible_host` overrides the address Ansible connects to.

---

## 03. Test connectivity

```sh
ansible all -i inventory.ini -m ping
ansible webservers -i inventory.ini -m ping
```

`ping` is Ansible's connectivity module: it runs Python on the target and
returns `pong` if the connection works.

For local practice without a remote host:

```ini
[local]
localhost ansible_connection=local
```

```sh
ansible local -i inventory.ini -m ping
```

---

## 04. ansible.cfg

Avoid repeating `-i` by creating `ansible.cfg`:

```ini
[defaults]
inventory = inventory.ini
host_key_checking = False
```

Now `ansible all -m ping` just works.

---

## Hands-on Tasks

#### 01. Install and verify

Install Ansible and print its version.

#### Scenario:
  ◦ `ansible --version` prints the core version.

**Hint:** `brew install ansible` or the apt PPA.

<details>
<summary>Solution</summary>

```sh
ansible --version
# ansible [core 2.x.x]
```

</details>

#### 02. Define a local inventory

Create an inventory with a `local` group using `ansible_connection=local`
and ping it.

#### Scenario:
  ◦ `ansible local -m ping` returns pong.

**Hint:** `[local]` + `localhost ansible_connection=local`.

<details>
<summary>Solution</summary>

```ini
[local]
localhost ansible_connection=local
```

```sh
ansible local -i inventory.ini -m ping
# localhost | SUCCESS => { "ping": "pong" }
```

</details>

#### 03. Use groups

Add a second group and ping only that group.

#### Scenario:
  ◦ You can ping one group without touching the other.

**Hint:** separate `[groups]` in the inventory, target by group name.

<details>
<summary>Solution</summary>

```ini
[webservers]
web1 ansible_connection=local

[dbservers]
db1 ansible_connection=local
```

```sh
ansible webservers -i inventory.ini -m ping
ansible dbservers -i inventory.ini -m ping
```

</details>