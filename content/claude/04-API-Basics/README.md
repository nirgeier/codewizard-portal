# The Anthropic API

- Call the Anthropic API from code.
- Understand messages, models and the request/response shape.
- Stream responses for responsive UX.
- Handle errors and retries.

---

## What will we learn?

- The `messages` API: roles, content, system prompt
- Choosing a model and reading the response
- Streaming with `stream=True`
- Basic error handling and retries

---

## Prerequisites

- An Anthropic API key
- Python or Node

---

## 01. First call

```python
import anthropic

client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY

message = client.messages.create(
    model="claude-sonnet-4-5",
    max_tokens=1024,
    system="You are a concise assistant.",
    messages=[{"role": "user", "content": "Say hello in one word."}],
)
print(message.content[0].text)
```

Export the key first: `export ANTHROPIC_API_KEY=sk-...`.

---

## 02. Messages and roles

- `system` - the standing instruction (who Claude is).
- `messages` - the conversation: `user` and `assistant` turns.
- Content can be a string or a list of blocks (text, images, tool results).

---

## 03. Streaming

For long answers, stream tokens as they arrive:

```python
with client.messages.stream(
    model="claude-sonnet-4-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Write a haiku about APIs."}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
```

---

## 04. Errors and retries

Handle the common failures:
- `RateLimitError` - back off and retry.
- `AuthenticationError` - bad/missing key.
- `BadRequestError` - malformed request.

Wrap calls in a retry with exponential backoff.

---

## 05. Tokens and cost

You pay per input and output token. Check `message.usage` to see what a call
cost, and trim context to control spend.

---

## Hands-on Tasks

#### 01. Make your first API call

Write a script that calls the messages API and prints the reply.

#### Scenario:
  ◦ The script prints Claude's response.
  ◦ You used the system prompt.

**Hint:** `client.messages.create(...)` with `system` and `messages`.

<details>
<summary>Solution</summary>

```python
import anthropic
client = anthropic.Anthropic()
m = client.messages.create(
    model="claude-sonnet-4-5",
    max_tokens=256,
    system="You are concise.",
    messages=[{"role": "user", "content": "Hi"}],
)
print(m.content[0].text)
```

</details>

#### 02. Stream a response

Stream a longer answer and print tokens as they arrive.

#### Scenario:
  ◦ Tokens appear incrementally, not all at once.

**Hint:** `client.messages.stream(...)` + `text_stream`.

<details>
<summary>Solution</summary>

```python
with client.messages.stream(
    model="claude-sonnet-4-5",
    max_tokens=512,
    messages=[{"role": "user", "content": "Count 1 to 10 slowly."}],
) as stream:
    for t in stream.text_stream:
        print(t, end="", flush=True)
```

</details>

#### 03. Inspect usage

Print the token usage of a call.

#### Scenario:
  ◦ You can report input and output token counts.

**Hint:** `message.usage.input_tokens` / `.output_tokens`.

<details>
<summary>Solution</summary>

```python
print(m.usage.input_tokens, m.usage.output_tokens)
```

</details>