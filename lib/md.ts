import fs from "node:fs";
import path from "node:path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import { toHast } from "mdast-util-to-hast";
import { visit } from "unist-util-visit";
import { createLowlight } from "lowlight";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import { common } from "lowlight";
import { hclGrammar } from "./hcl-language";
import { BASE_PATH } from "./asset";

/**
 * Highlighter for code fences inside admonition bodies. Same language set
 * as components/Markdown.tsx (lowlight common + Dockerfile + HCL), so
 * notes and regular code blocks share one palette.
 */
const admonitionLowlight = createLowlight({
  ...common,
  dockerfile,
  Dockerfile: dockerfile,
  hcl: hclGrammar,
  Hcl: hclGrammar,
  tf: hclGrammar,
  terraform: hclGrammar,
});

/** Escape text for use inside HTML. */
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Minimal hast node -> HTML string serializer (hast-util-to-html is not
 *  installed; this covers the shapes lowlight.highlight() returns). */
interface HastNode {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function hastToHtml(node: HastNode): string {
  if (node.type === "text") return esc(node.value ?? "");
  const tag = node.tagName ?? "span";
  const props = node.properties ?? {};
  let attrs = "";
  if (Array.isArray(props.className)) {
    attrs += ` class="${(props.className as string[]).map(esc).join(" ")}"`;
  }
  for (const [k, v] of Object.entries(props)) {
    if (k === "className") continue;
    if (typeof v === "string" || typeof v === "number") attrs += ` ${k}="${esc(String(v))}"`;
  }
  const children = (node.children ?? []).map(hastToHtml).join("");
  return `<${tag}${attrs}>${children}</${tag}>`;
}

/**
 * Convert an admonition body (plain markdown, already dedented) to HTML.
 * The body is parsed with the same remark pipeline as the main renderer
 * (GFM), so bullets, bold, inline code and links all render correctly;
 * fenced code blocks are highlighted with lowlight using the same palette
 * as the main pipeline. This runs at build time so react-markdown never
 * has to parse markdown inside raw HTML.
 */
function admonitionBodyToHtml(body: string): string {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(body);
  const hast = toHast(tree) as unknown as HastNode;
  // Highlight fenced code blocks inside the note, same as rehype-highlight
  // does for regular code fences.
  visit(hast as never, "element", (rawNode) => {
    const node = rawNode as unknown as HastNode;
    if (node.tagName !== "code") return;
    const classes = (node.properties?.className as string[] | undefined) ?? [];
    const lang = classes.find((c) => c.startsWith("language-"))?.slice("language-".length);
    if (!lang) return;
    const codeNode = node.children?.find((c) => c.type === "text");
    const code = codeNode?.value ?? "";
    try {
      const result = admonitionLowlight.highlight(lang, code) as unknown as HastNode;
      node.children = result.children ?? [];
      node.properties = { ...node.properties, className: ["hljs", ...classes] };
    } catch {
      // unknown language - leave the code block unhighlighted
    }
  });
  return (hast.children ?? []).map(hastToHtml).join("\n");
}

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
  "terraform-labs": "terraform",
  "ai-champions": "ai-champions",
  "docker-labs": "docker",
  "ansible-labs": "ansible",
  "claude-labs": "claude",
  "n8n-labs": "n8n",
  "jenkins-labs": "jenkins",
  "argocd-labs": "argocd",
  "github-actions-labs": "github-actions",
  "openshift-labs": "openshift",
  "vercel-labs": "vercel",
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
  // "index" would collide with the course root page (out/<course>/index.html
  // shadows out/<course>.html on static hosts), so expose it as "overview".
  return out.map((d) => ({ ...d, slug: d.slug === "" || d.slug === "index" ? "overview" : d.slug }));
}

export interface TocEntry {
  id: string;
  title: string;
  /** Two-digit section number, e.g. "01" - shared with the heading badges. */
  num: string;
}

/**
 * Table of contents for a markdown body: numbered h2 headings with the same
 * slugified ids that rehype-slugify assigns while rendering. Parsed with the
 * same markdown parser the renderer uses, so ids can never drift apart
 * (e.g. "##" lines inside code blocks are correctly ignored).
 */
