# Build and Customize Agents with Copilot Studio

- **Copilot Studio fundamentals:** topics, triggers, knowledge, actions, and
  generative answers - in business terms.
- **Grounding in approved knowledge:** connect a supplied document set, cite
  sources, and handle questions with no answer.
- **Adding an action:** a simple approved operation with confirmation before
  it runs.
- **Testing with representative users:** typical questions, edge cases,
  out-of-scope requests, and tone.
- **Sharing and support:** environments, access, analytics, and a named
  owner for corrections.
- **Sponsorship, not construction:** participants set purpose, approve
  knowledge sources, and decide whether to launch.

---

## The parts of an agent

| Part | Business meaning |
|---|---|
| Topic | A subject the agent should handle (e.g. "expense policy questions") |
| Trigger | What opens the topic - a phrase or intent |
| Knowledge | The approved documents the agent may answer from |
| Action | An operation the agent can perform (with confirmation) |
| Generative answer | Fallback synthesis over the knowledge, with citations |

---

## Guided lab: build and test a small agent

The lab uses a supplied synthetic knowledge pack.

| Practice | What you do |
|---|---|
| Knowledge | Create an agent, add the synthetic knowledge pack, and check that answers cite sources. |
| Action | Add one read-only or draft-only action requiring confirmation. |
| Test | Run five questions, including one out-of-scope question, and record the answers. |
| Harden | Add a no-answer response and a handover to a person for sensitive topics. |

---

## Deliverable

!!! note "Deliverable"
    A working test agent and a five-question test log.