import type { NextConfig } from "next";
import path from "node:path";

const isPages = process.env.GITHUB_PAGES === "true";
const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH || (isPages ? "/think-canvas" : "");

if (basePath && !process.env.NEXT_PUBLIC_BASE_PATH) {
  process.env.NEXT_PUBLIC_BASE_PATH = basePath;
}
if (isPages && !process.env.NEXT_PUBLIC_CANVAS_CHAT_CLIENT) {
  process.env.NEXT_PUBLIC_CANVAS_CHAT_CLIENT = "1";
}

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(process.cwd()),
  },
  devIndicators: {
    position: "bottom-right",
  },
  ...(isPages
    ? {
        output: "export" as const,
        images: { unoptimized: true },
        trailingSlash: true,
        basePath,
        assetPrefix: basePath,
      }
    : {}),
};

export default nextConfig;
