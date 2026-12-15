import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import { asset } from "@/lib/asset";
import "@/components/copilot/copilot-site.css";

export default function AiChampionsIndex() {
  const labs = flatLabs("ai-champions");

  const chipTopics = [
    "Advanced Prompt Engineering",
    "Microsoft 365 Copilot",
    "Enterprise ChatGPT",
    "GitHub Copilot",
    "Copilot Studio",
    "AI Agents",
    "Skills and MCP",
    "Use Cases and ROI",
    "AI Clinics",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <img
            src={asset("/assets/images/novonordisk.png")}
            alt="Novo Nordisk"
            style={{ maxHeight: 34, marginBottom: 14 }}
          />
          <div className="kicker">
            Copilot Agent Enablement · for business managers
          </div>
          <h1>
            Become an <em>AI Champion</em>
          </h1>
          <p>
            {labs.length} modules across three days that turn AI from a
            personal productivity aid into a practical capability: advanced
            prompt engineering, Microsoft 365 Copilot, Enterprise ChatGPT,
            GitHub Copilot, Copilot Studio agents, MCP connections, business
            use cases, ROI and responsible AI. Every module ends with a
            guided lab and a reusable artefact - no code is written.
          </p>
          <div className="chips">
            {chipTopics.map((c) => (
              <span className="chip" key={c}>
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="info-band">
        <div className="wrap info-grid">
          <div className="info-item">
            <div className="k">Audience</div>
            <div className="v">Business managers and professionals</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Every module: concepts + guided lab</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">About 60% - chat, config, docs, spreadsheets</div>
          </div>
          <div className="info-item">
            <div className="k">Outcome</div>
            <div className="v">A champion package reusable at work</div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <h2>All modules</h2>
          <div className="grid">
            {labs.map((lab) => (
              <div className="card" key={lab.slug}>
                <div className="meta">Module {lab.id}</div>
                <h3>
                  <Link href={`/ai-champions/${lab.slug}`}>{lab.title}</Link>
                </h3>
                {lab.summary && <p className="card-desc">{lab.summary}</p>}
                <div className="card-actions">
                  <Link className="btn" href={`/ai-champions/${lab.slug}`}>
                    Open module
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}