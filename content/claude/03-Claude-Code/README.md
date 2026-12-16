# Claude Code

- Install and run Claude Code in a repository.
- Use it for real tasks: explore, edit, run, test.
- Guide it with CLAUDE.md and permissions.
- Review and steer agentic changes.

---

## What will we learn?

- What Claude Code is and how it differs from chat
- Common commands and workflows
- `CLAUDE.md` for project memory
- Permission modes and safety

---

## Prerequisites

- A repository and a terminal
- A Claude account (Pro/Max) or an API key

---

## 01. What is Claude Code?

**Claude Code** is an agentic coding tool that runs in your terminal. Unlike
chat, it can read your files, run commands, edit code and iterate until a
task is done - while you review each step.

---

## 02. Install and start

```sh
npm install -g @anthropic-ai/claude-code
cd my-repo
claude
```

Then describe a task in plain language:

```text
> add a health endpoint to the API and test it
```

---

## 03. CLAUDE.md

A `CLAUDE.md` in the repo root is read at startup - project memory:

```markdown
# CLAUDE.md
- This is a Python FastAPI service.
- Run tests with: pytest -q
- Never edit generated files in src/gen/.
```

Keep it short and factual: commands, conventions, gotchas.

---

## 04. Permissions and safety

Claude Code asks before running potentially destructive commands. Use
permission modes to control how much autonomy you allow, and always review
diffs before accepting.

---

## 05. Review, don't trust

Agentic output still needs review: read the diff, run the tests, check the
edge cases. Claude is fast, not infallible.

---

## Hands-on Tasks

#### 01. Run a task with Claude Code

Install Claude Code and give it a small, well-scoped task.

#### Scenario:
  ◦ Claude makes the change and reports what it did.
  ◦ You reviewed the diff before accepting.

**Hint:** start with a task you can verify in under a minute.

<details>
<summary>Solution</summary>

```sh
npm install -g @anthropic-ai/claude-code
claude
> add a /health endpoint that returns {"status":"ok"}
```

Review the diff, run the tests, then accept.

</details>

#### 02. Add a CLAUDE.md

Write a CLAUDE.md with the project's commands and conventions.

#### Scenario:
  ◦ Claude follows the conventions in later tasks.

**Hint:** list test command, style rules, and "never touch" paths.

<details>
<summary>Solution</summary>

```markdown
# CLAUDE.md
- Python FastAPI service.
- Run tests with: pytest -q
- Never edit src/gen/.
```

</details>

#### 03. Steer a multi-step task

Give Claude a task that needs several steps and verify each.

#### Scenario:
  ◦ You can break the task into steps and check each.
  ◦ The final result passes your verification.

**Hint:** ask for a plan first, then execute step by step.

<details>
<summary>Solution</summary>

```text
> plan how to add pagination to /items, then implement it step by step,
  running the tests after each step
```

</details>