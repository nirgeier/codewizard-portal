/** @type {import('next').NextConfig} */

// GitHub Pages build (GH_PAGES=1): project sites live under /codewizard-portal
// and GitHub Pages has no cleanUrls, so routes must be directory-based
// (trailingSlash). Vercel builds are unaffected (cleanUrls, no basePath).
const ghPages = process.env.GH_PAGES === "1";

const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  ...(ghPages
    ? { basePath: "/codewizard-portal", trailingSlash: true }
    : {}),
};

export default nextConfig;