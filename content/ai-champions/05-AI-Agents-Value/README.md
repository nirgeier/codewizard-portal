# AI Agents: Capabilities and Business Value

- **Understand the capabilities of AI agents:** planning, multi-step work,
  tool use, and observation - explained without code.
- **Where agents create business value:** content review, insight handling,
  document routing, data quality checks, and follow-up in an affiliate.
- **When an agent is justified:** a prompt or fixed workflow is often
  enough; the test is multi-step work with a clear goal and tool access.
- **Autonomy levels and human accountability:** from suggestion to
  supervised action, with approval gates and stop conditions.
- **Failure modes:** confident errors, scope creep, invented sources, and
  progress that cannot be verified.
- **Delegation rule:** what to delegate, what to keep with a person, and
  what to prohibit.

---

## The suitability test

An agent is justified when **all** of these hold:

1. The work is **multi-step** with a clear goal.
2. The agent needs **tool access** (data, systems, documents).
3. There is a **verifiable** outcome and a stop condition.
4. A human **approval point** exists for anything that leaves the team.

Otherwise: a prompt or a fixed workflow is cheaper, safer and easier to
trust.

---

## Autonomy levels

| Level | What the AI does | Human role |
|---|---|---|
| Suggestion | Proposes text or options | Decides everything |
| Drafting | Produces a complete draft | Reviews and edits |
| Supervised action | Executes steps with tools | Approves each gate |
| Autonomous | Runs end-to-end | Monitors and audits |

Move right only when verification, logging and rollback are proven.

---

## Guided lab: classify a process for agent suitability

| Practice | What you do |
|---|---|
| Process | Choose a sanitised process and describe its decision points. |
| Classify | Decide whether it needs a prompt, a fixed workflow, or an agent. |
| Boundaries | Define allowed tools, approval points, escalation, and an early signal for failure. |
| Value | State the expected benefit in productivity, quality, decision-making, or efficiency. |

---

## Deliverable

!!! note "Deliverable"
    An agent opportunity canvas with boundaries and a value statement.