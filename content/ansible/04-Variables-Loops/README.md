# Variables, Facts and Loops

- Define variables at play, task and inventory level.
- Read host **facts** (OS, IPs, memory) with `ansible_facts`.
- Loop over lists and dictionaries.
- Understand variable precedence enough to avoid surprises.

---

## What will we learn?

- `vars`, inventory vars and `group_vars`/`host_vars`
- Gathering and using facts (`ansible_facts`)
- `loop` and `with_items` over lists and dicts
- Registering output and using it in later tasks

---

## Prerequisites

- Lab 03 completed (playbooks)

---

## 01. Variables

```yaml
- name: Variables demo
  hosts: local
  vars:
    app_name: myapp
    app_port: 8080
  tasks:
    - name: Show the app name
      debug:
        msg: "app={{ app_name }} port={{ app_port }}"
```

Variables can also live in `group_vars/<group>.yml` and
`host_vars/<host>.yml` next to your inventory.

---

## 02. Facts

Ansible gathers facts by default. Use them:

```yaml
    - name: Show OS and memory
      debug:
        msg: "os={{ ansible_facts['distribution'] }} mem={{ ansible_facts['memtotal_mb'] }}"
```

Disable gathering with `gather_facts: false` when you do not need it (faster).

---

## 03. Loops

```yaml
    - name: Create directories
      file:
        path: "/tmp/{{ item }}"
        state: directory
      loop:
        - app
        - logs
        - config

    - name: Set ports from a dict
      debug:
        msg: "{{ item.key }} -> {{ item.value }}"
      loop:
        web: 80
        api: 8080
      loop_control:
        label: "{{ item.key }}"
```

`item` is the loop variable. `loop_control.label` keeps output readable.

---

## 04. Register and reuse

```yaml
    - name: Read a file
      command: cat /tmp/hello.txt
      register: hello_out
      changed_when: false

    - name: Use the output
      debug:
        msg: "file said: {{ hello_out.stdout }}"
```

`register` stores a task's result; `changed_when: false` marks read-only
commands as never-changed.

---

## 05. Precedence (the short version)

From lowest to highest (most win): command line `-e` > task `vars` > play
`vars` > host facts > inventory host_vars > inventory group_vars. Remember:
**`-e` on the command line always beats the file**.

---

## Hands-on Tasks

#### 01. Use variables in a playbook

Define two variables and print them with `debug`.

#### Scenario:
  ◦ The message shows both values.

**Hint:** `vars:` block + `debug.msg` with `{{ }}`.

<details>
<summary>Solution</summary>

```yaml
- hosts: local
  vars:
    app_name: myapp
    app_port: 8080
  tasks:
    - debug:
        msg: "app={{ app_name }} port={{ app_port }}"
```

</details>

#### 02. Loop over a list

Create three directories with a single looping task.

#### Scenario:
  ◦ All three directories exist.
  ◦ The task ran three times (one per item).

**Hint:** `loop:` with a list, `file` module.

<details>
<summary>Solution</summary>

```yaml
    - file:
        path: "/tmp/{{ item }}"
        state: directory
      loop: [app, logs, config]
```

</details>

#### 03. Register and reuse output

Run a command, register its output, and print it in a later task.

#### Scenario:
  ◦ The second task prints the command's stdout.
  ◦ The command task never reports `changed`.

**Hint:** `register:` + `changed_when: false`.

<details>
<summary>Solution</summary>

```yaml
    - command: uptime
      register: up
      changed_when: false
    - debug:
        msg: "uptime: {{ up.stdout }}"
```

</details>