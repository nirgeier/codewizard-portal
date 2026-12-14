import Link from "next/link";
import { mergedLessonsHe as lessonsHe, totalTasksHe } from "@/lib/copilot-course-enriched";
import TasksPageInner from "@/components/copilot/TasksPageInner";
import "@/components/copilot/copilot-site.css";

export const metadata = { title: "משימות · קורס GitHub Copilot מתקדם" };

export default function HeTasksPage() {
  return (
    <div className="copilot-course">
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/copilot-course/he">בית</Link> · משימות
          </div>
          <h1>משימות</h1>
          <p>
            כל {totalTasksHe} המשימות ב-{lessonsHe.length} שיעורים. סמנו אותן
            כשסיימתם - ההתקדמות נשמרת בדפדפן שלכם.
          </p>
        </div>
      </section>
      <section className="content">
        <TasksPageInner he />
      </section>
    </div>
  );
}