import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import { tasksForLab } from "@/lib/k8s-tasks";
import "@/components/copilot/copilot-site.css";

export default function K8sIndex() {
  const labs = flatLabs("kubernetes-labs");

  const chipTopics = [
    "Kind & kubectl",
    "Deployments & Services",
    "Ingress & Istio",
    "Helm & ArgoCD",
    "RBAC & Secrets",
    "Observability",
    "CRDs & Operators",
    "Tasks & Exercises",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">KubernetesLabs · The complete lab series</div>
          <h1>
            Learn <em>Kubernetes</em> by doing
          </h1>
          <p>
            {labs.length} hands-on labs, each with its own page and a unique
            id, covering cluster setup, deployments, services, networking,
            storage, observability, GitOps and advanced topics like CRDs,
            custom schedulers and operators - every lab ends with a
            validation step so you can prove it works.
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
            <div className="v">Developers and DevOps engineers</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lab: focused steps + validation</div>
          </div>
          <div className="info-item">
            <div className="k">Outcome</div>
            <div className="v">A running cluster skill per lab</div>
          </div>
          <div className="info-item">
            <div className="k">Browse</div>
            <div className="v">One flat list, numbered 01 to the end</div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <h2>All labs</h2>
          <div className="grid">
            {labs.map((lab) => {
              const track = tasksForLab(lab.slug);
              return (
                <div className="card" key={lab.slug}>
                  <div className="meta">
                    Lab {lab.id}
                    {track ? ` · ${track.tasks.length} tasks` : ""}
                  </div>
                  <h3>
                    <Link href={`/kubernetes-labs/${lab.slug}`}>{lab.title}</Link>
                  </h3>
                  {lab.summary && <p className="card-desc">{lab.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/kubernetes-labs/${lab.slug}`}>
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