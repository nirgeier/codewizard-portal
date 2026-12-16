# HCL Syntax

- Learn **HCL** (HashiCorp Configuration Language) in detail - the language
  every Terraform configuration is written in.
- Read and write blocks, arguments, values and expressions with confidence.
- Practice the syntax live in `terraform console`.
- Set the foundation for every lab that follows: this lab has no
  infrastructure - just the language.

---

## What will we learn?

- Blocks, labels, arguments and nested blocks - how to read HCL aloud
- Comments, strings, numbers, booleans, null and heredocs
- Interpolation (`${...}`) and template directives (`%${...}`)
- Operators, collections (lists, maps, objects)
- Conditional expressions and for-expressions
- The most useful built-in functions
- How to experiment with all of it in `terraform console`

---

## Prerequisites

- Terraform installed (Lab 02) - only needed for the hands-on tasks;
  everything else can be read anywhere
- A text editor

---

## 01. The language

Terraform configuration is written in **HCL** (HashiCorp Configuration
Language). This section walks through the language in detail so you can
read and write Terraform configurations confidently.

### Blocks and arguments

- HCL documents are made of **blocks** and **arguments**.
- A block has a type, zero or more labels, and a body.
- An argument assigns a single value.

```hcl
# block type "label" - two labels, so: resource "type" "name"
resource "null_resource" "hello" {
  # argument = value
  triggers = {
    message = "hello terraform"
  }

  # nested block - no labels here
  provisioner "local-exec" {
    command = "echo done"
  }
}
```

Read it aloud:

- *"a null_resource named hello, with a triggers argument and a local-exec provisioner"*.
- Most Terraform syntax is just this pattern repeated at different depths.

| Piece | Example | Notes |
|---|---|---|
| Block type | `resource`, `provider`, `terraform` | Fixed keywords |
| Labels | `"null_resource"`, `"hello"` | In quotes; meaning depends on block type |
| Argument | `triggers = { ... }` | Single value on the right of `=` |
| Nested block | `provisioner "local-exec"` | Blocks can contain blocks |

!!! note
    `resource` blocks take exactly two labels (type + name). A `provider`
    block takes one (the provider name). Block schemas are defined by each
    provider - `terraform validate` is your syntax checker.

### Comments

Three comment styles, all standard HCL:

```hcl
# a hash comment - the Terraform convention
// also a line comment
/* a block comment
   that spans lines */
```

### Values: strings, numbers, booleans, null

```hcl
name    = "terraform"     # double-quoted string
port    = 8080            # number
enabled = true            # boolean (true / false)
nothing = null            # the absence of a value
```

Escapes inside strings: `\n`, `\t`, `\"`, `\\`, and unicode `\u0012`.

**Heredocs** are handy for multi-line strings (shell scripts, YAML, JSON):

```hcl
script = <<EOF
echo line one
echo line two
EOF

indented = <<-EOF
  the <<- form strips leading whitespace
  based on the first line's indentation
EOF
```

### Interpolation and templates

Inside a quoted string, `${...}` splices in any expression and `%{...}`
splices in control flow:

```hcl
greeting = "Hello, ${var.name}! 2 + 2 = ${2 + 2}."

# %{ } runs logic without emitting text
rules = <<EOF
%{ for host in ["a", "b"] }
server ${host}
%{ endfor }
EOF
```

### Operators

| Kind | Operators |
|---|---|
| Arithmetic | `+` `-` `*` `/` `%` |
| Comparison | `==` `!=` `<` `<=` `>` `>=` |
| Logical | `&&` `\|\|` `!` |
| Type | `can(expr)` - true if expr evaluates without error |

Operators follow normal precedence; when in doubt, add parentheses.

### Collections: lists, maps, objects, sets

```hcl
# list - ordered, zero-based
ports = [80, 443, 8080]

# map - string keys to values (the workhorse of HCL config)
labels = {
  env  = "dev"
  team = "platform"
}

# object - like a map but keys can be typed, values can differ
server = {
  ip   = "10.0.0.1"
  port = 8080
}
```

Access elements with indexes and keys:

- `ports[0]` → `80` (list index)
- `labels["env"]` → `"dev"` (map key)
- `labels["nope"]` → ERROR - key does not exist

!!! note
    Lists are for *ordered* data, maps/objects for *keyed* data. Most
    provider arguments that look "complex" are just objects with documented
    attribute names.

### Conditional expressions and for-expressions

Two constructs cover most of the "logic" you need in HCL:

```hcl
# condition ? when-true : when-false
env = var.production ? "prod" : "dev"

# for-expression over a list -> list
names = [for s in ["ana", "bo"] : upper(s)]      # ["ANA", "BO"]

# for-expression over a map -> map
upper_keys = {for k, v in labels : upper(k) => v}

# for-expression with a filter
web_only = [for s in servers : s.name if s.env == "web"]
```

### Functions

HCL has ~250 built-in functions. The shape is always
`function(arg1, arg2, ...)`:

```hcl
upper("terraform")            # "TERRAFORM"
join(", ", ["a", "b"])        # "a, b"
length([1, 2, 3])             # 3
file("${path.module}/x.txt")  # read a file at plan time
jsonencode({ a = 1 })         # -> "{\"a\":1}"
```

Recognize these function categories:

- **numeric**: `max`, `format`
- **string**: `trimspace`, `replace`
- **collection**: `concat`, `merge`, `lookup`, `keys`, `values`
- **encoding**: `jsonencode`, `csvdecode`
- **filesystem**: `file`, `templatefile`

### Putting it together

A small but complete taste of the language - a variable, a conditional,
a for-expression and a function in one configuration:

