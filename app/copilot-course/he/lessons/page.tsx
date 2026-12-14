import Link from "next/link";
import { mergedLessonsHe as lessonsHe } from "@/lib/copilot-course-enriched";
import "@/components/copilot/copilot-site.css";

export const metadata = { title: "שיעורים · קורס GitHub Copilot מתקדם" };

export default function HeLessonsPage() {
  return (
    <div className="copilot-course">
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/copilot-course/he">בית</Link> · שיעורים
          </div>
          <h1>שיעורים</h1>
          <p>
            {lessonsHe.length} שיעורים מעשיים הכוללים כל יכולת מתקדמת של
            GitHub Copilot, כל אחד מסתיים במשימות ניתנות לאימות.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="grid">
            {lessonsHe.map((lesson) => (
              <article className="card" key={lesson.slug}>
                <div className="meta">
                  שיעור {lesson.num} · {lesson.level} ·{" "}
                  {lesson.tasks.length} משימות
                </div>
                <h3>
                  <Link href={`/copilot-course/he/lessons/${lesson.slug}`}>{lesson.title}</Link>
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
                  <Link className="btn" href={`/copilot-course/he/lessons/${lesson.slug}`}>
                    כניסה לשיעור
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