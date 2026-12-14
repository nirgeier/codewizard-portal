import Link from "next/link";
import { listTaskTracks } from "@/lib/k8s-tasks";
import { TrackTasksInner } from "@/components/TrackTasksInner";
import "@/components/copilot/copilot-site.css";

export const metadata = { title: "Tasks · Kubernetes Labs" };

export default function K8sTasksPage() {
  const tracks = listTaskTracks();
  const total = tracks.reduce((n, t) => n + t.tasks.length, 0);

  return (
    <>
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/kubernetes-labs">Kubernetes Labs</Link> · Tasks
          </div>
          <h1>Tasks</h1>
          <p>
            All {total} tasks across {tracks.length} tracks. Tick them off as
            you complete them - progress is stored in your browser.
          </p>
          <div className="lesson-meta">
            <span>{tracks.length} tracks</span>
            <span>{total} tasks</span>
          </div>
        </div>
      </section>
      <section className="content">
        <TrackTasksInner tracks={tracks} />
      </section>
    </>
  );
}