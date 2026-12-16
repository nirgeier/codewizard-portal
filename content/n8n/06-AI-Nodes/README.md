# AI Nodes

- Call an LLM from a workflow with the AI nodes.
- Build a prompt → model → parse chain.
- Use structured output and tool-style nodes.
- Control cost and quality.

---

## What will we learn?

- The n8n AI/LLM nodes and how they connect
- Writing prompts as expressions
- Parsing model output back into data
- Keeping AI steps cheap and reliable

---

## Prerequisites

- Lab 03-04 completed (data, HTTP)
- An LLM credential (OpenAI/Anthropic/etc.)

---

## 01. The AI node chain

A typical AI workflow:

```text
trigger → build prompt → LLM node → parse → act
```

The **LLM / Basic LLM Chain** node takes a prompt and returns the model's
text.

---

## 02. Prompt as expression

Build the prompt from upstream data:

```text
Summarize this support ticket in one sentence:
{{ $json.body }}
```

Keep the instruction stable and inject only the variable part.

---

## 03. Parse the output

Model output is text. Extract structure with a Set/Code node or a JSON
parse step - never pass raw model text to a downstream system that expects a
schema.

---

## 04. Structured and tool-style nodes

Some AI nodes support **structured output** (a JSON schema) and **tools**.
Prefer them over free text when you need reliable fields.

---

## 05. Cost and reliability

Pick the smallest model that does the job, cache repeated prefixes, and add a
fallback for failures (Lab 07/09 patterns).

---

## Hands-on Tasks

#### 01. Summarize with an LLM node

Build a prompt → LLM → output chain.

#### Scenario:
  ◦ The LLM node returns a summary.

**Hint:** Basic LLM Chain node with an expression prompt.

<details>
<summary>Solution</summary>

```text
Summarize this ticket in one sentence: {{ $json.body }}
```

Connect a trigger → LLM node and run it.

</details>

#### 02. Parse model output

Extract a field from the model's text.

#### Scenario:
  ◦ A downstream node reads the extracted field.

**Hint:** a Set/Code node after the LLM node.

<details>
<summary>Solution</summary>

Ask for JSON, then parse it in a Code node:
`return items.map(i => ({ json: { summary: JSON.parse(i.json.text).summary } }));`

</details>

#### 03. Add a fallback

Make the AI step survive a model failure.

#### Scenario:
  ◦ A failed LLM call does not kill the workflow.

**Hint:** continue-on-fail or an IF on the result.

<details>
<summary>Solution</summary>

Enable **continue on fail** on the LLM node and branch on whether output
exists before parsing.

</details>