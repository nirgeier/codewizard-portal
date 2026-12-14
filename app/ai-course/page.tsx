import Link from "next/link";
import { aiNav } from "@/lib/nav";

export default function AiCourseIndex() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <span className="kicker">AI-Course-K8</span>
          <h1>
            AI / MCP on <em>Kubernetes</em>
          </h1>
          <p>
            Mastering AI for Kubernetes: build MCP servers with Kagent, collect
            cloud-native metrics, and wire AI-driven automation into a live
            cluster. Three days, 75% hands-on.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Labs</h2>
          <p className="lead">
            Each lab runs against a real kind cluster with automated setup and
            verification scripts.
          </p>
          <div className="grid">
            {aiNav[1].items.map((item, i) => (
              <div className="card" key={item.slug}>
                <div className="meta">{i === 0 ? "Beginner" : "Intermediate"}</div>
                <h3>
                  <Link href={`/ai-course/${item.slug}`}>{item.label}</Link>
                </h3>
                <div className="card-actions">
                  <Link className="btn" href={`/ai-course/${item.slug}`}>
                    Open Lab
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}