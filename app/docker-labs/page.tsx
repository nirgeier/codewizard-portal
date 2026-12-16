import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import "@/components/copilot/copilot-site.css";

export default function DockerIndex() {
  const labs = flatLabs("docker-labs");

  const chipTopics = [
    "Images & Containers",
    "Dockerfiles",
    "Layers & Caching",
    "Volumes & Networks",
    "Docker Compose",
    "Registries",
    "Security",
    "Capstone",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">DockerLabs · The complete lab series</div>
          <h1>
            Learn <em>Docker</em> by doing
          </h1>
          <p>
            {labs.length} hands-on labs covering Docker in depth: running
            images, writing efficient Dockerfiles, working with volumes and
            networks, composing multi-service stacks with Docker Compose,
            publishing to registries, hardening containers - and a full
            capstone that ties it all together. Each lab ends with multiple
            practice tasks.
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
            <div className="v">Each lab: in-depth guide + practice tasks</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">Local install - Docker alone is enough</div>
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
                    <Link href={`/docker-labs/${lab.slug}`}>{lab.title}</Link>
                  </h3>
                  {lab.summary && <p className="card-desc">{lab.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/docker-labs/${lab.slug}`}>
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