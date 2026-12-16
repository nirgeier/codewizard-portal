import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import "@/components/copilot/copilot-site.css";

export default function N8nIndex() {
  const workflows = flatLabs("n8n-labs");

  const chipTopics = [
    "Install & Run",
    "Nodes & Triggers",
    "Data & Expressions",
    "HTTP & APIs",
    "Databases",
    "AI Nodes",
    "Error Handling",
    "Production",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">n8nLabs · The complete lab series</div>
          <h1>
            Learn <em>n8n</em> by doing
          </h1>
          <p>
            {workflows.length} hands-on labs covering n8n in depth: installing
            and running your first workflow, nodes and triggers, data flow and
            expressions, HTTP integrations, databases, AI nodes, error
            handling - and a capstone that automates a real end-to-end process.
            Each lab ends with multiple practice tasks.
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
            <div className="v">Developers and automation engineers</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lab: in-depth guide + practice tasks</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">Local install - one machine is enough</div>
          </div>
          <div className="info-item">
            <div className="k">Browse</div>
            <div className="v">One flat list, numbered from 01</div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <h2>All labs</h2>
          <div className="grid">
            {workflows.map((wf) => {
              return (
                <div className="card" key={wf.slug}>
                  <div className="meta">Lab {wf.id}</div>
                  <h3>
                    <Link href={`/n8n-labs/${wf.slug}`}>{wf.title}</Link>
                  </h3>
                  {wf.summary && <p className="card-desc">{wf.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/n8n-labs/${wf.slug}`}>
                      Open lab
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}