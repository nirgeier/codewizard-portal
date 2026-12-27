import Link from "next/link";
import { DOCKER_LEVELS, dockerCatalogByLevel } from "@/lib/docker-catalog";
import "@/components/copilot/copilot-site.css";

const LEAD: Record<(typeof DOCKER_LEVELS)[number], string> = {
  Basics:
    "Start here: images and containers, Dockerfiles, layers, volumes, networks, Compose, registries and guided hands-on practice tasks.",
  Advanced:
    "Go deeper: image hardening, CI and the capstone, multi-stage builds, local registries, Compose environments and fragments, Bake, security sandboxes, cgroups, logging and container runtime tooling.",
};

export default function DockerIndex() {
  const catalog = dockerCatalogByLevel();
  const labs = DOCKER_LEVELS.flatMap((level) => catalog[level]);

  const chipTopics = [
    "Images & Containers",
    "Dockerfiles",
    "Layers & Caching",
    "Volumes & Networks",
    "Docker CLI",
    "Multi-stage & Bake",
    "Local Registry",
    "Docker Compose",
    "Registries",
    "Security & gVisor",
    "cgroups",
    "crictl & ctr",
    "dive & Layers",
    "Runtimes & nerdctl",
    "Task collections",
    "Capstone",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">DockerLabs + Docker Workshop · The complete lab series</div>
          <h1>
            Learn <em>Docker</em> by doing
          </h1>
          <p>
            {labs.length} hands-on labs in two tracks: Basics and Advanced.
            The catalog combines the 10 core DockerLabs (images, Dockerfiles,
            layers, volumes, networks, Compose, registries, security, CI and a
            capstone) with the full Docker Workshop catalog (Docker CLI,
            multi-stage builds, local registries, Compose environments and
            fragments, Bake, gVisor, cgroups, logging, container runtimes and
            task collections). No Kubernetes required, everything runs locally
            on Docker alone.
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
            <div className="v">Deep-dive guides + exercises</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">Local install - Docker alone is enough</div>
          </div>
          <div className="info-item">
            <div className="k">Browse</div>
            <div className="v">Two tracks: Basics, then Advanced</div>
          </div>
        </div>
      </div>

      {DOCKER_LEVELS.map((level) => (
        <section className="section" key={level}>
          <div className="wrap">
            <h2>
              {level} ({catalog[level].length} labs)
            </h2>
            <p className="lead">{LEAD[level]}</p>
            <div className="grid">
              {catalog[level].map((lab) => (
                <div className="card" key={lab.slug}>
                  <div className="meta">
                    Lab {lab.id} · {level}
                  </div>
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
              ))}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
