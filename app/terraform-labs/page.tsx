import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import { tfTasksForLab } from "@/lib/terraform-tasks";
import { TerraformLogo } from "@/components/TerraformLogo";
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
          <div className="kicker">TerraformLabs · The complete lab series</div>
          <h1
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <TerraformLogo />
            <span>
              Learn <em>Terraform</em> by doing
            </span>
          </h1>
          <p>
            {labs.length} hands-on labs covering Terraform in depth: the CLI
            workflow, providers, variables, state, modules and workspaces -
            then a full infrastructure stack on a local kind cluster through
            the Kubernetes and Helm providers, and finally testing, CI/CD and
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
          <div style={{ marginTop: 18 }}>
            <a
              className="chip"
              href="https://killercoda.com/codewizard/scenario/TerraformLabs"
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-block",
                color: "#fff",
                textDecoration: "none",
                fontSize: ".95rem",
                padding: "8px 16px",
              }}
            >
              Run the labs interactively on Killercoda
            </a>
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
                    Lab {lab.id}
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