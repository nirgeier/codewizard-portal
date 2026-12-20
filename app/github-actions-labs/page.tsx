import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import "@/components/copilot/copilot-site.css";

export default function GitHubActionsIndex() {
  const labs = flatLabs("github-actions-labs");

  const chipTopics = [
    "Workflows",
    "Runners",
    "Matrix & Expressions",
    "Custom Actions",
    "OIDC & Security",
    "CI/CD",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">GithubActionsLabs · The complete lab series</div>
          <h1>
            Learn <em>GitHub Actions</em> by doing
          </h1>
          <p>
            {labs.length} hands-on labs covering GitHub Actions in
            depth: workflow syntax and triggers, runners, environment variables,
            secrets and contexts, expressions, conditions and matrices,
            artifacts and caching, services, reusable workflows and custom
            actions, permissions and security, environments and deployments,
            concurrency, Dependabot, packages, complete CI/CD pipelines, branch
            protection, code scanning, OIDC, self-hosted runners and advanced
            patterns.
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
            <div className="v">Developers, DevOps and platform engineers</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lab: guided steps and workflow files</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">A GitHub account and the gh CLI</div>
          </div>
          <div className="info-item">
            <div className="k">Browse</div>
            <div className="v">One flat list, in lab order</div>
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
                    <Link href={`/github-actions-labs/${lab.slug}`}>{lab.title}</Link>
                  </h3>
                  {lab.summary && <p className="card-desc">{lab.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/github-actions-labs/${lab.slug}`}>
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
