# Projects and Knowledge

- Use Projects to keep context across conversations.
- Upload knowledge documents Claude can cite.
- Write project instructions that shape every answer.
- Know what a Project is good (and not good) for.

---

## What will we learn?

- What a Project is and when to use one
- Adding knowledge documents and citing them
- Project custom instructions
- Limits: context window, recency, and grounding

---

## Prerequisites

- A Claude account (Pro/Team for Projects with knowledge)

---

## 01. What is a Project?

A **Project** bundles a conversation history, a set of knowledge documents
and custom instructions. Anything you add applies to every chat inside the
Project - ideal for a recurring domain (a product, a team, a codebase).

---

## 02. Knowledge documents

Upload PDFs, docs, spreadsheets or text. Claude can cite them:

```text
Based on the uploaded runbook, what are the first three steps
when the API is down?
```

Claude grounds its answer in your documents instead of general knowledge.

---

## 03. Project instructions

Set custom instructions that shape every answer in the Project:

```text
You are the assistant for the Platform team.
Always answer in the context of our Kubernetes platform.
Prefer our internal runbooks over general advice.
```

---

## 04. What Projects are NOT for

- Not a database: Claude works best with a few well-chosen documents, not
  everything you own.
- Not real-time: knowledge is a snapshot; re-upload when it changes.
- Not a substitute for up-to-date sources when recency matters.

---

## 05. Grounding and verification

Even with knowledge, verify anything critical. A fluent, cited answer is not
proof - check the source document.

---

## Hands-on Tasks

#### 01. Create a Project

Create a Project with instructions for a specific domain.

#### Scenario:
  ◦ Every chat in the Project follows the instructions.

**Hint:** Project settings → custom instructions.

<details>
<summary>Solution</summary>

Create a Project "Platform Team" with instructions:
"You are the assistant for the Platform team. Always answer in the context
of our Kubernetes platform."

</details>

#### 02. Ground an answer in a document

Upload a document and ask a question it answers.

#### Scenario:
  ◦ Claude cites the document.
  ◦ The answer matches the document, not general knowledge.

**Hint:** upload a runbook, then ask a question only it answers.

<details>
<summary>Solution</summary>

Upload your runbook, then ask: "Based on the uploaded runbook, what are the
first three steps when the API is down?" Verify against the source.

</details>

#### 03. Recognize a limit

Identify a question a Project should NOT answer well, and why.

#### Scenario:
  ◦ You can name the limitation (recency / volume / grounding).

**Hint:** think about what changes fast or is too large.

<details>
<summary>Solution</summary>

Example: "current pricing of a cloud service" - knowledge is a snapshot and
may be stale; use the live source instead.

</details>