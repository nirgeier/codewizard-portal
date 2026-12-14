export const taskSolutionsEn: Record<string, string> = {
  "ci-1": `A five-rule starting file:

\`\`\`markdown
# Copilot instructions

- Use kebab-case file names; React components are PascalCase.
- Never swallow errors: log with context, then rethrow a domain error.
- Every bug fix starts with a failing test.
- API routes live in src/app/api; shared UI in src/components.
- Money is integer cents - never floats.
\`\`\`

Commit it, then start a new chat request and check that the answer cites at least one rule.`,
  "ci-2": `\`\`\`markdown
---
applyTo: "src/app/api/**"
---
- Every endpoint returns { ok, data, error } - no bare payloads.
- Validate input before touching the database.
\`\`\`

Ask for a new endpoint inside src/app/api and for a component inside src/components: the envelope rule should appear only in the first answer.`,
  "ci-3": `Run the identical prompt twice and diff the answers:

1. Rename .github/copilot-instructions.md to copilot-instructions.md.bak.
2. Ask: "Add a GET endpoint that lists invoices."
3. Restore the file and repeat the exact prompt.

A write-up that proves the point:

\`\`\`text
Rule tested: endpoints return { ok, data, error }
Without: res.json(invoices)
With:    { ok: true, data: invoices, error: null }
\`\`\``,
  "ci-adv-1": `Keep a before/after table for every rule:

\`\`\`text
Question: where do API errors get mapped?
Without instructions: "Probably per route - search for res.status."
With instructions:    "In src/lib/http.ts - every route throws ApiError."
Verdict: keep "map errors once in src/lib/http.ts"; delete rules that changed nothing.
\`\`\`

Delete every rule whose row has no difference.`,
  "ci-adv-2": `\`\`\`markdown
---
applyTo: "**/*.test.ts"
---
- Reset shared mocks in beforeEach; never rely on file order.
\`\`\`

Ask the same question about src/lib/cart.test.ts and about src/lib/cart.ts: the mock rule should appear in the first answer only.`,
  "pf-1": `\`\`\`markdown
---
description: Refactor a function without changing behavior
agent: agent
---
1. Read the target file and its tests before editing.
2. Keep the public API and behavior identical; tests must pass unchanged.
3. Extract helpers only when a name explains intent better than a comment.
4. Run the test command and report the result.
\`\`\`

Invoke it as /refactor from chat and name the target file.`,
  "pf-2": `\`\`\`markdown
---
description: Draft an implementation plan into plan.md
agent: plan
---
Read the feature request, name the files to change and the tests to add.
Write the plan to plan.md. Do not edit source files.
\`\`\`

\`\`\`markdown
---
description: Implement plan.md
agent: agent
---
Read plan.md. Implement exactly the steps in order.
Stop and ask if a step is ambiguous or a file in the plan does not exist.
\`\`\`

\`\`\`markdown
---
description: Test what was implemented
agent: agent
---
Read plan.md, run the test command, and fix failures without weakening assertions.
Report each plan step as done or blocked.
\`\`\`

Run them in order: /spec-plan, /spec-impl, /spec-test.`,
  "pf-3": `\`\`\`markdown
---
description: Write a conventional commit message from the staged diff
agent: ask
---
1. Run git diff --cached and read the full staged diff.
2. Summarize what changed and why in one sentence.
3. Output exactly one line: type(scope): summary.
4. If the diff mixes concerns, list them and ask which to commit first.
\`\`\``,
  "pf-4": `\`\`\`markdown
---
description: Review the current diff against the team checklist
agent: agent
---
1. Read docs/review-checklist.md before anything else.
2. Read the full diff: git diff HEAD.
3. For every finding, cite the file and line.
4. Never invent a rule that is not in the checklist.
5. End with: approve, or request changes with reasons.
\`\`\``,
  "pf-5": `\`\`\`markdown
---
description: Implement the plan artifact
agent: agent
---
1. Read plan.md. If it is missing or empty, stop and say: run /plan first.
2. Implement one step at a time, checking off each step in plan.md.
3. Run the tests from the plan after every step.
\`\`\`

\`\`\`markdown
---
description: Verify the implementation report
agent: agent
---
1. Read impl-report.md. If it is missing, stop and say: run /implement first.
2. Run the exact test command recorded there.
3. Diff the report claims against the actual test output.
\`\`\``,
  "pf-6": `\`\`\`markdown
---
description: Triage a failure into hypotheses without editing
agent: ask
---
Given the pasted failure and the named files:

1. List at most three hypotheses.
2. Each hypothesis cites file and line evidence.
3. Each hypothesis names one command that would disprove it.
4. Do not edit any files.
\`\`\``,
  "pf-adv-1": `\`\`\`markdown
---
description: Run tests for a target and fix failures
agent: agent
tools: [codebase, editFiles, runCommands, terminalLastCommand]
---
Target: \${input:target}
Test command: \${input:testCommand}

1. Read \${input:target} and its tests.
2. Run \${input:testCommand} and capture failures.
3. Fix the production code only; never weaken assertions.
4. Rerun \${input:testCommand} until green, then summarize.
\`\`\`

Run it twice with different target/testCommand values. Remove runCommands and the agent can no longer execute the test command.`,
  "pf-adv-2": `\`\`\`text
Task: add input validation to POST /invoices   Input: same ticket, same repo state
                 correctness  tests  scope  clarity  total
prompt-v1              2         1      2      1       6
prompt-v2              3         3      2      2       10
Winner: v2 - it required a failing test first and forbade touching unrelated files.
\`\`\`

Keep the winner plus this table next to the prompt file.`,
  "cm-1": `\`\`\`text
Module: src/lib/pricing.ts (before: 41% lines covered)
/explain - questions: why does discount() round twice? who calls tierFor()?
/tests   - raised to 78%: zero quantity, negative price, tier boundary
/fix     - fixed off-by-one in tierFor() (bug #214)
\`\`\`

Write one line of judgment per command, or you are just pasting output.`,
  "cm-2": `\`\`\`text
Inline (Cmd/Ctrl+I): fastest for one-file edits; every diff reviewed immediately.
Agent mode: best when the change spans files and tests run between steps.
Inline: no test loop - I ran the suite myself.
Agent: ran the tests, but took 4 turns to find the third file.
Rule of thumb: inline for a known edit, agent for an unknown path.
\`\`\``,
  "cm-3": `\`\`\`text
Mode selector: Ask (answer only), Edit (deprecated, direct patch),
Plan (read-only plan), Agent (loop with tools), Autopilot (autonomous).
Permissions selector: which tools may run without asking -
terminal commands, edits outside the workspace, MCP tools.
Rule: the mode decides what Copilot does; permissions decide
what it may do without approval.
\`\`\``,
  "cm-4": `\`\`\`text
/explain - drew the call graph; saved 30 minutes of reading.
/tests   - generated 4 tests, 1 wrong assertion I fixed.
/fix     - found the null check bug; the patch was correct.
Verdict: /explain earns its place first; always review /tests output.
\`\`\``,
  "cm-5": `\`\`\`text
Plan a fix for the failing test in checkout.test.ts. Use read-only tools only.
Name the files to change, the failing test case, and the exact build and test commands.
State open questions. Do not edit anything.
\`\`\`

Reject any plan that guesses file names or skips the validation gate.`,
  "cm-6": `\`\`\`text
1. Ask: "Move the invoice helpers into src/lib/invoices.ts."
2. Open the checkpoint list and pick the entry before the edit.
3. Restore Checkpoint.
4. git status: the three edited files are back; terminal history is untouched.
\`\`\``,
  "cm-adv-1": `\`\`\`markdown
---
description: Read-only reviewer with severity tags
tools: [codebase, search, problems]
---
You are a reviewer. Never edit files.
For each finding: severity (blocker, major, minor), file:line,
why it matters, and the minimal fix in words.
End with counts per severity. If nothing is found, say so.
\`\`\`

Run it on a real diff. If it ever proposes an inline edit, an editing tool is still enabled - remove it.`,
  "cm-adv-2": `\`\`\`text
Task: add input validation to parseAmount()
Mode   Changed           Steps  Self-validated
ask    nothing           1      n/a - explained only
edit   the function      1      no
agent  function + tests  5      yes - ran the tests
plan   nothing           1      n/a - wrote the plan
Rule: plan when unsure, edit for a known patch, agent when tests must run, ask to learn.
\`\`\``,
};