export function extractToc(body: string): TocEntry[] {
  const tree = unified().use(remarkParse).parse(body);
  const entries: TocEntry[] = [];
  visit(tree, "heading", (node: any) => {
    if (node.depth !== 2) return;
    // strip formatting and any leading numbering ("01. Title" -> "Title"),
    // same transformation rehype-slugify applies to the heading text
    const raw = collectText(node)
      .trim()
      .replace(/^\d+[.)]\s*/, "");
    if (!raw) return;
    const id =
      raw
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}\s-]/gu, "")
        .replace(/\s+/g, "-") || "section";
    entries.push({ id, title: raw, num: String(entries.length + 1).padStart(2, "0") });
  });
  return entries;
}

function collectText(node: any): string {
  if (node.type === "text" || node.type === "inlineCode") return node.value;
  if (Array.isArray(node.children)) return node.children.map(collectText).join("");
  return "";
}

export function getDoc(prefix: string, slug: string): Doc | undefined {
  const docs = listDocs(prefix);
  return docs.find((d) => d.slug === slug);
}

/* ===== Markdown preprocessing =====
 * Converts MkDocs Material extensions used in the original sites into
 * plain markdown that react-markdown can render:
 *   - admonitions:  !!! kind "Title"  ->  card div (.admonition, styled in
 *                                        components/copilot/copilot-site.css)
 *   - tabbed sets:  === "label"       ->  md-tabs divs (rendered as real
 *                                        tabs by components/MdTabs.tsx)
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
        const bl = lines[i];
        const blIndent = leading(bl);
        const blText = bl.trim();
        // Fenced code blocks inside the admonition body are re-emitted
        // with their fence language preserved so the renderer highlights
        // them; everything else is dedented as plain markdown.
        const fenceOpen = blIndent > indent && /^```+\w/.test(blText);
        const fenceClose =
          blIndent > indent && /^```+\s*$/.test(blText) && block.some((x) => /^```+/.test(x.trim()));
        if (fenceOpen || fenceClose) {
          // Keep the fence lines verbatim (un-indented) - the HTML
          // converter below turns them into highlighted <pre> blocks.
          block.push(blText);
        } else {
          block.push(dedent(bl, indent + 4));
        }
        i++;
      }
      // Render as a card: the marker div carries its title in a data
      // attribute; its body is converted to HTML here (fenced code is
      // highlighted with the same palette as the main pipeline) so it
      // survives react-markdown's HTML handling. Markdown.tsx renders
      // the card: title + highlighted body.
      const bodyHtml = admonitionBodyToHtml(block.join("\n"));
      out.push(`<div class="admonition admonition-${kind}" data-admonition-title="${title}">`);
      out.push(bodyHtml);
      out.push("</div>");
      out.push("");
      continue;
    }

    // Tabbed set: === "label"  ->  <div class="md-tabs">, one md-tab per label
    const tab = line.match(/^\s*===\s+"([^"]+)"\s*$/);
    if (tab) {
      const indent = line.indexOf("===");
      const labels: string[] = [];
      const panels: string[] = [];
      while (i < lines.length) {
        const m = lines[i].match(/^\s*===\s+"([^"]+)"\s*$/);
        if (!m || lines[i].indexOf("===") !== indent) break;
        i++;
        const block: string[] = [];
        while (i < lines.length) {
          const l = lines[i];
          if (l.trim() === "") {
            block.push("");
            i++;
            continue;
          }
          if (leading(l) > indent) {
            block.push(dedent(l, indent + 4));
            i++;
            continue;
          }
          break;
        }
        labels.push(m[1]);
        panels.push(block.join("\n").trim());
      }
      out.push(`<div class="md-tabs">`);
      labels.forEach((label, idx) => {
        out.push(`<div class="md-tab" aria-label="${label.replace(/"/g, "&quot;")}">`);
        out.push("");
        out.push(panels[idx]);
        out.push("");
        out.push(`</div>`);
      });
      out.push(`</div>`);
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

  // Image path normalization (prefix with basePath so GitHub Pages, which
  // serves the site under /codewizard-portal, resolves them correctly)
  text = text
    .replace(/(\.\.\/)+assets\/images\//g, `${BASE_PATH}/assets/images/`)
    .replace(/(^|[( "])assets\/images\//g, `$1${BASE_PATH}/assets/images/`);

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