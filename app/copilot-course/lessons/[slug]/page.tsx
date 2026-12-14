import Link from "next/link";
import { notFound } from "next/navigation";
import { getMergedLesson as getLesson } from "@/lib/copilot-course-enriched";
import { mergedLessons } from "@/lib/copilot-course-enriched";
import { ContentBlocks } from "@/components/copilot/ContentBlocks";
import { InlineCode } from "@/components/copilot/InlineCode";
import { LessonTasks } from "@/components/copilot/LessonTasks";
import "@/components/copilot/copilot-site.css";

export function generateStaticParams() {
  return mergedLessons.map((lesson) => ({ slug: lesson.slug }));
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();

  const index = mergedLessons.findIndex((l) => l.slug === slug);
  const prevLesson = index > 0 ? mergedLessons[index - 1] : undefined;
  const nextLesson =
    index >= 0 && index < mergedLessons.length - 1
      ? mergedLessons[index + 1]
      : undefined;

  const toc = [
    { id: "goals", label: "Learning goals" },
    ...lesson.sections.map((section, i) => ({
      id: `section-${i}`,
      label: section.title,
    })),
    { id: "tasks", label: "Tasks" },
  ].map((item, i) => ({ ...item, num: String(i + 1).padStart(2, "0") }));

  return (
    <div className="copilot-course">
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/copilot-course/">Home</Link> ·{" "}
            <Link href="/copilot-course/lessons">Lessons</Link> · Lesson {lesson.num}
          </div>
          <h1>
            Lesson {lesson.num}: {lesson.title}
          </h1>
          <p>{lesson.summary}</p>
          <div className="lesson-meta">
            <span>Level: {lesson.level}</span>
            <span>🛠 {lesson.tools}</span>
            <span>✔ {lesson.tasks.length} tasks</span>
          </div>
        </div>
      </section>

      <section className="content">
        <div className="wrap">
          <div className="panel toc">
            <h2>On this page</h2>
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
            <h2><span className="topic-num">{toc[0].num}</span>Learning goals</h2>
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
            <h2><span className="topic-num">{toc[toc.length - 1].num}</span>Tasks</h2>
            <LessonTasks lesson={lesson} />
            <Link className="back-link" href="/copilot-course/tasks">
              ← See all tasks across lessons
            </Link>
          </div>

          <nav className="lesson-nav" aria-label="Lesson navigation">
            {prevLesson && (
              <Link
                className="lesson-nav-link prev"
                href={`/copilot-course/lessons/${prevLesson.slug}`}
              >
                <span className="lesson-nav-label">← Previous lesson</span>
                <span className="lesson-nav-title">
                  Lesson {prevLesson.num}: {prevLesson.title}
                </span>
              </Link>
            )}
            {nextLesson && (
              <Link
                className="lesson-nav-link next"
                href={`/copilot-course/lessons/${nextLesson.slug}`}
              >
                <span className="lesson-nav-label">Next lesson →</span>
                <span className="lesson-nav-title">
                  Lesson {nextLesson.num}: {nextLesson.title}
                </span>
              </Link>
            )}
          </nav>
        </div>
      </section>
    </div>
  );
}