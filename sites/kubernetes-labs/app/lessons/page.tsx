import type { Metadata } from "next";
import Link from "next/link";
import { k8sNav } from "@/lib/nav";
import { listDocs, summaryOf } from "@/lib/content";

export const metadata: Metadata = { title: "Lessons" };

export default function LessonsPage() {
  const docs = listDocs();
  const bySlug = new Map(docs.map((d) => [d.slug, d]));
  let n = 0;

  return (
    <>
      <section className="lesson-hero">
        <div className="wrap">
          <div className="breadcrumb">
            <Link href="/">Home</Link> · Lessons
          </div>
          <h1>All labs</h1>
          <p>
            Work through the labs in order, or jump to the track you need. Every
            lab has a validation step so you can prove it works.
          </p>
          <div className="lesson-meta">
            <span>{docs.length} pages</span>
            <span>{k8sNav.length} tracks</span>
            <span>Beginner to Advanced</span>
          </div>
        </div>
      </section>

      <section className="content">
        <div className="wrap">
          {k8sNav.map((group) => {
            const items = group.items.flatMap((item) => [item, ...(item.children ?? [])]);
            return (
              <div key={group.title}>
                <h2 className="group-title">
                  {group.title}
                  <span className="lab-count">{items.length} pages</span>
                </h2>
                <div className="grid">
                  {items.map((item) => {
                    const doc = bySlug.get(item.slug);
                    if (!doc) return null;
                    n++;
                    return (
                      <div className="card" key={item.slug}>
                        <div className="meta">
                          Lab {n} · {group.level}
                        </div>
                        <h3>
                          <Link href={`/lessons/${item.slug}`}>{doc.title}</Link>
                        </h3>
                        <p>{summaryOf(doc.body, 110) || item.label}</p>
                        <div className="card-actions">
                          <Link className="btn" href={`/lessons/${item.slug}`}>
                            Enter lab
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
