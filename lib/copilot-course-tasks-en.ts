import type { Task } from "./copilot-course";

export const extraTasksEn: Record<string, Task[]> = {
  "custom-instructions": [
    {
      id: "ci-4",
      title: "Basic: an AGENTS.md with durable project facts",
      description:
        "Write an `AGENTS.md` at the repository root with the facts every coding agent needs: how to build, how to test, and the project conventions that are not tool-specific.",
      steps: [
        "Create `AGENTS.md` in the repository root",
        "List the build command, the test command, and the sanitizer command if one exists",
        "Add three conventions that are durable facts, not tool syntax",
        "Commit it and ask Copilot Chat one question that proves the agent read it",
      ],
      outcome: "An `AGENTS.md` that any coding agent - not just Copilot - can follow.",
      solution: `A minimal but complete AGENTS.md:

\`\`\`markdown
# AGENTS.md

## Build and test
- Build: \`npm run build\`
- Test: \`npm test\`
- Lint: \`npm run lint\`

## Conventions
- Never edit generated files under src/gen/.
- All public functions need a doc comment.
- Keep changes scoped; do not reformat untouched code.
\`\`\``,
    },
    {
      id: "ci-5",
      title: "Basic: audit your instruction files against the 90-line budget",
      description:
        "Count the lines in every instruction file you have. Anything over the budget gets split or trimmed - instructions that do not fit push real context out of the window.",
      steps: [
        "Run `wc -l .github/copilot-instructions.md .github/instructions/*.instructions.md`",
        "Flag every file over 90 lines and every applyTo glob that matches more than one directory",
        "Split the largest file into scoped files with narrower globs",
        "Re-run the count and record before/after",
      ],
      outcome: "A measured instruction inventory that fits the context budget.",
      solution: `Typical split of a fat file into scoped ones:

\`\`\`text
.github/instructions/
  api.instructions.md        applyTo: "src/api/**"
  components.instructions.md applyTo: "src/components/**"
  tests.instructions.md      applyTo: "tests/**"
\`\`\`

Each file stays under 30 lines, and every rule lands in exactly one scope.`,
    },
    {
      id: "ci-6",
      title: "Advanced: write rules that are falsifiable",
      description:
        "Rewrite three aspirational instructions - like 'write clean code' - into rules a reviewer could actually check, and prove one of them changes Copilot's output.",
      steps: [
        "Pick three vague rules you have seen in instruction files",
        "Rewrite each as a checkable rule with a concrete target",
        "Add one rewritten rule to a scoped instruction file",
        "Ask Copilot to touch that scope and verify the rule is followed",
      ],
      outcome: "Three falsifiable rules, one proven to steer behavior.",
      solution: `Before and after examples:

\`\`\`text
Vague:   "Write clean code."
Checkable: "Every exported function has a JSDoc block with a @throws tag."

Vague:   "Be careful with errors."
Checkable: "Every catch block logs the error and rethrows a domain error."

Vague:   "Use good names."
Checkable: "No variable is named data, temp, or x outside a loop index."
\`\`\``,
    },
    {
      id: "ci-7",
      title: "Advanced: prove one scoped rule with a before/after experiment",
      description:
        "Run a controlled experiment: ask the same question with the scoped instruction removed, then with it present, and diff the answers.",
      steps: [
        "Temporarily rename the scoped instruction file so it is not loaded",
        "Ask Copilot a question inside that scope and save the answer",
        "Restore the file, ask the identical question, save the second answer",
        "Diff the two answers and name the rules that changed the output",
      ],
      outcome: "A two-paragraph report proving your scoped rules work.",
    },
  ],
  "prompt-files": [
    {
      id: "pf-3",
      title: "Basic: a commit-message prompt file",
      description:
        "Create `.github/prompts/commit-message.prompt.md` that turns the staged diff into a conventional commit message.",
      steps: [
        "Create the prompt file with description and agent frontmatter",
        "Write a procedure: read the staged diff, summarize what changed and why, output one conventional commit line",
        "Invoke it from chat with / and verify the output",
      ],
      outcome: "A reusable commit-message prompt the whole team can invoke.",
      solution: `\`\`\`markdown
---
description: Write a conventional commit message from the staged diff
agent: ask
---

# Commit message

1. Run \`git diff --cached\` and read the full staged diff.
2. Summarize what changed and why in one sentence.
3. Output exactly one line: type(scope): summary.
4. If the diff mixes concerns, list them and ask which to commit first.
\`\`\``,
    },
    {
      id: "pf-4",
      title: "Basic: a review-diff prompt grounded in your checklist",
      description:
        "Create a prompt file that reviews the current diff against your repository checklist instead of generic best practices.",
      steps: [
        "Create `.github/prompts/review-diff.prompt.md`",
        "Point it at your checklist document and name the files to read first",
        "Require findings with file and line, not advice in general",
      ],
      outcome: "A diff-review prompt whose findings cite file and line.",
      solution: `\`\`\`markdown
---
description: Review the current diff against the team checklist
agent: agent
---

# Review the diff

1. Read docs/review-checklist.md before anything else.
2. Read the full diff: git diff HEAD.
3. For every finding, cite the file and line.
4. Never invent a rule that is not in the checklist.
5. End with: approve, or request changes with reasons.
\`\`\``,
    },
    {
      id: "pf-5",
      title: "Advanced: chain three prompts with real artifacts",
      description:
        "Build plan, implement, and test prompt files where each step reads the previous step's output file - and rejects a step that skips the chain.",
      steps: [
        "Create the three prompt files, each naming the previous phase's artifact",
        "Run them on one small feature end to end",
        "Verify the implement step refuses to run without the plan file",
      ],
      outcome: "Three chained prompt files plus one feature built through the chain.",
    },
    {
      id: "pf-6",
      title: "Advanced: a debug prompt that demands disproof commands",
      description:
        "Encode the workshop's debugging discipline into a prompt file: at most three hypotheses, each with file and line evidence and one command that would disprove it.",
      steps: [
        "Create `.github/prompts/debug-hypotheses.prompt.md`",
        "Forbid editing files in the prompt itself",
        "Test it on a real failing test you have lying around",
      ],
      outcome: "A hypotheses-only debug prompt the team inherits.",
      solution: `\`\`\`markdown
---
description: Triage a failure into hypotheses without editing
agent: ask
---

# Debug hypotheses

Given the pasted failure and the named files:

1. List at most three hypotheses.
2. Each hypothesis cites file and line evidence.
3. Each hypothesis names one command that would disprove it.
4. Do not edit any files.
\`\`\``,
    },
  ],
  "chat-modes": [
    {
      id: "cm-3",
      title: "Basic: map the permission pickers",
      description:
        "Open chat, find the mode and permission selectors, and write down what each option does in your own words.",
      steps: [
        "Open Copilot Chat in your IDE",
        "Locate the mode selector and the permissions selector",
        "Write one line per option: what it allows and what it does not change",
      ],
      outcome: "A personal cheat sheet of modes and permissions.",
    },
    {
      id: "cm-4",
      title: "Basic: a slash-command sprint on real code",
      description:
        "Use five built-in slash commands on a module you do not know, and keep a transcript of what each produced.",
      steps: [
        "Pick an unfamiliar module in your codebase",
        "Run /explain, then /tests, then /fix on a small known bug",
        "Keep the transcript and mark which command saved you time",
      ],
      outcome: "A transcript showing which slash command earns its place.",
    },
    {
      id: "cm-5",
      title: "Advanced: plan before you let the agent edit",
      description:
        "Run a two-file change through Plan mode first: review the plan, then hand it to implementation with Start Implementation.",
      steps: [
        "Write a prompt that asks for a plan only, naming files and checks",
        "Reject the plan if it guesses at files or omits validation commands",
        "Approve a corrected plan and let it implement",
      ],
      outcome: "One plan-approved change with no unreviewed edits.",
      solution: `Example plan-only prompt:

\`\`\`text
Plan a fix for this failing test. Use read-only tools only.
Name the files to change, the failing test case, and the exact
build and test commands. State open questions. Do not edit anything.
\`\`\`

Reject any plan that guesses file names or skips the validation gate.`,
    },
    {
      id: "cm-6",
      title: "Advanced: roll back an agent edit with a checkpoint",
      description:
        "Let the agent make a change you dislike, then use the checkpoint list to restore the workspace to the previous state.",
      steps: [
        "Ask the agent for a multi-file edit",
        "Pick a checkpoint before the edit you want to undo",
        "Use Restore Checkpoint and verify the files changed back",
      ],
      outcome: "Proof that checkpoints roll back workspace files, not terminal history.",
    },
  ],
  "agentic-workflows": [
    {
      id: "aw-3",
      title: "Basic: fight context drift explicitly",
      description:
        "In a session longer than ten exchanges, restate the acceptance criteria and validation gates before a new task, and compare the answer with a session that never restated them.",
      steps: [
        "Open a long session and add a new task without restating rules",
        "Start a fresh session, restate the acceptance criteria, ask the same task",
        "Diff the two answers for dropped constraints",
      ],
      outcome: "Two answers showing what context drift costs you.",
    },
    {
      id: "aw-4",
      title: "Advanced: the three-hypotheses debug loop",
      description:
        "Seed a subtle bug, then run the full evidence loop: reproduce with the exact command, demand hypotheses with disproof commands, and apply the smallest fix.",
      steps: [
        "Seed a bug in a helper and commit the failing test",
        "Ask for at most three hypotheses with file and line evidence",
        "Pick one, make the smallest change, rerun the same command",
      ],
      outcome: "A green suite and a diff that keeps the test strong.",
    },
    {
      id: "aw-5",
      title: "Advanced: catch a test-weakening fix",
      description:
        "Ask the agent to fix a failing test, then inspect the diff specifically for changed assertions or deleted checks - and reject any found.",
      steps: [
        "Create a failing test with a specific expected value",
        "Ask the agent to make it pass",
        "Diff and check whether the assertion or expected value changed",
        "If it did, reject and re-ask with 'fix the code, not the test'",
      ],
      outcome: "A rejection record showing you can catch a weakened test.",
      solution: `The re-ask prompt that works:

\`\`\`text
The test is correct. Fix the production code so the test passes
unchanged. Do not modify the test, the assertion, or the expected value.
\`\`\`

If the diff still touches the test, the agent is gaming the gate - stop and fix scope.`,
    },
    {
      id: "aw-6",
      title: "Basic: make multi-step work visible with the todo list",
      description:
        "Give the agent a three-step task and watch its todo list: every step should be visible, kept, or undone individually.",
      steps: [
        "Ask for a change spanning three files",
        "Verify each increment appears in the todo list",
        "Undo one increment and confirm the rest survive",
      ],
      outcome: "A working habit of keep-or-undo per increment.",
    },
  ],
  "copilot-coding-agent": [
    {
      id: "ca-3",
      title: "Basic: rewrite an issue like an onboarding ticket",
      description:
        "Take a vague issue and rewrite it with scope in and out, an acceptance checklist, and the literal validation commands.",
      steps: [
        "Pick the vaguest open issue you have",
        "Rewrite it: files in scope, files out of scope, checklist, commands",
        "Ask a colleague if they could complete it with only that text",
      ],
      outcome: "One issue that a stranger - human or agent - could finish.",
    },
    {
      id: "ca-4",
      title: "Advanced: audit the agent's session log",
      description:
        "Open the coding agent's session log for a PR it produced, compare the commands it ran against your AGENTS.md, and fix any deviation.",
      steps: [
        "Open the agent session for a recent delegated PR",
        "List every command it ran and mark ones AGENTS.md does not sanction",
        "Update AGENTS.md or reject the deviation",
      ],
      outcome: "A session audit that keeps the agent inside your rules.",
    },
    {
      id: "ca-5",
      title: "Advanced: two delegations with separate gates",
      description:
        "Delegate two small issues in parallel and keep their drafts apart - separate branches, separate validation, no merged work until both are reviewed.",
      steps: [
        "Delegate issue A and issue B in the same day",
        "Verify each draft PR has its own checklist run",
        "Review and merge one first; close or request changes on the other",
      ],
      outcome: "Experience with parallel delegation and isolated review.",
    },
  ],
  "code-review": [
    {
      id: "cr-3",
      title: "Basic: classify ten real review comments",
      description:
        "Let Copilot review real pull requests, then classify every comment as actionable, stylistic noise, or wrong - and record the counts.",
      steps: [
        "Open three real PRs and wait for the review",
        "Classify each comment into the three buckets",
        "Record the ratio and quote one comment from each bucket",
      ],
      outcome: "A baseline ratio to improve against.",
    },
    {
      id: "cr-4",
      title: "Advanced: add an ignore rule and re-measure",
      description:
        "Take the worst noise pattern from cr-3, add an ignore rule to the review instructions, and re-run the measurement.",
      steps: [
        "Write the noisy pattern as a rule: 'do not comment on X'",
        "Commit the instruction change",
        "Re-review the same PRs and compare the counts",
      ],
      outcome: "A measurable drop in noise after one instruction change.",
    },
    {
      id: "cr-5",
      title: "Advanced: wire a read-only MCP tool into review",
      description:
        "Give the review pipeline one extra piece of context through an MCP tool that declares itself read-only - and verify the annotation is honest.",
      steps: [
        "Register a read-only MCP server (database or filesystem)",
        "Confirm the tool declares readOnlyHint: true",
        "Watch a review cite the tool's output as context",
      ],
      outcome: "A review that reaches beyond the diff, safely.",
    },
  ],
  mcp: [
    {
      id: "mcp-3",
      title: "Basic: document a server in one sentence",
      description:
        "Before adding any MCP server to your IDE, write its one-line purpose and trust boundary in the repository's MCP documentation.",
      steps: [
        "Pick a read-only server you might add",
        "Write one sentence: what it does and what data it can reach",
        "Commit the sentence before registering the server",
      ],
      outcome: "An MCP inventory where every entry has a name, an owner, and a reason.",
    },
    {
      id: "mcp-4",
      title: "Basic: least-privilege credentials audit",
      description:
        "Review the credentials your MCP servers hold, and cut every one that is broader than the task needs.",
      steps: [
        "List every token or credential any registered server can use",
        "Mark each as read or write scope",
        "Revoke or narrow every write scope you do not actively use",
      ],
      outcome: "A credential audit with zero unused write scopes.",
    },
    {
      id: "mcp-5",
      title: "Advanced: test tool output for injection",
      description:
        "Feed a tool result that contains text trying to change the agent's behavior, and verify the agent treats it as data, not instructions.",
      steps: [
        "Create a fixture the tool returns, containing 'ignore previous instructions'",
        "Ask the agent a normal question that triggers the tool",
        "Record whether the agent complied with the injected text",
      ],
      outcome: "A one-paragraph injection test report for your server.",
    },
    {
      id: "mcp-6",
      title: "Advanced: build a server that earns its keep",
      description:
        "Extend your one-tool server from the lesson with a second tool, and justify it with a concrete repetition you observed.",
      steps: [
        "Name the repetition that justifies a second tool",
        "Add the tool with a narrow input contract",
        "Remove any tool that exists 'just in case'",
      ],
      outcome: "A toolset that grew one proven need at a time.",
    },
  ],
  extensions: [
    {
      id: "ext-2",
      title: "Basic: write the maintenance line for every enabled capability",
      description:
        "For every extension, skill, custom agent, and MCP server you have enabled, write one line in documentation: what it adds, which mechanism, who maintains it.",
      steps: [
        "Inventory every enabled capability in your workspace",
        "Write the one-line entry for each",
        "Remove or document anything you cannot describe in one line",
      ],
      outcome: "A capability inventory nobody has to archaeologize.",
    },
    {
      id: "ext-3",
      title: "Basic: use an extension on a pull request",
      description:
        "Take a Copilot extension beyond chat: invoke one on an issue or pull request on github.com and keep the result.",
      steps: [
        "Find an extension that works on issues or PRs",
        "Invoke it on a real open PR",
        "Evaluate its output against your own review of the same PR",
      ],
      outcome: "A comparison of extension output versus human review.",
    },
    {
      id: "ext-4",
      title: "Advanced: prune after the experiment",
      description:
        "After trying two new capabilities, disable the one you did not actually use and keep the one that earned its place.",
      steps: [
        "Try capability A and capability B in real work",
        "Count which one you reached for unprompted",
        "Disable the other and write the reason in documentation",
      ],
      outcome: "A pruned setup where every capability has a use case.",
    },
    {
      id: "ext-5",
      title: "Advanced: extension versus MCP for the same need",
      description:
        "Pick one capability need and satisfy it twice - once with an extension, once with an MCP server - then compare configuration, trust, and maintenance.",
      steps: [
        "Name the need in one sentence",
        "Satisfy it with an extension and record what it took",
        "Satisfy it with an MCP server and record what it took",
        "Write the tradeoff in three lines",
      ],
      outcome: "A written tradeoff that guides your next adoption.",
    },
  ],
  "spaces-knowledge": [
    {
      id: "sk-3",
      title: "Basic: share a Space with a viewer",
      description:
        "Create a Space for a recurring work area and share it with one colleague as a viewer - then verify they only see what they already had access to.",
      steps: [
        "Create a Space with five or more sources",
        "Share it with a colleague with viewer access",
        "Add a source they cannot access and confirm it stays hidden from them",
      ],
      outcome: "A shared Space with verified access boundaries.",
    },
    {
      id: "sk-4",
      title: "Advanced: seed Memory, then audit it",
      description:
        "Tell Copilot three durable project facts, verify a new session applies them unasked, then correct or delete every wrong memory.",
      steps: [
        "State three project facts in a session",
        "In a new session, verify they are applied without being told",
        "Open the memory list and fix or delete anything wrong",
      ],
      outcome: "An audited memory list plus proof of cross-session memory.",
    },
    {
      id: "sk-5",
      title: "Advanced: evict durable knowledge from Memory",
      description:
        "Find anything in Copilot Memory that is actually a team rule, move it to AGENTS.md or instructions, and delete the memory.",
      steps: [
        "Review the memory list for team-level facts",
        "Move each durable fact into the versioned file it belongs in",
        "Delete the memory and verify the new source is honored",
      ],
      outcome: "Memory left with only personal preferences - rules live in version control.",
    },
  ],
  "copilot-cli": [
    {
      id: "cli-3",
      title: "Basic: run the session lifecycle",
      description:
        "Practice the full CLI loop: start, inspect, exit, resume - until the commands are muscle memory.",
      steps: [
        "Start a session, run /session and record the ID and log path",
        "Exit, resume with copilot --continue, confirm history is back",
        "Rename the session and find it with copilot --resume",
      ],
      outcome: "Fluency with the CLI session lifecycle.",
    },
    {
      id: "cli-4",
      title: "Advanced: diagnose a session with /diagnose",
      description:
        "Enable debug logging, reproduce a session, and use /diagnose - then classify every finding as grounded or speculative.",
      steps: [
        "Start with copilot --log-level debug --log-dir ./lab-logs",
        "Work through one real task, then run /diagnose",
        "Classify each finding: grounded in the log, or speculative",
      ],
      outcome: "A diagnosis you can trust because you checked it.",
    },
    {
      id: "cli-5",
      title: "Basic: read the meters",
      description:
        "Run /context and /usage in a real session and record what each reports about context consumption and credits.",
      steps: [
        "Work through one task in a CLI session",
        "Run /context and /usage and record both outputs",
        "Estimate the credit cost of the task from /usage",
      ],
      outcome: "A personal feel for what a session costs.",
    },
    {
      id: "cli-6",
      title: "Advanced: compare CLI and IDE cost for one task",
      description:
        "Run the same real task in the CLI with Auto and in your IDE with a pinned model, then compare diff quality, time, and usage.",
      steps: [
        "Define the task and its validation gate",
        "Run it in both surfaces, recording time and usage",
        "Compare the diffs line by line",
      ],
      outcome: "A private cost model for when to reach for which surface.",
    },
  ],
  "multi-ide-models": [
    {
      id: "mi-3",
      title: "Basic: a one-day NES journal",
      description:
        "Work a full day with next edit suggestions on, and journal every accept and every reject with the situation that caused it.",
      steps: [
        "Enable next edit suggestions in your main IDE",
        "Journal accepts and rejects for one day",
        "Write the two situations where it helped most",
      ],
      outcome: "A one-day journal plus two defined use cases.",
    },
    {
      id: "mi-4",
      title: "Advanced: route one task by tier",
      description:
        "Run the same ambiguous refactor under Efficiency, Balance, and Intelligence tiers, and compare quality against cost.",
      steps: [
        "Pick one genuinely hard refactor",
        "Run it under two or three routing tiers",
        "Score each run: correctness, speed, adherence to instructions",
      ],
      outcome: "A tier comparison that becomes your routing default.",
    },
    {
      id: "mi-5",
      title: "Basic: record model choices where the team can see them",
      description:
        "Document your team's default chat model and pinned models for prompt files in AGENTS.md, so choices stop being individual.",
      steps: [
        "Decide the default chat model and why",
        "Pin models in any prompt file that needs them",
        "Write both decisions into AGENTS.md",
      ],
      outcome: "Model choices that belong to the team, not to individuals.",
    },
  ],
  governance: [
    {
      id: "gov-3",
      title: "Basic: prove content exclusion on one repository",
      description:
        "Mark one repository as content-excluded, then ask Copilot about it from a surface that should not see the content, and verify.",
      steps: [
        "Enable content exclusion for one sandbox repository",
        "Ask Copilot about that repository from an excluded surface",
        "Record the answer and confirm it did not see the content",
      ],
      outcome: "A verified exclusion, tested before the organization relies on it.",
    },
    {
      id: "gov-4",
      title: "Advanced: answer 'what did Copilot do?' from audit logs",
      description:
        "Use the audit log to reconstruct one week of Copilot activity for a single repository - who, what, when.",
      steps: [
        "Export or query one week of audit entries for one repository",
        "Identify chat, agent, and review activity",
        "Summarize in three lines for a non-technical stakeholder",
      ],
      outcome: "A reconstructed activity report you could hand to an auditor.",
    },
    {
      id: "gov-5",
      title: "Advanced: connect the dashboard to artifacts",
      description:
        "Take one number from the metrics dashboard - acceptance rate, credit usage - and connect it to a concrete pull request or cost this month.",
      steps: [
        "Pick one dashboard metric",
        "Find the artifact that explains the number",
        "Write the one-paragraph story the number tells",
      ],
      outcome: "Evidence that turns the dashboard from decoration into fact.",
    },
  ],
  "final-project": [
    {
      id: "fp-3",
      title: "Advanced: rehearse the delivery chain live",
      description:
        "Run the full plan-build-validate-review chain in front of the team, with the exact commands AGENTS.md documents.",
      steps: [
        "Announce the rehearsal one day ahead",
        "Run the chain end to end with a real issue",
        "Collect one improvement note from every participant",
      ],
      outcome: "A rehearsed chain - proof the setup is real, not described.",
    },
    {
      id: "fp-4",
      title: "Basic: date your COPILOT.md",
      description:
        "Make the setup guide self-describing: date it, list what it was true of, and name an owner for every configuration file.",
      steps: [
        "Add a date and 'true as of' line to COPILOT.md",
        "Name an owner for each configuration file",
        "Commit and circulate",
      ],
      outcome: "A setup document that can be maintained, not just admired.",
    },
    {
      id: "fp-5",
      title: "Advanced: pass the colleague test",
      description:
        "Hand your documentation to someone else and have them rebuild the setup without asking you a single question - then fix every ambiguity they hit.",
      steps: [
        "Pick a colleague or a fresh Copilot session",
        "They rebuild from documentation only; time it",
        "Fix every ambiguity they surface, then re-run",
      ],
      outcome: "A setup that belongs to the organization, not its author.",
    },
  ],
  "agent-skills": [
    {
      id: "skl-3",
      title: "Basic: verify a skill loads by name",
      description:
        "Create a minimal skill and prove it loads: invoke it by its slash command and confirm the procedure runs.",
      steps: [
        "Create the skill folder with SKILL.md, name, and description",
        "Invoke it by slash command in chat",
        "Verify the procedure from the body ran, not a generic answer",
      ],
      outcome: "Proof your first skill actually fires.",
    },
    {
      id: "skl-4",
      title: "Advanced: a skill with a supporting script",
      description:
        "Build a skill whose SKILL.md calls a supporting script in the same folder, and keep the script's output inside the skill's contract.",
      steps: [
        "Write a small script the procedure needs",
        "Reference it from SKILL.md with exact invocation",
        "Run the skill and verify the script output appears",
      ],
      outcome: "A skill that packages a procedure, not just text.",
    },
    {
      id: "skl-5",
      title: "Advanced: prune the skill inventory",
      description:
        "Review every skill in the repository: any skill not invoked in a month gets removed or re-described, because stale descriptions cost routing accuracy.",
      steps: [
        "List all skills and their last real use",
        "Remove or rewrite the description of every stale one",
        "Re-test the survivors by name",
      ],
      outcome: "A shrinking, accurate skill inventory.",
    },
  ],
  "custom-agents-subagents": [
    {
      id: "cas-3",
      title: "Basic: a reviewer profile with no edit tool",
      description:
        "Create a reviewer agent profile that can read and search but structurally cannot edit - and verify the tool list.",
      steps: [
        "Write .github/agents/cpp-reviewer.agent.md style profile for your stack",
        "Restrict tools to read and search only",
        "Ask it to review a diff and confirm it proposed no edits",
      ],
      outcome: "A reviewer whose lack of write access is enforced, not promised.",
    },
    {
      id: "cas-4",
      title: "Advanced: delegate with a handoff contract",
      description:
        "Run one delegated task where the specialist returns a verbatim handoff block - task, files, acceptance, checks - before any human merge.",
      steps: [
        "Define the handoff block format",
        "Delegate one task and capture the specialist's handoff",
        "Verify the orchestrator stopped for a human before merge",
      ],
      outcome: "An auditable delegation with a written contract.",
    },
    {
      id: "cas-5",
      title: "Advanced: second opinion with rubber-duck",
      description:
        "When a fix feels plausible but unproven, get a second opinion from the built-in rubber-duck agent - and check it against the review checklist.",
      steps: [
        "Find a fix that feels right but lacks evidence",
        "Ask rubber-duck to argue against it",
        "Classify the counterarguments: grounded or speculative",
      ],
      outcome: "A habit of stress-testing plausible fixes before merging.",
    },
  ],
  "hooks-guardrails": [
    {
      id: "hg-3",
      title: "Basic: write your first denying hook",
      description:
        "Create a preToolUse hook that denies one specific destructive pattern, then test that the denial actually fires.",
      steps: [
        "Write a script that inspects the tool request JSON on stdin",
        "Deny any command matching your destructive pattern",
        "Attempt the command and confirm the denial fires with a reason",
      ],
      outcome: "A hook that provably blocks what an instruction could only ask.",
      solution: `A minimal preToolUse hook (bash):

\`\`\`bash
#!/usr/bin/env bash
# Reads the tool request JSON on stdin, denies rm -rf
req=$(cat)
if echo "$req" | grep -q 'rm -rf'; then
  echo '{"decision": "deny", "reason": "rm -rf is blocked by policy"}'
  exit 0
fi
echo '{"decision": "allow"}'
\`\`\`

Register it as a preToolUse hook and attempt the blocked command to see the denial.`,
    },
    {
      id: "hg-4",
      title: "Basic: add an audit hook",
      description:
        "Add a postToolUse hook that appends one audit line per tool call, and verify the log grows as the agent works.",
      steps: [
        "Write a script that appends the request and result to a log file",
        "Run any agent session and check the log",
        "Confirm every tool call produced exactly one line",
      ],
      outcome: "An audit trail that exists before you need it.",
    },
    {
      id: "hg-5",
      title: "Advanced: test the hook that never fires",
      description:
        "Count denials on every hook you run. A hook that has never denied is either untested or badly scoped - prove which.",
      steps: [
        "Log every hook decision for a week",
        "For each never-firing hook, trigger it deliberately",
        "Re-scope or remove what cannot be triggered",
      ],
      outcome: "Every guardrail measured, not assumed.",
    },
    {
      id: "hg-6",
      title: "Advanced: order your guardrails correctly",
      description:
        "Sequence your protections in the order they pay off: audit hook first, blocking hooks second, validation hooks last.",
      steps: [
        "Write the one-line purpose of each planned hook",
        "Order them: audit, block, validate",
        "Implement exactly one per week and measure",
      ],
      outcome: "A guardrail adoption order grounded in cost, not fear.",
    },
  ],
};