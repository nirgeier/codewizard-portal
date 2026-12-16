# Production Patterns

- Control cost, latency and reliability in production.
- Use caching, batching and model selection wisely.
- Design for failure: timeouts, retries, fallbacks.
- Monitor quality and spend over time.

---

## What will we learn?

- Choosing the right model for the job
- Cost control: tokens, caching, batching
- Latency: streaming, parallel tools, timeouts
- Reliability: retries, fallbacks, monitoring

---

## Prerequisites

- Lesson 04 and Lesson 08 completed (API, evaluation)

---

## 01. Model selection

Match the model to the task: a smaller/faster model for classification and
extraction, a larger one for reasoning and code. Do not pay for capability
you do not use.

---

## 02. Cost control

- Trim context: send what the task needs, not the whole history.
- Cache repeated prefixes (system prompt, few-shot examples).
- Batch offline work; stream only what users see.
- Log `usage` per request to see where money goes.

---

## 03. Latency

- Stream responses so users see output immediately.
- Run independent tool calls in parallel.
- Set timeouts; a hung call should fail fast, not block.

---

## 04. Reliability

- Retry transient errors (rate limits, 5xx) with backoff.
- Have a fallback: a simpler prompt, a cached answer, or a human.
- Never let an unvalidated model output reach a destructive action.

---

## 05. Monitor

Track quality (eval scores) and spend (tokens) over time. A regression in
either should page you, not surface in a surprise bill.

---

## Hands-on Tasks

#### 01. Log usage per request

Add usage logging to an API call.

#### Scenario:
  ◦ Each request records input/output tokens.

**Hint:** read `message.usage` and log it.

<details>
<summary>Solution</summary>

```python
logger.info("tokens in=%s out=%s", m.usage.input_tokens, m.usage.output_tokens)
```

</details>

#### 02. Add a retry with backoff

Wrap a call in a retry that handles rate limits.

#### Scenario:
  ◦ A transient failure is retried, not surfaced.

**Hint:** catch RateLimitError, sleep exponentially, retry N times.

<details>
<summary>Solution</summary>

```python
for attempt in range(3):
    try:
        return client.messages.create(...)
    except anthropic.RateLimitError:
        time.sleep(2 ** attempt)
```

</details>

#### 03. Choose a cheaper model

Re-run a task on a smaller model and compare quality/cost.

#### Scenario:
  ◦ You can state the quality and cost difference.

**Hint:** run the same eval on two models.

<details>
<summary>Solution</summary>

Run the Lesson 08 eval on a smaller model; compare accuracy and tokens.

</details>