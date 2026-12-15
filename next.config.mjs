/** @type {import('next').NextConfig} */

// GitHub Pages build (GH_PAGES=1): project sites live under /codewizard-portal
// and GitHub Pages has no cleanUrls, so routes must be directory-based
// (trailingSlash). Vercel builds are unaffected (cleanUrls, no basePath).
const ghPages = process.env.GH_PAGES === "1";
const basePath = ghPages ? "/codewizard-portal" : "";

const nextConfig = {
  // `output: "export"` breaks `next dev` on Next 15.5: the dev server never
  // writes .next/routes-manifest.json and every request 500s. Enable export
  // only for production builds - the npm build script sets NODE_ENV=production
  // explicitly so CI runners (which don't set NODE_ENV) export correctly too.
  ...(process.env.NODE_ENV === "production" ? { output: "export" } : {}),
  images: { unoptimized: true },
  // NOTE: no custom distDir - Next exports to `out/` only with the default
  // distDir, and the gh-pages workflow publishes ./out. Stale-cache build
  // failures are handled by the clean-retry in the npm build script.
  // Inline the basePath for client/server code so asset paths (public/ files
  // referenced via next/image unoptimized or plain <img>) can be prefixed -
  // Next does not do this automatically.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(ghPages ? { basePath, trailingSlash: true } : {}),
};

export default nextConfig;