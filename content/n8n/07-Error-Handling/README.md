# Error Handling

- Make workflows fail gracefully instead of stopping.
- Use error workflows to catch and report failures.
- Add retries with backoff.
- Alert on failure.

---

## What will we learn?

- "Continue on fail" vs a global error workflow
- Retries and backoff
- Notifying a channel when a workflow fails
- Logging enough to debug a failure later

---

## Prerequisites

- Lab 02-06 completed

---

## 01. Continue on fail

Per-node **continue on fail** lets a failing node pass an error item
downstream so the workflow can branch on it.

---

## 02. Error workflow

Set a global **Error Workflow**: any workflow that fails runs the error
workflow, which can log, notify and record the failure. This is the safety
net for active workflows.

```text
Error Workflow: trigger → log to a sheet → send a message
```

---

## 03. Retries

On flaky nodes (HTTP, database), enable retries with a backoff so transient
failures do not stop the run.

---

## 04. Notify on failure

The error workflow should tell a human: send a message to a channel with the
workflow name and the failing node.

---

## 05. Log enough to debug

Record the input that failed, the node, and the error - so a past failure can
be reproduced.

---

## Hands-on Tasks

#### 01. Add continue-on-fail

Make a failing node pass an error downstream.

#### Scenario:
  ◦ The workflow continues after a failure.

**Hint:** the node's **continue on fail** option.

<details>
<summary>Solution</summary>

Enable **continue on fail** on the failing node and branch on the error
item.

</details>

#### 02. Set an error workflow

Create and attach an error workflow.

#### Scenario:
  ◦ A failing workflow runs the error workflow.

**Hint:** workflow settings → Error Workflow.

<details>
<summary>Solution</summary>

Create an Error Workflow (trigger → log/notify) and set it in the main
workflow's settings.

</details>

#### 03. Notify on failure

Send a message when a workflow fails.

#### Scenario:
  ◦ A failure produces a notification.

**Hint:** the error workflow sends to a messaging node.

<details>
<summary>Solution</summary>

In the Error Workflow, add a messaging node (email/Slack) with the workflow
name and failing node in the body.

</details>