# Scheduling, Triggers and Polling

- Start workflows on a schedule, a webhook, or a poll.
- Choose the right trigger for the job.
- Control webhook security and payload handling.
- Avoid runaway polling.

---

## What will we learn?

- Schedule (cron) triggers
- Webhook triggers and their modes
- Polling triggers and rate limits
- Combining triggers

---

## Prerequisites

- Lab 02 completed (nodes and triggers)

---

## 01. Schedule trigger

Run on a cron schedule:

```text
Schedule Trigger → every day at 09:00
```

Use it for periodic jobs: reports, syncs, cleanups.

---

## 02. Webhook trigger

Start a workflow from an HTTP call:

- **Production URL** - the live endpoint (requires the workflow active).
- **Test URL** - for development (requires pressing "Listen").

Respond with the data the caller expects, and **validate** the payload.

---

## 03. Polling triggers

App triggers often poll an API on an interval. Respect rate limits: poll no
faster than the API allows, and batch where possible.

---

## 04. Secure webhooks

- Keep the webhook URL private, or add a secret header/token.
- Validate the payload before acting.
- Never trust an unvalidated webhook body.

---

## 05. Combine triggers

A workflow can have one primary trigger; chain secondary logic after it. For
multiple entry points, use separate workflows sharing sub-workflows.

---

## Hands-on Tasks

#### 01. Schedule a workflow

Add a Schedule Trigger and confirm it fires.

#### Scenario:
  ◦ The workflow runs on schedule when active.

**Hint:** Schedule Trigger node, set the interval.

<details>
<summary>Solution</summary>

Add a **Schedule Trigger** (e.g. every hour), activate the workflow, and
check a later execution.

</details>

#### 02. Receive a webhook

Add a Webhook Trigger and call it.

#### Scenario:
  ◦ The workflow runs when the webhook is called.

**Hint:** Webhook node, use the test URL + "Listen".

<details>
<summary>Solution</summary>

Add a **Webhook** node, press **Listen**, and POST to the test URL; the
workflow runs with the payload.

</details>

#### 03. Validate a webhook payload

Reject an invalid webhook body.

#### Scenario:
  ◦ A malformed payload is rejected, not processed.

**Hint:** an IF on a required field before the action.

<details>
<summary>Solution</summary>

Add an IF checking a required field; branch to an error path when missing.

</details>