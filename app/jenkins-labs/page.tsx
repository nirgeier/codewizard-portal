import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import "@/components/copilot/copilot-site.css";

export default function JenkinsIndex() {
  const labs = flatLabs("jenkins-labs");

  const chipTopics = [
    "Docker",
    "JCasC",
    "Jenkins CLI",
    "Pipelines",
    "SonarQube",
    "Shared Library",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">JenkinsLabs · The complete lab series</div>
          <h1>
            Learn <em>Jenkins</em> by doing
          </h1>
          <p>
            {labs.length} hands-on labs covering Jenkins in depth: running
            Jenkins as a container, configuration as code, the CLI, manual jobs
            and pipelines, SonarQube quality gates and a reusable shared
            library. Every lab runs on a single machine with Docker.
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
            <div className="v">DevOps engineers and developers</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lab: guided steps, configs and screenshots</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">Docker - one machine is enough</div>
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
                    <Link href={`/jenkins-labs/${lab.slug}`}>{lab.title}</Link>
                  </h3>
                  {lab.summary && <p className="card-desc">{lab.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/jenkins-labs/${lab.slug}`}>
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
