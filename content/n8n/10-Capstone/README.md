# Capstone: An End-to-End Automation

- Combine everything into one production-ready workflow.
- Fetch data, transform it, store it, and notify.
- Handle errors and run on a schedule.
- Export and version the result.

---

## What will we learn?

- How the course pieces fit into one automation
- A realistic end-to-end flow
- Verifying it end to end
- Shipping it safely

---

## Prerequisites

- Labs 01-09 completed

---

## 01. The automation

An "order digest" that runs on a schedule:

```text
Schedule → fetch orders (HTTP) → filter/transform (Set/Code)
        → store in a database → send a summary (message)
        → error workflow on failure
```

---

## 02. Build it

1. Schedule Trigger.
2. HTTP Request to fetch orders (credential for auth).
3. Set/Code to transform and filter.
4. Database node to upsert.
5. Messaging node with the summary.
6. Attach the Error Workflow.

---

## 03. Verify it

Run it manually once, then activate and confirm a scheduled run. Check the
executions log for a clean run.

---

## 04. Ship it

Export the workflow JSON to git, and keep credentials out of the export.

---

## Hands-on Tasks

#### 01. Assemble the automation

Build the full order-digest workflow.

#### Scenario:
  ◦ It runs end to end on a manual execution.

**Hint:** chain the nodes from the diagram above.

<details>
<summary>Solution</summary>

Schedule → HTTP → Set/Code → Database → Message, then attach the Error
Workflow.

</details>

#### 02. Prove it on schedule

Activate and confirm a scheduled run appears.

#### Scenario:
  ◦ An execution appears without a manual trigger.

**Hint:** activate the workflow and wait for the schedule.

<details>
<summary>Solution</summary>

Toggle **Active**, wait for the next schedule, and check **Executions**.

</details>

#### 03. Ship it safely

Export the workflow and confirm no secrets are in the export.

#### Scenario:
  ◦ The JSON has no plaintext credentials.

**Hint:** review the exported JSON before committing.

<details>
<summary>Solution</summary>

Download the workflow JSON, grep for keys/passwords, and commit only the
clean export.

</details>