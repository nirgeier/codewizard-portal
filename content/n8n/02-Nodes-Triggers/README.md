# Nodes, Triggers and the Canvas

- Understand node types: trigger, action, and flow-control.
- Connect nodes and read the data between them.
- Use the most common nodes: Set, IF, Switch, Code, Merge.
- Organize a workflow so it stays readable.

---

## What will we learn?

- Trigger vs action vs flow-control nodes
- How data flows between connected nodes
- The everyday node set and when to reach for each
- Sticky notes and naming for readable workflows

---

## Prerequisites

- Lab 01 completed (n8n running)

---

## 01. Node types

- **Trigger** - starts the workflow (Manual, Schedule, Webhook, App).
- **Action** - does something (HTTP, Set, Database, AI).
- **Flow control** - branches and merges (IF, Switch, Merge, Loop).

---

## 02. Connect and read data

Connect nodes by dragging edges. After a run, click any node to see its
**input** and **output** - this is how you debug data flow.

---

## 03. The everyday node set

- **Set** - shape/rename fields.
- **IF / Switch** - branch on a condition.
- **Code** - run JavaScript when no node fits.
- **Merge** - combine branches.
- **HTTP Request** - call any API.

---

## 04. Flow control

Use **IF** for two-way branches, **Switch** for many-way, **Merge** to bring
branches back together. Keep branches shallow - deep nesting is hard to read.

---

## 05. Keep it readable

Name nodes by what they do ("Fetch orders", not "HTTP Request"), and add
sticky notes to explain non-obvious steps.

---

## Hands-on Tasks

#### 01. Build a branching workflow

Use an IF node to branch on a value and run both paths.

#### Scenario:
  ◦ One input produces two different outputs.
  ◦ You can read which branch ran in the execution view.

**Hint:** Set → IF → two Set nodes.

<details>
<summary>Solution</summary>

Set `score: 8` → IF `score > 5` → true: "pass", false: "fail". Run and check
the execution shows the taken branch.

</details>

#### 02. Use the Code node

Write a small transformation in a Code node.

#### Scenario:
  ◦ The Code node transforms an input field.

**Hint:** `return items.map(...)` in the Code node.

<details>
<summary>Solution</summary>

```javascript
return items.map(i => ({ json: { ...i.json, upper: (i.json.name || "").toUpperCase() } }));
```

</details>

#### 03. Merge two branches

Combine two branches with a Merge node.

#### Scenario:
  ◦ The merged output contains items from both branches.

**Hint:** two paths into one Merge node.

<details>
<summary>Solution</summary>

Split with a Switch, run both into a Merge node, and inspect the merged
output in the execution view.

</details>