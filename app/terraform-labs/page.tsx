import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import { tfTasksForLab, TF_LAB_HOURS } from "@/lib/terraform-tasks";
import "@/components/copilot/copilot-site.css";

export default function TerraformIndex() {
  const labs = flatLabs("terraform-labs");

  const chipTopics = [
    "Terraform CLI",
    "HCL & Providers",
    "Variables & Outputs",
    "State & Workspaces",
    "Modules",
    "Kubernetes Provider",
    "Helm Releases",
    "Import & Debugging",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">TerraformLabs · A 24-hour course in 3 days</div>
          <h1>
            Learn <em>Terraform</em> by doing
          </h1>
          <p>
            {labs.length} hands-on labs covering Terraform in depth across
            three 8-hour days: the CLI workflow, providers, variables,
            expressions, state, modules and workspaces - then a full
            infrastructure stack on a local kind cluster through the
            Kubernetes and Helm providers, and finally testing, CI/CD and
            production practices. Each lab ends with multiple practice tasks
            and a full validation step.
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
            <div className="k">Duration</div>
            <div className="v">24 hours · 3 days × 8h</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lab: in-depth guide + practice tasks</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">Local install + local kind cluster</div>
          </div>
          <div className="info-item">
            <div className="k">Browse</div>
            <div className="v">One flat list, numbered 00 to the end</div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <h2>All labs</h2>
          <div className="grid">
            {labs.map((lab) => {
              const track = tfTasksForLab(lab.slug);
              return (
                <div className="card" key={lab.slug}>
                  <div className="meta">
                    Lab {lab.id} · {TF_LAB_HOURS[lab.slug] ?? "1h"}
                    {track ? ` · ${track.tasks.length} tasks` : ""}
                  </div>
                  <h3>
                    <Link href={`/terraform-labs/${lab.slug}`}>{lab.title}</Link>
                  </h3>
                  {lab.summary && <p className="card-desc">{lab.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/terraform-labs/${lab.slug}`}>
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