// Pure-JS posix path helpers so this module stays client-safe (no node:path).
const posix = {
  dirname(p: string): string {
    const idx = p.lastIndexOf("/");
    if (idx === -1) return ".";
    if (idx === 0) return "/";
    return p.slice(0, idx);
  },
  normalize(p: string): string {
    const isAbs = p.startsWith("/");
    const parts = p.split("/");
    const out: string[] = [];
    for (const part of parts) {
      if (part === "" || part === ".") continue;
      if (part === "..") {
        if (out.length && out[out.length - 1] !== "..") out.pop();
        else if (!isAbs) out.push("..");
        continue;
      }
      out.push(part);
    }
    let result = (isAbs ? "/" : "") + out.join("/");
    if (result === "") result = isAbs ? "/" : ".";
    return result;
  },
};

/**
 * Rewrite a relative markdown link to an absolute course route.
 * Examples (course prefix + current slug "28-Telepresence"):
 *   README.md            -> /kubernetes-labs/28-Telepresence
 *   00-VerifyCluster/    -> /kubernetes-labs/00-VerifyCluster
 *   labs/lab1-....md     -> /kubernetes-labs/28-Telepresence/labs/lab1-....
 *
 * Links to non-markdown source files (e.g. resources/Dockerfile) have no
 * site page, so they point at the course's GitHub repository instead.
 */
export function resolveLink(href: string, coursePrefix: string, currentSlug: string): string {
  if (/^https?:|^mailto:|^#/.test(href)) return href;
  const clean = href.split("#")[0].split("?")[0];
  if (!clean) return href; // anchor-only
  const baseDir = posix.dirname(currentSlug === "index" ? "" : currentSlug);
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
  joined = posix.normalize(joined);
  // non-markdown source files (Dockerfile, .js, .yaml, ...) live in the repo,
  // not on the site - link them to GitHub instead of a dead internal route.
  // Repo layout: Labs/<LabSlug>/... on the master branch.
  if (!joined.endsWith(".md") && !joined.endsWith("/")) {
    const repo = COURSE_REPOS[coursePrefix];
    if (repo) {
      const rel = joined.replace(/^\/+/, "").replace(/^(k8s|ai)\//, "");
      const labDir = currentSlug.split("/")[0];
      const sub = rel.startsWith(labDir + "/") ? rel.slice(labDir.length + 1) : rel;
      return `${repo}/blob/master/Labs/${labDir}/${sub}`;
    }
  }
  joined = joined.replace(/(^|\/)README\.md$/, "");
  joined = joined.replace(/\.md$/, "");
  // index.md is exposed as "overview" to avoid shadowing the course root
  if (joined.endsWith("/index")) joined = joined.slice(0, -"/index".length) + "/overview";
  else if (joined === "/index") joined = "/overview";
  return `/${coursePrefix}${joined === "/" ? "" : joined}`;
}

/** GitHub repositories backing each course site. */
const COURSE_REPOS: Record<string, string> = {
  "kubernetes-labs": "https://github.com/nirgeier/KubernetesLabs",
  "ai-course": "https://github.com/nirgeier/AI-Course-K8",
  "copilot-course": "https://github.com/nirgeier/Advanced-GitHub-Copilot-Course",
  "jenkins-labs": "https://github.com/nirgeier/JenkinsLabs",
  "argocd-labs": "https://github.com/nirgeier/ArgoCDLabs",
  "openshift-labs": "https://github.com/nirgeier/OpenShiftLabs",
  "vercel-labs": "https://github.com/nirgeier/codewizard-portal",
};

/** Content folder per course, matching lib/md.ts CONTENT_DIR. */
const CONTENT_DIRS: Record<string, string> = {
  "kubernetes-labs": "k8s",
  "ai-course": "ai",
  "openshift-labs": "openshift",
  "vercel-labs": "vercel",
};