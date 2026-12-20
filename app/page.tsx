import Link from "next/link";
import { sites, type Site } from "@/lib/sites";
import { asset } from "@/lib/asset";
import { flatLabs } from "@/lib/labs";
import { mergedLessons } from "@/lib/copilot-course-enriched";
import { aiNav } from "@/lib/nav";

function isExternal(path: string): boolean {
  return /^https?:\/\//.test(path);
}

function countFor(site: Site): number | null {
  if (site.labs !== undefined) return site.labs;
  if (isExternal(site.path)) return null;
  if (site.slug === "copilot-course") return mergedLessons.length;
  if (site.slug === "ai-course") return aiNav[1].items.length;
  return flatLabs(site.slug).length;
}

export default function PortalPage() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <span className="kicker">CodeWizard Academy</span>
          <h1>
            Course <em>Portal</em>
          </h1>
          <p>
            Hands-on, lab-driven courses by Nir Geier. Every course runs against
            a real repository with validation gates - no slides-only theory.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Courses</h2>
          <p className="lead">
            Pick a course. Each one is self-contained with labs, tasks, and a
            full validation loop.
          </p>
          <div className="grid">
            {sites.map((site) => {
              const external = isExternal(site.path);
              const count = countFor(site);
              return (
                <div className="card card-course" key={site.slug}>
                  <h3>
                    {site.icon ? (
                      <img
                        className="card-icon"
                        src={asset(site.icon)}
                        alt=""
                        aria-hidden="true"
                      />
                    ) : null}
                    {external ? (
                      <a href={site.path} target="_blank" rel="noopener">
                        {site.title}
                      </a>
                    ) : (
                      <Link href={site.path}>{site.title}</Link>
                    )}
                  </h3>
                  <p>
                    {count !== null ? (
                      <>
                        <strong>
                          {count} {site.unit ?? "labs"}
                        </strong>
                        {" · "}
                      </>
                    ) : null}
                    {site.subtitle}
                  </p>
                  <p>{site.description}</p>
                  <div className="card-actions">
                    {external ? (
                      <a
                        className="btn"
                        href={site.path}
                        target="_blank"
                        rel="noopener"
                      >
                        Open Course
                      </a>
                    ) : (
                      <Link className="btn" href={site.path}>
                        Open Course
                      </Link>
                    )}
                    <a
                      className="btn btn-outline"
                      href={site.repo}
                      target="_blank"
                      rel="noopener"
                    >
                      GitHub
                    </a>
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