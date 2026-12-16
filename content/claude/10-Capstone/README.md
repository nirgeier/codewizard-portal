# Capstone: A Claude-Powered Assistant

- Combine everything into one working assistant.
- Use Projects/knowledge, tools and a clean prompt.
- Evaluate the result and iterate.
- Ship it with basic production hygiene.

---

## What will we learn?

- How the course pieces fit into one assistant
- A realistic architecture
- Verifying quality end to end
- Basic production hygiene

---

## Prerequisites

- Lessons 01-09 completed

---

## 01. The assistant

A support assistant that:
- answers from a knowledge base (Project / uploaded docs),
- calls a tool to look up order status,
- returns structured, cited answers,
- is evaluated against a small eval set.

---

## 02. Architecture

```text
user question
   → system prompt (role + constraints)
   → knowledge retrieval (Project / docs)
   → optional tool call (order lookup)
   → structured answer (JSON)
   → eval / judge
```

---

## 03. Build it

1. Write the system prompt (role, context, format, constraints).
2. Add the knowledge source.
3. Define one tool and wire the tool-use loop.
4. Request JSON output and validate it.

---

## 04. Evaluate it

Run the eval set from Lesson 08; report accuracy and one improvement.

---

## 05. Ship it

Add usage logging, a retry with backoff, and a fallback for failures.

---

## Hands-on Tasks

#### 01. Assemble the assistant

Combine prompt, knowledge and one tool into a working assistant.

#### Scenario:
  ◦ It answers a knowledge question.
  ◦ It calls the tool when needed.

**Hint:** system prompt + knowledge + tool-use loop.

<details>
<summary>Solution</summary>

Write the system prompt, add the knowledge source, define `lookup_order`,
and run the loop from Lesson 07.

</details>

#### 02. Evaluate and improve

Run the eval set and make one improvement based on a failure.

#### Scenario:
  ◦ You can report an accuracy number.
  ◦ You changed the prompt based on a real failure.

**Hint:** Lesson 08 eval + one prompt fix.

<details>
<summary>Solution</summary>

Run the eval, find a failing case, adjust the prompt, re-run, and note the
delta.

</details>

#### 03. Add production hygiene

Add usage logging and a retry with backoff.

#### Scenario:
  ◦ Each request logs tokens.
  ◦ A transient failure is retried.

**Hint:** Lesson 09 tasks 01-02.

<details>
<summary>Solution</summary>

Log `message.usage` per request and wrap calls in a backoff retry.

</details>