```hcl
variable "hosts" {
  type    = list(string)
  default = ["web-1", "web-2", "db-1"]
}

locals {
  # split into two groups using a for-expression
  web = [for h in var.hosts : h if length(regexall("^web", h)) > 0]
  db  = [for h in var.hosts : h if length(regexall("^db", h)) > 0]

  banner = <<-EOF
  %{ for h in web }provisioning ${h}
  %{ endfor }
  EOF
}
```

### Try it live with terraform console

`terraform console` (after an `init` in any project) evaluates HCL
expressions interactively - the fastest way to learn the syntax:

```sh
terraform console
> upper("terraform")
"TERRAFORM"
> [for i in [1, 2, 3] : i * 10]
[10, 20, 30]
> 2 + 2 * 10
22
```

---

## 02. Where the language shows up

Every snippet you have seen in this course is HCL. The same constructs
combine into provider declarations, resources, variables and outputs:

```hcl
terraform {
  required_providers {
    null = {
      source  = "hashicorp/null"
      version = "~> 3.2"
    }
  }
}

resource "null_resource" "hello" {
  triggers = {
    message = "hello terraform"
  }
}
```

- `terraform { ... }` - a settings block: block type, no labels, body of
  arguments and nested blocks.
- `resource "null_resource" "hello"` - block type with two labels.
- `triggers = { ... }` - an argument whose value is a map.

The next lab (Lab 03) runs this configuration through the full CLI loop.

---

## 03. Formatting with terraform fmt

- `terraform fmt` rewrites `.tf` files into the canonical layout: aligned
  `=` signs, two-space indentation, one blank line between top-level blocks.
- `terraform fmt -check -diff` reports what *would* change without writing -
  the pattern CI pipelines use to enforce style.
- `terraform fmt -recursive` formats a whole directory tree (modules!).

```sh
terraform fmt            # format in place
terraform fmt -check -diff   # CI mode: exit 1 when unformatted
```

Style is not cosmetic: aligned arguments make diffs readable, and a
consistent layout means `git blame` points at real changes.

---

## Hands-on Tasks

#### 01. Practice the HCL syntax in terraform console

Use `terraform console` to evaluate each of the language constructs from the
HCL tutorial: a string interpolation, a conditional, a for-expression over
a list, and a map access.

#### Scenario:
  ◦ `console` evaluates single HCL expressions interactively.
  ◦ Every construct must print the expected value without errors.

!!! tip "Hint"
    `terraform console` in any initialized directory; exit with
    `exit`.

<details>
<summary>Solution</summary>

```sh
terraform console
> "Hello, ${upper("terraform")}!"      # "Hello, TERRAFORM!"
> true ? "prod" : "dev"                # "prod"
> [for i in [1, 2, 3] : i * 10]        # [10, 20, 30]
> { env = "dev" }["env"]               # "dev"
> join(", ", ["a", "b", "c"])           # "a, b, c"
> exit
```

</details>

#### 02. Write a tiny configuration from memory

Without copying anything, write a `main.tf` that declares the `null`
provider with a pessimistic constraint and a `null_resource` with a
`triggers` map, then validate it.

#### Scenario:
  ◦ You can reproduce the shape of a real configuration from the tutorial.
  ◦ `terraform validate` must pass.

!!! tip "Hint"
    a `terraform` settings block with `required_providers`, plus a
    `resource` block - see "Where the language shows up" above.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/01-hcl && cd ~/tf/01-hcl
cat > main.tf <<'EOF'
terraform {
  required_providers {
    null = {
      source  = "hashicorp/null"
      version = "~> 3.2"
    }
  }
}

resource "null_resource" "practice" {
  triggers = {
    lesson = "hcl syntax"
  }
}
EOF
terraform init
terraform validate
# Success! The configuration is valid.
```

</details>

#### 03. Format a messy file with terraform fmt

Write an intentionally unformatted configuration (misaligned `=`, wrong
indentation), then let `terraform fmt` fix it and inspect the diff.

#### Scenario:
  ◦ `-check -diff` exits non-zero and shows the proposed changes.
  ◦ After `terraform fmt`, `-check` passes.

!!! tip "Hint"
    `terraform fmt -check -diff` first, then `terraform fmt`.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/01-fmt && cd ~/tf/01-fmt
cat > main.tf <<'EOF'
resource "null_resource" "messy" {
   triggers   = {
        message="hello"
  }
}
EOF
terraform fmt -check -diff   # shows the diff, exits 1
terraform fmt                # rewrites the file
terraform fmt -check         # now silent, exit 0
```

</details>

#### 04. Practice template directives in terraform console

Render a multi-line string with a `%{ for }` directive directly in the
console - the same mechanism `templatefile` uses.

#### Scenario:
  ◦ A heredoc-style string with a for directive evaluates in console.
  ◦ The output lists one line per item.

!!! tip "Hint"
    paste a multi-line expression; console accepts it across lines.

<details>
<summary>Solution</summary>

```sh
terraform console
> <<EOT
%{ for i in [1, 2, 3] }
server-${i}
%{ endfor }
EOT
# (prints one "server-N" line per item)
> exit
```

</details>

#### 05. Chain collection functions in the console

Combine `merge`, `keys` and `values` on the fly to reshape a map - a common
real-world pattern when wiring provider configuration.

#### Scenario:
  ◦ `merge` combines two maps; `keys`/`values` extract the pieces.
  ◦ No errors, expected output.

!!! tip "Hint"
    define the maps inline in the expression.

<details>
<summary>Solution</summary>

```sh
terraform console
> merge({ env = "dev" }, { team = "platform" })
> keys(merge({ env = "dev" }, { team = "platform" }))   # ["env", "team"]
> values({ env = "dev", team = "platform" })            # ["dev", "platform"]
> exit
```

</details>
