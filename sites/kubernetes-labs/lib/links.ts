import path from "node:path";

/**
 * Rewrite a relative markdown link to an absolute course route.
 * Examples (course prefix + current slug "28-Telepresence"):
 *   README.md            -> /kubernetes-labs/28-Telepresence
 *   00-VerifyCluster/    -> /kubernetes-labs/00-VerifyCluster
 *   labs/lab1-....md     -> /kubernetes-labs/28-Telepresence/labs/lab1-....
 */
export function resolveLink(href: string, coursePrefix: string, currentSlug: string): string {
  if (/^https?:|^mailto:|^#/.test(href)) return href;
  const clean = href.split("#")[0].split("?")[0];
  if (!clean) return href; // anchor-only
  const baseDir = path.posix.dirname(currentSlug === "index" ? "" : currentSlug);
  let joined: string;
  if (clean.startsWith("/")) {
    joined = clean;
  } else if (clean.startsWith("../")) {
    // walk up from baseDir by the number of ../ segments
    let up = 0;
    let rest = clean;
    while (rest.startsWith("../")) {
      up++;
      rest = rest.slice(3);
    }
    const parts = baseDir ? baseDir.split("/").slice(0, Math.max(0, baseDir.split("/").length - up)) : [];
    joined = "/" + (parts.length ? parts.join("/") + "/" : "") + rest;
  } else {
    joined = "/" + (baseDir ? baseDir + "/" : "") + clean;
  }
  // normalize
  joined = path.posix.normalize(joined);
  joined = joined.replace(/(^|\/)README\.md$/, "");
  joined = joined.replace(/\.md$/, "");
  if (joined.endsWith("/index")) joined = joined.slice(0, -"/index".length) || "/";
  return `/${coursePrefix}${joined === "/" ? "" : joined}`;
}