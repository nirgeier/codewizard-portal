# Responsible Use of AI and Governance

- **Ensure responsible use of AI:** clear ownership of every AI-assisted
  output.
- **Risk categories:** hallucination, bias, data leakage, prompt injection,
  intellectual property, and unsupported medical claims.
- **Controls:** approved tools, data classification, human review,
  citations, access control, and audit logging.
- **Governance awareness:** AI governance and compliance, including
  ISO/IEC 42001 and the EU AI Act at a general level.
- **Red lines:** what must never be automated, and when to involve
  Compliance, Legal, or Medical.
- **Pre-mortem and incident readiness:** likely failure modes, early warning
  signals, and an escalation map.

---

## The risk map

| Risk | Example | Primary control |
|---|---|---|
| Hallucination | A fluent answer with a invented citation | Citations + human review |
| Bias | Skewed summarisation of feedback | Diverse sources + challenge prompts |
| Data leakage | Pasting patient data into a tool | Data classification + approved tools only |
| Prompt injection | Malicious instructions inside a document | Least-privilege connectors + review |
| Intellectual property | Generated text copying protected material | Legal review before external use |
| Unsupported claims | Medical statements without evidence | Medical sign-off gate |

---

## Red lines

Anything touching **patient safety, regulated decisions or external
medical claims** is never fully automated: it requires a named human owner
and, where indicated, Compliance / Legal / Medical involvement.

---

## Guided lab: a tabletop responsible-use exercise

| Practice | What you do |
|---|---|
| Incident | An AI-generated claim reaches a customer-facing document without review. |
| Respond | Decide immediate containment, who must be told, and what must be paused. |
| Anticipate | Run a pre-mortem: list the three most likely failure modes and a signal for each. |
| Prevent | Define control changes, an escalation map, and whether to restart. |

---

## Deliverable

!!! note "Deliverable"
    An incident response one-pager, a pre-mortem, and an escalation map.