/** @type {import('next').NextConfig} */

// GitHub Pages build (GH_PAGES=1): project sites live under /codewizard-portal
// and GitHub Pages has no cleanUrls, so routes must be directory-based
// (trailingSlash). Vercel builds are unaffected (cleanUrls, no basePath).
const ghPages = process.env.GH_PAGES === "1";
const basePath = ghPages ? "/codewizard-portal" : "";

const nextConfig = {
  // `output: "export"` breaks `next dev` on Next 15.5: the dev server never
  // writes .next/routes-manifest.json and every request 500s. Export is only
  // needed for builds, where NODE_ENV is "production".
  ...(process.env.NODE_ENV === "production" ? { output: "export" } : {}),
  images: { unoptimized: true },
  // Isolate the build cache per variant: a warm .next from the other
  // basePath config makes "next build" fail with
  // "Invariant: no direct app page entry found for /_not-found".
  distDir: ghPages ? ".next-ghpages" : ".next",
  // Inline the basePath for client/server code so asset paths (public/ files
  // referenced via next/image unoptimized or plain <img>) can be prefixed -
  // Next does not do this automatically.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(ghPages ? { basePath, trailingSlash: true } : {}),
};

export default nextConfig;