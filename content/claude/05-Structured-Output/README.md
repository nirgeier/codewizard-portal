# Structured Output and Tool Use

- Get reliable JSON from Claude.
- Use tool use (function calling) to drive actions.
- Validate and parse structured responses.
- Combine tools with a conversation loop.

---

## What will we learn?

- Asking for JSON and enforcing a schema
- The tool-use flow: define → call → execute → return
- Parsing and validating results
- Building a simple agent loop

---

## Prerequisites

- Lesson 04 completed (API basics)

---

## 01. Requesting JSON

Ask for a specific shape and validate what comes back:

```text
Extract the name and date from this invoice.
Return JSON: {"name": str, "date": "YYYY-MM-DD"}
```

Then parse with `json.loads` and check the keys. Never trust unvalidated
output.

---

## 02. Tool use

Define a tool, let Claude decide to call it, execute it, and return the
result:

```python
tools = [{
    "name": "get_weather",
    "description": "Get current weather for a city.",
    "input_schema": {
        "type": "object",
        "properties": {"city": {"type": "string"}},
        "required": ["city"],
    },
}]

response = client.messages.create(
    model="claude-sonnet-4-5",
    max_tokens=1024,
    tools=tools,
    messages=[{"role": "user", "content": "Weather in Tel Aviv?"}],
)
```

If `response.stop_reason == "tool_use"`, run the tool and send the result
back.

---

## 03. Returning a tool result

```python
tool_result = {
    "type": "tool_result",
    "tool_use_id": block.id,
    "content": "Sunny, 28C",
}
messages.append({"role": "user", "content": [tool_result]})
```

Claude then produces a final answer using the result.

---

## 04. The agent loop

Repeat: ask → maybe tool_use → execute → return result → final answer. This
loop is the core of every Claude agent.

---

## 05. Validate everything

Treat tool inputs and outputs as untrusted: validate schemas, clamp values,
and never execute arbitrary code from a model.

---

## Hands-on Tasks

#### 01. Extract structured data

Ask Claude to extract fields from text as JSON and parse it.

#### Scenario:
  ◦ `json.loads` succeeds.
  ◦ The required keys are present.

**Hint:** specify the schema in the prompt, then validate.

<details>
<summary>Solution</summary>

```text
Extract name and date. Return JSON {"name": str, "date": "YYYY-MM-DD"}
```

```python
import json
data = json.loads(reply)
assert "name" in data and "date" in data
```

</details>

#### 02. Define and call a tool

Define one tool and let Claude decide to call it.

#### Scenario:
  ◦ `stop_reason == "tool_use"`.
  ◦ You can read the tool name and arguments.

**Hint:** `tools=[...]` and check `response.stop_reason`.

<details>
<summary>Solution</summary>

Define `get_weather` with an `input_schema`, send "Weather in Tel Aviv?",
and inspect `response.stop_reason` and the `tool_use` block.

</details>

#### 03. Complete the loop

Return a tool result and get Claude's final answer.

#### Scenario:
  ◦ The final answer uses the tool result.

**Hint:** append a `tool_result` block and call again.

<details>
<summary>Solution</summary>

Append `{"type":"tool_result","tool_use_id":block.id,"content":"Sunny, 28C"}`
and re-call; Claude answers with the weather.

</details>