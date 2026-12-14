import Link from "next/link";
import { k8sNav } from "@/lib/nav";
import { listDocs } from "@/lib/content";
import { listTaskTracks } from "@/lib/tasks";

export default function HomePage() {
  const docs = listDocs();
  const labCount = docs.filter((d) => !d.slug.startsWith("Tasks")).length;
  const tracks = listTaskTracks();
  const taskCount = tracks.reduce((n, t) => n + t.tasks.length, 0);
  const groups = k8sNav.filter((g) => g.title !== "Tasks");

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <span className="kicker">KubernetesLabs · Hands-on Kubernetes</span>
          <h1>
            Master Kubernetes <em>one lab at a time</em>
          </h1>
          <p>
            A comprehensive collection of hands-on labs to learn and master
            Kubernetes concepts, from basic deployments to advanced topics like
            Istio, ArgoCD and custom schedulers.
          </p>
          <div className="chips">
            <span className="chip">{labCount} labs</span>
            <span className="chip">{tracks.length} task tracks · {taskCount} tasks</span>
            <span className="chip">Beginner to Advanced</span>
            <span className="chip">Runs on any cluster</span>
          </div>
        </div>
      </section>

      <section className="info-band">
        <div className="wrap">
          <div className="info-grid">
            <div className="info-item">
              <div className="k">Audience</div>
              <div className="v">Developers, DevOps & SRE</div>
            </div>
            <div className="info-item">
              <div className="k">Format</div>
              <div className="v">Self-paced labs + tasks</div>
            </div>
            <div className="info-item">
              <div className="k">Outcome</div>
              <div className="v">Hands-on Kubernetes skills</div>
            </div>
            <div className="info-item">
              <div className="k">Progress</div>
              <div className="v">Saved in your browser</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>The learning path</h2>
          <p className="lead">
            Three tracks that build on each other. Start with the cluster basics,
            move to workloads and networking, then go deep on observability,
            GitOps and the advanced APIs.
          </p>
          <div className="grid">
            <div className="card">
              <div className="meta">Beginner</div>
              <h3>Foundations</h3>
              <p>Get a cluster running and deploy your first workloads the imperative and declarative way.</p>
              <ul>
                <li>Verify your cluster</li>
                <li>Namespaces and deployments</li>
                <li>Rollouts and CronJobs</li>
              </ul>
              <div className="card-actions">
                <Link className="btn" href="/lessons/00-VerifyCluster">Start the track</Link>
              </div>
            </div>
            <div className="card">
              <div className="meta">Intermediate</div>
              <h3>Workloads, networking & storage</h3>
              <p>Services, ingress, Istio, RBAC, secrets, volumes and StatefulSets on a real cluster.</p>
              <ul>
                <li>Services and Ingress</li>
                <li>Security: RBAC, secrets, network policies</li>
                <li>Storage and configuration</li>
              </ul>
              <div className="card-actions">
                <Link className="btn" href="/lessons/05-Services">Start the track</Link>
              </div>
            </div>
            <div className="card">
              <div className="meta">Advanced</div>
              <h3>Platform & operations</h3>
              <p>Observability stacks, GitOps with ArgoCD, custom schedulers, CRDs and the Kubernetes API.</p>
              <ul>
                <li>Prometheus, Grafana and EFK</li>
                <li>Helm, ArgoCD and operators</li>
                <li>CRDs, PDBs and the API server</li>
              </ul>
              <div className="card-actions">
                <Link className="btn" href="/lessons/14-Logging">Start the track</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Start here</h2>
          <div className="grid">
            <div className="card">
              <div className="meta">Orientation</div>
              <h3>
                <Link href="/lessons/welcome">Welcome to KubernetesLabs</Link>
              </h3>
              <p>What this collection covers, prerequisites, and how to run the labs on your cluster.</p>
              <div className="card-actions">
                <Link className="btn" href="/lessons/welcome">Read it</Link>
              </div>
            </div>
            <div className="card">
              <div className="meta">Lab overview</div>
              <h3>
                <Link href="/lessons/index">All available labs</Link>
              </h3>
              <p>The full lab catalog grouped by track, with the learning path at a glance.</p>
              <div className="card-actions">
                <Link className="btn" href="/lessons/index">Open overview</Link>
                <Link className="btn btn-outline" href="/lessons">Browse lessons</Link>
              </div>
            </div>
            <div className="card">
              <div className="meta">Hands-on practice</div>
              <h3>
                <Link href="/tasks">Tasks</Link>
              </h3>
              <p>{taskCount} exercises across {tracks.length} tracks - each with a description, a hint and a solution you can reveal.</p>
              <div className="card-actions">
                <Link className="btn" href="/tasks">Practice tasks</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Labs by track</h2>
          <p className="lead">Every lab is standalone and validates itself against a live cluster.</p>
          <div className="grid">
            {groups.map((g) => (
              <div className="card" key={g.title}>
                <div className="meta">{g.level} · {g.items.length} labs</div>
                <h3>
                  <Link href={`/lessons/${g.items[0].slug}`}>{g.title}</Link>
                </h3>
                <ul>
                  {g.items.slice(0, 5).map((item) => (
                    <li key={item.slug}>
                      <Link href={`/lessons/${item.slug}`}>{item.label}</Link>
                    </li>
                  ))}
                  {g.items.length > 5 ? <li>... and {g.items.length - 5} more</li> : null}
                </ul>
                <div className="card-actions">
                  <Link className="btn" href={`/lessons/${g.items[0].slug}`}>Open track</Link>
                  <Link className="btn btn-outline" href="/lessons">All labs</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
