# Evaluating and Improving Outputs

- Measure Claude output quality instead of eyeballing it.
- Build a small eval set and score results.
- Use Claude to evaluate Claude (LLM-as-judge).
- Iterate on prompts with data, not vibes.

---

## What will we learn?

- Why "it looks good" is not evaluation
- Building an eval set with expected outcomes
- Scoring: exact match, rubric, LLM-as-judge
- Closing the loop: prompt → eval → improve

---

## Prerequisites

- Lesson 01 and Lesson 04 completed (prompting, API)

---

## 01. Why evaluate?

A prompt that works on three examples can fail on the hundredth. Evaluation
turns "I think it's better" into "it scores 82% vs 61%".

---

## 02. Build an eval set

Collect 10-30 real inputs with expected outcomes:

```json
[
  {"input": "login fails with 500", "expected": "bug"},
  {"input": "add dark mode", "expected": "feature"}
]
```

Cover the hard cases, not just the easy ones.

---

## 03. Score automatically

- **Exact match** for classification/extraction.
- **Rubric** scoring for open-ended output (1-5 with criteria).
- **LLM-as-judge**: a second Claude call grades the first against a rubric.

```python
score = judge(f"Rate 1-5 how well this answers the question:\n{output}")
```

---

## 04. Close the loop

Run the eval, find the failures, fix the prompt, re-run. Keep the eval set in
the repo so every change is measured.

---

## 05. Watch the judge

LLM-as-judge is cheap but imperfect: spot-check a sample, and prefer exact
match wherever the answer is deterministic.

---

## Hands-on Tasks

#### 01. Build an eval set

Create 5+ input/expected pairs for one task.

#### Scenario:
  ◦ You have a reusable set of cases.
  ◦ At least one is a hard case.

**Hint:** collect real inputs, include an edge case.

<details>
<summary>Solution</summary>

```json
[
  {"input": "login fails with 500", "expected": "bug"},
  {"input": "add dark mode", "expected": "feature"},
  {"input": "how do I reset my password?", "expected": "question"}
]
```

</details>

#### 02. Score with exact match

Run the eval set and compute an accuracy score.

#### Scenario:
  ◦ You can report an accuracy percentage.

**Hint:** compare output to expected, count matches.

<details>
<summary>Solution</summary>

```python
correct = sum(1 for c in cases if call(c["input"]) == c["expected"])
print(f"accuracy: {correct/len(cases):.0%}")
```

</details>

#### 03. LLM-as-judge

Grade one open-ended output with a second Claude call.

#### Scenario:
  ◦ The judge returns a score and a reason.

**Hint:** ask the judge for a 1-5 score plus justification.

<details>
<summary>Solution</summary>

```text
Rate 1-5 how well the answer addresses the question, then give one reason.
```

</details>