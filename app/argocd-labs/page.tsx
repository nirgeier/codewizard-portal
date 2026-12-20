import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import "@/components/copilot/copilot-site.css";

export default function ArgoCDIndex() {
  const labs = flatLabs("argocd-labs");

  const chipTopics = [
    "GitOps",
    "Sync Policies",
    "Helm",
    "Kustomize",
    "RBAC",
    "ApplicationSets",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">ArgoCDLabs · The complete lab series</div>
          <h1>
            Learn <em>Argo CD</em> by doing
          </h1>
          <p>
            {labs.length} hands-on labs covering Argo CD in depth:
            installation on kind, first applications, Git repo connection, sync
            policies, health checks, rollback, multi-cluster and app-of-apps
            layouts, Helm and Kustomize, notifications, RBAC, SSO, projects,
            waves and hooks, secrets, the image updater, CI integration,
            monitoring, disaster recovery, multi-tenancy, ApplicationSets,
            progressive delivery and GitOps best practices.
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
            <div className="v">Platform and DevOps engineers</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lab: guided steps, manifests and commands</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">kind cluster + kubectl - one machine is enough</div>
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
                    <Link href={`/argocd-labs/${lab.slug}`}>{lab.title}</Link>
                  </h3>
                  {lab.summary && <p className="card-desc">{lab.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/argocd-labs/${lab.slug}`}>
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
