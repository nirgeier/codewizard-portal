import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import "@/components/copilot/copilot-site.css";

export default function VercelIndex() {
  const labs = flatLabs("vercel-labs");

  const chipTopics = [
    "Vercel CLI",
    "Preview Deployments",
    "Functions",
    "Edge",
    "Domains",
    "Observability",
    "CI/CD",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">VercelLabs · From first deploy to production operations</div>
          <h1>
            Ship on <em>Vercel</em> like a DevOps engineer
          </h1>
          <p>
            {labs.length} hands-on labs covering Vercel end to end: the platform
            model, the CLI and local development, preview and production
            deployments, Git integration, build configuration, environment
            variables, serverless and edge functions, routing, custom domains,
            storage, observability and a full CI/CD flow with promotion and
            rollback.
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
            <div className="v">DevOps and platform engineers</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lab: commands, config and a deployable project</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">Node.js 20+, Git and a Vercel account</div>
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
            {labs.map((lab) => {
              return (
                <div className="card" key={lab.slug}>
                  <div className="meta">Lab {lab.id}</div>
                  <h3>
                    <Link href={`/vercel-labs/${lab.slug}`}>{lab.title}</Link>
                  </h3>
                  {lab.summary && <p className="card-desc">{lab.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/vercel-labs/${lab.slug}`}>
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
