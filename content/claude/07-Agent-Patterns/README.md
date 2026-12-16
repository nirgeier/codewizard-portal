# Agent Patterns

- Structure an agent: goal, tools, loop, stop condition.
- Use planning and reflection to improve reliability.
- Manage context across steps.
- Know when NOT to use an agent.

---

## What will we learn?

- The anatomy of a Claude agent
- Planning → act → observe loops
- Reflection and self-correction
- Context management and stop conditions

---

## Prerequisites

- Lesson 05 completed (tool use)

---

## 01. Anatomy of an agent

An agent is a loop around the model:

```text
goal → plan → pick a tool → execute → observe → repeat → done
```

The model decides the next action; your code executes it and feeds the
result back.

---

## 02. Planning first

Ask the model to produce a plan before acting:

```text
First, list the steps you will take. Then execute them one at a time,
showing each result.
```

A visible plan makes the agent easier to steer and debug.

---

## 03. Reflection

After a step, ask: "did that work? what would you change?" Self-critique
catches mistakes before they compound.

---

## 04. Context management

Long loops blow up context. Summarize completed steps, keep only what the
next step needs, and cap the number of iterations.

---

## 05. When NOT to use an agent

Use a single prompt when the task is one-shot. Agents add cost, latency and
failure modes - reserve them for multi-step work with real tool use.

---

## Hands-on Tasks

#### 01. Build a simple agent loop

Implement a loop that calls a tool until the model stops.

#### Scenario:
  ◦ The loop runs until `stop_reason != "tool_use"`.
  ◦ It terminates (no infinite loop).

**Hint:** loop while tool_use, append results, cap iterations.

<details>
<summary>Solution</summary>

```python
for _ in range(10):
    resp = client.messages.create(..., tools=tools, messages=messages)
    if resp.stop_reason != "tool_use":
        break
    # execute tool, append tool_result
```

</details>

#### 02. Add a plan step

Make the agent produce a plan before acting.

#### Scenario:
  ◦ The first output is a numbered plan.

**Hint:** "First, list the steps you will take."

<details>
<summary>Solution</summary>

Prompt: "First, list the steps you will take. Then execute them one at a
time, showing each result."

</details>

#### 03. Add reflection

Add a self-check after each step.

#### Scenario:
  ◦ The agent reports whether the step succeeded.

**Hint:** "After each step, state whether it succeeded and why."

<details>
<summary>Solution</summary>

Append: "After each step, state whether it succeeded and what you would
change next time."

</details>