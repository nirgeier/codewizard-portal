# MCP: Connecting Agents to Tools and Data

- **MCP in plain language:** a standard way for AI applications to connect
  to tools and data.
- **The parts that matter for policy:** host, server, tools, resources, and
  capability discovery.
- **Local and remote connections** at a decision level, with the trade-offs
  of each.
- **Security boundary:** treat external servers as untrusted, use least
  privilege, read-only defaults, logging, and approvals.
- **Build, buy, or keep manual:** a simple decision rule for connector
  requests.
- **Review routine:** audit samples, monthly review, and evidence required
  for continued access.

---

## The policy-relevant parts

| Part | What it is | Policy question |
|---|---|---|
| Host | The AI application (e.g. Copilot) | Who approved this host? |
| Server | The connector exposing capabilities | Who operates it? Where does data go? |
| Tools | Actions the agent can call | Read-only or write-capable? |
| Resources | Data the agent can read | Which data stores? Least privilege? |
| Discovery | How capabilities are listed | Can we audit what was discovered? |

---

## The connector decision rule

1. **Read-only + approved internal source** → usually approve.
2. **Write-capable or external + unclear data handling** → reject or defer
   to Compliance/Legal.
3. **Broad access to shared documents** → require a named owner, logging and
   a review date before any approval.

---

## Guided lab: approve or reject connector requests

| Practice | What you do |
|---|---|
| Request A | Review a read-only connection to an approved internal knowledge source. |
| Request B | Review a write-capable connection to an external service with unclear data handling. |
| Request C | Review a vendor connector requiring broad access to shared documents. |
| Validate | Define how to verify what a connector actually accessed. |

---

## Deliverable

!!! note "Deliverable"
    A connector policy, three documented decisions, and a validation routine.