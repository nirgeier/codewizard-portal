import fs from "node:fs";
import path from "node:path";

export interface Doc {
  slug: string;
  title: string;
  body: string;
  file: string;
}

const CONTENT_ROOT = path.join(process.cwd(), "content");

function readDoc(rel: string): Doc {
  const raw = fs.readFileSync(path.join(CONTENT_ROOT, rel), "utf-8");
  const m = raw.match(/^#\s+(.+)$/m);
  const title = m ? m[1].replace(/[*_`]/g, "").trim() : path.basename(rel, ".md");
  const slug = rel.replace(/(^|\/)README\.md$/, "").replace(/\.md$/, "");
  return {
    slug: slug === "" ? "index" : slug,
    title,
    body: preprocess(raw),
    file: rel,
  };
}

/** Recursively collect all .md docs under content/. */
export function listDocs(): Doc[] {
  const out: Doc[] = [];
  const walk = (abs: string, rel: string) => {
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const full = path.join(abs, entry.name);
      const r = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(full, r);
      } else if (entry.name.endsWith(".md")) {
        // skip auxiliary config/script docs, they are not course pages
        if (!/(^|\/)(config|scripts)\//.test(r)) out.push(readDoc(r));
      }
    }
  };
  walk(CONTENT_ROOT, "");
  return out;
}

export function getDoc(slug: string): Doc | undefined {
  return listDocs().find((d) => d.slug === slug);
}

export function hasDoc(slug: string): boolean {
  return listDocs().some((d) => d.slug === slug);
}

/** Short plain-text summary from the first paragraph of a doc. */
export function summaryOf(body: string, max = 150): string {
  const lines = body.split("\n");
  let inFence = false;
  const para: string[] = [];
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const t = line.trim();
    if (!t) {
      if (para.length) break;
      continue;
    }
    if (/^#{1,6}\s/.test(t) || /^[|>!<]/.test(t) || /^[-*+]\s/.test(t)) {
      if (para.length) break;
      continue;
    }
    para.push(t);
    if (para.join(" ").length > max) break;
  }
  const text = para
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1)}...` : text;
}

export interface Section {
  title: string;
  body: string;
}

/** Split a doc body into h2 sections, dropping frontmatter and the leading H1. */
export function splitSections(body: string): Section[] {
  const lines = body.split("\n");
  const sections: Section[] = [];
  let current: Section = { title: "Overview", body: "" };
  let inFence = false;
  let seenH1 = false;

  // skip a leading frontmatter block
  let start = 0;
  if (lines[0]?.trim() === "---") {
    const end = lines.indexOf("---", 1);
    if (end > 0) start = end + 1;
  }

  const push = () => {
    if (current.body.trim()) sections.push({ ...current, body: current.body.trim() });
  };

  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (!inFence) {
      const h1 = line.match(/^#\s+(.+)$/);
      if (h1 && !seenH1) {
        seenH1 = true;
        continue;
      }
      const h2 = line.match(/^##\s+(.+)$/);
      if (h2) {
        push();
        current = { title: cleanHeading(h2[1]), body: "" };
        continue;
      }
    }
    current.body += `${line}\n`;
  }
  push();

  if (sections.length && sections[0].title === "Overview") return sections;
  return sections;
}

function cleanHeading(text: string): string {
  return text
    .replace(/[*_`]/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .trim();
}

/* ===== Markdown preprocessing =====
 * Converts MkDocs Material extensions used in the original sites into
 * plain markdown that react-markdown can render:
 *   - admonitions:  !!! note "Title"  ->  blockquote with bold title
 *   - tabbed sets:  === "label"       ->  bold label + dedented block
 *   - grid cards:   <div class="grid cards" markdown> ... </div>
 *   - image paths:  assets/images/X   ->  /assets/images/X
 */
export function preprocess(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Admonition: !!! kind "Title" or !!! kind
    const adm = line.match(/^\s*!!!\s+(\w+)\s*(?:"([^"]*)")?/);
    if (adm) {
      const kind = adm[1];
      const title = adm[2] ?? kind[0].toUpperCase() + kind.slice(1);
      const indent = adm[0].indexOf("!!!");
      const block: string[] = [];
      i++;
      while (i < lines.length && (lines[i].trim() === "" || leading(lines[i]) > indent)) {
        block.push(dedent(lines[i], indent + 4));
        i++;
      }
      out.push(`> **${title}**`);
      out.push(">");
      for (const b of block.join("\n").split("\n")) out.push(`> ${b}`.trimEnd());
      out.push("");
      continue;
    }

    // Tabbed set: === "label"
    const tab = line.match(/^\s*===\s+"([^"]+)"\s*$/);
    if (tab) {
      const indent = line.indexOf("===");
      const block: string[] = [];
      i++;
      while (
        i < lines.length &&
        (lines[i].trim() === "" || leading(lines[i]) > indent || lines[i].trim().startsWith("==="))
      ) {
        if (lines[i].trim().startsWith("===")) break;
        block.push(dedent(lines[i], indent + 4));
        i++;
      }
      out.push(`**${tab[1]}**`);
      out.push("");
      out.push(block.join("\n").trim());
      out.push("");
      continue;
    }

    // Grid cards wrapper: drop the div (and its matching close), keep the content
    if (/^\s*<div class="grid cards"[^>]*>\s*$/.test(line)) {
      let depth = 1;
      i++;
      while (i < lines.length && depth > 0) {
        const l = lines[i];
        if (/<div\b/.test(l)) depth++;
        if (/<\/div>/.test(l)) depth--;
        if (depth > 0) out.push(l);
        i++;
      }
      continue;
    }

    out.push(line);
    i++;
  }

  let text = out.join("\n");

  // Image path normalization
  text = text
    .replace(/(\.\.\/)+assets\/images\//g, "/assets/images/")
    .replace(/(^|[( "])assets\/images\//g, "$1/assets/images/");

  return text;
}

function leading(line: string): number {
  const m = line.match(/^ */);
  return m ? m[0].length : 0;
}

function dedent(line: string, amount: number): string {
  let removed = 0;
  let idx = 0;
  while (idx < line.length && removed < amount && line[idx] === " ") {
    idx++;
    removed++;
  }
  return line.slice(idx);
}
