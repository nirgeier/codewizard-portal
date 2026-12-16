# Ad-hoc Commands

- Run one-off commands without writing a playbook.
- Use the core modules: `ping`, `command`, `shell`, `copy`, `file`.
- Control how commands run (`creates`, `chdir`, `become`).
- Know when ad-hoc is the right tool - and when it is not.

---

## What will we learn?

- The `ansible` CLI for one-off tasks
- Idempotent file operations with `copy` and `file`
- `command` vs `shell` and why `command` is safer
- Escaping and quoting pitfalls

---

## Prerequisites

- Lab 01 completed (inventory + connectivity)

---

## 01. The ad-hoc CLI

```sh
ansible all -m ping                 # connectivity
ansible all -m command -a "uptime"  # run a command
ansible webservers -m shell -a "df -h | head -3"   # shell features
```

Format: `ansible <pattern> -m <module> -a "<args>"`.

---

## 02. command vs shell

- `command` - runs the command **without** a shell: no pipes, no redirects,
  no `>`/`|`/`&&`. Safer and faster.
- `shell` - runs through `/bin/sh`: full shell syntax, but injectable if the
  arguments are untrusted.

```sh
ansible all -m command -a "whoami"        # fine
ansible all -m shell -a "echo hi > /tmp/x" # needs shell for the redirect
```

---

## 03. copy and file: idempotent changes

```sh
# create a file from local content
ansible all -m copy -a "content='hello\n' dest=/tmp/hello.txt"
# copy a local file
ansible all -m copy -a "src=roles/files/motd dest=/tmp/motd.txt"
# make a directory
ansible all -m file -a "path=/tmp/app state=directory mode=0755"
```

`copy` and `file` are **idempotent**: running them twice changes nothing the
second time.

---

## 04. become: run as another user

```sh
ansible all -m command -a "id" -b          # -b = become (sudo)
ansible all -m package -a "name=htop state=present" -b
```

---

## 05. When NOT to use ad-hoc

Ad-hoc commands are great for quick checks and one-offs. They are the wrong
tool for anything you want to **repeat, order or version** - that is what
playbooks (Lab 03) are for.

---

## Hands-on Tasks

#### 01. Ping and gather facts

Ping all hosts and print the `uptime` command output.

#### Scenario:
  ◦ `ping` returns pong.
  ◦ `command -a uptime` prints the host uptime.

**Hint:** `ansible all -m ping`, `ansible all -m command -a uptime`.

<details>
<summary>Solution</summary>

```sh
ansible all -m ping
ansible all -m command -a "uptime"
```

</details>

#### 02. Create a file idempotently

Use `copy` to create a file, run it twice, and confirm the second run makes
no change.

#### Scenario:
  ◦ First run: `changed=true`.
  ◦ Second run: `changed=false`.

**Hint:** `ansible all -m copy -a "content='x' dest=/tmp/f.txt"`.

<details>
<summary>Solution</summary>

```sh
ansible all -m copy -a "content='hello\n' dest=/tmp/hello.txt"
# changed: true
ansible all -m copy -a "content='hello\n' dest=/tmp/hello.txt"
# changed: false  (already in desired state)
```

</details>

#### 03. Make a directory with modes

Create a directory with specific permissions using `file`.

#### Scenario:
  ◦ The directory exists with mode 0755.
  ◦ Re-running is a no-op.

**Hint:** `ansible all -m file -a "path=/tmp/app state=directory mode=0755"`.

<details>
<summary>Solution</summary>

```sh
ansible all -m file -a "path=/tmp/app state=directory mode=0755"
ansible all -m file -a "path=/tmp/app state=directory mode=0755"
# second run: changed=false
```

</details>