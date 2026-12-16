# Templates

- Generate config files from Jinja2 templates.
- Pass variables into templates with `template` module.
- Use filters and conditionals inside templates.
- Combine templates with handlers for config management.

---

## What will we learn?

- The `template` module and `.j2` files
- `{{ variable }}`, `{% if %}`, `{% for %}` in templates
- Common filters: `default`, `upper`, `join`, `to_json`
- Keeping templates in sync with handlers

---

## Prerequisites

- Lab 04-05 completed (variables, conditionals/handlers)

---

## 01. A template

`templates/app.conf.j2`:

```jinja
# Managed by Ansible - do not edit by hand
app_name = {{ app_name }}
port = {{ app_port }}
{% if debug %}
log_level = debug
{% else %}
log_level = info
{% endif %}
allowed_hosts = {{ allowed_hosts | join(", ") }}
```

---

## 02. Deploy it

```yaml
    - name: Render the config
      template:
        src: app.conf.j2
        dest: /tmp/app.conf
      notify: restart app
```

The `template` module renders the Jinja2 file with the play's variables and
writes the result. It is **idempotent**: re-running with the same variables
changes nothing.

---

## 03. Filters

```jinja
{{ name | upper }}
{{ missing | default("fallback") }}
{{ items | join(", ") }}
{{ config | to_json }}
{{ value | int }}
```

Filters transform values inside the template.

---

## 04. Loops and conditionals in templates

```jinja
{% for host in allowed_hosts %}
server {{ host }}:{{ port }}
{% endfor %}
```

```jinja
{% if env == "prod" %}
worker_processes 8
{% else %}
worker_processes 2
{% endif %}
```

---

## 05. Template + handler = config management

The classic pattern: template a config, notify a handler to reload the
service. The service restarts **only** when the rendered config actually
changes.

---

## Hands-on Tasks

#### 01. Render a template

Write a template with a variable and deploy it with `template`.

#### Scenario:
  ◦ The rendered file contains the variable's value.
  ◦ Re-running is a no-op.

**Hint:** `templates/x.j2` + `template: src= dest=`.

<details>
<summary>Solution</summary>

```jinja
app_name = {{ app_name }}
```

```yaml
    - template:
        src: app.conf.j2
        dest: /tmp/app.conf
```

Run twice: second run `changed=false`.

</details>

#### 02. Use a filter

Apply `default` and `upper` filters in a template.

#### Scenario:
  ◦ A missing variable falls back to the default.
  ◦ Text is upper-cased.

**Hint:** `{{ x | default("y") | upper }}`.

<details>
<summary>Solution</summary>

```jinja
name = {{ missing | default("fallback") | upper }}
```

Renders `name = FALLBACK`.

</details>

#### 03. Conditional sections

Use `{% if %}` to render different config for two environments.

#### Scenario:
  ◦ `env=prod` renders the prod section.
  ◦ `env=dev` renders the dev section.

**Hint:** pass `env` as an extra var and branch in the template.

<details>
<summary>Solution</summary>

```jinja
{% if env == "prod" %}
worker_processes 8
{% else %}
worker_processes 2
{% endif %}
```

```sh
ansible-playbook site.yml -e env=prod
ansible-playbook site.yml -e env=dev
```

</details>