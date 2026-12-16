import Link from "next/link";
import { listTfTaskTracks } from "@/lib/terraform-tasks";
import { TrackTasksInner } from "@/components/TrackTasksInner";
import { TerraformLogo } from "@/components/TerraformLogo";
import "@/components/copilot/copilot-site.css";

export const metadata = { title: "Tasks · Terraform Labs" };

export default function TerraformTasksPage() {
  const tracks = listTfTaskTracks();
  const total = tracks.reduce((n, t) => n + t.tasks.length, 0);

  return (
    <>
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/terraform-labs">Terraform Labs</Link> · Tasks
          </div>
          <h1 style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <TerraformLogo />
            Tasks
          </h1>
          <p>
            All {total} tasks across {tracks.length} labs. Tick them off as
            you complete them - progress is stored in your browser.
          </p>
          <div className="lesson-meta">
            <span>{tracks.length} labs</span>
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