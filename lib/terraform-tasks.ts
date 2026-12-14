import fs from "node:fs";
import path from "node:path";
import { listDocs } from "@/lib/md";
import { parseTask } from "@/lib/k8s-tasks";
import type { K8sTask, TaskTrack } from "@/lib/k8s-tasks";

/**
 * Practice tasks for the Terraform course, embedded in each lab's own
 * README under a "## Hands-on Tasks" section (unlike the Kubernetes
 * course, where tasks live in separate track files). Parsed with the
 * same task syntax: `#### NN. Title`, `#### Scenario:` bullets,
 * `**Hint:**` and `<details><summary>Solution</summary>` blocks.
 */

/** Intro paragraph/bullets of a lab body, used as the track summary. */
function labSummary(body: string): string {
  const lines = body.replace(/^#\s+.+$/m, "").split("\n");
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith("#") || t.startsWith("---")) continue;
    if (/^<[a-z]/i.test(t)) continue;
    return t
      .replace(/^[-*]\s+/, "")
      .replace(/<[^>]+>/g, "")
      .replace(/[*_`]/g, "")
      .trim();
  }
  return "";
}

/** Extract the body of the "## Hands-on Tasks" section of a lab README. */
function tasksSection(md: string): string | undefined {
  const lines = md.split("\n");
  const out: string[] = [];
  let inSection = false;
  for (const line of lines) {
    const h2 = line.match(/^##\s+(.*)$/);
    if (h2) {
      if (inSection) break; // next h2 ends the section
      inSection = /^hands-on tasks/i.test(h2[1].trim());
      continue;
    }
    if (inSection) out.push(line);
  }
  return inSection ? out.join("\n") : undefined;
}

/**
 * Remove the "## Hands-on Tasks" section from a lab's markdown body - the
 * structured panel (LessonTasks) renders those tasks interactively, so the
 * raw markdown copy would duplicate them on the page.
 */
export function stripTasksSection(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let inSection = false;
  for (const line of lines) {
    const h2 = line.match(/^##\s+(.*)$/);
    if (h2) {
      if (inSection) break; // drop everything after the section heading
      inSection = /^hands-on tasks/i.test(h2[1].trim());
    }
    if (!inSection) out.push(line);
  }
  return out.join("\n");
}

/** Estimated hours per lab - the course totals 24h across 3 days. */
export const TF_LAB_HOURS: Record<string, string> = {
  "00-Setup": "1h",
  "01-CLI-Workflow": "1h",
  "02-Providers": "0.5h",
  "03-Variables": "1h",
  "04-Outputs": "0.5h",
  "05-Expressions-Functions": "1h",
  "06-Count-ForEach": "1.5h",
  "07-Data-Sources": "0.5h",
  "08-Dependencies-Lifecycle": "1h",
  "09-Modules": "1.5h",
  "10-State": "1h",
  "11-Workspaces": "0.5h",
  "12-Kubernetes-Provider": "1h",
  "13-K8s-Workloads": "1.5h",
  "14-ConfigMaps-Secrets": "1.5h",
  "15-Manifests-RBAC": "1h",
  "16-Helm-Provider": "1h",
  "17-Import": "1h",
  "18-State-Backends": "1h",
  "19-Terraform-Test": "1h",
  "20-CI-CD": "1.5h",
  "21-Debug-Taint": "1h",
  "22-Production": "1.5h",
};

/** Parse every numbered lab README into a per-lab task track. */
export function listTfTaskTracks(): TaskTrack[] {
  const docs = listDocs("terraform-labs").filter((d) =>
    /^\d/.test(d.slug),
  );
  const tracks: TaskTrack[] = [];
  for (const doc of docs) {
    const md = fs.readFileSync(
      path.join(process.cwd(), "content", "terraform", doc.slug, "README.md"),
      "utf-8",
    );
    const section = tasksSection(md);
    if (!section) continue;
    const parts = section.split(/^####\s+(\d+)\.\s+(.+)$/m);
    const tasks: K8sTask[] = [];
    for (let i = 1; i < parts.length; i += 3) {
      tasks.push(parseTask(doc.slug, parts[i], parts[i + 1], parts[i + 2] ?? ""));
    }
    if (tasks.length) {
      tracks.push({
        slug: doc.slug,
        title: doc.title,
        summary: labSummary(doc.body),
        tasks,
      });
    }
  }
  return tracks;
}

/** The practice tasks embedded in a lab, if any. */
export function tfTasksForLab(labSlug: string): TaskTrack | undefined {
  return listTfTaskTracks().find((t) => t.slug === labSlug);
}

/** Total task count across all Terraform labs. */
export function tfTaskCount(): number {
  return listTfTaskTracks().reduce((n, t) => n + t.tasks.length, 0);
}