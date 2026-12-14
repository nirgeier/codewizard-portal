import Link from "next/link";
import { mergedLessons } from "@/lib/copilot-course-enriched";
import "@/components/copilot/copilot-site.css";

export const metadata = { title: "Lessons · Advanced GitHub Copilot" };

export default function LessonsPage() {
  return (
    <div className="copilot-course">
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/copilot-course/">Home</Link> · Lessons
          </div>
          <h1>Lessons</h1>
          <p>
            {mergedLessons.length} hands-on lessons covering every advanced GitHub
            Copilot capability, each ending with verifiable tasks.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="grid">
            {mergedLessons.map((lesson) => (
              <article className="card" key={lesson.slug}>
                <div className="meta">
                  Lesson {lesson.num} · {lesson.level} ·{" "}
                  {lesson.tasks.length} tasks
                </div>
                <h3>
                  <Link href={`/copilot-course/lessons/${lesson.slug}`}>{lesson.title}</Link>
                </h3>
                <p>{lesson.summary}</p>
                <div>
                  {lesson.goals.slice(0, 3).map((g, i) => (
                    <span className="pill" key={i}>
                      {g.split(":")[0].slice(0, 42)}
                    </span>
                  ))}
                </div>
                <div className="card-actions">
                  <Link className="btn" href={`/copilot-course/lessons/${lesson.slug}`}>
                    Enter lesson
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}