# Prompting Claude

- Write prompts that get reliable, high-quality answers.
- Use structure: role, context, task, format, constraints.
- Iterate: ask for revisions, chain prompts, use examples.
- Know Claude's strengths and limits.

---

## What will we learn?

- The anatomy of a good prompt
- Giving Claude a role and constraints
- Few-shot examples and chain-of-thought
- How to get consistent, structured output

---

## Prerequisites

- A Claude account

---

## 01. Anatomy of a prompt

A strong prompt has five parts:

1. **Role** - who Claude is ("you are a senior SRE").
2. **Context** - the background it needs.
3. **Task** - exactly what to do.
4. **Format** - how the answer should look.
5. **Constraints** - what to avoid or respect.

```text
You are a senior SRE.
Context: our nginx pods restart every ~10 minutes.
Task: list the three most likely causes.
Format: a numbered list, one sentence each.
Constraints: no Kubernetes internals jargon.
```

---

## 02. Be specific about format

Claude follows explicit format instructions closely:

```text
Return the answer as JSON with keys: cause, likelihood, fix.
```

If you need a table, a list, or JSON - say so, and give a one-line example.

---

## 03. Few-shot examples

Examples beat descriptions. Show Claude two or three input→output pairs:

```text
Classify each ticket as bug|feature|question.
Input: "login fails with 500"      -> bug
Input: "add dark mode"             -> feature
Input: "how do I reset my password?" -> question

Input: "the export button does nothing" ->
```

---

## 04. Chain of thought

For reasoning tasks, ask Claude to think first:

```text
Think step by step, then give the final answer in a box.
```

This improves accuracy on multi-step problems.

---

## 05. Iterate, don't restart

Treat prompting as a conversation: "shorter", "more formal", "add the
version numbers". Refining a good draft is faster than rewriting.

---

## Hands-on Tasks

#### 01. Write a structured prompt

Write a prompt with role, context, task, format and constraints, and run it.

#### Scenario:
  ◦ The answer follows your requested format.
  ◦ You can name all five parts of your prompt.

**Hint:** label each part in your prompt.

<details>
<summary>Solution</summary>

```text
Role: you are a senior SRE.
Context: our nginx pods restart every ~10 minutes.
Task: list the three most likely causes.
Format: a numbered list, one sentence each.
Constraints: no Kubernetes internals jargon.
```

</details>

#### 02. Few-shot classification

Write a few-shot prompt that classifies inputs into categories.

#### Scenario:
  ◦ Claude classifies a new input correctly.
  ◦ The output matches your labels exactly.

**Hint:** give 2-3 input→output examples, then a new input.

<details>
<summary>Solution</summary>

```text
Classify each ticket as bug|feature|question.
Input: "login fails with 500" -> bug
Input: "add dark mode" -> feature
Input: "how do I reset my password?" -> question

Input: "the export button does nothing" ->
```

Expected: `bug`.

</details>

#### 03. Request JSON output

Ask for structured JSON and verify it parses.

#### Scenario:
  ◦ The output is valid JSON.
  ◦ It contains the keys you asked for.

**Hint:** "Return JSON with keys: ..." + parse it.

<details>
<summary>Solution</summary>

```text
Return the three causes as JSON: [{"cause": ..., "likelihood": ...}]
```

Then validate with `jq` or `json.loads`.

</details>