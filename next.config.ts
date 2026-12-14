import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The panel renders in the browser only (session in localStorage, see providers.tsx),
    // so implicit instant-navigation validation cannot render the pages and only reports noise.
    instantInsights: { validationLevel: "manual-warning" },
  },
};

export default nextConfig;
