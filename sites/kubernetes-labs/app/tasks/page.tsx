import type { Metadata } from "next";
import Link from "next/link";
import TasksBrowser from "@/components/TasksBrowser";
import { listTaskTracks } from "@/lib/tasks";

export const metadata: Metadata = { title: "Tasks" };

export default function TasksPage() {
  const tracks = listTaskTracks();
  const total = tracks.reduce((n, t) => n + t.tasks.length, 0);

  return (
    <>
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/">Home</Link> · Tasks
          </div>
          <h1>Tasks</h1>
          <p>
            Hands-on exercises grouped by track. Each task has a description, a
            hint, and a solution you can reveal - tick tasks off as you go, your
            progress is saved in this browser.
          </p>
          <div className="lesson-meta">
            <span>{tracks.length} tracks</span>
            <span>{total} tasks</span>
          </div>
        </div>
      </section>
      <section className="content">
        <div className="wrap">
          <TasksBrowser tracks={tracks} />
        </div>
      </section>
    </>
  );
}
