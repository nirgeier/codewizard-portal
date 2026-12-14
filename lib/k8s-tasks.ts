import fs from "node:fs";
import path from "node:path";
import type { Task } from "@/lib/copilot-course";

/**
 * Structured task tracks for the Kubernetes Labs site, parsed from
 * content/k8s/Tasks/<track>/README.md - the same Task shape the Copilot
 * course uses, plus optional k8s-specific fields (scenario, explanation,
 * prerequisites, hint) so the tasks render like the Copilot course tasks:
 * checkboxes, progress in localStorage, steps and reveal-able solutions.
 */
export interface K8sTask extends Task {
  scenario?: string[];
  explanation?: string[];
  prerequisites?: string;
  hint?: string;
}

export interface TaskTrack {
  slug: string;
  title: string;
  summary: string;
  tasks: K8sTask[];
}

const TASKS_DIR = path.join(process.cwd(), "content", "k8s", "Tasks");

/** Labs that have a matching practice-task track. */
export const LAB_TASK_TRACKS: Record<string, string> = {
  "05-Services": "Kubernetes-Service-Tasks",
  "13-HelmChart": "Kubernetes-Helm-Tasks",
  "16-Affinity-Taint-Tolleration": "Kubernetes-Scheduling-Tasks",
  "18-ArgoCD": "Kubernetes-ArgoCD-Tasks",
  "24-kubebuilder": "Kubernetes-Kubebuilder-Tasks",
  "30-Keda": "Kubernetes-KEDA-Tasks",
  "36-kubectl-Deep-Dive": "Kubernetes-CLI-Tasks",
};

/** Extract the solution body from a task chunk (two syntaxes in the source). */
export function extractSolution(chunk: string): { solution?: string; rest: string } {
  // 1) HTML details block: <details><summary>Solution</summary> ... </details>
  const det = chunk.match(
    /<details>\s*<summary>\s*Solution\s*<\/summary>([\s\S]*?)<\/details>/i,
  );
  if (det) {
    return { solution: det[1].trim(), rest: chunk.replace(det[0], "") };
  }
  // 2) MkDocs collapsible: ??? example "Solution" + 4-space indented block
  const adm = chunk.match(/^[ \t]*\?\?\? example "Solution"[ \t]*$/m);
  if (adm) {
    const idx = chunk.indexOf(adm[0]);
    const after = chunk.slice(idx + adm[0].length).split("\n");
    const block: string[] = [];
    for (const line of after) {
      if (/^ {4,}\S/.test(line) || line.trim() === "") block.push(line);
      else break;
    }
    while (block.length && block[block.length - 1].trim() === "") block.pop();
    const solution = block
      .map((l) => (l.startsWith("    ") ? l.slice(4) : l.trimStart()))
      .join("\n")
      .trim();
    return { solution: solution || undefined, rest: chunk.slice(0, idx) };
  }
  return { rest: chunk };
}

/** Parse one `#### NN. Title` chunk into a structured task. */
export function parseTask(
  trackSlug: string,
  num: string,
  title: string,
  rawChunk: string,
): K8sTask {
  const { solution, rest } = extractSolution(rawChunk);
  const description: string[] = [];
  const scenario: string[] = [];
  const explanation: string[] = [];
  let prerequisites: string | undefined;
  let hint: string | undefined;
  let mode: "desc" | "scenario" | "explanation" = "desc";

  for (const line of rest.split("\n")) {
    if (/^####\s+Scenario:/i.test(line)) {
      mode = "scenario";
      continue;
    }
    if (/^####\s+Explanation:/i.test(line)) {
      mode = "explanation";
      continue;
    }
    const hintM = line.match(/^\*\*Hint:?\*\*\s*:?\s*(.*)$/);
    if (hintM) {
      hint = hintM[1].trim() || undefined;
      continue;
    }
    const prereqM = line.match(/^\*\*Prerequisites:?\*\*\s*:?\s*(.*)$/);
    if (prereqM) {
      prerequisites = prereqM[1].trim() || undefined;
      continue;
    }
    if (mode !== "desc") {
      const b = line.match(/^\s*(?:\u25e6|-|\*)\s+(.*)$/);
      if (b) {
        const item = b[1].trim();
        if (mode === "scenario") scenario.push(item);
        else explanation.push(item);
      }
      continue;
    }
    if (line.trim() === "---") continue;
    description.push(line);
  }

  const desc = description.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return {
    id: `${trackSlug}-${num}`,
    title: title.replace(/[*_`]/g, "").trim(),
    description: desc,
    steps: [],
    outcome: "",
    solution,
    scenario: scenario.length ? scenario : undefined,
    explanation: explanation.length ? explanation : undefined,
    prerequisites,
    hint,
  };
}

/** First bullet or paragraph after the H1 - used as the track summary. */
function summaryOf(md: string): string {
  const body = md.replace(/^#\s+.+$/m, "");
  for (const line of body.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    return t.replace(/^[-*]\s+/, "").trim();
  }
  return "";
}

/** Parse every content/k8s/Tasks/<track>/README.md into a task track. */
export function listTaskTracks(): TaskTrack[] {
  if (!fs.existsSync(TASKS_DIR)) return [];
  const tracks: TaskTrack[] = [];
  for (const entry of fs
    .readdirSync(TASKS_DIR, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const file = path.join(TASKS_DIR, entry.name, "README.md");
    if (!fs.existsSync(file)) continue;
    const md = fs.readFileSync(file, "utf-8");
    const titleLine = md.match(/^#\s+(.+)$/m);
    const title = titleLine
      ? titleLine[1].replace(/[*_`]/g, "").trim()
      : entry.name;

    // Split on numbered task headings; everything before the first one
    // (intro + table of contents) is dropped from the task list.
    const parts = md.split(/^####\s+(\d+)\.\s+(.+)$/m);
    const tasks: K8sTask[] = [];
    for (let i = 1; i < parts.length; i += 3) {
      tasks.push(parseTask(entry.name, parts[i], parts[i + 1], parts[i + 2] ?? ""));
    }
    tracks.push({
      slug: entry.name,
      title,
      summary: summaryOf(md),
      tasks,
    });
  }
  return tracks;
}

export function getTaskTrack(slug: string): TaskTrack | undefined {
  return listTaskTracks().find((t) => t.slug === slug);
}

/** The practice-task track related to a lab slug, if any. */
export function tasksForLab(labSlug: string): TaskTrack | undefined {
  const trackSlug = LAB_TASK_TRACKS[labSlug];
  return trackSlug ? getTaskTrack(trackSlug) : undefined;
}