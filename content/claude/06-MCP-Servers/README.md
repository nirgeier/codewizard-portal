# Building an MCP Server

- Understand the Model Context Protocol (MCP).
- Build a minimal MCP server that exposes a tool.
- Connect it to a client and call the tool.
- Know the building blocks: tools, resources, prompts.

---

## What will we learn?

- What MCP is and why it matters
- The server skeleton: tools, resources, prompts
- Running and testing a server
- Wiring it into a client

---

## Prerequisites

- Lesson 05 completed (tool use)
- Python or Node

---

## 01. What is MCP?

The **Model Context Protocol** standardizes how AI clients (Claude, IDEs,
agents) discover and call external capabilities. An MCP **server** exposes
**tools** (actions), **resources** (data) and **prompts** (templates); a
**client** connects and calls them.

---

## 02. A minimal server

```python
from mcp.server import Server
import mcp.types as types

app = Server("demo")

@app.list_tools()
async def list_tools():
    return [types.Tool(
        name="add",
        description="Add two numbers",
        inputSchema={"type": "object",
                     "properties": {"a": {"type": "number"},
                                    "b": {"type": "number"}},
                     "required": ["a", "b"]},
    )]

@app.call_tool()
async def call_tool(name, arguments):
    if name == "add":
        return [types.TextContent(type="text",
                text=str(arguments["a"] + arguments["b"]))]
```

---

## 03. Run and test

Run the server over stdio and connect a client. Test with an MCP inspector:

```sh
npx @modelcontextprotocol/inspector python server.py
```

---

## 04. Tools vs resources vs prompts

- **Tool** - an action the model can invoke (add numbers, create an issue).
- **Resource** - readable data (a file, a database row).
- **Prompt** - a reusable template the user can pick.

Start with one tool; add resources/prompts only when needed.

---

## 05. Security

Treat every tool argument as untrusted input: validate types, clamp ranges,
and never run destructive operations without confirmation.

---

## Hands-on Tasks

#### 01. Build a one-tool server

Write an MCP server exposing a single tool.

#### Scenario:
  ◦ The server lists the tool.
  ◦ Calling it returns a result.

**Hint:** `@app.list_tools()` + `@app.call_tool()`.

<details>
<summary>Solution</summary>

Use the skeleton above with an `add` tool; run it and confirm the tool is
listed and callable.

</details>

#### 02. Inspect with the inspector

Connect an MCP inspector and call your tool.

#### Scenario:
  ◦ The inspector shows the tool and its schema.
  ◦ You get a result back.

**Hint:** `npx @modelcontextprotocol/inspector python server.py`.

<details>
<summary>Solution</summary>

```sh
npx @modelcontextprotocol/inspector python server.py
```

Select the `add` tool, provide `a` and `b`, and call it.

</details>

#### 03. Add input validation

Reject invalid arguments (e.g. non-numeric) with a clear error.

#### Scenario:
  ◦ Invalid input returns an error, not a crash.

**Hint:** check types in `call_tool` and raise a ValueError.

<details>
<summary>Solution</summary>

```python
if not all(isinstance(arguments[k], (int, float)) for k in ("a", "b")):
    raise ValueError("a and b must be numbers")
```

</details>