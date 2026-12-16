# Your First Playbook

- Write a playbook: plays, hosts and tasks.
- Run it with `ansible-playbook` and read the output.
- Use `become` for privileged tasks.
- Make tasks idempotent from the start.

---

## What will we learn?

- The structure of a playbook (YAML: plays → tasks)
- `hosts`, `tasks`, `become` and `name`
- The difference between `changed`, `ok` and `skipped`
- `--check` and `--diff` for safe dry runs

---

## Prerequisites

- Lab 01-02 completed (inventory, ad-hoc)

---

## 01. A minimal playbook

`site.yml`:

```yaml
- name: Prepare the local box
  hosts: local
  become: false
  tasks:
    - name: Show uptime
      command: uptime

    - name: Create a work directory
      file:
        path: /tmp/ansible-demo
        state: directory
        mode: "0755"
```

Run it:

```sh
ansible-playbook site.yml
```

---

## 02. Reading the output

Each task reports one of:
- `ok` - ran, nothing changed.
- `changed` - the system was modified.
- `skipped` - a `when` condition was false.
- `failed` - the task errored (playbook stops by default).

A good playbook is mostly `ok` after the first run - that is **idempotence**.

---

## 03. become: privileged tasks

```yaml
  tasks:
    - name: Install htop
      package:
        name: htop
        state: present
      become: true
```

`become: true` runs the task with sudo. Set it per-task or per-play.

---

## 04. Dry runs

```sh
ansible-playbook --check site.yml     # what WOULD change
ansible-playbook --diff site.yml      # show the diffs of changes
```

`--check` never modifies anything - use it before a risky run.

---

## 05. Tags

```yaml
    - name: Restart nginx
      service:
        name: nginx
        state: restarted
      tags: [restart]
```

```sh
ansible-playbook site.yml --tags restart        # only tagged tasks
ansible-playbook site.yml --skip-tags restart
```

---

## Hands-on Tasks

#### 01. Write and run a playbook

Create a playbook with two tasks (a command and a directory) and run it.

#### Scenario:
  ◦ The playbook runs without errors.
  ◦ The directory exists afterwards.

**Hint:** `hosts: local`, two tasks under `tasks:`.

<details>
<summary>Solution</summary>

```yaml
- name: Demo play
  hosts: local
  tasks:
    - name: Show uptime
      command: uptime
    - name: Make dir
      file:
        path: /tmp/ansible-demo
        state: directory
        mode: "0755"
```

```sh
ansible-playbook site.yml
```

</details>

#### 02. Prove idempotence

Run the playbook twice and confirm the second run reports no `changed`.

#### Scenario:
  ◦ First run: at least one `changed`.
  ◦ Second run: all `ok` / `skipped`.

**Hint:** use `file`/`copy` (idempotent) instead of `command` for the change.

<details>
<summary>Solution</summary>

```sh
ansible-playbook site.yml   # changed: 1 (the directory)
ansible-playbook site.yml   # changed: 0
```

</details>

#### 03. Use tags

Add a tag to one task and run only that task.

#### Scenario:
  ◦ `--tags` runs just the tagged task.

**Hint:** `tags: [demo]` + `--tags demo`.

<details>
<summary>Solution</summary>

```yaml
    - name: Tagged task
      command: echo tagged
      tags: [demo]
```

```sh
ansible-playbook site.yml --tags demo
```

</details>