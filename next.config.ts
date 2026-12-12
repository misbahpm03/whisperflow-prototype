import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // a static site: Vercel serves out/, and the design checker reads the built page
  output: "export",
  // there is another lockfile higher up the home folder; this project is its own root
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
