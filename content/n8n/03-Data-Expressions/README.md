# Data, Items and Expressions

- Understand that n8n passes **items** (key/value bags) between nodes.
- Reference fields from previous nodes with expressions.
- Use the expression editor and its helpers.
- Transform data with Set and Code nodes.

---

## What will we learn?

- The item model: one input → one output per item
- `{{ $json.field }}` expressions
- Mapping over items
- Debugging data with the execution view

---

## Prerequisites

- Lab 02 completed (nodes and canvas)

---

## 01. The item model

Every node receives **items** - an array of `{ json: {...} }`. A node that
produces one item passes one item downstream; a node that produces many (a
loop, a Split) passes many. Most bugs are "I expected one item, got five".

---

## 02. Expressions

Reference upstream data with `{{ }}`:

```text
{{ $json.name }}
{{ $json.order.total }}
{{ $('Set Node').item.json.value }}
```

`$json` is the current item; `$('Node Name')` reaches a specific node's
output.

---

## 03. Map over items

Use the Set node (or Code) to transform each item. The Set node has a
"Map each item" mode that applies an expression per item.

---

## 04. Code node for real logic

When expressions get messy, use the Code node:

```javascript
return items.map(i => ({
  json: { ...i.json, slug: (i.json.name || "").toLowerCase().replace(/\s+/g, "-") }
}));
```

---

## 05. Debug data

Click a node in a past execution to see its exact input/output. This is
faster than adding console.logs.

---

## Hands-on Tasks

#### 01. Reference a field

Use an expression to read a field set by a previous node.

#### Scenario:
  ◦ A downstream node prints the upstream value.

**Hint:** `{{ $json.field }}` in a Set node.

<details>
<summary>Solution</summary>

Set `name: Ada` → downstream Set with `greeting: {{ "Hello " + $json.name }}`
→ "Hello Ada".

</details>

#### 02. Transform each item

Map a field across multiple items.

#### Scenario:
  ◦ Every item gets the transformed field.

**Hint:** "Map each item" mode or the Code node.

<details>
<summary>Solution</summary>

```javascript
return items.map(i => ({ json: { ...i.json, slug: i.json.name.toLowerCase() } }));
```

</details>

#### 03. Debug with the execution view

Inspect a node's input/output in a past execution.

#### Scenario:
  ◦ You can show the exact data a node received.

**Hint:** open an execution and click the node.

<details>
<summary>Solution</summary>

Open **Executions**, pick a run, click the node, and read its JSON input and
output.

</details>