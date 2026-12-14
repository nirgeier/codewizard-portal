import fs from "node:fs";
import path from "node:path";

export interface Doc {
  slug: string; // route slug, e.g. "00-VerifyCluster" or "Tasks/Kubernetes-CLI-Tasks"
  title: string;
  body: string; // preprocessed markdown
  dir: string; // content dir relative to repo root
}

const CONTENT_ROOT = path.join(process.cwd(), "content");

/** Route prefix -> content folder. */
const CONTENT_DIR: Record<string, string> = {
  "kubernetes-labs": "k8s",
  "ai-course": "ai",
};

/** Read a markdown file and extract its first heading as the title. */
function readDoc(dir: string, rel: string, prefix: string): Doc {
  const full = path.join(dir, rel);
  const raw = fs.readFileSync(full, "utf-8");
  const m = raw.match(/^#\s+(.+)$/m);
  const title = m ? m[1].replace(/[*_`]/g, "").trim() : path.basename(rel, ".md");
  const slug = rel.replace(/(^|\/)README\.md$/, "").replace(/\.md$/, "");
  return {
    slug: prefix ? `${prefix}/${slug}` : slug,
    title,
    body: preprocess(raw),
    dir,
  };
}

/** Recursively collect all .md docs under a content subfolder. */
export function listDocs(prefix: string): Doc[] {
  const dir = path.join(CONTENT_ROOT, CONTENT_DIR[prefix] ?? prefix);
  const out: Doc[] = [];
  const walk = (abs: string, rel: string) => {
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const full = path.join(abs, entry.name);
      const r = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(full, r);
      } else if (entry.name.endsWith(".md")) {
        // skip auxiliary config/script docs, they are not course pages
        if (!/(^|\/)(config|scripts)\//.test(r)) {
          out.push(readDoc(dir, r, ""));
        }
      }
    }
  };
  walk(dir, "");
  return out.map((d) => ({ ...d, slug: d.slug === "" ? "index" : d.slug }));
}

export function getDoc(prefix: string, slug: string): Doc | undefined {
  const docs = listDocs(prefix);
  return docs.find((d) => d.slug === slug);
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
  let lines = md.split("\n");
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

    // Grid cards wrapper: drop the div, keep the list items
    if (/^\s*<div class="grid cards"[^>]*>\s*$/.test(line)) {
      i++;
      continue;
    }
    if (/^\s*<\/div>\s*$/.test(line) && out.length && !lines.slice(0, i).some((l) => l.includes('class="grid cards"'))) {
      i++;
      continue;
    }

    out.push(line);
    i++;
  }

  let text = out.join("\n");

  // Image path normalization
  text = text
    .replace(/(\.\.\/)+assets\/images\//g, "/assets/images/")
    .replace(/(^|[( "])assets\/images\//g, "$1/assets/images/")
    .replace(/\/assets\/images\//g, "/assets/images/");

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