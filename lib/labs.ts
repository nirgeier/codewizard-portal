import { listDocs } from "@/lib/md";

export interface FlatLab {
  id: string; // unique sequential id, "01", "02", ...
  slug: string; // route slug under the course prefix
  title: string;
  source: string; // original folder number, e.g. "07"
  summary: string; // short description from the lab's intro
}

/**
 * Headings that only introduce a lab, so whatever follows them still counts
 * as the lab's summary. Without this, a README that opens with "## Introduction"
 * (as the GitHub Actions labs do) would get an empty summary.
 */
const INTRO_HEADINGS = new Set([
  "introduction",
  "intro",
  "overview",
  "preface",
  "about",
  "summary",
  "lab overview",
  "welcome",
  "what you will learn",
]);

/**
 * Short description for a lab: the first bullet(s) or paragraph after the
 * H1 of the lab's markdown, trimmed to a sentence or two.
 */
function summarizeBody(body: string): string {
  const lines = body.split("\n");
  const picked: string[] = [];
  let seenH1 = false;
  for (const line of lines) {
    if (!seenH1) {
      if (/^#\s+/.test(line)) seenH1 = true;
      continue;
    }
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith("#")) {
      const heading = t.replace(/^#+/, "").trim().toLowerCase();
      // an intro heading right after the H1 does not end the intro
      if (picked.length === 0 && INTRO_HEADINGS.has(heading)) continue;
      break; // first real section ends the intro
    }
    if (t.startsWith("---")) continue;
    if (/^!\[/.test(t)) continue; // leading markdown image
    if (/^<[a-z]/i.test(t)) continue; // leading raw HTML (e.g. <img> tag)
    const bullet = t.match(/^(?:[-*]\s+|\u25e6\s+)(.*)$/);
    if (bullet) {
      picked.push(bullet[1].trim());
      if (picked.length === 2) break;
    } else {
      picked.push(t); // plain paragraph intro
      break;
    }
  }
  let text = picked.join(" ");
  // strip inline markdown and raw HTML so plain card text reads cleanly
  text = text
    .replace(/<[^>]+>/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
  if (text.length > 220) text = text.slice(0, 217).trimEnd() + "...";
  return text;
}

/**
 * Flatten a course into one ordered list of labs with unique sequential ids.
 * Orders by the leading number in the slug (00, 01, ... 38), then alphabetically.
 * Task tracks live under the course's own Tasks page and are not numbered labs.
 */
export function flatLabs(
  prefix: string,
  includeStartPages = false,
): FlatLab[] {
  const docs = listDocs(prefix).filter((d) => {
    if (d.slug.startsWith("Tasks/")) return false;
    if (includeStartPages) return true;
    return d.slug !== "welcome" && d.slug !== "overview";
  });

  const numbered = docs
    .map((d) => {
      const m = d.slug.match(/^(\d+)/);
      return {
        slug: d.slug,
        title: d.title,
        source: m ? m[1] : "99",
        summary: summarizeBody(d.body),
      };
    })
    .sort((a, b) => {
      const na = parseInt(a.source, 10);
      const nb = parseInt(b.source, 10);
      if (na !== nb) return na - nb;
      return a.slug.localeCompare(b.slug);
    });

  return numbered.map((d) => ({
    id: d.source,
    slug: d.slug,
    title: d.title,
    source: d.source,
    summary: d.summary,
  }));
}

/** Sequential ids for prev/next navigation, in flat order. */
export function flatOrder(prefix: string): string[] {
  return flatLabs(prefix).map((l) => l.slug);
}