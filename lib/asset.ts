/**
 * Static-asset path helper.
 *
 * `next/image` with `unoptimized` (required for static export) passes `src`
 * through verbatim - Next does NOT prepend `basePath`. On GitHub Pages the
 * site lives under /codewizard-portal, so root-relative asset paths 404.
 * NEXT_PUBLIC_BASE_PATH is inlined at build time by next.config.mjs.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a root-relative asset path with the site basePath (idempotent). */
export function asset(path: string): string {
  if (!path || /^(https?:|data:|mailto:|#)/.test(path)) return path;
  if (BASE_PATH && path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path.startsWith("/") ? "" : "/"}${path}`;
}