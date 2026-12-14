import fs from "node:fs";
import path from "node:path";
import type { Task } from "@cw/shared/lib/types";
import { summaryOf } from "./content";

export interface TaskTrack {
  slug: string;
  title: string;
  summary: string;
  tasks: Task[];
}

const TASKS_ROOT = path.join(process.cwd(), "content", "Tasks");

/** Parse every Tasks/<track>/README.md into a task track. */
export function listTaskTracks(): TaskTrack[] {
  if (!fs.existsSync(TASKS_ROOT)) return [];
  const tracks: TaskTrack[] = [];
  for (const entry of fs.readdirSync(TASKS_ROOT, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const file = path.join(TASKS_ROOT, entry.name, "README.md");
    if (!fs.existsSync(file)) continue;
    tracks.push(parseTrack(entry.name, fs.readFileSync(file, "utf-8")));
  }
  return tracks;
}

export function getTaskTrack(slug: string): TaskTrack | undefined {
  return listTaskTracks().find((t) => t.slug === slug);
}

export function parseTrack(slug: string, md: string): TaskTrack {
  const lines = md.split("\n");
  const titleLine = lines.find((l) => /^#\s+/.test(l));
  const title = titleLine ? titleLine.replace(/^#\s+/, "").replace(/[*_`]/g, "").trim() : slug;

  // drop the table of contents: from "#### Table of Contents" to the first numbered task
  const kept: string[] = [];
  let inToc = false;
  for (const line of lines) {
    if (/^####\s+Table of Contents/i.test(line)) {
      inToc = true;
      continue;
    }
    if (inToc && /^####\s+\d+\./.test(line)) inToc = false;
    if (!inToc) kept.push(line);
  }
  const body = kept.join("\n");

  // remove the H1 so the summary is the first paragraph
  const withoutTitle = body.replace(/^#\s+.+$/m, "").trim();
  const summary = summaryOf(withoutTitle);

  const tasks: Task[] = [];
  const parts = body.split(/^####\s+(\d+)\.\s+(.+)$/m);
  // parts: [preamble, num, title, chunk, num, title, chunk, ...]
  for (let i = 1; i < parts.length; i += 3) {
    const num = parts[i];
    const taskTitle = parts[i + 1].trim();
    const chunk = parts[i + 2] ?? "";
    const details = chunk.match(/<details>\s*<summary>([^<]*)<\/summary>([\s\S]*?)<\/details>/);
    const solution = details ? details[2].trim() : undefined;
    const description = (details ? chunk.replace(details[0], "") : chunk)
      .replace(/\n---\s*$/m, "")
      .trim();
    tasks.push({
      id: `${slug}-${num}`,
      title: taskTitle,
      description,
      steps: [],
      outcome: "",
      solution,
    });
  }

  return { slug, title, summary, tasks };
}
