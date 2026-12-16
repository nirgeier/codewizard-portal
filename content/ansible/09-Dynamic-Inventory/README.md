# Dynamic Inventory

- Generate inventory from a command or plugin instead of a static file.
- Use `ansible`'s inventory plugins for clouds and clusters.
- Cache dynamic inventory for speed.
- Combine dynamic and static sources.

---

## What will we learn?

- The difference between static and dynamic inventory
- Writing a custom inventory script
- Common plugins (aws_ec2, kubernetes, community.docker)
- `inventory_cache` and plugin configuration

---

## Prerequisites

- Lab 01 completed (inventory)

---

## 01. Why dynamic?

Static inventories go stale: cloud hosts and cluster pods change constantly.
A **dynamic inventory** asks a source for the current list every run.

```ini
# ansible.cfg
[inventory]
enable_plugins = aws_ec2, community.kubernetes.kube
```

---

## 02. A custom inventory script

Any executable that prints JSON works:

```python
#!/usr/bin/env python3
import json
print(json.dumps({
  "all": {
    "hosts": ["web1", "web2"],
    "vars": {"ansible_connection": "local"}
  }
}))
```

```sh
chmod +x inventory.py
ansible-inventory -i inventory.py --list
```

---

## 03. ansible-inventory

```sh
ansible-inventory --list          # full graph
ansible-inventory --graph         # tree view
ansible-inventory --host web1     # one host's vars
```

Use these to debug what a plugin actually returns.

---

## 04. Plugin example: docker

```ini
# ansible.cfg
[inventory]
enable_plugins = community.docker.docker
```

```sh
ansible all -i community.docker.docker -m ping
```

The plugin lists running containers as hosts.

---

## 05. Caching

Dynamic inventories can be slow. Enable caching:

```ini
[inventory_cache]
cache = jsonfile
cache_plugin = ansible.builtin.jsonfile
cache_timeout = 300
```

---

## Hands-on Tasks

#### 01. Write a dynamic inventory script

Create an executable that returns a JSON inventory and list it.

#### Scenario:
  ◦ `ansible-inventory --list` shows your hosts.
  ◦ `ansible all -m ping` works through the script.

**Hint:** print the `{"all": {"hosts": [...]}}` structure.

<details>
<summary>Solution</summary>

```python
#!/usr/bin/env python3
import json
print(json.dumps({"all": {"hosts": ["localhost"],
  "vars": {"ansible_connection": "local"}}}))
```

```sh
chmod +x inventory.py
ansible-inventory -i inventory.py --list
ansible all -i inventory.py -m ping
```

</details>

#### 02. Inspect with ansible-inventory

Use `--graph` and `--host` to inspect a dynamic inventory.

#### Scenario:
  ◦ You can print the host graph and one host's vars.

**Hint:** `ansible-inventory -i inventory.py --graph`.

<details>
<summary>Solution</summary>

```sh
ansible-inventory -i inventory.py --graph
ansible-inventory -i inventory.py --host localhost
```

</details>

#### 03. Enable a plugin

Turn on a built-in plugin in `ansible.cfg` and list its hosts.

#### Scenario:
  ◦ The plugin is enabled and returns hosts.

**Hint:** `[inventory] enable_plugins = ...`.

<details>
<summary>Solution</summary>

```ini
[inventory]
enable_plugins = community.docker.docker
```

```sh
ansible all -i community.docker.docker -m ping
```

</details>