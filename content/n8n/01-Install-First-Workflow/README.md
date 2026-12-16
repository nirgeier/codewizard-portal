# Install n8n and Run Your First Workflow

- Install n8n locally with Docker.
- Open the editor and understand the canvas.
- Build and run a two-node workflow.
- Save, activate and re-run a workflow.

---

## What will we learn?

- Running n8n in a container
- The editor: canvas, nodes, panels
- The difference between a manual run and an active workflow
- Where executions are stored

---

## Prerequisites

- Docker installed

---

## 01. Run n8n

```sh
docker volume create n8n_data
docker run -d --name n8n \
  -p 5678:5678 \
  -e GENERIC_TIMEZONE="Asia/Jerusalem" \
  -v n8n_data:/home/node/.n8n \
  docker.n8n.io/n8nio/n8n
```

Open `http://localhost:5678` and create the owner account.

---

## 02. The canvas

A workflow is a graph of **nodes** connected by edges. The two basics:
- a **trigger** node (what starts the workflow),
- an **action** node (what it does).

Create a workflow: *New → Manual Trigger → NoOp (or Set)*.

---

## 03. Run it

Press **Execute Workflow** (or Test workflow). n8n runs the nodes top to
bottom and shows the data at each step. This is a **manual** run - it does
not require the workflow to be active.

---

## 04. Activate

Press **Active** to let the trigger fire in the background. Active workflows
run on their trigger (schedule, webhook, poll) without you pressing anything.

---

## 05. Executions

Open the **Executions** tab to see past runs, their status and the data at
each node. This is your first debugging tool.

---

## Hands-on Tasks

#### 01. Run n8n locally

Start n8n in Docker and open the editor.

#### Scenario:
  ◦ `http://localhost:5678` loads the editor.
  ◦ You created the owner account.

**Hint:** the `docker run` command above.

<details>
<summary>Solution</summary>

```sh
docker volume create n8n_data
docker run -d --name n8n -p 5678:5678 \
  -v n8n_data:/home/node/.n8n \
  docker.n8n.io/n8nio/n8n
```

Open http://localhost:5678 and create the account.

</details>

#### 02. Build a manual workflow

Create a workflow with a Manual Trigger and one action node, and run it.

#### Scenario:
  ◡ The workflow runs and shows output at each node.

**Hint:** *New → Manual Trigger → Set*, then Execute Workflow.

<details>
<summary>Solution</summary>

Add a Manual Trigger and a Set node with a field, then press
**Execute Workflow**. Check the Executions tab for the run.

</details>

#### 03. Activate and verify

Activate the workflow and confirm it appears in the active list.

#### Scenario:
  ◦ The workflow shows as Active.

**Hint:** the **Active** toggle in the editor.

<details>
<summary>Solution</summary>

Toggle **Active** in the editor; the workflow now runs on its trigger in the
background.

</details>