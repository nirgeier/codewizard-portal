# Conditionals and Handlers

- Run tasks only when a condition is true (`when`).
- Trigger service actions only when something changed (`handlers`).
- Chain `notify` → `handlers` for restart-on-change.
- Combine conditionals with loops and facts.

---

## What will we learn?

- `when` conditions and common expressions
- `handlers`: deferred, deduplicated actions
- `notify` and `listen`
- `changed_when` / `failed_when` for custom logic

---

## Prerequisites

- Lab 04 completed (variables, loops)

---

## 01. when: conditional tasks

```yaml
    - name: Install htop only on Debian-like hosts
      package:
        name: htop
        state: present
      when: ansible_facts['os_family'] == "Debian"

    - name: Skip if a marker file exists
      command: /usr/bin/false
      when: marker.stat.exists
```

Conditions use Jinja2 expressions; `and`/`or`/`not` work as expected.

---

## 02. handlers: act on change

Handlers run **once at the end** of the play, and only if something notified
them:

```yaml
tasks:
  - name: Deploy config
    copy:
      src: app.conf
      dest: /etc/app/app.conf
    notify: restart app

handlers:
  - name: restart app
    service:
      name: app
      state: restarted
```

If three tasks notify the same handler, it still runs **once**.

---

## 03. listen

A handler can subscribe to multiple triggers:

```yaml
handlers:
  - name: reload everything
    listen: "config changed"
    service:
      name: nginx
      state: reloaded
```

```yaml
tasks:
  - copy: ...
    notify: "config changed"
```

---

## 04. changed_when and failed_when

```yaml
    - command: grep -q ready /var/run/app.pid
      register: check
      changed_when: false
      failed_when: check.rc not in [0, 1]
```

Custom logic: decide for yourself when a task counts as changed or failed.

---

## 05. Block: group tasks under one condition

```yaml
    - block:
        - name: install
          package: { name: nginx, state: present }
        - name: start
          service: { name: nginx, state: started }
      when: ansible_facts['os_family'] == "Debian"
      rescue:
        - debug: msg="rollback here"
```

`block`/`rescue`/`always` give you try/catch semantics.

---

## Hands-on Tasks

#### 01. Conditional task

Run a task only when a fact matches (e.g. OS family), and skip it otherwise.

#### Scenario:
  ◦ The task runs on matching hosts, skips on others.

**Hint:** `when: ansible_facts['os_family'] == "..."`.

<details>
<summary>Solution</summary>

```yaml
    - debug:
        msg: "this is a Debian-like host"
      when: ansible_facts['os_family'] == "Debian"
```

</details>

#### 02. Handler on change

Write a config file, notify a handler that echoes a message, and confirm the
handler runs only when the file changes.

#### Scenario:
  ◦ First run: handler fires.
  ◦ Second run: handler does NOT fire.

**Hint:** `notify:` + a `handlers:` block with a `debug` or `command`.

<details>
<summary>Solution</summary>

```yaml
tasks:
  - copy:
      content: "v1\n"
      dest: /tmp/app.conf
    notify: echo changed
handlers:
  - name: echo changed
    debug:
      msg: "config changed - would restart"
```

Run twice: the handler appears only on the first run.

</details>

#### 03. listen

Make one handler respond to two different notifies.

#### Scenario:
  ◦ Two tasks notify; the handler runs once.

**Hint:** `listen: "topic"` on the handler, `notify: "topic"` on tasks.

<details>
<summary>Solution</summary>

```yaml
tasks:
  - copy: { content: "a", dest: /tmp/a.conf }
    notify: "config changed"
  - copy: { content: "b", dest: /tmp/b.conf }
    notify: "config changed"
handlers:
  - name: reload
    listen: "config changed"
    debug: { msg: "reloading once" }
```

</details>