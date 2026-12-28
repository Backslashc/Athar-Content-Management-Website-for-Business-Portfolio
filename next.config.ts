import type { NextConfig } from "next";

const assetsUrl = process.env.NEXT_PUBLIC_ASSETS_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  images: {
    qualities: [75, 85],
    // Only needed once the assets folder is served from external storage.
    remotePatterns: assetsUrl?.startsWith("http")
      ? [new URL(`${assetsUrl.replace(/\/$/, "")}/**`)]
      : [],
  },
};

export default nextConfig;
