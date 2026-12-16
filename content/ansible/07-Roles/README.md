# Roles

- Structure automation as **roles**: tasks, defaults, vars, files, templates.
- Use `meta/main.yml` for role dependencies.
- Call roles from a playbook with `roles:`.
- Understand role variables and precedence.

---

## What will we learn?

- The role directory layout
- `defaults/main.yml` vs `vars/main.yml`
- Role dependencies via `meta`
- Keeping playbooks thin and roles reusable

---

## Prerequisites

- Lab 03-06 completed (playbooks, variables, templates)

---

## 01. Role layout

```text
roles/
└── webserver/
    ├── tasks/main.yml
    ├── defaults/main.yml
    ├── vars/main.yml
    ├── files/
    ├── templates/
    ├── handlers/main.yml
    └── meta/main.yml
```

- `tasks/main.yml` - the role's tasks.
- `defaults/main.yml` - lowest-priority variables (easy to override).
- `files/` - static files copied with `copy: src=`.
- `templates/` - Jinja2 templates.
- `handlers/main.yml` - role handlers.
- `meta/main.yml` - dependencies.

---

## 02. A role

`roles/webserver/tasks/main.yml`:

```yaml
- name: Install nginx
  package:
    name: nginx
    state: present

- name: Deploy the config
  template:
    src: nginx.conf.j2
    dest: /etc/nginx/nginx.conf
  notify: reload nginx
```

`roles/webserver/defaults/main.yml`:

```yaml
nginx_port: 80
```

---

## 03. Use the role

`site.yml`:

```yaml
- name: Configure webservers
  hosts: webservers
  become: true
  roles:
    - webserver
```

Ansible finds the role in `roles/` automatically (or set `roles_path`).

---

## 04. Dependencies

`roles/webapp/meta/main.yml`:

```yaml
dependencies:
  - webserver
```

`webapp` runs **after** `webserver` - dependencies are resolved and run once.

---

## 05. Variable precedence in roles

From lowest to highest: role `defaults` < inventory < role `vars` < play
vars < `-e`. Override a role's default by setting the same name in
`group_vars` or `-e`.

---

## Hands-on Tasks

#### 01. Create and run a role

Build a `hello` role with one task and call it from a playbook.

#### Scenario:
  ◦ The playbook runs the role's task.
  ◦ The role lives under `roles/`.

**Hint:** `roles/hello/tasks/main.yml` + `roles: [hello]`.

<details>
<summary>Solution</summary>

```yaml
# roles/hello/tasks/main.yml
- debug:
    msg: "hello from the role"
```

```yaml
# site.yml
- hosts: local
  roles:
    - hello
```

</details>

#### 02. Role with a default variable

Add a default variable and override it with `-e`.

#### Scenario:
  ◦ Default value is used normally.
  ◦ `-e` overrides it.

**Hint:** `defaults/main.yml` + `-e name=...`.

<details>
<summary>Solution</summary>

```yaml
# roles/hello/defaults/main.yml
who: world
# roles/hello/tasks/main.yml
- debug: { msg: "hello {{ who }}" }
```

```sh
ansible-playbook site.yml                 # hello world
ansible-playbook site.yml -e who=ansible  # hello ansible
```

</details>

#### 03. Role dependency

Make one role depend on another and confirm the dependency runs first.

#### Scenario:
  ◦ The dependent role runs after its dependency.

**Hint:** `meta/main.yml` with `dependencies:`.

<details>
<summary>Solution</summary>

```yaml
# roles/webapp/meta/main.yml
dependencies:
  - webserver
```

Run `webapp`; `webserver` tasks execute first.

</details>