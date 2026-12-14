import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkdownBlock } from "@cw/shared/components/MarkdownBlock";
import { flatSlugs, groupOf, labelOf } from "@/lib/nav";
import { getDoc, hasDoc, listDocs, splitSections } from "@/lib/content";
import { resolveLink } from "@/lib/links";

export function generateStaticParams() {
  return listDocs().map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc(slug)?.title ?? "KubernetesLabs" };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();

  const sections = splitSections(doc.body);
  const group = groupOf(slug);
  const isTasks = slug.startsWith("Tasks");

  const order = flatSlugs().filter((s) => hasDoc(s));
  const idx = order.indexOf(slug);
  const prev = idx > 0 ? order[idx - 1] : undefined;
  const next = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : undefined;

  return (
    <>
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/">Home</Link> · <Link href="/lessons">Lessons</Link>
            {group ? <> · {group.title}</> : null}
          </div>
          <h1>{doc.title}</h1>
          <div className="lesson-meta">
            {group ? <span>{group.level}</span> : null}
            <span>{sections.length} sections</span>
            {isTasks ? (
              <span>
                <Link href="/tasks">Practice on the Tasks page</Link>
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <section className="content">
        <div className="wrap">
          {sections.length > 1 ? (
            <div className="panel toc">
              <h2>On this page</h2>
              <ol>
                {sections.map((section, i) => (
                  <li key={`${section.title}-${i}`}>
                    <a href={`#section-${i + 1}`}>
                      <span className="topic-num">{String(i + 1).padStart(2, "0")}</span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {sections.map((section, i) => (
            <div className="panel" id={`section-${i + 1}`} key={`${section.title}-${i}`}>
              <h2>
                <span className="topic-num">{String(i + 1).padStart(2, "0")}</span>
                {section.title}
              </h2>
              <MarkdownBlock resolveHref={(href) => resolveLink(href, "lessons", slug)}>
                {section.body}
              </MarkdownBlock>
            </div>
          ))}

          <div className="lesson-nav">
            {prev ? (
              <Link className="lesson-nav-link prev" href={`/lessons/${prev}`}>
                <span className="lesson-nav-label">Previous</span>
                <span className="lesson-nav-title">{labelOf(prev) ?? prev}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link className="lesson-nav-link next" href={`/lessons/${next}`}>
                <span className="lesson-nav-label">Next</span>
                <span className="lesson-nav-title">{labelOf(next) ?? next}</span>
              </Link>
            ) : (
              <span />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
