import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // build a static site that can be hosted anywhere (GitHub Pages, Vercel, Netlify)
  output: "export",
  // on GitHub Pages the site lives under /pln-fx-lakehouse, locally it is empty
  basePath: process.env.PAGES_BASE_PATH || "",
};

export default nextConfig;
