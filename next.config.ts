import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // a static site: Vercel serves out/, and the design checker reads the built page
  output: "export",
};

export default nextConfig;
