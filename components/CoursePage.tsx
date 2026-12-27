import Link from "next/link";
import { notFound } from "next/navigation";
import { listDocs, extractToc } from "@/lib/md";
import { flatSlugs, type NavGroup } from "@/lib/nav";
import { flatLabs, flatOrder } from "@/lib/labs";
import { SideNav } from "@/components/SideNav";
import { Markdown } from "@/components/Markdown";
import { CourseShell } from "@/components/CourseShell";
import { LessonTasks } from "@/components/copilot/LessonTasks";
import { getSite } from "@/lib/sites";
import type { TaskTrack } from "@/lib/k8s-tasks";
import { stripTasksSection } from "@/lib/terraform-tasks";
import { TerraformLogo } from "@/components/TerraformLogo";
import "@/components/copilot/copilot-site.css";

export function generateCourseStaticParams(prefix: string) {
  return listDocs(prefix).map((doc) => ({ slug: doc.slug }));
}

/** Courses rendered with the flat, sequentially numbered lab list. */
const FLAT_COURSES = new Set([
  "kubernetes-labs",
  "terraform-labs",
  "ai-champions",
  "docker-labs",
  "ansible-labs",
  "claude-labs",
  "n8n-labs",
  "jenkins-labs",
  "argocd-labs",
  "github-actions-labs",
  "openshift-labs",
]);

export function CoursePage({
  coursePrefix,
  slug,
  groups,
  relatedTasks,
}: {
  coursePrefix: string;
  slug: string;
  groups: NavGroup[];
  /** Practice-task track shown at the end of the lab, if any. */
  relatedTasks?: TaskTrack;
}) {
  const site = getSite(coursePrefix) ?? getSite("ai-course");
  const docs = listDocs(coursePrefix);
  const doc = docs.find((d) => d.slug === slug);
  if (!doc || !site) notFound();

  const flat = FLAT_COURSES.has(coursePrefix);
  const order = flat
    ? flatOrder(coursePrefix)
    : flatSlugs(groups).filter((s) => docs.some((d) => d.slug === s));
  const idx = order.indexOf(slug);
  const prev = idx > 0 ? order[idx - 1] : undefined;
  const next = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : undefined;
  const labelOf = (s: string) => docs.find((d) => d.slug === s)?.title ?? s;
  // When the interactive task panel renders the tasks, strip their raw
  // markdown section from the body - otherwise they appear twice (and the
  // TOC would link to the removed section).
  const tasksInline = Boolean(relatedTasks?.tasks.length);
  const renderBody = tasksInline ? stripTasksSection(doc.body) : doc.body;
  const toc = extractToc(renderBody);

  // Flat sidebar: one group, every lab/module with its unique sequential id.
  const unit =
    coursePrefix === "ai-champions"
      ? "Module"
      : coursePrefix === "docker-labs"
        ? "Lab"
        : coursePrefix === "ansible-labs"
          ? "Lab"
          : coursePrefix === "claude-labs"
            ? "Lesson"
            : coursePrefix === "n8n-labs"
              ? "Workflow"
              : "Lab";
  // Docker uses a two-track (Basics / Advanced) sidebar; other flat courses
  // show one group with unique sequential ids.
  const navGroups: NavGroup[] =
    coursePrefix === "docker-labs"
      ? groups
      : flat
        ? [
            {
              title: `All ${unit.toLowerCase()}s`,
              items: flatLabs(coursePrefix).map((lab) => ({
                label: `${lab.id} ${lab.title}`,
                slug: lab.slug,
              })),
            },
          ]
        : groups;

  const body = (
    <>
      <section className="hero" style={{ padding: "26px 0 20px" }}>
        <div className="wrap">
          {coursePrefix === "terraform-labs" ? (
            /* One aligned row: logo, rounded lab pill, then the white title. */
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <TerraformLogo size={28} />
              <span className="kicker" style={{ margin: 0 }}>
                {unit}{" "}
                {flatLabs(coursePrefix).find((l) => l.slug === slug)?.id ?? ""}{" "}
                · {site.name}
              </span>
              <h1 style={{ fontSize: "1.7rem", margin: 0 }}>{doc.title}</h1>
            </div>
          ) : (
            <>
              <span className="kicker">
                {flat
                  ? `${unit} ${
                      flatLabs(coursePrefix).find((l) => l.slug === slug)?.id ?? ""
                    } · ${site.name}`
                  : site.name}
              </span>
              <h1 style={{ fontSize: "1.7rem", margin: 0 }}>{doc.title}</h1>
            </>
          )}
        </div>
      </section>
      <div className="lab-layout">
        <CourseShell
          sidebar={
            <SideNav groups={navGroups} coursePrefix={coursePrefix} currentSlug={slug} />
          }
          extra={
            coursePrefix === "terraform-labs" ? (
              <a
                className="sidebar-toggle"
                href="https://killercoda.com/codewizard/scenario/TerraformLabs"
                target="_blank"
                rel="noreferrer"
                title="Run this lab interactively on Killercoda"
              >
                <span className="sidebar-toggle-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6.5 3.5h-3v9h9v-3M9.5 3.5h3v3M12.5 3.5 7.5 8.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="sidebar-toggle-label">
                  Run this lab interactively on Killercoda
                </span>
              </a>
            ) : undefined
          }
          homeHref={`/${coursePrefix}`}
          homeLabel={`Back to ${site.name} main page`}
        >
          <div className="md">
            <Markdown body={renderBody} coursePrefix={coursePrefix} currentSlug={slug} />
          {relatedTasks && relatedTasks.tasks.length > 0 && (
            <div className="panel" id="tasks" style={{ marginTop: 32 }}>
              <h2>Practice tasks</h2>
              <p className="muted-note">
                {relatedTasks.summary}{" "}
                <Link href={`/${coursePrefix}/tasks`}>
                  See all tasks →
                </Link>
              </p>
              <LessonTasks
                lesson={{ slug: relatedTasks.slug, tasks: relatedTasks.tasks }}
                storagePrefix={`${
                  coursePrefix === "kubernetes-labs" ? "k8s" : coursePrefix
                }-lab-tasks:${relatedTasks.slug}`}
              />
            </div>
          )}
          <div className="pager">
            {prev ? (
              <Link href={`/${coursePrefix}/${prev}`}>
                <span className="dir">Previous</span>
                {labelOf(prev)}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/${coursePrefix}/${next}`} style={{ textAlign: "right" }}>
                <span className="dir">Next</span>
                {labelOf(next)}
              </Link>
            ) : (
              <span />
            )}
          </div>
          </div>
          {toc.length > 0 && (
            <aside className="lab-toc" aria-label="On this page">
              <div className="lab-toc-title">On this page</div>
              <Link className="lab-toc-back" href={`/${coursePrefix}`}>
                <span className="sidebar-toggle-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M8 2L2 7h2v6h3.5v-4h1v4H12V7h2L8 2z"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                Back to course
              </Link>
              <ol>
                {toc.map((entry) => (
                  <li key={entry.id}>
                    <a href={`#${entry.id}`}>
                      <span className="toc-num">{entry.num}</span>
                      {entry.title}
                    </a>
                  </li>
                ))}
              </ol>
            </aside>
          )}
        </CourseShell>
      </div>
    </>
  );

  return body;
}