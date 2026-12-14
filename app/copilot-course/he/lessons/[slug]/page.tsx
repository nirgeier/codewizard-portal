import Link from "next/link";
import { notFound } from "next/navigation";
import { getMergedLessonHe as getLessonHe } from "@/lib/copilot-course-enriched";
import { mergedLessonsHe as lessonsHe } from "@/lib/copilot-course-enriched";
import { ContentBlocks } from "@/components/copilot/ContentBlocks";
import { InlineCode } from "@/components/copilot/InlineCode";
import { LessonTasks } from "@/components/copilot/LessonTasks";
import "@/components/copilot/copilot-site.css";

export function generateStaticParams() {
  return lessonsHe.map((lesson) => ({ slug: lesson.slug }));
}

export default async function HeLessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLessonHe(slug);
  if (!lesson) notFound();

  const index = lessonsHe.findIndex((l) => l.slug === slug);
  const prevLesson = index > 0 ? lessonsHe[index - 1] : undefined;
  const nextLesson =
    index >= 0 && index < lessonsHe.length - 1
      ? lessonsHe[index + 1]
      : undefined;

  const toc = [
    { id: "goals", label: "מטרות הלמידה" },
    ...lesson.sections.map((section, i) => ({
      id: `section-${i}`,
      label: section.title,
    })),
    { id: "tasks", label: "משימות" },
  ].map((item, i) => ({ ...item, num: String(i + 1).padStart(2, "0") }));

  return (
    <div className="copilot-course">
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/copilot-course/he">בית</Link> ·{" "}
            <Link href="/copilot-course/he/lessons">שיעורים</Link> · שיעור {lesson.num}
          </div>
          <h1>
            שיעור {lesson.num}: {lesson.title}
          </h1>
          <p>{lesson.summary}</p>
          <div className="lesson-meta">
            <span>רמה: {lesson.level}</span>
            <span>🛠 {lesson.tools}</span>
            <span>✔ {lesson.tasks.length} משימות</span>
          </div>
        </div>
      </section>

      <section className="content">
        <div className="wrap">
          <div className="panel toc">
            <h2>תוכן העניינים</h2>
            <ol>
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>
                    <span className="topic-num">{item.num}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </div>

          <div className="panel" id="goals">
            <h2><span className="topic-num">{toc[0].num}</span>מטרות הלמידה</h2>
            <ul>
              {lesson.goals.map((g, i) => (
                <li key={i}>
                  <InlineCode text={g} />
                </li>
              ))}
            </ul>
          </div>

          {lesson.sections.map((section, i) => (
            <div className="panel" id={`section-${i}`} key={i}>
              <h2><span className="topic-num">{toc[i + 1].num}</span>{section.title}</h2>
              <ContentBlocks blocks={section.blocks} />
            </div>
          ))}

          <div className="panel" id="tasks">
            <h2><span className="topic-num">{toc[toc.length - 1].num}</span>משימות</h2>
            <LessonTasks lesson={lesson} he />
            <Link className="back-link" href="/copilot-course/he/tasks">
              ← כל המשימות בכל השיעורים
            </Link>
          </div>

          <nav className="lesson-nav" aria-label="ניווט בין שיעורים">
            {prevLesson && (
              <Link
                className="lesson-nav-link prev"
                href={`/copilot-course/he/lessons/${prevLesson.slug}`}
              >
                <span className="lesson-nav-label">השיעור הקודם</span>
                <span className="lesson-nav-title">
                  שיעור {prevLesson.num}: {prevLesson.title}
                </span>
              </Link>
            )}
            {nextLesson && (
              <Link
                className="lesson-nav-link next"
                href={`/copilot-course/he/lessons/${nextLesson.slug}`}
              >
                <span className="lesson-nav-label">השיעור הבא</span>
                <span className="lesson-nav-title">
                  שיעור {nextLesson.num}: {nextLesson.title}
                </span>
              </Link>
            )}
          </nav>
        </div>
      </section>
    </div>
  );
}