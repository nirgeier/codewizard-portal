import Link from "next/link";
import { mergedLessons as lessons, totalTasks } from "@/lib/copilot-course-enriched";
import TasksPageInner from "@/components/copilot/TasksPageInner";
import "@/components/copilot/copilot-site.css";

export const metadata = { title: "Tasks · Advanced GitHub Copilot" };

export default function TasksPage() {
  return (
    <div className="copilot-course">
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/copilot-course/">Home</Link> · Tasks
          </div>
          <h1>Tasks</h1>
          <p>
            All {totalTasks} tasks across {lessons.length} lessons. Tick them
            off as you complete them - progress is stored in your browser.
          </p>
        </div>
      </section>
      <section className="content">
        <TasksPageInner />
      </section>
    </div>
  );
}