import type { NextConfig } from "next";

// A static site: `pnpm build` writes plain HTML to `out/`, which any static host can serve.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
