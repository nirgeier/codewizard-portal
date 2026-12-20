import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import "@/components/copilot/copilot-site.css";

export default function OpenShiftIndex() {
  const labs = flatLabs("openshift-labs");

  const chipTopics = [
    "Web Console",
    "oc CLI",
    "S2I Builds",
    "Routes",
    "RBAC",
    "Pipelines",
    "Storage",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">OpenShiftLabs · The complete lab series</div>
          <h1>
            Learn <em>OpenShift</em> by doing
          </h1>
          <p>
            {labs.length} hands-on labs and practice tasks covering OpenShift in
            depth: logging in with a token, projects and users, source-to-image
            and Docker builds, ImageStreams, deployments, services and routes,
            monitoring, logging, scaling, ConfigMaps and Secrets, persistent
            storage, RBAC, templates, CI/CD pipelines, network policies, quotas
            and health probes. Every lab runs against a real OpenShift cluster.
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
            <div className="v">Platform engineers, SREs and developers</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lab: guided steps, configs and screenshots</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">An OpenShift cluster (CRC or cloud) + oc CLI</div>
          </div>
          <div className="info-item">
            <div className="k">Browse</div>
            <div className="v">One flat list, numbered from 000</div>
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
                    <Link href={`/openshift-labs/${lab.slug}`}>{lab.title}</Link>
                  </h3>
                  {lab.summary && <p className="card-desc">{lab.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/openshift-labs/${lab.slug}`}>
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
