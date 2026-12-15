/** @type {import('next').NextConfig} */

// GitHub Pages build (GH_PAGES=1): project sites live under /codewizard-portal
// and GitHub Pages has no cleanUrls, so routes must be directory-based
// (trailingSlash). Vercel builds are unaffected (cleanUrls, no basePath).
const ghPages = process.env.GH_PAGES === "1";
const basePath = ghPages ? "/codewizard-portal" : "";

const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  // Inline the basePath for client/server code so asset paths (public/ files
  // referenced via next/image unoptimized or plain <img>) can be prefixed -
  // Next does not do this automatically.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(ghPages ? { basePath, trailingSlash: true } : {}),
};

export default nextConfig;