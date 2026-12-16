# Production

- Manage credentials and environments safely.
- Version and export workflows.
- Monitor executions and set alerts.
- Deploy n8n for real use.

---

## What will we learn?

- Credentials vs environment variables
- Exporting/importing workflows as JSON
- Reading the executions log
- Running n8n in production (Docker, backups, updates)

---

## Prerequisites

- Lab 01-08 completed

---

## 01. Credentials

Store secrets (API keys, DB passwords) in **credentials**, not in the
workflow. Credentials are encrypted at rest and never appear in exports.

---

## 02. Environments

Keep dev and prod separate: different n8n instances (or at least different
workflows), and never point a dev workflow at prod data.

---

## 03. Version and export

Export a workflow as JSON and keep it in git. Import it into another
instance to promote. This is your rollback and review mechanism.

---

## 04. Monitor

The **Executions** tab shows every run: status, duration, data. Set an error
workflow (Lab 07) to alert on failures, and review slow/failing runs
periodically.

---

## 05. Deploy for real

- Run n8n in Docker with a persistent volume (Lab 01).
- Back up the volume (workflows + credentials + executions).
- Update deliberately: pull a new image, restart, verify.

---

## Hands-on Tasks

#### 01. Store a secret in a credential

Move an API key out of the workflow into a credential.

#### Scenario:
  ◦ The workflow references the credential, not the key.

**Hint:** Credentials → New → the matching type.

<details>
<summary>Solution</summary>

Create the credential and select it in the node; remove the literal key from
the workflow.

</details>

#### 02. Export and re-import

Export a workflow to JSON and import it back.

#### Scenario:
  ◦ The imported workflow matches the original.

**Hint:** workflow menu → Download / Import from File.

<details>
<summary>Solution</summary>

Download the workflow JSON, then Import from File; confirm the nodes match.

</details>

#### 03. Review executions

Open the executions log and identify a failed run.

#### Scenario:
  ◦ You can show a failed execution and its error.

**Hint:** Executions tab → filter by failed.

<details>
<summary>Solution</summary>

Open **Executions**, filter to failed, and read the error at the failing
node.

</details>