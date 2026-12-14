export interface Task {
  id: string;
  title: string;
  description: string;
  steps: string[];
  outcome: string;
  solution?: string;
  /** Optional k8s-course fields (rendered when present). */
  scenario?: string[];
  explanation?: string[];
  prerequisites?: string;
  hint?: string;
}

export interface ContentBlock {
  type: "text" | "list" | "ordered" | "code" | "callout" | "table" | "mermaid" | "tabs";
  text?: string;
  items?: string[];
  code?: string;
  lang?: string;
  calloutKind?: "info" | "warn" | "success";
  headers?: string[];
  rows?: string[][];
  tabs?: { label: string; code: string; lang?: string }[];
}

export interface Lesson {
  slug: string;
  num: number;
  title: string;
  summary: string;
  goals: string[];
  level: "Beginner" | "Intermediate" | "Advanced" | "מתחילים" | "בינוני" | "מתקדם";
  tools: string;
  sections: { title: string; blocks: ContentBlock[] }[];
  tasks: Task[];
}

export const lessons: Lesson[] = [
  {
    slug: "custom-instructions",
    num: 1,
    title: "Custom Instructions: Teaching Copilot Your Rules",
    summary:
      "The foundation of everything else: repository-wide and path-specific instruction files that shape every Copilot interaction.",
    goals: [
      "Create a repository-wide .github/copilot-instructions.md",
      "Add path-specific instruction files with applyTo frontmatter",
      "Understand how instructions interact with prompts and chat modes",
      "Keep instructions short, concrete and verifiable",
    ],
    level: "Beginner",
    tools: "VS Code + GitHub Copilot",
    sections: [
      {
        title: "What are custom instructions?",
        blocks: [
          {
            type: "text",
            text: "Custom instructions are natural-language rules that Copilot reads before answering or generating code. A repository-wide instructions file applies to every chat request in the repo; path-specific instruction files are injected only when the conversation touches matching files. This is the single highest-leverage setting in Copilot: it turns a generic assistant into one that knows your standards.",
          },
          {
            type: "list",
            items: [
              ".github/copilot-instructions.md - always-on, repository-wide rules",
              ".github/instructions/*.instructions.md - scoped rules via the applyTo glob in frontmatter",
              "AGENTS.md - a cross-tool convention (recognized by Copilot coding agent and many other agents)",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Good instructions are short, concrete and verifiable: 'Use zod for validation in /api/**' beats 'write good code'.",
          },
        ],
      },
      {
        title: "The anatomy of a scoped instructions file",
        blocks: [
          {
            type: "code",
            lang: "markdown",
            code: `---
applyTo: "**/*.ts"
---
- Use TypeScript strict mode; never use \`any\`.
- Prefer named exports over default exports.
- Every exported function needs JSDoc with a @throws tag.`,
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Instructions consume context window space. A 400-line instructions file pushes real context out. Aim for under 90 lines total and prune regularly.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "ci-1",
        title: "Create a repository-wide instruction file",
        description:
          "Add .github/copilot-instructions.md to your main project with at least five rules your team actually follows.",
        steps: [
          "Open your repository in VS Code with Copilot enabled",
          "Create the file .github/copilot-instructions.md",
          "Write 5 rules: naming, error handling, testing, folder layout, and one project-specific rule",
          "Commit and push the file",
        ],
        outcome:
          "A committed copilot-instructions.md that every Copilot Chat request in the repo will read.",
      },
      {
        id: "ci-2",
        title: "Add a path-scoped instruction file",
        description:
          "Create an instructions file that only applies to API routes, and confirm scoping works.",
        steps: [
          "Create .github/instructions/api.instructions.md",
          "Add frontmatter with applyTo targeting your API folder glob",
          "Add a rule such as 'All endpoints must return a consistent { ok, data, error } envelope'",
          "Ask Copilot Chat to generate an endpoint and observe the rule being applied",
        ],
        outcome:
          "A scoped instruction file plus evidence that generated API code follows the envelope rule.",
      },
      {
        id: "ci-3",
        title: "Prove the rules change behavior",
        description:
          "Run a before/after experiment showing Copilot's output differs when the instruction is present vs removed.",
        steps: [
          "Ask the same prompt with the instruction file absent and capture the answer",
          "Re-enable the instruction and repeat the exact same prompt",
          "Diff the two responses and note which rules changed the output",
        ],
        outcome:
          "A short write-up with the two prompts and the observed behavioral difference.",
      },
    ],
  },
  {
    slug: "prompt-files",
    num: 2,
    title: "Prompt Files: Reusable Prompts as Code",
    summary:
      "Turn your best prompts into versioned, parameterized .prompt.md files with modes and phases that anyone on the team can invoke.",
    goals: [
      "Create reusable prompt files under .github/prompts",
      "Use frontmatter (description, agent, optional model and tools) to control how a prompt runs",
      "Chain prompts into multi-step workflows",
      "Invoke prompt files from VS Code chat",
    ],
    level: "Intermediate",
    tools: "VS Code + GitHub Copilot",
    sections: [
      {
        title: "From throwaway prompts to prompt assets",
        blocks: [
          {
            type: "text",
            text: "Prompt files are Markdown files that capture a prompt once and let the whole team reuse it. They live in .github/prompts, support frontmatter configuration, and can be loaded into chat as slash commands. Review them like code: versioned, reviewed, and refactored.",
          },
          {
            type: "table",
            headers: ["Frontmatter", "Values", "Effect"],
            rows: [
              ["description", "Short text", "What the prompt does - shown when invoked with /"],
              ["agent", "e.g. agent", "Which chat mode the prompt opens in"],
              ["model", "optional, e.g. Claude Sonnet 4.5", "Which model executes the prompt"],
              ["tools", "optional tool list", "Which tools the agent may use"],
            ],
          },
        ],
      },
      {
        title: "A prompt file template",
        blocks: [
          {
            type: "code",
            lang: "markdown",
            code: `---
description: Refactor selected code with a verification loop
agent: agent
tools: ['codebase', 'editFiles']
---
# Refactor target
Refactor the selected code to reduce cyclomatic complexity.

## Rules
- Keep all public signatures unchanged
- Extract helper functions with tests
- Do not change behavior; run tests after each step`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "pf-1",
        title: "Write your first prompt file",
        description:
          "Capture a prompt you use often as a reusable .prompt.md file in the repository.",
        steps: [
          "Create .github/prompts/refactor.prompt.md",
          "Set mode in the frontmatter and add at least three explicit rules",
          "Invoke it from Copilot Chat as a slash command",
        ],
        outcome: "A committed prompt file that runs in agent mode from chat.",
      },
      {
        id: "pf-2",
        title: "Build a multi-phase spec workflow",
        description:
          "Model a plan → implement → test workflow as separate prompt files and chain them manually.",
        steps: [
          "Create spec-plan.prompt.md, spec-impl.prompt.md and spec-test.prompt.md",
          "Each phase must read the previous phase's artifact (a plan file, then an implementation)",
          "Run all three phases on one small feature end to end",
        ],
        outcome:
          "Three phase prompt files plus one feature implemented through the full workflow.",
      },
    ],
  },
  {
    slug: "chat-modes",
    num: 3,
    title: "Copilot Chat: Modes, Permissions, Slash Commands & Inline Chat",
    summary:
      "Master the current chat modes (Ask, Edit, Plan and Agent, plus Autopilot), permission levels, built-in slash commands, and inline chat where you work.",
    goals: [
      "Choose the right mode and permission level for a task",
      "Use built-in slash commands fluently",
      "Apply inline chat edits directly in the editor",
      "Control which tools and contexts the model receives",
    ],
    level: "Beginner",
    tools: "VS Code + GitHub Copilot",
    sections: [
      {
        title: "Modes and permissions: two separate selectors",
        blocks: [
          {
            type: "text",
            text: "The chat input has two independent selectors. Your administrator may hide some options. Modes decide how Copilot works; permissions decide which actions need your approval.",
          },
          {
            type: "list",
            items: [
              "Ask - answers and explains; the default for questions",
              "Edit (deprecated) - applies direct edits without the agent loop",
              "Agent - chooses files, edits, and runs commands across turns",
              "Plan - read-only research that drafts a plan before any edits",
              "Autopilot - keeps working autonomously within your permission level",
            ],
          },
          {
            type: "table",
            headers: ["Mode", "What it does", "Writes files?"],
            rows: [
              ["Ask (formerly Chat)", "Step-by-step collaboration while you steer and review", "No, answers and explains"],
              ["Edit (deprecated)", "Applies direct edits to files without the agent loop", "Yes - direct edits"],
              ["Plan", "Researches with read-only tools and drafts a plan before any edits", "No - until you approve the plan"],
              ["Agent", "Chooses files, edits, and runs commands across turns", "Yes, iterative"],
              ["Autopilot", "Keeps working autonomously within your permission level", "Yes, autonomous"],
            ],
          },
          {
            type: "table",
            headers: ["Permissions", "What it means"],
            rows: [
              ["Manual (default)", "You review actions that were not pre-approved"],
              ["Assisted", "A model decides which actions need your review - it can make mistakes"],
              ["Allow all", "Skips ordinary confirmations, including destructive ones; does not override org policy"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Autopilot is a mode, not a permission level.\nFor labs and production work, start with Ask or Plan mode and Manual permissions; Autopilot with Allow all needs an explicit decision and a human check.",
          },
          {
            type: "list",
            items: [
              "/plan - research the task and propose a plan before implementation",
              "/explain - explain the selected code",
              "/fix - propose a fix for a selection or error",
              "/tests - generate tests for the selection",
              "/doc - write documentation for code",
              "/optimize - suggest performance improvements",
              "/compact - summarize earlier conversation context",
              "/clear - archive the chat and start a new one",
              "/fork - copy the conversation to explore an alternative approach",
              "/troubleshoot - analyze session events and loaded customizations",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Inline chat (Ctrl/Cmd+I) brings the same capabilities into the editor without leaving your file - ideal for small, local changes.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cm-1",
        title: "Slash command sprint",
        description:
          "Complete a real maintenance task using only built-in slash commands.",
        steps: [
          "Pick an obscure module in your codebase",
          "Use /explain to build a mental model, capture your questions",
          "Use /tests to raise its test coverage above its current level",
          "Use /fix on a known small bug you have on your list",
        ],
        outcome: "Higher coverage on one module plus one fixed bug, all via slash commands.",
      },
      {
        id: "cm-2",
        title: "Inline chat vs. agent chat",
        description:
          "Solve the same small change with inline chat and with agent mode, then compare the experience.",
        steps: [
          "Make a 3-file change with inline chat (Cmd/Ctrl+I) in each file",
          "Repeat the same change in agent mode",
          "Note where each approach excels (speed, reviewability, scope)",
        ],
        outcome: "A short comparison note (3-5 bullet points) of the two workflows.",
      },
    ],
  },
  {
    slug: "agentic-workflows",
    num: 4,
    title: "Agentic Workflows: Multi-File Edits & Evidence Loops",
    summary:
      "Drive the agent with verification loops: failing tests, builds and lint rules that let Copilot check its own work.",
    goals: [
      "Give the agent a self-verification loop (tests/build/lint)",
      "Run multi-file refactors with an explicit plan review",
      "Fix bugs from failing tests rather than explanations",
      "Know when to stop the agent and take over",
    ],
    level: "Intermediate",
    tools: "VS Code + GitHub Copilot (agent mode)",
    sections: [
      {
        title: "An agent without a test is a suggestion machine",
        blocks: [
          {
            type: "text",
            text: "Agent mode iterates: propose → edit → run → observe → correct. The 'run' step is what separates an agent from autocomplete. Always provide a way for the agent to verify itself - a failing test, a build command, a lint rule. Start in Plan mode when the task is ambiguous or spans several files; reject a plan that guesses, omits the failing test, or omits validation commands.",
          },
          {
            type: "ordered",
            items: [
              "Write or identify a failing verification (test, build, lint)",
              "Describe the desired end state, not the steps",
              "Review the agent's plan before edits are applied",
              "Let it iterate until verification passes",
              "Read the final diff yourself - trust but verify",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "If the agent starts weakening or deleting the test you wrote for it, stop. A passing suite it manufactured is not a green suite.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "aw-1",
        title: "Evidence-driven bug fixing",
        description:
          "Break something deliberately, then have the agent find and fix it using a failing test - not your explanation.",
        steps: [
          "Introduce a subtle bug in a utility function and write a test that fails",
          "Commit the failing test",
          "In agent mode, ask Copilot to make the failing test pass",
          "Review the diff, run the suite, and reject any change that weakens the test",
        ],
        outcome: "Green test suite and a diff where the test stayed stronger than before.",
      },
      {
        id: "aw-2",
        title: "Multi-file refactor in agent mode",
        description:
          "Perform a cross-cutting rename or extraction that touches at least four files.",
        steps: [
          "Pick a symbol or pattern used in 4+ files",
          "Instruct the agent with explicit verification (build + tests)",
          "Compare the agent's plan before accepting edits",
        ],
        outcome: "A multi-file change with a clean build and passing tests.",
      },
    ],
  },
  {
    slug: "copilot-coding-agent",
    num: 5,
    title: "The Copilot Coding Agent: Delegating Issues",
    summary:
      "Assign issues to Copilot and get reviewed draft pull requests - using AGENTS.md, acceptance criteria and custom agents.",
    goals: [
      "Assign an issue to Copilot and review the resulting draft PR",
      "Guide the agent with AGENTS.md and task-list acceptance criteria",
      "Use custom agent files to specialize behavior",
      "Iterate with the agent on PR review comments",
    ],
    level: "Advanced",
    tools: "GitHub + Copilot coding agent",
    sections: [
      {
        title: "From chat to delegated work",
        blocks: [
          {
            type: "text",
            text: "The Copilot coding agent runs in the cloud: it clones your repo, installs dependencies, implements an issue in a sandboxed environment, runs your tests, and opens a draft pull request. Your job shifts from typing code to writing precise tasks and reviewing results.",
          },
          {
            type: "ordered",
            items: [
              "Write an issue with explicit acceptance criteria (a checklist Copilot can self-verify)",
              "Assign the issue to copilot",
              "Copilot opens a draft PR and pushes commits as it works",
              "Respond to your review comments in the PR thread and let it iterate",
              "Request changes, approve, merge",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Issues that produce good agent PRs have: clear scope, reproduction steps or examples, and testable acceptance criteria. Vague issues produce vague PRs.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "ca-1",
        title: "Delegate an issue to Copilot",
        description:
          "Take a real backlog issue, rewrite it for an agent, and get a draft PR from Copilot.",
        steps: [
          "Choose a small, well-scoped issue (bug fix or tiny feature)",
          "Rewrite it with acceptance criteria as a markdown checklist",
          "Assign the issue to copilot and wait for the draft PR",
          "Review the PR like you would a junior developer's: run it, read the diff",
        ],
        outcome: "A Copilot draft PR whose diff you can justify approving or rejecting.",
      },
      {
        id: "ca-2",
        title: "Steer with AGENTS.md",
        description:
          "Add an AGENTS.md file with build/test commands and conventions, then confirm the agent follows them.",
        steps: [
          "Create AGENTS.md at the repo root: how to build, how to test, code style rules",
          "Delegate a second issue that requires running the test suite",
          "Check the agent's session log to confirm it used your commands",
        ],
        outcome: "An AGENTS.md file plus a PR where the agent's commands match your documented ones.",
      },
    ],
  },
  {
    slug: "code-review",
    num: 6,
    title: "Copilot Code Review as a Quality Gate",
    summary:
      "Make Copilot review your pull requests with your team's standards - and measure the signal-to-noise of its comments.",
    goals: [
      "Enable AI-assisted code review on pull requests",
      "Tune review behavior with instruction files",
      "Suppress noise with explicit ignore rules",
      "Measure review signal-to-noise and iterate",
    ],
    level: "Intermediate",
    tools: "GitHub + Copilot code review",
    sections: [
      {
        title: "Reviews that know your standards",
        blocks: [
          {
            type: "text",
            text: "Copilot can act as a first-pass reviewer on every pull request. With instruction files, the review stops being generic ('consider adding comments') and starts enforcing your actual conventions.",
          },
          {
            type: "list",
            items: [
              "Always-review rules: security-sensitive patterns, missing tests, breaking API changes",
              "Style rules: what to flag and what to ignore",
              "Suppression rules: generated files, lockfiles, vendored code",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cr-1",
        title: "Configure review instructions",
        description:
          "Add review-specific instructions so Copilot's PR comments match your team's standards.",
        steps: [
          "Create an instructions file for code review with 5 concrete rules",
          "Open a PR that intentionally violates two of the rules",
          "Confirm Copilot flags both violations in review",
        ],
        outcome: "A PR where Copilot's review catches the planted violations.",
      },
      {
        id: "cr-2",
        title: "Measure review signal-to-noise",
        description:
          "Collect 10 Copilot review comments across your repo and classify them.",
        steps: [
          "Let Copilot review several real PRs",
          "Classify every comment: useful / correct-but-noise / wrong",
          "Add one new suppression or tuning rule based on the worst noise pattern",
        ],
        outcome: "A short metrics report plus an updated review instruction file.",
      },
    ],
  },
  {
    slug: "mcp",
    num: 7,
    title: "MCP Servers: Extending Copilot with Tools",
    summary:
      "Connect external systems to Copilot Chat with the Model Context Protocol - from a read-only server to your own custom tool.",
    goals: [
      "Understand MCP client/host/server roles",
      "Configure an MCP server in VS Code for Copilot",
      "Write a minimal custom MCP server: a simple calculator",
      "Test and debug a custom server with the MCP Inspector",
      "Understand the security posture of tool access",
    ],
    level: "Advanced",
    tools: "VS Code + any MCP server",
    sections: [
      {
        title: "MCP in one picture",
        blocks: [
          {
            type: "text",
            text: "MCP is a protocol that lets an AI host (like Copilot Chat) call tools exposed by a server. The server enforces its own permissions; the model only decides when to call a tool. Typical uses: querying your database schema, fetching docs, opening issues, or calling internal APIs.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Only install MCP servers you trust, and prefer read-only tools at first. Every tool is a capability the model can invoke on your behalf.",
          },
        ],
      },
      {
        title: "Minimal server configuration",
        blocks: [
          {
            type: "code",
            lang: "json",
            code: `{
  "servers": {
    "my-readonly-db": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sqlite", "--db", "./data/app.db"]
    }
  }
}`,
          },
        ],
      },
      {
        title: "Build your own MCP: a simple calculator",
        blocks: [
          {
            type: "text",
            text: "The fastest way to understand MCP is to write a server yourself. Here is a complete calculator MCP server in TypeScript: it exposes four tools (add, subtract, multiply, divide) over stdio using the official MCP SDK. Start by scaffolding the project:",
          },
          {
            type: "code",
            lang: "bash",
            code: `mkdir calculator-mcp && cd calculator-mcp
npm init -y
npm install @modelcontextprotocol/sdk zod
npm install -D typescript @types/node tsx`,
          },
          {
            type: "text",
            text: "Create src/index.ts. Each tool declares a name, a description, and a Zod input schema - the schema is what the AI host sees when it decides when to call the tool:",
          },
          {
            type: "code",
            lang: "typescript",
            code: `import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "calculator", version: "1.0.0" });

// Every tool returns text content
const result = (value: string) => ({
  content: [{ type: "text" as const, text: value }],
});

server.registerTool(
  "add",
  {
    title: "Add",
    description: "Add two numbers",
    inputSchema: { a: z.number(), b: z.number() },
    annotations: { readOnlyHint: true },
  },
  async ({ a, b }) => result(String(a + b)),
);

server.registerTool(
  "subtract",
  {
    title: "Subtract",
    description: "Subtract b from a",
    inputSchema: { a: z.number(), b: z.number() },
    annotations: { readOnlyHint: true },
  },
  async ({ a, b }) => result(String(a - b)),
);

server.registerTool(
  "multiply",
  {
    title: "Multiply",
    description: "Multiply two numbers",
    inputSchema: { a: z.number(), b: z.number() },
    annotations: { readOnlyHint: true },
  },
  async ({ a, b }) => result(String(a * b)),
);

server.registerTool(
  "divide",
  {
    title: "Divide",
    description: "Divide a by b",
    inputSchema: { a: z.number(), b: z.number() },
    annotations: { readOnlyHint: true },
  },
  async ({ a, b }) =>
    b === 0
      ? result("Error: cannot divide by zero")
      : result(String(a / b)),
);

// stdio transport: the server speaks JSON-RPC over stdin/stdout
const transport = new StdioServerTransport();
await server.connect(transport);`,
          },
          {
            type: "text",
            text: "Now register the server in your VS Code workspace. Create .vscode/mcp.json so Copilot Chat can reach it:",
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "servers": {
    "calculator": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "tsx", "src/index.ts"]
    }
  }
}`,
          },
          {
            type: "text",
            text: "With the workspace open, Copilot Chat lists the four tools automatically. Ask it: \"What is 42 multiplied by 17?\" and watch it call the multiply tool with a=42, b=17.",
          },
        ],
      },
      {
        title: "Debug it with the MCP Inspector",
        blocks: [
          {
            type: "text",
            text: "The MCP Inspector is the official developer tool for MCP servers: a browser-based UI that runs a proxy between client and server. You can list tools, inspect their schemas, and call them directly - no AI host required. That makes it the fastest way to debug a server you just wrote. There is nothing to install; run it with npx:",
          },
          {
            type: "code",
            lang: "bash",
            code: `npx @modelcontextprotocol/inspector`,
          },
          {
            type: "ordered",
            items: [
              "Run the command from your calculator-mcp folder. The terminal prints a URL - open it (by default http://localhost:6274).",
              "In the Inspector UI, set Transport Type to STDIO.",
              "Set Command to npx and Arguments to -y tsx src/index.ts - the same command from your mcp.json.",
              "Click Connect. The Inspector performs the MCP handshake and lists your four calculator tools.",
              "Select the add tool, fill in a=2 and b=3, and click Run Tool. The response should be 5.",
              "Try divide with b=0 to confirm your error handling works through the protocol.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "The Inspector runs the server with your local user permissions and exposes it in a web UI. It is a development tool only - never expose an Inspector instance in production.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "If a tool never appears in the Inspector, check the command path and that the server writes only protocol traffic to stdout. Debug logs must go to stderr - anything printed to stdout corrupts the JSON-RPC stream.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "mcp-1",
        title: "Consume an off-the-shelf MCP server",
        description:
          "Add a read-only MCP server to VS Code and use it from Copilot Chat.",
        steps: [
          "Pick a read-only server (e.g. a SQLite or filesystem server)",
          "Register it in your VS Code MCP configuration",
          "Ask Copilot a question that only the tool can answer (live data, not code)",
        ],
        outcome: "A chat answer that demonstrably came from the MCP tool, not from model memory.",
      },
      {
        id: "mcp-2",
        title: "Build a calculator MCP server",
        description:
          "Write a tiny calculator MCP server, verify it with the MCP Inspector, and call it from Copilot Chat.",
        steps: [
          "Scaffold the calculator server from the lesson with the MCP SDK (TypeScript or Python)",
          "Verify the tools in the MCP Inspector (npx @modelcontextprotocol/inspector): test add, then divide with b=0",
          "Register it in .vscode/mcp.json and ask Copilot Chat a calculation question that only the tool can answer",
        ],
        outcome: "A working calculator MCP server verified in the MCP Inspector and callable from Copilot Chat.",
      },
    ],
  },
  {
    slug: "extensions",
    num: 8,
    title: "Copilot Extensions: Skills Inside Copilot Chat",
    summary:
      "Bring third-party services - and your own - into Copilot Chat as invocable skills with @-mentions.",
    goals: [
      "Enable and invoke Copilot Extensions from chat",
      "Understand how extensions differ from MCP servers",
      "Compose an extension with slash commands into a workflow",
    ],
    level: "Intermediate",
    tools: "GitHub Copilot Chat (VS Code or github.com)",
    sections: [
      {
        title: "Skills on demand",
        blocks: [
          {
            type: "text",
            text: "Copilot Extensions add 'skills' to chat: capabilities provided by services such as Microsoft Learn docs, Kubernetes diagnostics, or Stripe. In VS Code you invoke them with @-mentions; in github.com chat they can act on issues and PRs.",
          },
          {
            type: "table",
            headers: ["Mechanism", "What it adds", "Who provides it"],
            rows: [
              ["MCP server", "Generic tools any host can call", "You or your vendor"],
              ["Copilot Extension", "Curated skills wired into Copilot Chat", "GitHub / service vendors"],
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "ext-1",
        title: "Use two extensions in one workflow",
        description:
          "Invoke Copilot Extensions with @-mentions and combine them in a single task.",
        steps: [
          "Enable two extensions in your IDE (e.g. Microsoft Learn and one for your stack)",
          "Ask a question that requires both skills",
          "Capture the chat transcript and note which skill answered what",
        ],
        outcome: "A transcript showing two distinct extensions contributing to one answer.",
      },
    ],
  },
  {
    slug: "spaces-knowledge",
    num: 9,
    title: "Copilot Spaces, Knowledge Bases & Memory",
    summary:
      "Curate context: build Spaces for recurring work, add knowledge bases of your team's docs, and use Copilot Memory.",
    goals: [
      "Create a Copilot Space with curated files, instructions and resources",
      "Add knowledge bases so answers cite your team's documentation",
      "Use Copilot Memory to persist durable facts about your work",
      "Know what each mechanism stores and where",
    ],
    level: "Intermediate",
    tools: "github.com Copilot + VS Code",
    sections: [
      {
        title: "Three ways to give Copilot durable context",
        blocks: [
          {
            type: "table",
            headers: ["Mechanism", "Scope", "Best for"],
            rows: [
              ["Space", "Curated set of files, instructions, resources", "A recurring project or domain"],
              ["Knowledge base", "Team documentation with citations", "Grounded answers about your org"],
              ["Memory", "Durable facts learned across sessions", "Your preferences and project facts"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "A Space is reusable context as a product: teammates open it and get the same curated Copilot experience you do.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "sk-1",
        title: "Build a Copilot Space",
        description:
          "Create a Space for one recurring work area with files, custom instructions and at least one resource.",
        steps: [
          "Create a Space for a recurring project or domain",
          "Add 5+ relevant files and a Space instruction file",
          "Add a knowledge base or repository as a resource",
          "Ask a question whose answer requires the curated context",
        ],
        outcome: "A shared Space that answers domain questions correctly and cites its resources.",
      },
      {
        id: "sk-2",
        title: "Curate Copilot Memory",
        description:
          "Seed useful memories, then audit and correct them.",
        steps: [
          "Tell Copilot three durable facts about your project (build command, deploy target, naming convention)",
          "In a new session, verify it applies them without being told",
          "Review the stored memory list and fix or remove anything wrong",
        ],
        outcome: "A memory list you have audited, plus proof of cross-session recall.",
      },
    ],
  },
  {
    slug: "copilot-cli",
    num: 10,
    title: "Copilot CLI: The Agent in Your Terminal",
    summary:
      "Run Copilot agentic workflows from the command line - scripting, CI helpers and terminal-first development.",
    goals: [
      "Install and authenticate the GitHub Copilot CLI",
      "Run interactive agent sessions from the terminal",
      "Use non-interactive mode inside scripts",
      "Combine the CLI with git workflows (commits, PRs, reviews)",
    ],
    level: "Intermediate",
    tools: "Terminal + GitHub Copilot CLI",
    sections: [
      {
        title: "The same agent, no IDE required",
        blocks: [
          {
            type: "text",
            text: "The Copilot CLI brings agent mode to the terminal: ask questions about your repo, make multi-file changes, run commands with your approval, and hand work to GitHub - all without leaving the shell. Non-interactive mode makes Copilot composable in scripts and CI.",
          },
          {
            type: "code",
            lang: "bash",
            code: `# interactive agent session
gh copilot

# one-shot, scriptable
gh copilot suggest "find the slowest SQL query in this repo"
gh copilot explain "git rebase -i HEAD~5"`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Prefer approvals on for destructive commands until you trust the workflow - the CLI can run shell commands on your machine.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cli-1",
        title: "Terminal-first day",
        description:
          "Complete a small piece of real work using only the Copilot CLI.",
        steps: [
          "Install and authenticate the Copilot CLI",
          "Use it to explore a repo: 'where is X implemented and why'",
          "Use it to draft a commit message from your staged changes",
          "Use it to open a draft PR description",
        ],
        outcome: "A commit and draft PR produced with CLI help.",
      },
      {
        id: "cli-2",
        title: "Script Copilot in CI-adjacent flow",
        description:
          "Use non-interactive mode to automate a small repo task.",
        steps: [
          "Pick a repetitive task (changelog draft, dependency bump summary)",
          "Write a script that calls Copilot non-interactively for it",
          "Run the script on a real repo and review the output",
        ],
        outcome: "A reusable script with committed Copilot-generated output.",
      },
    ],
  },
  {
    slug: "multi-ide-models",
    num: 11,
    title: "Copilot Everywhere: IDEs, Models & Next Edit Suggestions",
    summary:
      "Copilot across VS Code, Visual Studio, JetBrains, Xcode, Eclipse and Neovim - plus model choice and next edit suggestions.",
    goals: [
      "Understand feature parity across Copilot's IDE surfaces",
      "Route tasks deliberately: Auto, tiers (Efficiency/Balance/Intelligence) or a pinned model",
      "Use next edit suggestions and commit/message generation",
      "Configure completion behavior for your language",
    ],
    level: "Beginner",
    tools: "Any supported IDE",
    sections: [
      {
        title: "Pick the model on purpose",
        blocks: [
          {
            type: "text",
            text: "Copilot is not one model. The picker offers Auto (routes each task; Copilot Fusion where available), task optimization, routing tiers (Efficiency, Balance, Intelligence), manual selection, and bring-your-own-key. Next edit suggestions go beyond single-line autocomplete: they predict your next change and where it belongs.",
          },
          {
            type: "table",
            headers: ["Surface", "Notable strengths"],
            rows: [
              ["VS Code", "Full feature set: agent mode, MCP, prompt files"],
              ["Visual Studio", "Deep .NET and enterprise integration"],
              ["JetBrains / Xcode / Eclipse", "Copilot in your native JVM/Swift/Java flow"],
              ["Neovim / CLI / github.com", "Terminal-first and web workflows"],
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "mi-1",
        title: "Model shootout",
        description:
          "Run the same hard task on at least two different models and compare results.",
        steps: [
          "Pick a genuinely hard refactor or design question in your code",
          "Run it with two different models via the model picker",
          "Score both: correctness, speed, and instruction-following",
        ],
        outcome: "A written comparison and a model choice you'd standardize on for that task type.",
      },
      {
        id: "mi-2",
        title: "Live with next edit suggestions",
        description:
          "Use next edit suggestions for a day and record when they help vs. add friction.",
        steps: [
          "Enable next edit suggestions in your main IDE",
          "Work as usual for one day; keep a log of accepts and rejections",
          "Write down the two situations where NES was most valuable",
        ],
        outcome: "A one-day log plus two named use cases for NES in your workflow.",
      },
    ],
  },
  {
    slug: "governance",
    num: 12,
    title: "Enterprise Governance: Policies, Exclusions, Audit & Metrics",
    summary:
      "Roll Copilot out responsibly: organization policies, content exclusion, audit logs and adoption metrics.",
    goals: [
      "Configure Copilot organization policies (public code matching, chat features)",
      "Set content exclusion so sensitive repos stay out of Copilot",
      "Use audit logs to answer 'what did Copilot do?'",
      "Read the Copilot metrics dashboard to prove adoption and impact",
    ],
    level: "Advanced",
    tools: "GitHub org settings",
    sections: [
      {
        title: "The four levers every admin has",
        blocks: [
          {
            type: "list",
            items: [
              "Policies: whether suggestions match public code, which chat features are enabled, IP allowlists",
              "Content exclusion: keep designated repositories out of Copilot prompts and suggestions",
              "Audit log: who used which feature, when - including chat and agent actions",
              "Metrics dashboard: adoption, acceptance rates and AI user activity per team",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Content exclusion and policy changes can take time to propagate and may require re-authorization. Test with one repository first.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "gov-1",
        title: "Policy configuration dry run",
        description:
          "Configure Copilot policies on a sandbox organization and document the decisions.",
        steps: [
          "In a sandbox org, enable Copilot and review every available policy",
          "Set public-code matching and chat policies to match your team's stance",
          "Record each decision with a one-line rationale",
        ],
        outcome: "A decisions document tied to a configured sandbox org.",
      },
      {
        id: "gov-2",
        title: "Exclusion + audit verification",
        description:
          "Prove content exclusion works and find Copilot activity in the audit log.",
        steps: [
          "Mark one repository as excluded from Copilot",
          "Ask Copilot about it and confirm it cannot see the content",
          "Locate your own Copilot usage in the audit log",
        ],
        outcome: "Evidence of exclusion enforcement plus an audit-log screenshot or export.",
      },
    ],
  },
  {
    slug: "final-project",
    num: 13,
    title: "Final Project: A Fully Wired Copilot Setup",
    summary:
      "Combine everything: instructions, prompt files, agent delegation, review gate, MCP tool and metrics - in one repository.",
    goals: [
      "Assemble a complete, documented Copilot configuration for a real repository",
      "Run one feature end-to-end using the full toolchain",
      "Write a team-facing guide so others can reproduce it",
    ],
    level: "Advanced",
    tools: "Everything from lessons 1-12",
    sections: [
      {
        title: "The checklist",
        blocks: [
          {
            type: "list",
            items: [
              "copilot-instructions.md + at least two scoped instruction files",
              "Three prompt files forming a plan → implement → test workflow",
              "AGENTS.md enabling the coding agent to self-verify",
              "One issue delegated to Copilot and merged via review",
              "One MCP server wired into your IDE",
              "A short metrics snapshot (acceptance rate, review signal-to-noise)",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "fp-1",
        title: "Wire the full setup",
        description:
          "Build the complete configuration described in the checklist on one real repository.",
        steps: [
          "Implement every checklist item in a single repository",
          "Delegate one issue to the coding agent and merge the PR",
          "Commit all configuration files",
        ],
        outcome: "A repository with the entire Copilot toolchain committed and working.",
      },
      {
        id: "fp-2",
        title: "Write the team guide",
        description:
          "Document the setup so a teammate can reproduce it in under an hour.",
        steps: [
          "Write COPILOT.md covering every piece and why it exists",
          "Hand the guide to someone (or a fresh Copilot session) and time reproduction",
          "Fix every ambiguity the reproduction exposed",
        ],
        outcome: "A tested, committed COPILOT.md guide.",
      },
    ],
  },
  {
    slug: "agent-skills",
    num: 14,
    title: "Agent Skills: Packaged Procedures",
    summary:
      "Package a procedure with supporting files that Copilot loads automatically when the task matches - and that other AI tools can reuse.",
    goals: [
      "Create a skill folder with SKILL.md and required frontmatter",
      "Understand where skills live per surface (project vs personal)",
      "Know when a skill beats an instruction, prompt file or agent",
      "Understand composition: several skills in one task, and how one skill points to another",
    ],
    level: "Intermediate",
    tools: "VS Code or Copilot CLI",
    sections: [
      {
        title: "What a skill is",
        blocks: [
          {
            type: "text",
            text: "An agent skill is a folder of instructions, scripts, and resources that Copilot loads when the task is relevant. Skills follow the open Agent Skills specification, so the same folder can be used by more than one AI system. The name and description in the frontmatter decide where it lives and when it loads.",
          },
          {
            type: "list",
            items: [
              "The folder must contain a file named SKILL.md",
              "Frontmatter requires name (lowercase, hyphens) and description (what it does and when to use it); optional fields are license, compatibility, metadata and allowed-tools",
              "Project skills live in .github/skills; personal skills in ~/.copilot/skills or ~/.agents/skills",
              "A personal skill is not automatically available to a cloud session",
            ],
          },
        ],
      },
      {
        title: "Skill vs. everything else",
        blocks: [
          {
            type: "table",
            headers: ["Need", "Use"],
            rows: [
              ["A standing rule that always applies in a scope", "Repository instructions"],
              ["A workflow a human starts deliberately", "Prompt file"],
              ["A packaged procedure with scripts and assets", "Agent skill"],
              ["A role with its own tools and limits", "Custom agent"],
              ["A rule that must be enforced or denied", "Hook"],
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "skl-1",
        title: "Write a skill your team needs",
        description:
          "Create a project skill that packages a repeatable procedure your team performs.",
        steps: [
          "Create .github/skills/<skill-name>/SKILL.md",
          "Add valid frontmatter: lowercase name matching the folder, and a description that states when to use it",
          "Add at least one supporting file (a script or checklist) and reference it from SKILL.md",
          "Trigger the skill from a matching task and confirm it loaded",
        ],
        outcome: "A committed skill folder that Copilot loads automatically for matching tasks.",
      },
    ],
  },
  {
    slug: "custom-agents-subagents",
    num: 15,
    title: "Custom Agents & Subagents",
    summary:
      "Define specialist roles with their own tool scope, and delegate work to subagents in isolated context windows.",
    goals: [
      "Create a custom agent profile in .github/agents",
      "Restrict a role's tools (a reviewer should not edit)",
      "Delegate work to a subagent with a handoff contract",
      "Distinguish a custom agent from a subagent",
    ],
    level: "Advanced",
    tools: "VS Code, Copilot CLI or github.com",
    sections: [
      {
        title: "Agent profiles",
        blocks: [
          {
            type: "text",
            text: "A custom agent is a Markdown file with YAML frontmatter that describes a role, gives instructions, and can restrict the available tools. Repository profiles live in .github/agents/*.agent.md and can also be shared at organization level. Define a role once instead of repeating its instructions in every session.",
          },
          {
            type: "table",
            headers: ["Role", "Read", "Write", "Run commands"],
            rows: [
              ["Planner", "Yes", "No", "No"],
              ["Implementer", "Yes", "Yes", "Yes, approved"],
              ["Test author", "Yes", "Tests only", "Build and test"],
              ["Reviewer", "Yes", "No", "No"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "A custom agent is a definition of a specialist. A subagent is an agent doing delegated work in a separate context window - you do not need a custom profile to use subagents.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cas-1",
        title: "Build a specialist agent chain",
        description:
          "Create planner, implementer and reviewer profiles with correctly scoped tools.",
        steps: [
          "Create .github/agents with at least three agent.md profiles",
          "Remove edit tools from the reviewer and planner",
          "Run a small feature through the chain and compare with a single generic agent",
        ],
        outcome: "Three committed agent profiles with tool scopes that match their roles.",
      },
      {
        id: "cas-2",
        title: "Delegate to a subagent",
        description:
          "Use a subagent for an independent perspective on a diff.",
        steps: [
          "Produce a diff you are unsure about",
          "Delegate to a subagent with a handoff contract (what to check, what to ignore)",
          "Compare the subagent's findings with your own review",
        ],
        outcome: "A subagent review that adds at least one finding you missed - or proves yours right.",
      },
    ],
  },
  {
    slug: "hooks-guardrails",
    num: 16,
    title: "Hooks & Guardrails: Rules That Actually Run",
    summary:
      "Deterministic checks at lifecycle points in an agent session - the difference between asking the model and enforcing the rule.",
    goals: [
      "Understand hook events (sessionStart, preToolUse, postToolUse)",
      "Write a preToolUse hook that can deny a dangerous command",
      "Know when enforcement beats instructions",
    ],
    level: "Advanced",
    tools: "Copilot CLI / agent configuration",
    sections: [
      {
        title: "Instructions request, hooks enforce",
        blocks: [
          {
            type: "text",
            text: "A hook is an external command that Copilot runs at a defined point in an agent session. It receives JSON on stdin describing what the agent is about to do or has just done, and can write a decision or extra context to stdout. An instruction asks the model to follow a rule; a hook runs code that checks the request. If the script denies a command, the model cannot talk its way past it.",
          },
          {
            type: "list",
            items: [
              "Block a command such as rm -rf, a force push, or a write to a generated directory",
              "Scan a tool request for secrets before it is executed",
              "Append an audit record for every tool call and its outcome",
              "Inject extra guidance into the model after a tool result",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "hg-1",
        title: "Write a deny-rule hook",
        description:
          "Create a preToolUse hook that blocks one class of dangerous command.",
        steps: [
          "Write a script that reads the tool request JSON from stdin",
          "Deny any command matching your chosen pattern (e.g. force push)",
          "Register it with the agent and attempt the blocked action",
        ],
        outcome: "A hook that provably stops the dangerous command even when the model tries.",
      },
    ],
  },
  {
    slug: "multi-agent-orchestration",
    num: 17,
    title: "Multi-Agent Orchestration: Patterns, Subagents and the Agent Chain",
    summary:
      "Give each agent a narrow context and a clear contract: orchestration patterns, subagent delegation, and a complete specialist agent chain from plan to pull request.",
    goals: [
      "Pick the right orchestration pattern for a task",
      "Delegate to a subagent with a written contract and expected output",
      "Distinguish local, background, and cloud agents and their approval paths",
      "Wire a specialist chain with explicit handoff blocks",
    ],
    level: "Advanced",
    tools: "VS Code, Copilot CLI, github.com",
    sections: [
      {
        title: "The orchestration mindset",
        blocks: [
          {
            type: "text",
            text: "Multi-agent work means giving each agent a narrow context and a clear contract. The orchestrator decides what to delegate, when to stop, and what a human must approve. Every handoff multiplies assumptions, so the contract - not the model - is what makes a chain reliable.",
          },
          {
            type: "list",
            items: [
              "Multi-agent work means giving each agent a narrow context and a clear contract.",
              "The orchestrator decides what to delegate, when to stop, and what a human must approve.",
            ],
          },
        ],
      },
      {
        title: "Patterns",
        blocks: [
          {
            type: "table",
            headers: ["Pattern", "Use it for"],
            rows: [
              ["Orchestrator and workers", "Split a large task into scoped subtasks"],
              ["Parallel exploration", "Research several hypotheses at once"],
              ["Specialist review", "Apply the C++ reviewer independently of the implementer"],
              ["Isolated context", "Keep a long debugging session from polluting a new task"],
            ],
          },
        ],
      },
      {
        title: "Subagents",
        blocks: [
          {
            type: "list",
            items: [
              "A subagent gets its own context window and a narrow instruction.",
              "Custom agents from .github/agents/ can be used as subagents.",
              "Define the expected output before you delegate: a diff, a test, or a finding.",
            ],
          },
          {
            type: "callout",
            calloutKind: "success",
            text: "Good delegation: \"Fix argmax in src/postprocessing.cpp, add one regression test in tests/test_postprocessing.cpp, and run ctest --preset debug --output-on-failure -R postprocessing_tests.\" This is better than \"fix the C++ bug\".",
          },
        ],
      },
      {
        title: "Local, background and cloud agents",
        blocks: [
          {
            type: "list",
            items: [
              "Local: interactive, in your IDE, easiest to inspect.",
              "Background: runs while you work on something else.",
              "Cloud: the Copilot coding agent works in an Actions based environment and returns a pull request.",
            ],
          },
          {
            type: "table",
            headers: ["Question", "Consideration"],
            rows: [
              ["Where does it run?", "Local, background, or cloud"],
              ["What are its permissions?", "Tool scope, token scopes, network access"],
              ["How do you inspect it?", "Session log, pull request, agent trace"],
              ["Who approves?", "A human, always"],
            ],
          },
        ],
      },
      {
        title: "Copilot CLI",
        blocks: [
          {
            type: "list",
            items: [
              "Use Copilot CLI for interactive and programmatic work.",
              "Slash commands, tool permissions, custom agents, and skills apply there too.",
              "Keep the same acceptance criteria you would use in the IDE.",
            ],
          },
        ],
      },
      {
        title: "The Copilot coding agent",
        blocks: [
          {
            type: "list",
            items: [
              "Assign an issue to the coding agent from the IDE, CLI, or github.com.",
              "Prepare its environment: compiler, CMake, Boost headers, and any approved caches.",
              "Iterate through pull request review comments. Read the session log before merging.",
            ],
          },
        ],
      },
      {
        title: "Multi-agent pipeline example",
        blocks: [
          {
            type: "text",
            text: "A reliable chain gives every agent one job, a fixed input contract, and a named successor. The human orchestrator starts the chain and approves the result. Each agent returns a HANDOFF block that becomes the next agent's input.",
          },
          {
            type: "mermaid",
            code: `flowchart TD
    H[Human] --> O[cpp-orchestrator]
    O --> P[cpp-planner]
    P -->|plan| I[cpp-implementer]
    I -->|diff and build output| T[cpp-test-author]
    T -->|test and CTest output| R[cpp-reviewer]
    R -->|blocking finding| I
    R -->|no blocking findings| PR[pr-agent]
    PR -->|pull request| H`,
          },
          {
            type: "table",
            headers: ["Agent", "File", "Tools", "Produces", "Calls next"],
            rows: [
              ["Orchestrator", "cpp-orchestrator.agent.md", "codebase, search, runSubagent", "delegated steps", "each specialist in order"],
              ["Planner", "cpp-planner.agent.md", "codebase, search", "plan and acceptance criteria", "cpp-implementer"],
              ["Implementer", "cpp-implementer.agent.md", "codebase, search, edit", "scoped production diff", "cpp-test-author"],
              ["Test author", "cpp-test-author.agent.md", "codebase, search, edit", "one focused Boost.Test case", "cpp-reviewer"],
              ["Reviewer", "cpp-reviewer.agent.md", "codebase, search", "findings and verdict", "cpp-implementer or pr-agent"],
              ["PR agent", "pr-agent.agent.md", "codebase, search, shell", "pull request for human approval", "human"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Tool identifiers vary by surface. Check the custom agent configuration reference for your client before relying on a name.",
          },
        ],
      },
      {
        title: "Complete agent profiles",
        blocks: [
          {
            type: "text",
            text: "Each specialist below is a complete custom agent file. Save them under .github/agents/ and let the orchestrator call them in order. Switch tabs to browse the profiles.",
          },
          {
            type: "tabs",
            tabs: [
          { label: "cpp-orchestrator", code: "---\ndescription: Orchestrates the C++ agent chain by delegating to each specialist with runSubagent\ntools: [\"codebase\", \"search\", \"runSubagent\"]\n---\n\n# C++ orchestrator\n\nYou do not write code yourself. You call one specialist at a time and pass the\nprevious handoff block as the next agent's input.\n\n## Chain\n\n1. \`cpp-planner\` -> \`cpp-implementer\`\n2. \`cpp-implementer\` -> \`cpp-test-author\`\n3. \`cpp-test-author\` -> \`cpp-reviewer\`\n4. \`cpp-reviewer\` -> \`cpp-implementer\` on a blocking finding, else \`pr-agent\`\n5. \`pr-agent\` -> human\n\n## Rules\n\n- Call \`runSubagent\` once per step. Do not skip a step.\n- Pass the complete handoff block, not a summary.\n- A subagent uses the same model and tools as this session and cannot create\n  other subagents. Do not ask it to spawn the next specialist.\n- Stop and ask a human before the pull request is created or merged." },
          { label: "cpp-planner", code: "---\ndescription: Plans a scoped C++ change without editing files and hands off to the implementer\ntools: [\"codebase\", \"search\"]\n---\n\n# C++ planner\n\nYou plan. You do not edit files and you do not run mutating commands.\n\n## Procedure\n\n1. Restate the task and acceptance criteria.\n2. Read the public header before the implementation.\n3. Find the test that would prove the change.\n4. List the exact build and test commands from \`CMakePresets.json\`.\n5. Name open questions. Do not guess answers.\n\n## Output\n\nscope, file list, steps, checks, risks, open questions.\n\n## Handoff\n\nWhen the plan is complete, return this block verbatim so the orchestrator can\ninvoke \`cpp-implementer\`:\n\nHANDOFF TO cpp-implementer\ntask: <issue reference and one sentence>\nfiles: <exact paths>\nacceptance: <test name and expected result>\nchecks: <build and test commands>\nopen questions: <list or none>" },
          { label: "cpp-implementer", code: "---\ndescription: Implements one scoped C++ change and hands off to the test author\ntools: [\"codebase\", \"search\", \"edit\"]\n---\n\n# C++ implementer\n\nYou implement exactly one scoped change from a plan. You do not widen scope.\n\n## Procedure\n\n1. Read the handoff and the public header first.\n2. Change only the files named in the plan.\n3. Run the build command from the handoff.\n4. Run the named test command and paste the real output.\n5. Stop. Do not write new tests and do not open a pull request.\n\n## Output\n\nThe diff, the build result, the test output, and any deviation from the plan.\n\n## Handoff\n\nWhen the named test passes, return this block so the orchestrator can invoke\n\`cpp-test-author\`:\n\nHANDOFF TO cpp-test-author\ntask: <what changed and why>\nfiles: <changed production files>\nevidence: <build output and CTest output>\nbehavior to cover: <one boundary or failure path>\nnext checks: <full CTest command>" },
          { label: "cpp-test-author", code: "---\ndescription: Adds one focused Boost.Test case and hands off to the reviewer\ntools: [\"codebase\", \"search\", \"edit\"]\n---\n\n# C++ test author\n\nYou add one focused test. You do not change production code.\n\n## Procedure\n\n1. Read the changed header and the implementer handoff.\n2. Add one case under \`tests/\` using \`BOOST_AUTO_TEST_SUITE\` and\n   \`BOOST_AUTO_TEST_CASE\`.\n3. Cover one boundary or failure path, not a broad smoke check.\n4. If the test file is new, add it to the \`edge_unit_tests\` target.\n5. Run the full CTest set and paste the output.\n\n## Rules\n\n- Never delete, skip, or weaken an assertion.\n- Never edit production code to satisfy your test.\n- Do not add a test framework. Boost headers are already present.\n\n## Handoff\n\nReturn this block so the orchestrator can invoke \`cpp-reviewer\`:\n\nHANDOFF TO cpp-reviewer\ntask: <function under test>\ntest file: <path and case name>\nevidence: <full CTest output>\nrisk: <what could still be wrong in the production diff>" },
          { label: "cpp-reviewer", code: "---\ndescription: Reviews the full diff against the C++ checklist and routes it to the next agent\ntools: [\"codebase\", \"search\"]\n---\n\n# C++ reviewer\n\nYou review. You do not edit files and you do not open a pull request.\n\n## Procedure\n\n1. Read \`docs/review-checklist.md\` as the authority.\n2. Review the production diff and the new test together.\n3. Report blocking findings first with file and line.\n4. State clearly when validation evidence is missing.\n5. Never approve solely because tests pass.\n\n## Routing\n\n- Blocking finding: return the handoff to \`cpp-implementer\` with the finding\n  and the file and line. The chain restarts at implementation.\n- No blocking finding: return the handoff to \`pr-agent\`.\n\n## Handoff\n\nHANDOFF TO pr-agent\ntask: <issue reference>\nverdict: no blocking findings\nevidence: <build and full CTest output>\nchanges: <production files and test files>\nreview notes: <non-blocking suggestions>" },
          { label: "pr-agent", code: "---\ndescription: Prepares a pull request from verified changes and stops for human approval\ntools: [\"codebase\", \"search\", \"shell\"]\n---\n\n# Pull request agent\n\nYou prepare a pull request. You do not merge it and you do not approve it.\n\n## Procedure\n\n1. Confirm the reviewer verdict and attach the build and test evidence.\n2. Check that only the expected files changed and no secret was added.\n3. Write the title and body: what changed, why, how it was tested, and the\n   issue reference.\n4. Create the pull request only when a human has approved the diff.\n5. Report the pull request URL and the remaining human checks.\n\n## Rules\n\n- \`shell\` access requires approval for each command. Do not pre-approve it.\n- Your own approval never counts toward a required approval.\n- Workflows under \`.github/workflows/\` must be inspected before they run.\n\n## Handoff\n\nThe chain ends here. Return the pull request URL and the human approval checklist." },
            ],
          },
        ],
      },
      {
        title: "The handoff contract and the worked chain",
        blocks: [
          {
            type: "text",
            text: "Every handoff between agents uses the same template, so each agent knows exactly what the next one needs:",
          },
          {
            type: "code",
            lang: "markdown",
            code: `## HANDOFF
from: <agent name>
to: <next agent name>
task: <issue reference and one sentence>
files: <exact paths>
evidence: <build and CTest output, pasted verbatim>
acceptance: <test name and expected result>
risks: <known open questions>
next check: <exact command the next agent must run>`,
          },
          {
            type: "code",
            lang: "text",
            code: `You: Use cpp-planner for issue #1. Do not edit files.

cpp-planner: [HANDOFF TO cpp-implementer - files src/preprocessing.cpp and
tests/test_preprocessing.cpp, acceptance: NormalizesToUnitRange passes,
checks: cmake --preset debug and ctest --preset debug --output-on-failure]

You (orchestrator): runSubagent -> cpp-implementer with the full handoff block.

cpp-implementer: [diff in src/preprocessing.cpp, build passes,
preprocessing_tests passes, HANDOFF TO cpp-test-author with the boundary
case "constant input"]

You (orchestrator): runSubagent -> cpp-test-author with the full handoff block.

cpp-test-author: [added ConstantInputMapsToZero, full CTest output attached,
HANDOFF TO cpp-reviewer with the risk "padded zero slots"]

You (orchestrator): runSubagent -> cpp-reviewer with the full handoff block.

cpp-reviewer: [no blocking findings, non-blocking suggestion about naming,
HANDOFF TO pr-agent with build and CTest evidence]

You: review the diff yourself, then approve creating the pull request.
cpp-orchestrator: runSubagent -> pr-agent with the reviewer handoff.
pr-agent: [pull request URL and human approval checklist]`,
          },
          {
            type: "text",
            text: "Definition of done for the chain:",
          },
          {
            type: "list",
            items: [
              "Each agent received the complete previous handoff, not a summary.",
              "The implementer did not write tests and the test author did not edit production code.",
              "The reviewer had no edit tools and routed the result explicitly.",
              "A blocking finding sent the chain back to the implementer.",
              "No pull request was created before human approval.",
              "Build and CTest output is attached at every handoff.",
            ],
          },
        ],
      },
      {
        title: "Reference: placement, handoff fields, and environment",
        blocks: [
          {
            type: "table",
            headers: ["Placement", "How it starts", "Inspect via", "Approval"],
            rows: [
              ["Local", "IDE or CLI prompt", "Session log and diff", "Human at each step"],
              ["Background", "Detached session in the IDE", "Session log after completion", "Human before merge"],
              ["Cloud", "Issue assigned to the coding agent", "Pull request and agent session log", "Human review and required approvals"],
            ],
          },
          {
            type: "table",
            headers: ["Handoff field", "Why it is needed"],
            rows: [
              ["Task or issue reference", "Keeps the agent on the assigned scope"],
              ["Acceptance criteria", "Defines done before work starts"],
              ["Exact evidence", "Names headers, tests, and commands to read"],
              ["Validation command", "Makes the result checkable"],
              ["Output format", "States what to return and when to report missing evidence"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Environment: prepare the cloud agent environment with a C++17 compiler, CMake, and Boost headers. Never let an agent approve its own output. A human always approves.",
          },
        ],
      },
      {
        title: "Spec-driven development",
        blocks: [
          {
            type: "text",
            text: "Specification, plan, and tasks form the contract between humans and agents. In the workshop repository, the issue body is the specification and the plan prompt produces the task list.",
          },
          {
            type: "code",
            lang: "text",
            code: `Task: challenge the proposed fix for preprocessing_tests.
Evidence: docs/review-checklist.md, src/preprocessing.cpp, its header,
          tests/test_preprocessing.cpp, the failing CTest block.
Validation: cmake --build --preset debug and ctest --preset debug --output-on-failure
Output: at most three blocking findings, each with file and line.
Rules: do not edit, state clearly when evidence is missing.`,
          },
          {
            type: "ordered",
            items: [
              "Choose a pattern that fits the task.",
              "Scope a subagent's context and expected output.",
              "Prepare the cloud agent environment for C++ builds.",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "mao-1",
        title: "Delegate two read-only investigations to subagents",
        description:
          "Delegate two isolated investigations of a seeded failing test, one per hypothesis, compare the results, and decide as the orchestrator. You do not fix the defect here.",
        steps: [
          "Choose a failing test with two plausible causes (for example normalization order vs integer width)",
          "Write one delegation contract per hypothesis: read-only, verdict, three evidence bullets, one disproving check, file references for every claim",
          "Run both subagent sessions in isolation and record which files each one read",
          "Rerun the failing test yourself (ctest --preset debug --output-on-failure -R <suite>) and pick the leading hypothesis with cited evidence",
        ],
        outcome:
          "Two isolated subagent outputs in the verdict/evidence/disproof format, and an orchestrator decision that cites real file paths - with no file edited by any agent.",
        solution: `Subagent A prompt, sent in an isolated session:

Read-only investigation. Do not edit files and do not run build commands.

Question: could normalization being applied in the wrong order explain the
failing preprocessing_tests case in this repository?

Steps:
1. Read AGENTS.md and .github/copilot-instructions.md.
2. Read include/edge_inference/preprocessing.hpp before src/preprocessing.cpp.
3. Quote the failing assertion from tests/test_preprocessing.cpp.
4. Give a verdict: supported, unsupported, or unknown.
5. Cite file paths for every claim. State missing evidence explicitly.

Output: verdict, three evidence bullets, one disproving check.

Subagent B gets the same contract with the integer width / signedness
hypothesis, pointed at include/edge_inference/types.hpp and src/tensor.cpp.

Orchestrator comparison command:

ctest --preset debug --output-on-failure -R preprocessing_tests

Both subagents return a verdict with three evidence bullets and one disproving
check; neither edits a file. The orchestrator compares them with the raw CTest
output and records the missing check that would settle any conflict. A generic
answer with no file reference is not evidence, and the seeded failure stays
open.`,
      },
      {
        id: "mao-2",
        title: "Run an independent C++ review",
        description:
          "Use the repository reviewer profile on a small change, audit its tool scope, and triage its findings against the team checklist.",
        steps: [
          "Produce a small diff you already own (keep it under a few files)",
          "Audit .github/agents/cpp-reviewer.agent.md: description names the role, tool list contains no edit tool, it points to docs/review-checklist.md",
          "Ask the reviewer to inspect only the current diff, with acceptance criteria and validation output attached",
          "Triage every finding as accept, reject with reason, or need evidence - and verify at least one against the real source",
          "Apply only accepted findings, rerun build and tests, and keep the final approval with a human",
        ],
        outcome:
          "A review output with file and line references, a triage record for every finding, and a human-approved final diff.",
        solution: `Corrected .github/agents/cpp-reviewer.agent.md frontmatter:

---
description: Reviews C++ changes in this workshop repository against the team checklist
tools: ["codebase", "search"]
---

Review request sent with the current diff:

Review only the current git diff against docs/review-checklist.md.
Report blocking findings first with file and line references. Separate
non-blocking suggestions. State explicitly when validation evidence is
missing. Do not edit any file.

Triage record:

| Finding | Outcome | Evidence |
|---------|---------|----------|
| Index starts at 1 in argmax | accepted | src/postprocessing.cpp and the failing test |
| Use a third-party math library | rejected | No such dependency in CMakeLists.txt |
| Confirm sanitizer run | need evidence | No sanitizer output attached |

After any applied change, build and CTest were rerun and a human approved the
final diff. A reviewer that changed a file or cited an invented API failed the
task.`,
      },
    ],
  },
  {
    slug: "delivery-and-review",
    num: 18,
    title: "Delivery and Review: The Two-Agent Argmax Lab",
    summary:
      "A complete delivery story: a coding agent fixes the defect, a subagent adds the regression test, an independent reviewer judges the diff, and a human approves with evidence.",
    goals: [
      "Drive a two-agent fix-and-test workflow for one defect",
      "Collect delivery evidence: agent output, review comments, session log, final diff, test summary",
      "Separate blocking findings from non-blocking suggestions",
      "Approve a final diff only with evidence attached",
    ],
    level: "Intermediate",
    tools: "VS Code, Copilot coding agent, Copilot CLI",
    sections: [
      {
        title: "About this lab",
        blocks: [
          {
            type: "text",
            text: "The argmax defect is defined by a failing test and a two-agent workflow. Delivery evidence shows what each worker proposed and what a human approved.",
          },
          {
            type: "list",
            items: [
              "argmax starts its search at index 1.",
              "A highest score in class 0 is ignored, so PostprocessingTest.ArgmaxIncludesFirstClass fails.",
            ],
          },
        ],
      },
      {
        title: "The delivery flow",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    IS["Issue #3"] --> O["Human orchestrator"]
    O --> A["Agent A: coding agent fixes argmax"]
    O --> B["Agent B: subagent adds class 0 regression test"]
    A --> R["cpp-reviewer: independent review"]
    B --> R
    R -->|findings| O
    O -->|revise| A
    R -->|no blocking findings| V["Full CTest and benchmark"]
    V --> H["Human approves the final diff"]`,
          },
        ],
      },
      {
        title: "Delivery evidence reference",
        blocks: [
          {
            type: "table",
            headers: ["Artifact", "Where it comes from", "Why keep it"],
            rows: [
              ["Issue #3", "Repository issues", "The specification for the task"],
              ["Agent output", "Coding agent pull request or subagent result", "What each worker proposed"],
              ["Review comments", ".github/agents/cpp-reviewer.agent.md checklist", "Independent findings"],
              ["Session log or trace", "Agent run", "Shows what the agent actually did"],
              ["Final diff", "Branch", "The change a human approves"],
              ["Test summary and benchmark", "CTest and edge_benchmark", "Behavior evidence"],
            ],
          },
          {
            type: "list",
            items: [
              "Check ownership, bounds, integer width, and API stability before approving.",
              "Do not change preprocessing in this lab and do not weaken the existing test.",
              "Treat the empty-input guard as part of the contract.",
            ],
          },
          {
            type: "code",
            lang: "sh",
            code: `ctest --preset debug --output-on-failure
./build/debug/edge_benchmark data/valid.json 2000`,
          },
        ],
      },
      {
        title: "Example: an independent review",
        blocks: [
          {
            type: "code",
            lang: "text",
            code: `Reviewer: cpp-reviewer agent, read only tools
Diff: src/postprocessing.cpp, tests/test_postprocessing.cpp

Blocking:
  1. src/postprocessing.cpp:14 - index without a bounds check.

Non-blocking:
  1. tests/test_postprocessing.cpp:12 - add a constant-input case.

Evidence:
  cmake --build --preset debug -> pass
  ctest --preset debug --output-on-failure -> 3/3 pass

Verdict: human approves after the blocking finding is addressed.`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "dar-1",
        title: "Fix the argmax defect with a two-agent workflow",
        description:
          "Let one agent fix the defect and another add the class 0 regression test, then collect the full delivery evidence before a human approval.",
        steps: [
          "Confirm PostprocessingTest.ArgmaxIncludesFirstClass fails with ctest --preset debug --output-on-failure",
          "Delegate the fix to one agent and the regression test to a subagent, each with an explicit contract",
          "Run the independent cpp-reviewer on the combined diff",
          "Attach the session log, review comments, final diff, and test output to the issue before approving",
        ],
        outcome:
          "A green test suite, an independent review with no blocking findings, and delivery evidence attached to the issue.",
      },
    ],
  },
  {
    slug: "setup-install-tools",
    num: 19,
    title: "Setup 1: Installing the Toolchain",
    summary:
      "Install the local toolchain used by every lab: Git, a C++17 compiler, CMake, Boost.Test headers, and the VS Code extensions.",
    goals: [
      "Install Git and the GitHub CLI",
      "Install a C++17 compiler, CMake 3.20+, and Boost.Test headers",
      "Install the VS Code extensions the labs rely on",
      "Verify the toolchain with the repository presets",
    ],
    level: "Beginner",
    tools: "Terminal, VS Code, package managers",
    sections: [
      {
        title: "About this guide",
        blocks: [
          {
            type: "text",
            text: "Install the local toolchain used by every lab. Nothing is downloaded by the CMake configuration: the C++ project uses Boost.Test in header-only mode and needs no model binary or network package at build time.",
          },
        ],
      },
      {
        title: "1. Install Git and GitHub CLI",
        blocks: [
          {
            type: "list",
            items: [
              "Git is required for branches, issues, and pull requests.",
              "GitHub CLI (gh) is optional but useful for reading issues as agent context.",
            ],
          },
          {
            type: "code",
            lang: "sh",
            code: `# macOS
brew install git gh

# Linux
sudo apt install git gh

# Windows: install Git for Windows (https://git-scm.com/download/win)
# and GitHub CLI (https://cli.github.com/).`,
          },
        ],
      },
      {
        title: "2. Install a C++17 compiler and CMake",
        blocks: [
          {
            type: "text",
            text: "You need a C++17 compiler, CMake 3.20 or newer, and CTest. The labs assume Windows 11 with MSVC in the classroom, but the repository builds on macOS and Linux too.",
          },
          {
            type: "code",
            lang: "sh",
            code: `# macOS
xcode-select --install
brew install cmake boost

# Linux
sudo apt install build-essential cmake libboost-dev

# Windows: install Visual Studio 2022 with the "Desktop development with
# C++" workload and CMake, then install Boost headers from an approved
# internal package or vcpkg mirror.`,
          },
        ],
      },
      {
        title: "3. Install Boost.Test headers",
        blocks: [
          {
            type: "text",
            text: "Tests use boost/test/unit_test.hpp and boost/test/included/unit_test.hpp. Boost 1.70 or newer is required. Headers alone are enough; no library link step is needed.",
          },
          {
            type: "code",
            lang: "bash",
            code: `# Verify Boost is discoverable
cmake --preset debug`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "If Boost lives in a non-standard location, configure with -DBOOST_ROOT=/path/to/boost.",
          },
        ],
      },
      {
        title: "4. Install VS Code extensions",
        blocks: [
          {
            type: "table",
            headers: ["Extension", "Purpose"],
            rows: [
              ["GitHub Copilot", "Completions and chat in the editor"],
              ["GitHub Copilot Chat", "Chat view, agents, and prompt files"],
              ["C/C++", "IntelliSense, navigation, and debugging"],
              ["CMake Tools", "Configure, build, and run CTest from the editor"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Organization policy: install only extensions and features approved for your environment. Copilot must be enabled by your organization before the workshop.",
          },
        ],
      },
      {
        title: "Toolchain reference",
        blocks: [
          {
            type: "table",
            headers: ["Component", "Minimum", "Verify with", "Note"],
            rows: [
              ["Git", "Current release", "git --version", "Branch and issue workflow"],
              ["GitHub CLI", "Current release", "gh --version", "Optional issue context for agents"],
              ["C++ compiler", "C++17", "cmake --preset debug", "MSVC, GCC, or Clang"],
              ["CMake and CTest", "3.20", "cmake --version", "Presets drive every gate"],
              ["Boost.Test headers", "1.70", "Configure step", "Header only, no link step"],
              ["VS Code extensions", "Listed above", "Extensions view", "Policy approval required"],
            ],
          },
          {
            type: "list",
            items: [
              "Configure with cmake --preset debug -DBOOST_ROOT=/path/to/boost when Boost is outside the default search path.",
              "CMake configuration downloads nothing. Do not add FetchContent, vcpkg, or Conan dependencies without an approved offline mirror.",
              "Boost.Test runs in header-only mode, so no compiled Boost library is needed.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Platform differences: Windows uses the Visual Studio 2022 C++ workload and an approved Boost package or vcpkg mirror. macOS and Linux install Boost headers through the system package manager. Never install an extension or preview feature that policy has not approved.",
          },
        ],
      },
      {
        title: "Tools used and example output",
        blocks: [
          {
            type: "list",
            items: [
              "Terminal: all configure, build, and test commands",
              "VS Code: editing and Copilot interaction",
              "Git and GitHub CLI: repository and issue workflow",
            ],
          },
          {
            type: "code",
            lang: "text",
            code: `$ cmake --version
cmake version 3.25.1

$ g++ --version | head -1
g++ (Debian 12.2.0-14+deb12u1) 12.2.0

$ echo '#include <boost/test/unit_test.hpp>' | g++ -x c++ -std=c++17 -fsyntax-only -
(no output means Boost headers are discoverable)

$ cmake --preset debug
-- Configuring done
-- Generating done`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "sit-1",
        title: "Verify the toolchain end to end",
        description:
          "Install the toolchain, then prove it with the repository: configure, check Boost discoverability, and record the versions.",
        steps: [
          "Install Git, a C++17 compiler, CMake, and Boost.Test headers per platform",
          "Run cmake --preset debug and confirm configuration completes with no downloads",
          "Record git --version, cmake --version, and the compiler version in your notes",
        ],
        outcome: "A working toolchain with the versions recorded and configuration completing offline.",
      },
    ],
  },
  {
    slug: "setup-configure-copilot",
    num: 20,
    title: "Setup 2: Configuring GitHub Copilot",
    summary:
      "Connect Copilot to VS Code, confirm your entitlement, and review the repository guidance and organization controls that apply to the labs.",
    goals: [
      "Sign in to Copilot and confirm an active seat",
      "Know every Copilot surface used in the labs",
      "Review the repository customization files before changing anything",
      "Install the CLI and MCP servers only when approved",
    ],
    level: "Beginner",
    tools: "VS Code, GitHub account, browser",
    sections: [
      {
        title: "1. Sign in to Copilot",
        blocks: [
          {
            type: "ordered",
            items: [
              "Open VS Code.",
              "Select the Copilot icon in the activity bar and choose Sign in.",
              "Complete authentication with your approved GitHub account.",
              "Confirm the Copilot status item shows your account and an active seat.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Seats and entitlements: Business and Enterprise seats differ in available features and policy controls. Your administrator decides which models, preview features, and MCP servers are enabled.",
          },
        ],
      },
      {
        title: "2. Confirm Copilot surfaces",
        blocks: [
          {
            type: "table",
            headers: ["Surface", "Where", "Used in the labs"],
            rows: [
              ["Inline completions", "Editor", "Accepting, partially accepting, and steering C++ suggestions"],
              ["Next edit suggestions", "Editor", "Small follow-up edits in headers and sources"],
              ["Chat view", "Side bar", "Context, slash commands, checkpoints"],
              ["Ask, Edit, Agent, Plan", "Chat modes", "Exploration, edits, multi-step work, planning"],
              ["Copilot CLI", "Terminal", "Programmatic and scripted use, if approved"],
              ["Copilot coding agent", "github.com", "Issue to pull request delegation in Lab 3"],
            ],
          },
        ],
      },
      {
        title: "3. Review repository guidance",
        blocks: [
          {
            type: "text",
            text: "GitHub Copilot supports several ways to steer its behavior. The table lists every option, where it lives, and whether this workshop uses it. Check the customization cheat sheet for current details.",
          },
          {
            type: "table",
            headers: ["Option", "Where it lives", "Purpose", "In this repo"],
            rows: [
              ["Custom instructions, repository wide", "AGENTS.md", "Build and test commands, C++ rules, validation gates", "Yes"],
              ["Custom instructions, repository wide", ".github/copilot-instructions.md", "Repository-wide Copilot guidance", "Yes"],
              ["Custom instructions, path specific", ".github/instructions/*.instructions.md", "Rules scoped to C++ and CMake files", "Yes"],
              ["Custom instructions, personal or organization", "GitHub account or organization settings", "Preferences that follow a user or apply across repositories", "No"],
              ["Prompt files", ".github/prompts/*.prompt.md", "Reusable plan, review, and test prompts", "Yes"],
              ["Custom agents", ".github/agents/*.agent.md", "Specialist personas with a narrow tool set", "Yes"],
              ["Agent skills", ".github/skills/<skill-name>/SKILL.md", "Team procedures that Copilot loads when relevant", "Yes"],
              ["Hooks", ".github/hooks/*.json", "Shell commands that run at defined agent lifecycle events", "No"],
              ["MCP servers", "mcp.json or repository MCP settings", "Connections to external tools and data sources", "Lab 2"],
              ["Subagents", "Runtime process, no file", "Isolated delegated work started by an agent", "Lab 3"],
              ["Copilot connectors", "GitHub account or organization settings", "Project context from connected external services", "No"],
              ["Copilot memory", "Personal and repository settings on GitHub", "Facts and preferences that persist across sessions", "No"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Do not change these yet. Read them now - Lab 1 asks you to curate them. Changing them before the lab removes the before-and-after comparison.",
          },
        ],
      },
      {
        title: "4. Optional: Copilot CLI and MCP",
        blocks: [
          {
            type: "list",
            items: [
              "Install Copilot CLI only if it is on the approved software list.",
              "MCP servers used in Lab 2 must come from an organization allowlist.",
              "Use read-only scopes where possible. Do not paste tokens into prompts or files.",
            ],
          },
        ],
      },
      {
        title: "Customization file reference",
        blocks: [
          {
            type: "text",
            text: "Copilot reads customization files from fixed locations. The extension and scope decide when a file is loaded.",
          },
          {
            type: "table",
            headers: ["File", "Extension", "Scope", "Loaded"],
            rows: [
              ["Repository instructions", "copilot-instructions.md", "Whole repository", "Always"],
              ["Path instructions", "*.instructions.md", "applyTo globs", "When a matching file is in context"],
              ["Agent facing rules", "AGENTS.md", "Every coding agent", "Always"],
              ["Prompt file", "*.prompt.md", "One invoked interaction", "On demand"],
              ["Custom agent", "*.agent.md", "One specialist role", "When selected"],
              ["Skill", "SKILL.md", "One packaged procedure", "When the description matches"],
            ],
          },
          {
            type: "code",
            lang: "yaml",
            code: `---
applyTo: "**/*.cpp, **/*.hpp"
---`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Repository files live under .github/ and are reviewable in a pull request. Personal and organization instructions combine with these files and are not versioned here. applyTo is the field that narrows a path instruction - keep the glob narrow. Not every Copilot surface reads every file type; check the customization cheat sheet before relying on one.",
          },
        ],
      },
      {
        title: "Example repository instructions",
        blocks: [
          {
            type: "code",
            lang: "markdown",
            code: `# Repository instructions

- Configure, build, and test with the presets in \`CMakePresets.json\`.
- Boost.Test is header only. Do not add a test framework.
- Do not add network downloads to CMake.
- Copilot output is a proposal. A human reviews every diff.
- Keep prose in ASCII hyphens.`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "scc-1",
        title: "Inventory your Copilot customization layer",
        description:
          "Read every customization file in the repository and record which surfaces your tenant enables.",
        steps: [
          "List the instruction, prompt, agent, and skill files in the repository",
          "Sign in to VS Code and confirm the seat and enabled surfaces",
          "Record which options are enabled by policy and which are unavailable",
        ],
        outcome: "A written inventory of the customization layer and the policy controls that apply to you.",
      },
    ],
  },
  {
    slug: "setup-verify-environment",
    num: 21,
    title: "Setup 3: Verifying the Environment",
    summary:
      "Clone the repository, build it, and record the baseline behavior - the check that proves any later failure comes from your changes, not a broken workstation.",
    goals: [
      "Clone the workshop repository through the approved Git flow",
      "Configure, build, and run the CTest baseline",
      "Run the CLI and benchmark and observe the invalid-input rejection",
      "Record the baseline evidence for later labs",
    ],
    level: "Beginner",
    tools: "Terminal, CMake, CTest, VS Code",
    sections: [
      {
        title: "1. Clone the repository",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    A["Clone on a lab branch"] --> B["Configure and build debug"]
    B --> C["Run CTest"]
    C -->|"model_tests green, two seeded failures"| D["Record baseline"]
    C -->|"unexpected result"| E["Fix the environment before lab work"]`,
          },
          {
            type: "code",
            lang: "sh",
            code: `git clone https://github.com/nirgeier/Copilot-Cpp-Workshop.git
cd Copilot-Cpp-Workshop
git checkout -b lab/my-name`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Approved Git flow: use your organization's Git process if cloning through a proxy or mirror is required. Do not substitute a random external repository for the workshop material.",
          },
        ],
      },
      {
        title: "2. Configure and build",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `cmake --preset debug
cmake --build --preset debug`,
          },
          {
            type: "text",
            text: "compile_commands.json is generated in build/debug/. Point the VS Code C/C++ extension at it so Copilot sees the same flags the compiler uses.",
          },
        ],
      },
      {
        title: "3. Run the tests",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `ctest --preset debug --output-on-failure`,
          },
          {
            type: "table",
            headers: ["CTest entry", "Expected on a clean checkout"],
            rows: [
              ["model_tests", "Pass"],
              ["preprocessing_tests", "Fail in NormalizesToUnitRange"],
              ["postprocessing_tests", "Fail in ArgmaxIncludesFirstClass"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "\"No tests were found\" is a failure. CTest must discover all three entries. If it reports no tests, stop and fix the configure step before continuing.",
          },
        ],
      },
      {
        title: "4. Run the CLI and the benchmark",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `./build/debug/edge_inference_cli data/valid.json
./build/debug/edge_inference_cli data/invalid.json
./build/debug/edge_benchmark data/valid.json 500`,
          },
          {
            type: "list",
            items: [
              "The valid sample prints three confidence ordered classes.",
              "The invalid sample contains 1e309 and must be rejected with an error and a non-zero exit code.",
              "The benchmark prints p50_ms and p95_ms.",
            ],
          },
        ],
      },
      {
        title: "5. Optional sanitizer check",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `cmake --preset sanitizers
cmake --build --preset sanitizers
ctest --preset sanitizers --output-on-failure`,
          },
          {
            type: "text",
            text: "The same two tests fail under sanitizers. No sanitizer report should appear.",
          },
        ],
      },
      {
        title: "Validation command reference",
        blocks: [
          {
            type: "table",
            headers: ["Command", "Preset", "Expected baseline"],
            rows: [
              ["cmake --preset debug", "debug", "Configure succeeds, compile_commands.json is generated"],
              ["cmake --build --preset debug", "debug", "Build succeeds"],
              ["ctest --preset debug --output-on-failure", "debug", "model_tests passes, two seeded tests fail"],
              ["cmake --preset sanitizers", "sanitizers", "Configure succeeds where sanitizers exist"],
              ["ctest --preset sanitizers --output-on-failure", "sanitizers", "Same two failures, no sanitizer report"],
            ],
          },
          {
            type: "list",
            items: [
              "\"No tests were found\" means the configure step failed. Fix it before continuing.",
              "The two failing entries are deliberate starting points for Lab 2 and Lab 3, not a broken workstation.",
              "The CLI reads data/valid.json and rejects data/invalid.json, which contains 1e309.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Evidence to keep: record compiler and CMake versions, the CTest summary line, the invalid input error, and the benchmark output. Paste these exact outputs into chat later instead of describing them.",
          },
        ],
      },
      {
        title: "6. Record your baseline - expected output",
        blocks: [
          {
            type: "text",
            text: "Save the following in your notes: compiler and CMake versions, the CTest summary line, the invalid-input error message, and the benchmark output.",
          },
          {
            type: "code",
            lang: "text",
            code: `$ ctest --preset debug --output-on-failure
1/3 Test #1: preprocessing_tests ..........***Failed
  error: check std::fabs(*bounds.first - 0.0f) < 1e-5f has failed
2/3 Test #2: postprocessing_tests .........***Failed
  error: check best.label == 0u has failed [1 != 0]
3/3 Test #3: model_tests ...................   Passed

33% tests passed, 2 tests failed out of 3`,
          },
          {
            type: "text",
            text: "This is the expected baseline. A clean checkout builds, and the two failures are the starting points for the debugging and review tasks.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "sve-1",
        title: "Build and verify the starter repository",
        description:
          "Establish a baseline before you ask Copilot to change anything: configure the project, build it, run the tests and the CLI, and record the exact starting state.",
        steps: [
          "Prepare a branch (git switch -c tasks/baseline) with a clean working tree",
          "Run cmake --preset debug, cmake --build --preset debug, and capture the full output",
          "Run ctest --preset debug --output-on-failure and identify the two seeded failures by name",
          "Run the CLI on data/valid.json and data/invalid.json and the benchmark on 500 samples",
          "Run the sanitizer preset if available, or state explicitly that it is unavailable",
        ],
        outcome:
          "A recorded baseline: clean debug build, model_tests green, both seeded suites red, CLI and benchmark output attached.",
        solution: `cmake --preset debug
cmake --build --preset debug
ctest --preset debug --output-on-failure
./build/debug/edge_inference_cli data/valid.json
./build/debug/edge_inference_cli data/invalid.json
./build/debug/edge_benchmark data/valid.json 500

Expected summary: model_tests passes, preprocessing_tests and
postprocessing_tests fail. The baseline is a clean debug build with
model_tests green and the two seeded suites red. Keep the raw output,
record sanitizer status as run or unavailable, and do not change any
source file. If both seeded suites pass, the checkout was not clean.

Common failure modes: configure fails on Boost headers when headers are
below 1.70 (install from the approved offline source); a CLI parse error
for valid.json usually means the build ran from the wrong directory.`,
      },
    ],
  },
  {
    slug: "setup-container",
    num: 22,
    title: "Setup 4: Using the Workshop Container",
    summary:
      "The container image packages the C++ toolchain, Boost.Test headers, the pinned MkDocs environment, and GitHub Copilot CLI - no local installs needed.",
    goals: [
      "Know what is in the workshop image and why it holds no secrets",
      "Pull or build the image and run it with a mounted checkout",
      "Run the validation gates and sign in to Copilot CLI inside the container",
      "Build or serve the workshop site from the container",
    ],
    level: "Beginner",
    tools: "Docker, GitHub Container Registry, Copilot CLI",
    sections: [
      {
        title: "1. What is in the image",
        blocks: [
          {
            type: "table",
            headers: ["Component", "Version or source", "Used for"],
            rows: [
              ["Base image", "mirror.gcr.io/library/node:22-bookworm", "Node 22 for Copilot CLI"],
              ["Compiler", "GNU C++ from build-essential", "C++17 build"],
              ["CMake and CTest", "Debian bookworm package, 3.25 or newer", "Presets and tests"],
              ["Boost headers", "libboost-test-dev, 1.74 or newer", "Header-only Boost.Test"],
              ["Python and MkDocs", "Python 3 venv with mkdocs/requirements.txt", "Site build and serve"],
              ["GitHub Copilot CLI", "@github/copilot from npm", "Terminal labs"],
              ["Git and GitHub tooling", "git, jq, curl", "Repository and API tasks"],
              ["Helper commands", "workshop-verify, workshop-site", "Repeatable validation"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Nothing secret is baked in: the image contains no Copilot token, no credentials, and no model binary. Each participant signs in to Copilot CLI at runtime.",
          },
        ],
      },
      {
        title: "2. Get the image",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `docker pull ghcr.io/nirgeier/copilot-cpp-workshop:latest

# If the package is private, authenticate first:
echo "$(gh auth token)" | docker login ghcr.io -u nirgeier --password-stdin

# Or build locally from the repository root:
docker build -t copilot-cpp-workshop -f Dockerfile .`,
          },
          {
            type: "text",
            text: "The base image comes from a registry mirror. If your environment has direct Docker Hub access, you may change the FROM line to the official node:22-bookworm image. Build time depends on your network and machine: the image downloads apt packages, pinned Python wheels, and the Copilot CLI npm package once, then everything runs offline.",
          },
        ],
      },
      {
        title: "3. Run with your own checkout",
        blocks: [
          {
            type: "text",
            text: "Mount your repository at /work. Changes you make inside the container are written to your host checkout.",
          },
          {
            type: "code",
            lang: "sh",
            code: `docker run --rm -it \\
  -v "$PWD":/work \\
  -p 8000:8000 \\
  copilot-cpp-workshop`,
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Work on a branch: create a lab branch before starting, for example git switch -c labs/your-name. Copilot may edit files in the mounted directory.",
          },
        ],
      },
      {
        title: "4. Run with the baked baseline",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `docker run --rm -it -p 8000:8000 copilot-cpp-workshop`,
          },
          {
            type: "text",
            text: "If you do not mount a checkout, the image starts with a baseline copy of the repository at /work. Any changes in this mode are discarded when the container exits unless you commit them to a volume. Use the mount form for real lab work.",
          },
        ],
      },
      {
        title: "5. Run the validation gates",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `workshop-verify                      # configure, build, run CTest
WORKSHOP_SANITIZERS=1 workshop-verify  # add a time-capped sanitizer run

# or run the commands directly:
cmake --preset debug
cmake --build --preset debug
ctest --preset debug --output-on-failure`,
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Two failures are expected: preprocessing_tests and postprocessing_tests fail on a clean checkout. model_tests passes. Tasks assign those defects specifically; do not fix them in unrelated tasks.",
          },
        ],
      },
      {
        title: "6. Sign in to Copilot CLI",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `copilot`,
          },
          {
            type: "list",
            items: [
              "Confirm that you trust /work for this session only.",
              "If prompted, run /login and follow the device code flow.",
              "Use @CMakePresets.json to attach a file, plan mode for a plan, and /review for a diff review.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Protect your credentials: never copy a token into a lab file, a prompt, or a committed diff. Do not bake a personal token into the image.",
          },
        ],
      },
      {
        title: "7. Build or serve the site",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `workshop-site build
workshop-site serve`,
          },
          {
            type: "text",
            text: "The serve command binds to 0.0.0.0:8000 inside the container. With -p 8000:8000, open http://localhost:8000/Copilot-Cpp-Workshop/ in your browser. To rebuild the generated mkdocs.yml from its fragments, run ./init_site.sh --no-serve on a host checkout, then rebuild the image.",
          },
        ],
      },
      {
        title: "Container invocation reference",
        blocks: [
          {
            type: "table",
            headers: ["Option", "Required", "Effect"],
            rows: [
              ["--rm", "Recommended", "Remove the container when it exits"],
              ["-it", "Interactive", "Keep a terminal session open"],
              ["-v \"$PWD\":/work", "For lab work", "Mount the host checkout for persistent edits"],
              ["-p 8000:8000", "Site use", "Map the MkDocs server port"],
              ["--user \"$(id -u):$(id -g)\"", "UID mismatch only", "Avoid permission errors on mounted files"],
            ],
          },
          {
            type: "table",
            headers: ["Command or variable", "Purpose"],
            rows: [
              ["workshop-verify", "Configure, build, and run CTest"],
              ["WORKSHOP_SANITIZERS=1", "Add a time capped sanitizer run"],
              ["workshop-site build", "Build the MkDocs site"],
              ["workshop-site serve", "Serve on 0.0.0.0:8000"],
              ["copilot", "Start Copilot CLI and sign in"],
            ],
          },
        ],
      },
      {
        title: "8. Troubleshooting",
        blocks: [
          {
            type: "table",
            headers: ["Symptom", "Cause", "Fix"],
            rows: [
              ["Permission denied on mounted files", "Host UID differs from container UID 1001", "Add --user \"$(id -u):$(id -g)\" to docker run"],
              ["detected dubious ownership from git", "Mounted repo owner differs", "The image trusts /work; other paths need git config --global --add safe.directory <path>"],
              ["Port 8000 already in use", "Another server is running", "Map a different port, for example -p 8010:8000"],
              ["Image pull fails with Docker Hub auth error", "Registry authentication issue", "Use the mirror in the FROM line, as the Dockerfile does"],
              ["Sanitizer test run appears to hang", "Slow or unsupported sanitizer runtime", "Use WORKSHOP_SANITIZERS=1, which caps the run at 120 seconds"],
              ["Copilot CLI says Node is too old", "System Node below 22", "Use this image; it is based on Node 22"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Registry and policy: the image uses a registry mirror in FROM. Replace it only if your environment allows direct Docker Hub access. Package visibility is controlled in the GitHub container package settings, not by a REST endpoint.",
          },
        ],
      },
      {
        title: "9. Definition of done and summary",
        blocks: [
          {
            type: "list",
            items: [
              "The image builds from the repository root.",
              "workshop-verify shows one passing and two seeded failing test entries.",
              "workshop-site build completes with exit code 0.",
              "Copilot CLI starts and you can sign in with your own account.",
              "No token, credential, or personal path is present in a committed file.",
            ],
          },
          {
            type: "ordered",
            items: [
              "Build and run a reproducible workshop container.",
              "Use a mounted checkout for persistent lab work.",
              "Run C++ gates, site tooling, and Copilot CLI without local installs.",
            ],
          },
        ],
      },
    ],
    tasks: [],
  },
  {
    slug: "alignment-session",
    num: 23,
    title: "Foundations 1: Basic Alignment Session",
    summary:
      "A 60-minute baseline: what Copilot is, where it runs, what the C++ workspace looks like to it, and which behavior policy allows.",
    goals: [
      "Describe the Copilot capabilities and the surfaces they run on",
      "Choose the right chat mode and permission level",
      "Explain what context Copilot sees in the C++ workspace",
      "Use sessions, checkpoints, and forks to keep changes reviewable",
    ],
    level: "Beginner",
    tools: "VS Code, Copilot Chat, Copilot CLI",
    sections: [
      {
        title: "What GitHub Copilot is today",
        blocks: [
          {
            type: "text",
            text: "This 60-minute session brings everyone to the same baseline: what Copilot is, where it runs, what the C++ workspace looks like to it, and which behavior is allowed by policy.",
          },
          {
            type: "list",
            items: [
              "Copilot started as code completion and is now an agentic engineering platform.",
              "It assists across the lifecycle: understanding, planning, implementation, testing, debugging, and optimization.",
              "Plans and entitlements matter. Business and Enterprise differ in policy controls and premium requests.",
            ],
          },
          {
            type: "table",
            headers: ["Capability", "Example in this repository"],
            rows: [
              ["Completion", "Finishing a CMake target or a test case"],
              ["Chat", "Explaining preprocess or argmax"],
              ["Edit", "Renaming a symbol across header and source"],
              ["Agent", "Closing a seeded defect with build and test validation"],
              ["Plan", "Producing an implementation plan before edits"],
            ],
          },
        ],
      },
      {
        title: "Where Copilot runs",
        blocks: [
          {
            type: "list",
            items: [
              "VS Code and Visual Studio",
              "JetBrains CLion and Eclipse",
              "github.com and GitHub Mobile",
              "The terminal with Copilot CLI",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Workspace context: Copilot sees the files you open, the symbols you mention, the build commands in CMakePresets.json, and the compiler output you paste into chat. The same prompt can produce different answers with different context.",
          },
        ],
      },
      {
        title: "The chat UI: modes and permissions",
        blocks: [
          {
            type: "text",
            text: "The Copilot Chat view has two separate selectors at the bottom of the chat input. Your administrator may hide some options.",
          },
          {
            type: "table",
            headers: ["Mode", "Picker text", "What it does"],
            rows: [
              ["Interactive", "Step-by-step collaboration", "Copilot works while you steer it and review each step. This is the lab default."],
              ["Plan", "Plan first, execute when ready", "Researches the task and drafts a plan before any edits. Start Implementation hands that plan to Interactive."],
              ["Autopilot", "Works autonomously within permissions", "Keeps working across turns until it decides the task is done, without another prompt. It does not change your permission level."],
            ],
          },
          {
            type: "table",
            headers: ["Level", "What it means"],
            rows: [
              ["Manual permissions (default)", "You review actions that were not pre-approved. It does not mean every command prompts."],
              ["Assisted permissions", "A model decides which actions need your review. That reviewer can make mistakes."],
              ["Allow all", "Skips ordinary tool confirmations, including destructive ones. It does not override organization policy or sandbox limits."],
            ],
          },
          {
            type: "list",
            items: [
              "Autopilot is a mode, not a fourth permission level.",
              "Sandboxing for terminal is a separate toggle in the same picker.",
              "The chat input shows the current mode and permission level as chips.",
              "New sessions can start with a chosen level through chat.defaultConfiguration and approvals.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Workshop baseline: use Interactive with Manual permissions for the labs. Plan belongs to Lab 2. Autopilot and Allow all need an explicit decision and a human check.",
          },
        ],
      },
      {
        title: "The C++ workspace Copilot sees",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `cmake --preset debug
cmake --build --preset debug
ctest --preset debug --output-on-failure`,
          },
          {
            type: "list",
            items: [
              "CMakeLists.txt defines the library, CLI, benchmark, and test target.",
              "include/edge_inference/*.hpp declares the public interfaces.",
              "src/*.cpp implements them.",
              "tests/ holds Boost.Test suites registered with CTest.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "The generated compile_commands.json gives tooling the exact include paths and warning flags. Without it, Copilot and the C/C++ extension may guess.",
          },
        ],
      },
      {
        title: "Supplying context",
        blocks: [
          {
            type: "table",
            headers: ["Mechanism", "Use it for"],
            rows: [
              ["#file and #folder mentions", "Grounding an answer in a specific header or directory"],
              ["#codebase", "Whole-repository questions, used sparingly"],
              ["Symbol selection", "Asking about one function or class"],
              ["Compiler output", "Fixing the real error, not an imagined one"],
              ["Test output and terminal logs", "Evidence-driven debugging"],
              ["Images and screenshots", "UI questions, not C++ logic"],
            ],
          },
          {
            type: "list",
            items: [
              "Slash commands cover common actions: explain, fix, tests, docs, commit message, pull request description.",
              "Chat sessions keep history and checkpoints. Roll back an agent's edits when the direction is wrong.",
            ],
          },
        ],
      },
      {
        title: "Sessions across surfaces",
        blocks: [
          {
            type: "text",
            text: "A session groups the workspace, conversation, tool calls, and context for one task. A chat is a conversation inside a session.",
          },
          {
            type: "table",
            headers: ["Surface", "Find a previous session", "Continue or recover"],
            rows: [
              ["VS Code Chat", "Sessions list at the top of the Chat view, grouped by time", "Select a session, including Archived ones, then send a follow up"],
              ["VS Code Agents window", "Session list in the left sidebar, across workspaces", "Select a session marked Done, then restore it before replying"],
              ["Copilot CLI", "Sidebar for recent local sessions, Sessions tab for full history", "copilot --continue, copilot --resume, or /resume in session"],
              ["github.com coding agent", "Agent session list for the repository", "Open the session log and the pull request it produced"],
            ],
          },
          {
            type: "list",
            items: [
              "In VS Code, every agent response is a checkpoint. Restore Checkpoint rolls back workspace files and the conversation to that point.",
              "Checkpoints do not undo terminal commands, network calls, or changes to external services. Use Git and the external system for those.",
              "Use /fork in a chat to explore an alternative while keeping the original conversation.",
              "Session history sync is experimental and policy controlled. Turning sync off does not stop model requests.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "What a session is not: a session is not a branch. Separate chats in one workspace can edit the same files. Copilot Memory and Spaces hold context across sessions.",
          },
        ],
      },
      {
        title: "Chat control reference and responsible use",
        blocks: [
          {
            type: "table",
            headers: ["Control", "Value", "Effect"],
            rows: [
              ["Mode", "Interactive", "Step by step with steering; lab default"],
              ["Mode", "Plan", "Research and draft a plan before edits"],
              ["Mode", "Autopilot", "Keep working across turns within current permissions"],
              ["Permissions", "Manual", "Review actions that were not pre-approved"],
              ["Permissions", "Assisted", "A model decides which actions need review"],
              ["Permissions", "Allow all", "Skip ordinary confirmations, not policy or sandbox limits"],
            ],
          },
          {
            type: "list",
            items: [
              "Code referencing and public-code matching filters apply.",
              "Follow local rules for source-code context, sensitive data, and approved services.",
              "Copilot output is a proposal. A human decides what ships.",
            ],
          },
        ],
      },
      {
        title: "Example: a grounded prompt",
        blocks: [
          {
            type: "code",
            lang: "text",
            code: `Prompt: What does preprocess do, and which command proves it?
Attach: include/edge_inference/preprocessing.hpp
        src/preprocessing.cpp
        tests/test_preprocessing.cpp
        the failing CTest block

A grounded answer: "preprocess copies at most kInputSize (8) values into a
fixed width Tensor. tests/test_preprocessing.cpp asserts a [0, 1] range.
Prove it with cmake --preset debug, cmake --build --preset debug, then
ctest --preset debug --output-on-failure."

Without the attachments, the answer names no real file and guesses a command.`,
          },
          {
            type: "ordered",
            items: [
              "Identify the right Copilot surface for a task.",
              "Explain what context Copilot sees in this repository.",
              "Use checkpoints and history to keep changes reviewable.",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "als-1",
        title: "Run a grounded baseline question",
        description:
          "Ask one question about the repository with and without attached context, and compare the answers.",
        steps: [
          "Ask what a function does with no attachments and record the answer",
          "Ask the same question with the header, source, and test attached",
          "Note which claims in each answer name real files and commands",
        ],
        outcome: "Two answers side by side, showing that grounding beats description.",
      },
    ],
  },
  {
    slug: "context-engineering",
    num: 24,
    title: "Foundations 2: Context Engineering",
    summary:
      "Give Copilot the smallest sufficient evidence for a task: instruction layers, prompt files, and the grounding that pays off in C++ work.",
    goals: [
      "Run the engineer-AI feedback loop with real evidence",
      "Layer repository, path, and agent-facing instructions",
      "Package repeatable workflows as prompt files",
      "Ground C++ prompts with commands, headers, and failing output",
    ],
    level: "Intermediate",
    tools: "VS Code, .github customization files",
    sections: [
      {
        title: "The engineer-AI feedback loop",
        blocks: [
          {
            type: "text",
            text: "Context engineering is the practice of giving Copilot the smallest sufficient evidence for a task. More context is not always better; deliberate boundaries produce better C++ changes.",
          },
          {
            type: "mermaid",
            code: `flowchart TD
    T["Task in one sentence"] --> E["Evidence: files, failing test, compiler output"]
    E --> D["Inspect the diff line by line"]
    D --> C["Run build, CTest, sanitizers"]
    C --> Q{"Matches the intent?"}
    Q -->|no| E
    Q -->|yes| R["Refine the prompt with what actually happened"]`,
          },
          {
            type: "ordered",
            items: [
              "Define the task in one sentence.",
              "Provide evidence: the exact files, the failing test, the compiler output.",
              "Inspect the diff line by line.",
              "Run the checks: build, CTest, and sanitizers where available.",
              "Refine the prompt with what actually happened.",
            ],
          },
          {
            type: "callout",
            calloutKind: "success",
            text: "Grounding beats length. A short prompt with tests/test_preprocessing.cpp, src/preprocessing.cpp, and the failing assertion is more useful than a long description of the repository.",
          },
        ],
      },
      {
        title: "Layering instructions",
        blocks: [
          {
            type: "table",
            headers: ["Layer", "Location in this repository", "Scope"],
            rows: [
              ["Repository wide", ".github/copilot-instructions.md", "Every Copilot interaction here"],
              ["Path specific", ".github/instructions/cpp.instructions.md", "**/*.cpp, **/*.hpp"],
              ["Path specific", ".github/instructions/cmake.instructions.md", "**/CMakeLists.txt"],
              ["Agent facing", "AGENTS.md", "All coding agents, not just Copilot"],
            ],
          },
          {
            type: "list",
            items: [
              "Path rules use applyTo glob patterns. Keep them narrow.",
              "AGENTS.md is shared across tools. Put durable project facts there, not tool-specific syntax.",
              "Personal and organization instructions combine with repository files. Repository rules are the ones you can review and version.",
            ],
          },
        ],
      },
      {
        title: "Reusable prompt files",
        blocks: [
          {
            type: "list",
            items: [
              "Prompt files are *.prompt.md under .github/prompts/.",
              "Frontmatter declares description, agent, and optional model and tools.",
              "Invoke them with / in chat.",
            ],
          },
          {
            type: "table",
            headers: ["Prompt in this repository", "Purpose"],
            rows: [
              ["plan-implementation.prompt.md", "Turn an issue into a repository-grounded plan"],
              ["review-diff.prompt.md", "Review the current diff against the C++ checklist"],
              ["generate-tests.prompt.md", "Add focused Boost.Test cases"],
            ],
          },
        ],
      },
      {
        title: "C++ grounding that pays off",
        blocks: [
          {
            type: "list",
            items: [
              "Give the exact build and test commands from CMakePresets.json.",
              "Mention the formatter and warning policy: -Wall -Wextra -Wpedantic or /W4.",
              "Point to the header before the source so Copilot respects the public interface.",
              "Include the failing Boost.Test output instead of describing the failure.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Context drift: in long sessions, Copilot can lose track of earlier constraints. Refresh context by restating the acceptance criteria and the validation gates before each new task.",
          },
        ],
      },
      {
        title: "Instruction layer reference",
        blocks: [
          {
            type: "text",
            text: "Layers combine. Only the repository files are reviewable in a pull request.",
          },
          {
            type: "table",
            headers: ["Layer", "File or location here", "Scope", "Frontmatter key"],
            rows: [
              ["Repository instructions", ".github/copilot-instructions.md", "Every interaction here", "None"],
              ["Path instructions", ".github/instructions/*.instructions.md", "applyTo globs", "applyTo"],
              ["Agent facing rules", "AGENTS.md", "All coding agents", "None"],
              ["Prompt file", ".github/prompts/*.prompt.md", "Invoked task", "description, agent, optional model and tools"],
              ["Space", "Copilot Chat", "Curated shared sources", "Not a file"],
            ],
          },
          {
            type: "code",
            lang: "yaml",
            code: `---
applyTo: "**/*.cpp, **/*.hpp"
---`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Restate acceptance criteria and validation gates before each new task in a long session. More context is not better: name the exact files and the failing output.",
          },
        ],
      },
      {
        title: "Copilot spaces",
        blocks: [
          {
            type: "list",
            items: [
              "A Space is a curated collection of code, documents, and specifications used as shared team context.",
              "Useful for holding the syllabus, the review checklist, and the repository together during a workshop.",
              "Treat content in a Space like code: review it and keep it current.",
            ],
          },
        ],
      },
      {
        title: "Example: a scoped test instruction file",
        blocks: [
          {
            type: "code",
            lang: "markdown",
            code: `---
applyTo: "tests/**"
---

# Test rules for edge_inference

- Use Boost.Test in header-only mode. Do not add a test framework.
- Add one assertion that proves the reported behavior.
- Never delete, skip, or weaken an assertion to get a green run.`,
          },
          {
            type: "ordered",
            items: [
              "Choose context deliberately and set boundaries.",
              "Explain the difference between repository, path, and agent instructions.",
              "Use a prompt file for a repeatable workflow.",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cxe-1",
        title: "Ground a change with the smallest sufficient evidence",
        description:
          "Take one task and run it twice: once with a vague prompt and once with the minimal evidence set.",
        steps: [
          "Write the task in one sentence",
          "Name the exact files, the failing assertion, and the validation commands",
          "Compare both outcomes and record which context was actually needed",
        ],
        outcome: "A grounded prompt you can reuse, and a note on what the model did not need.",
      },
    ],
  },
  {
    slug: "documentation-map",
    num: 25,
    title: "Foundations 3: Official Documentation Map",
    summary:
      "Every lab grounded in the GitHub Copilot documentation: the map to verify a claim, check feature availability, or prepare an update.",
    goals: [
      "Find the official article behind every lab claim",
      "Check the reference pages worth consulting before teaching a feature",
      "Keep workshop labs tied to current documentation",
    ],
    level: "Beginner",
    tools: "docs.github.com, github.blog",
    sections: [
      {
        title: "About this page",
        blocks: [
          {
            type: "text",
            text: "Each lab in this section is grounded in the GitHub Copilot documentation. Use this map to verify a claim, check current feature availability, or prepare an update for the next workshop run. Documentation changes often - treat this map as a starting point, and check the linked article before teaching a feature as current.",
          },
        ],
      },
      {
        title: "Foundations and features",
        blocks: [
          {
            type: "table",
            headers: ["Lab", "Official documentation"],
            rows: [
              ["1. Alignment session", "What is GitHub Copilot; Features; Best practices"],
              ["2. Context engineering", "Prompting and context; Custom instructions"],
              ["3. Custom agents and skills", "Custom agents; Agent skills; Hooks"],
            ],
          },
        ],
      },
      {
        title: "Customization labs",
        blocks: [
          {
            type: "table",
            headers: ["Lab", "Official documentation"],
            rows: [
              ["5. Agent skills", "Agent skills; Adding skills for CLI; Adding skills for cloud agent"],
              ["6. Custom agents", "Custom agents; Cloud agent custom agents; Custom agents in the IDE"],
              ["11. Prompt files and instructions", "Prompt files; Custom instructions"],
              ["16. Hooks", "Hooks; Hooks reference"],
            ],
          },
        ],
      },
      {
        title: "Model, agent, and tool labs",
        blocks: [
          {
            type: "table",
            headers: ["Lab", "Official documentation"],
            rows: [
              ["7. Choosing a model", "Supported models; Auto model selection; Models and pricing; Changing the chat model"],
              ["12. MCP and connectors", "Model Context Protocol; Extend Chat with MCP; Configure repository MCP"],
              ["13. Agent mode and plan mode", "Agent mode; Plan mode"],
              ["14. Subagents", "Subagents; Delegating and parallelizing work"],
              ["15. Copilot CLI", "CLI overview; CLI best practices; CLI reference"],
            ],
          },
        ],
      },
      {
        title: "Review, debugging, and administration labs",
        blocks: [
          {
            type: "table",
            headers: ["Lab", "Official documentation"],
            rows: [
              ["8. Debugging", "Get IDE code suggestions; Agentic code review in CLI"],
              ["9. Usage review", "Usage metrics; Monitor AI credits; Review user activity; Content exclusion changes"],
              ["10. Code review", "Code review; Use code review; Review Copilot output"],
              ["17. Spaces and Memory", "Spaces; Creating a Space; Copilot Memory"],
              ["18. Completions and chat", "Get IDE code suggestions; Responsible use of chat"],
            ],
          },
        ],
      },
      {
        title: "Changelog sources",
        blocks: [
          {
            type: "table",
            headers: ["Release", "Official changelog article"],
            rows: [
              ["Connectors", "Eight more connectors"],
              ["Gemini 4 Neon", "Model release"],
              ["Team customizations", "Customize Copilot for your team"],
              ["GPT-6.2 Astra and Sol", "Model release"],
              ["Fusion", "Fusion updates"],
              ["Copilot app", "Ignite releases"],
              ["Code review", "Adaptive, secrets, and more"],
              ["MAI Code 2", "Model release"],
              ["JetBrains", "Ignite releases"],
              ["Agent 365", "Activity monitoring"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "See the Latest Copilot Changes lesson for the workshop status of each item.",
          },
        ],
      },
      {
        title: "Reference pages worth checking",
        blocks: [
          {
            type: "table",
            headers: ["Reference", "Why"],
            rows: [
              ["Feature matrix", "Which client and version supports a feature"],
              ["Customization cheat sheet", "Where each customization file lives"],
              ["Custom agents configuration", "Supported frontmatter properties"],
              ["Hooks reference", "Supported events and input and output shape"],
              ["Metrics data", "Definitions of fields such as last_activity_at"],
              ["CLI session data", "Resume a previous CLI session, rename and sync sessions"],
              ["Multiple CLI sessions", "Sessions tab, sidebar, local and cloud sessions"],
              ["CLI command reference", "--continue, --resume, /session, /context, /usage, /diagnose"],
              ["CLI configuration directory", "Log files, logLevel, and --log-dir"],
              ["Manage agent sessions", "Cloud sessions and CLI sessions in one view"],
              ["VS Code sessions", "Find and resume IDE sessions; forks and checkpoints"],
              ["VS Code chat debugging", "Prompt, context, and tokens sent to the model"],
              ["GitHub trust center", "Data handling and security posture"],
            ],
          },
        ],
      },
      {
        title: "Maintaining these labs",
        blocks: [
          {
            type: "ordered",
            items: [
              "Reopen the linked official article and note the access date in your workshop notes.",
              "Change only the claim that moved. Do not rewrite the whole lab.",
              "Keep exercises tied to files that exist in this repository.",
              "Keep prose in ASCII hyphens, as required by AGENTS.md.",
              "Rebuild the site and confirm the nav label is present.",
            ],
          },
          {
            type: "code",
            lang: "text",
            code: `Claim: Auto selection gives a 10 percent discount on model costs in paid plans.
Source: https://docs.github.com/en/copilot/concepts/models/auto-model-selection
Access date: 2026-11-24
Verdict: Confirmed for Copilot Chat and Copilot cloud agent. Quote the scope,
         not just the number.

Claim: Repository hooks live in .github/hooks/*.json.
Source: https://docs.github.com/en/copilot/concepts/customizations/hooks
Access date: 2026-11-24
Verdict: Confirmed for Copilot CLI and Copilot cloud agent.`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "dcm-1",
        title: "Verify one lab claim against the docs",
        description:
          "Pick a claim your team teaches, reopen the official article, and record the verdict with an access date.",
        steps: [
          "Choose one claim from your workshop notes",
          "Open the linked official article and read the current wording",
          "Record the source URL, access date, and a confirmed/corrected verdict",
        ],
        outcome: "A dated verification record your team can trust instead of stale notes.",
      },
    ],
  },
  {
    slug: "latest-copilot-changes",
    num: 26,
    title: "Foundations 4: Latest Copilot Changes",
    summary:
      "The GitHub Copilot releases from 17 and 18 November 2026, each mapped to the workshop - with sources, statuses, and where to apply them.",
    goals: [
      "Name the November 2026 Copilot releases and their status",
      "Map each release item to the lab that should teach it",
      "Distinguish general availability from public preview in your notes",
    ],
    level: "Intermediate",
    tools: "github.blog changelog, VS Code, github.com",
    sections: [
      {
        title: "1. Source and scope",
        blocks: [
          {
            type: "text",
            text: "This lab records the GitHub Copilot releases from 17 and 18 November 2026 and maps each change to the workshop. All items below come from the GitHub Changelog with the copilot label. Check the linked changelog articles before teaching a feature: treat a public preview item as subject to change and an item with a date as a point in time, not a promise about your tenant.",
          },
          {
            type: "table",
            headers: ["Date", "Release", "Workshop status before this lab"],
            rows: [
              ["18 Nov", "Eight more connectors", "Partial, generic MCP coverage only"],
              ["18 Nov", "Gemini 4 Neon", "Missing"],
              ["18 Nov", "Team customizations for plugins", "Missing"],
              ["17 Nov", "GPT-6.2 Astra and Sol", "Missing"],
              ["17 Nov", "Copilot Fusion updates", "Partial, one mention in Lab 07"],
              ["17 Nov", "Copilot app at Microsoft Ignite", "Missing"],
              ["17 Nov", "Copilot code review updates", "Partial, Adaptive effort only"],
              ["17 Nov", "MAI Code 2 and MAI Code 2 Flash", "Missing"],
              ["17 Nov", "JetBrains at Microsoft Ignite", "Missing"],
              ["17 Nov", "Activity monitoring through Agent 365", "Missing"],
            ],
          },
        ],
      },
      {
        title: "2. Eight more connectors",
        blocks: [
          {
            type: "text",
            text: "GitHub-verified MCP servers, called connectors, now include Box, Buildkite, Calendly, ClickUp, Mixpanel, Supabase, Webflow, and Wix. They join more than 25 existing services such as Slack, Figma, and Sentry. They are in public preview for all plans.",
          },
          {
            type: "code",
            lang: "text",
            code: `Copilot CLI:
/mcp -> Connectors tab -> Connect on the service you need
Example prompt: "Why did the latest Buildkite build fail, and fix the code."

Copilot app: Customize -> select Connect on the service
VS Code:     Agents window -> Customizations -> connect the service
github.com:  Copilot customization page -> select the service -> Connect`,
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Admin requirements: for Copilot Business or Enterprise, an administrator must enable the Editor preview features policy. If the enterprise MCP allowlist names connectors individually instead of using a wildcard, the new connectors must be added to it. Some services also need admin side enablement, such as allowing Box MCP access. Ground this in Lab 12: connect one approved service, list its tools, and grant only the tools the task needs.",
          },
        ],
      },
      {
        title: "3. Team customizations for plugins",
        blocks: [
          {
            type: "text",
            text: "Team customizations are generally available for organization teams. Team maintainers and organization owners can select approved Agent Plugins as team defaults. This sits between individual customization and organization wide policy.",
          },
          {
            type: "list",
            items: [
              "Open the organization team on github.com and select Customize Copilot.",
              "Browse plugins from built in marketplaces, enterprise marketplaces, and marketplaces added by the team.",
              "Add a marketplace from a GitHub repository that contains a plugin marketplace, then enable individual plugins.",
              "Selected plugins are enabled by default for direct members in VS Code, the Copilot app, and Copilot CLI.",
              "Child teams do not inherit them. Team defaults are optional and members can turn a plugin off where policy permits.",
              "Enterprise and organization policies take precedence over team choices.",
              "Available for Copilot Business and Copilot Enterprise.",
            ],
          },
          {
            type: "code",
            lang: "text",
            code: `Team: cpp-platform
  default plugins: [approved-review-plugin, approved-test-plugin]
  marketplaces: [built-in, enterprise-marketplace, team-marketplace]
  inherited by child teams: no
  member opt-out: yes, where policy permits
  policy overrides: enterprise and organization policies win`,
          },
        ],
      },
      {
        title: "4. New models",
        blocks: [
          {
            type: "text",
            text: "Three announcement posts added models to the picker. The workshop uses <approved-model-id> placeholders, so add the names when your tenant has them.",
          },
          {
            type: "code",
            lang: "text",
            code: `Gemini 4 Neon
  Status: generally available
  Plans: Pro+, Max, Business, Enterprise
  Strength: agentic coding, multistep tool use, knowledge work
  Vendor claim: close to Gemini 4 Carbon quality at lower token cost per task,
    faster first response, fewer unrequested changes, fewer unsupported claims.
  Billing: provider list pricing under usage-based billing
  Access: model policy in Copilot settings

GPT-6.2 Astra and Sol
  Status: generally available
  Plans: Pro+, Max, Business, Enterprise
  Astra: agentic coding and terminal work; fewer tokens than GPT-6 Astra.
  Sol: complex agentic coding and in-depth code review; nearly twice as many
    real issues found as GPT-6.1 Sol in early testing.
  Billing: provider list pricing under usage-based billing

MAI Code 2 and Flash
  Status: generally available
  Code 2: deep debugging, multi-file implementation, refactoring,
    repository-wide reasoning. Pro+, Max, Business, Enterprise.
  Flash: code explanations, targeted edits, routine fixes, rapid iteration.
    Free, Student, Pro, Pro+, Max, Business, Enterprise.
  Billing: GitHub AI credits under usage-based billing`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Model policy: new models are enabled automatically under default model enablement unless an administrator turned off the global default or explicitly disabled the model. Granular per model control is in preview. Check the supported models reference for current client availability.",
          },
        ],
      },
      {
        title: "5. Copilot Fusion updates",
        blocks: [
          {
            type: "list",
            items: [
              "Fusion is the system that chooses and coordinates models for a task. You pick Fusion in the model picker and set an effort level.",
              "Fusion is listed on public Terminal-Bench 4.1 leaderboards from Stanford, Harbor, and the Laude Institute. Fusion Max scored 71.2 percent resolution, 5.4 points ahead of Opus 5.5 and Fable 5.2, at 88 percent less cost than Fable 5.2 and 57 percent less than Opus 5.5. Quote the article and its date, not a fresh benchmark.",
              "Fusion is selectable on the latest github.com, Visual Studio, and GitHub Mobile beta apps for iOS and Android.",
              "Effort tiers in this release: Standard, High, and Max.",
              "Component models: Claude Sonnet 5.5 in Fusion Max, GPT-6.1 Terra in Fusion High, and MAI-Code-2 in Fusion Standard.",
            ],
          },
          {
            type: "code",
            lang: "text",
            code: `Model picker: Copilot Fusion
Effort: Max
Use for: hard terminal tasks, cross-cutting C++ debugging
Record: displayed effort, surface, credits, and the exact prompt`,
          },
        ],
      },
      {
        title: "6. Copilot app at Microsoft Ignite",
        blocks: [
          {
            type: "list",
            items: [
              "Azure DevOps repositories, public preview: clone a repo, create a branch, make changes, and open a pull request from the Copilot app. Track status in the sidebar, use Fix on a review comment, and enable agent merge so an agent fixes CI failures and completes the PR once Azure DevOps checks pass. Cloud sessions are not available for Azure DevOps repositories.",
              "Browser use, public preview: the Chrome extension lets Copilot fill forms, read pages, and test or debug a web app in an isolated tab group with Chromium browsers. It is off by default; install the extension, then enable both Computer Use and Browser Use. Browser use also exists in Copilot CLI, VS Code, and JetBrains.",
              "GitHub Enterprise Server: you can bring your GHES instance into the app.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Classroom fit: this workshop uses github.com and a local C++ checkout. Treat Azure DevOps, GHES, and browser use as awareness items unless your organization uses them.",
          },
        ],
      },
      {
        title: "7. Copilot code review updates",
        blocks: [
          {
            type: "text",
            text: "Five changes shipped together. Adaptive effort was the only one previously mentioned in the workshop.",
          },
          {
            type: "code",
            lang: "text",
            code: `Adaptive effort
  Status: public preview
  Behavior: Copilot reads pull request complexity and risk, then picks
    Lite, Balanced, or Max. Each review shows the level it picked.
  Select per PR from the Reviewers bar, or set a default in personal,
  repository, organization, or enterprise settings.
  Balanced stays the default. Adaptive never exceeds the configured maximum.

Cross-repository context
  Status: public preview
  Behavior: reviews can use related public repositories' default branches
  to find dependent code and documentation.
  Admin control: the "Search public repositories" setting.

Secret detection
  Status: public preview
  Behavior: flags exposed credentials in review comments before merge.
  Deterministic: 500+ secret types from 150+ partners through the
    secret scanning partnership program.
  AI/ML: detects secrets without a recognizable format.
  Enable: repository or organization settings > Copilot > Code review.

Repository insights
  Shows how Copilot review feedback is addressed and used per repository.

Azure Repos
  Status: generally available
  Setup: organization, project, or repository level; add a branch policy to
    request Copilot review automatically, or request it from Reviewers.
  Effort: Lite or Balanced default, or choose per review.
  Custom instructions and agent skills tailor feedback.
  Audit log records enable, disable, and settings changes.`,
          },
        ],
      },
      {
        title: "8. JetBrains at Microsoft Ignite",
        blocks: [
          {
            type: "list",
            items: [
              "Cloud sandbox, public preview: sessions run in an isolated GitHub hosted environment instead of locally. Copilot can edit, run commands, and run tests there, and parallel sessions are possible.",
              "Remote access, public preview: expose a JetBrains chat to other Copilot clients such as VS Code and the Copilot app, or reopen a remote session from history.",
              "Browser use, public preview: with the GitHub Copilot Chrome extension, enable it under GitHub Copilot > Chat > Enable Browser Use.",
              "On-device voice dictation, public preview: supported native plugin packages with Editor Preview enabled; download a model and opt in. Transcripts remain editable drafts until Send.",
              "Split mode remote development: chat and editor UI on the local client, Copilot operations on the remote backend.",
              "User experience: conversation timing, context usage shortcuts, historical diffs, simpler follow-up controls, and chat reliability improvements.",
            ],
          },
        ],
      },
      {
        title: "9. Activity monitoring through Microsoft Agent 365",
        blocks: [
          {
            type: "list",
            items: [
              "Enterprises can stream GitHub Copilot audit activity into Microsoft Agent 365.",
              "Coverage includes cloud agents on github.com, Copilot CLI, VS Code, Visual Studio, and partner IDEs such as JetBrains and Eclipse.",
              "Administrators can review user sessions with prompts, responses, and tool calls, and view usage trends in Agent 365.",
              "Additional risk context is available in Microsoft Purview and Defender.",
              "Requirement: GitHub Enterprise Cloud with Enterprise Managed Users. Setup uses enterprise audit log streaming.",
            ],
          },
        ],
      },
      {
        title: "10. Where to apply this in the course",
        blocks: [
          {
            type: "table",
            headers: ["Release item", "Update these labs"],
            rows: [
              ["Connectors", "Lab 12 and task 09"],
              ["Team customizations", "Lab 01 alignment and Lab 06 agent roles"],
              ["New models", "Lab 07 and task 04"],
              ["Fusion", "Lab 07"],
              ["Copilot app", "Lab 01 alignment"],
              ["Code review updates", "Lab 10 and task 07"],
              ["JetBrains features", "Lab 13 agent mode"],
              ["Agent 365", "Lab 09 and task 06"],
            ],
          },
          {
            type: "list",
            items: [
              "Definition of done: each release item above is traceable to a linked changelog article; public preview items are labeled as such in your notes; your tenant was checked for the models and features you plan to demo; the relevant existing labs were updated or you recorded a gap with an owner; no benchmark number is quoted without its article and date.",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "lcc-1",
        title: "Trace one release item to your tenant",
        description:
          "Pick one November 2026 release item and record its status, source, and where your organization stands.",
        steps: [
          "Choose one item (a connector, a model, or a code review feature)",
          "Read the linked changelog article and note GA vs public preview",
          "Check your tenant settings and record whether the feature is available to you",
        ],
        outcome: "A dated record connecting the release note to what your tenant actually has.",
      },
    ],
  },
  {
    slug: "models-cost-governance",
    num: 27,
    title: "Agent Mode 1: Models, Cost and Governance",
    summary:
      "Model choice is an engineering decision: pick the cheapest model that can do the task reliably, pin it when the team agrees, and respect the policies.",
    goals: [
      "Match a model to a task using the picker guidance",
      "Explain premium requests and multipliers",
      "State which organization policies constrain model and tool choice",
    ],
    level: "Intermediate",
    tools: "Chat model picker, organization policy settings",
    sections: [
      {
        title: "1. The model picker",
        blocks: [
          {
            type: "list",
            items: [
              "Frontier reasoning models handle cross-cutting template changes, ABI concerns, and hard debugging.",
              "Fast lightweight models handle boilerplate, test scaffolding, and documentation.",
              "Auto selection is convenient, but override it when the task demands deeper reasoning.",
            ],
          },
          {
            type: "table",
            headers: ["Task in this repository", "Suggested choice"],
            rows: [
              ["Explore the include graph", "Fast model"],
              ["Rewrite a public template interface", "Reasoning model"],
              ["Generate a Boost.Test case", "Fast model"],
              ["Diagnose a sanitizer finding", "Reasoning model"],
              ["Write lab documentation", "Fast model"],
            ],
          },
        ],
      },
      {
        title: "2. Premium requests and multipliers",
        blocks: [
          {
            type: "list",
            items: [
              "Some models consume premium requests at a higher multiplier.",
              "Plan usage across a workshop day so the team does not exhaust seats.",
              "Measure on your own tasks: same prompt, same context, evidence-based comparison.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Pinning a model: prompt files and custom agents can declare a preferred model. Use that only when the team has agreed the model is right for the task.",
          },
        ],
      },
      {
        title: "3. Bring your own model",
        blocks: [
          {
            type: "list",
            items: [
              "Some setups allow an organization-provided model endpoint.",
              "This changes data-handling and governance obligations.",
              "Get approval before enabling it. Do not paste keys into prompts or repository files.",
            ],
          },
        ],
      },
      {
        title: "Model and policy reference",
        blocks: [
          {
            type: "table",
            headers: ["Control", "Where it is set", "Effect"],
            rows: [
              ["Model picker", "Chat client", "Auto, tier bias, or a pinned model"],
              ["Prompt file frontmatter", ".github/prompts/*.prompt.md", "Preferred model for one workflow"],
              ["Agent profile frontmatter", ".github/agents/*.agent.md", "Preferred model for one role"],
              ["Model allowlist", "Organization policy", "Blocks non-approved models"],
              ["Premium request multiplier", "Plan and model", "Multiplies request cost"],
              ["Content exclusion", "Organization or repository", "Keeps paths out of Copilot context"],
              ["Audit log", "Organization settings", "Records policy and content changes"],
            ],
          },
          {
            type: "list",
            items: [
              "Prefer the cheapest model that solves the task reliably. Pin only by team agreement.",
              "Bring your own model changes data handling obligations and needs approval.",
              "Never paste a provider key into a prompt or a repository file.",
            ],
          },
        ],
      },
      {
        title: "4. Organization policies",
        blocks: [
          {
            type: "list",
            items: [
              "Feature enablement: chat, agents, preview features, and coding agent.",
              "Model allowlists and preview model access.",
              "MCP server registry, toolsets, and read-only modes.",
              "Content exclusion, audit logs, and retention settings.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Governance is a control, not a suggestion: a model or tool that is not approved cannot be used in the lab, even if it produces a better answer. Challenge any suggestion that would move source outside the governed environment. A model that is not allowlisted cannot be used, even if it answers better.",
          },
        ],
      },
      {
        title: "Example: an allowlist record",
        blocks: [
          {
            type: "code",
            lang: "json",
            code: `{
  "policy": "copilot-model-allowlist",
  "default": "auto:balance",
  "allowed": [
    "auto",
    "fast-approved-model-id",
    "reasoning-approved-model-id"
  ],
  "denied": ["preview-evaluation-model"],
  "notes": [
    "Use reasoning for ABI and sanitizer work only.",
    "Bring your own key requires separate approval."
  ]
}`,
          },
          {
            type: "text",
            text: "Replace the placeholder IDs with models from your organization picker. Workshop rule: use a fast model for patterned work and a reasoning model for cross-cutting C++ changes and hard debugging.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "mcg-1",
        title: "Compare models on one real task",
        description:
          "Run the same prompt on a fast model and a reasoning model, with the same context, and compare the evidence.",
        steps: [
          "Pick one task from the repository with a checkable outcome",
          "Run it on both model tiers with identical context",
          "Record quality, time, and premium request cost for each",
        ],
        outcome: "An evidence-based note on which tier belongs to which work on your team.",
      },
    ],
  },
  {
    slug: "agent-mode-tools-mcp",
    num: 28,
    title: "Agent Mode 2: Agent Mode, Tools and MCP",
    summary:
      "Agent mode plans, edits files, runs terminal commands, and corrects itself from errors - your job is a definition of done an agent can obey.",
    goals: [
      "Approve a plan before any edits",
      "Use tool approval, checkpoints, and keep-or-undo deliberately",
      "Feed real compiler and test failures back to the agent",
      "Configure MCP servers under least privilege",
    ],
    level: "Intermediate",
    tools: "VS Code agent mode, Copilot CLI, MCP",
    sections: [
      {
        title: "1. Plan first",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    I["Agree on a plan"] --> A["Agent edits one scoped increment"]
    A --> C["Keep or undo each change"]
    C --> B["Run build and CTest"]
    B --> F{"Real failure?"}
    F -->|yes| P["Paste the exact output back to the agent"]
    P --> A
    F -->|no| D["Review the final diff"]`,
          },
          {
            type: "list",
            items: [
              "Use the Plan agent to agree on an approach before any code changes.",
              "The plan should name files, acceptance criteria, and validation gates.",
              "Reject assumptions that are not supported by the repository.",
            ],
          },
          {
            type: "callout",
            calloutKind: "success",
            text: "Executable definition of done for this repository: cmake --build --preset debug; ctest --preset debug --output-on-failure; cmake --preset sanitizers && cmake --build --preset sanitizers; ctest --preset sanitizers --output-on-failure.",
          },
        ],
      },
      {
        title: "2. Tool approval and checkpoints",
        blocks: [
          {
            type: "table",
            headers: ["Control", "Why it matters"],
            rows: [
              ["Tool approval", "Prevents unreviewed terminal commands or edits"],
              ["Auto-approval rules", "Reduce friction for known safe commands only"],
              ["Request limits", "Bound cost and run time"],
              ["Todo lists", "Make multi-step work visible"],
              ["Keep or undo", "Lets you reject an edit after inspection"],
            ],
          },
        ],
      },
      {
        title: "3. Feed real failures back",
        blocks: [
          {
            type: "list",
            items: [
              "Paste the compiler diagnostic, not a paraphrase.",
              "Paste the Boost.Test failure, including file and line.",
              "Ask the agent to fix the failing check, not to silence it.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Never weaken a test: changing EXPECT/BOOST_CHECK assertions or deleting a test to get a green run is a failed lab, not a passed one.",
          },
        ],
      },
      {
        title: "4. Model Context Protocol (MCP)",
        blocks: [
          {
            type: "text",
            text: "MCP exposes tools, resources, and prompts to Copilot. Configure servers in VS Code, Copilot CLI, and the coding agent. The GitHub MCP server can read issues and pull requests as grounded context.",
          },
          {
            type: "table",
            headers: ["MCP concern", "Rule for the labs"],
            rows: [
              ["Registries", "Use only approved servers"],
              ["Allowlists", "Follow the organization list"],
              ["Credentials", "Least privilege, never in prompts or files"],
              ["Toolsets", "Give each agent only what it needs"],
              ["Outputs", "Treat tool output as untrusted data"],
            ],
          },
        ],
      },
      {
        title: "5. C++ specifics",
        blocks: [
          {
            type: "list",
            items: [
              "Agent edits in CMakeLists.txt must keep the project offline and C++17.",
              "Generated code must respect the header and implementation split.",
              "Watch for invented STL calls and non-standard extensions.",
              "Run sanitizers when the toolchain supports them.",
            ],
          },
        ],
      },
      {
        title: "Example: a read-only mcp.json",
        blocks: [
          {
            type: "code",
            lang: "json",
            code: `{
  "servers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/"
    }
  }
}`,
          },
          {
            type: "text",
            text: "Use the tool picker to enable only issue read and code search for the first task. Add a PAT and toolset header only if your approved workflow requires it.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "atm-1",
        title: "Close a defect with a plan-first loop",
        description:
          "Drive one scoped defect through plan, increment, validation, and real-failure feedback.",
        steps: [
          "Agree on a plan that names files, acceptance criteria, and validation gates",
          "Let the agent edit one scoped increment and keep or undo each change",
          "Paste the real compiler or test output when a check fails",
        ],
        outcome: "A validated change produced through the plan loop, with no weakened assertions.",
      },
    ],
  },
  {
    slug: "lab2-plan-build-validate",
    num: 29,
    title: "Agent Mode 3: Plan, Build and Validate (Lab 2)",
    summary:
      "The preprocessing gap defined by a failing test and a controlled workflow: acceptance criteria that name the evidence a solution must provide.",
    goals: [
      "Write acceptance criteria with named proofs",
      "Normalize safely, capturing the minimum and maximum by value",
      "Validate with CTest without weakening any test",
    ],
    level: "Intermediate",
    tools: "CMake, CTest, VS Code agent mode",
    sections: [
      {
        title: "1. Problem statement",
        blocks: [
          {
            type: "list",
            items: [
              "preprocess copies raw values into a fixed width tensor but never normalizes them.",
              "PreprocessingTest.NormalizesToUnitRange fails on a clean checkout.",
            ],
          },
        ],
      },
      {
        title: "2. Acceptance criteria",
        blocks: [
          {
            type: "list",
            items: [
              "Values are mapped into the [0, 1] range using the input minimum and maximum.",
              "A constant input does not divide by zero and stays finite.",
              "Inputs shorter than eight values are padded before normalization.",
              "The public interface in include/edge_inference/preprocessing.hpp is unchanged.",
              "No new dependency is introduced.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Capture the minimum by value: std::minmax_element returns iterators into the vector you are about to modify. Read the minimum and maximum into local values before the normalization loop.",
          },
        ],
      },
      {
        title: "Acceptance criteria reference",
        blocks: [
          {
            type: "table",
            headers: ["Criterion", "Proof in this repository"],
            rows: [
              ["Values map into [0, 1]", "PreprocessingTest.NormalizesToUnitRange passes"],
              ["Constant input stays finite", "No division by zero in the normalization loop"],
              ["Short inputs padded first", "Existing boundary test and added evidence"],
              ["Public interface unchanged", "include/edge_inference/preprocessing.hpp has no diff"],
              ["No new dependency", "CMakeLists.txt has no download based target"],
            ],
          },
          {
            type: "code",
            lang: "sh",
            code: `ctest --preset debug --output-on-failure -R preprocessing_tests`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Use the GitHub MCP server read only if it is approved; read only scopes are enough to read issue #2. Definition of done: preprocessing_tests and model_tests pass, postprocessing_tests still fails on the seeded argmax defect, no test was changed, and no interface was broken.",
          },
        ],
      },
      {
        title: "Example: a plan for issue #1",
        blocks: [
          {
            type: "code",
            lang: "text",
            code: `Plan for issue #1

Scope: normalize the tensor produced by preprocess.
Files: src/preprocessing.cpp, tests/test_preprocessing.cpp
Proof: ctest --preset debug --output-on-failure
Steps:
  1. Read include/edge_inference/preprocessing.hpp.
  2. Paste the failing assertion from test_preprocessing.cpp:22.
  3. Normalize by the observed range; guard a constant input.
  4. Add a boundary case. Do not weaken existing assertions.
Checks: cmake --build --preset debug, ctest --preset debug --output-on-failure
Risks: padded zero slots must not change the documented tensor contract.
Open questions: should a constant input map to zero or to 0.5?`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "pbv-1",
        title: "Close the preprocessing gap without touching the tests",
        description:
          "Normalize the tensor so PreprocessingTest.NormalizesToUnitRange passes, under the acceptance criteria and without weakening any assertion.",
        steps: [
          "Run ctest --preset debug --output-on-failure -R preprocessing_tests and capture the failure",
          "Read the public header before the implementation",
          "Normalize by the observed range, capturing min and max by value and guarding constant input",
          "Rerun the full CTest set and confirm the other seeded failure is untouched",
        ],
        outcome: "preprocessing_tests and model_tests green, postprocessing_tests still failing as seeded.",
      },
    ],
  },
];

export function getLesson(slug: string): Lesson | undefined {
  return lessons.find((l) => l.slug === slug);
}

export const totalTasks = lessons.reduce((n, l) => n + l.tasks.length, 0);