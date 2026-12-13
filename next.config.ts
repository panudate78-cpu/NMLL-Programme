import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  allowedDevOrigins: ["3000-i3jmkkb32yrafn3u2htto.e2b.app"],
  experimental: {
    serverActions: { bodySizeLimit: "64mb" },
  },
  async redirects() {
    return [
      // Legacy admin URLs from before the public/admin split.
      { source: "/archive/:path*", destination: "/admin/archive/:path*", permanent: false },
      { source: "/programme-assets", destination: "/admin/programme-assets", permanent: false },
      { source: "/programme", destination: "/admin/programme", permanent: false },
      { source: "/programme/:path*", destination: "/admin/programme/:path*", permanent: false },
      { source: "/library", destination: "/admin/library", permanent: false },
    ];
  },
};

export default nextConfig;
