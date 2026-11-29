import type { NextConfig } from "next";
import { BASE_PATH } from "./src/base-path";

// Security headers on every response. The content security policy is added once the app has
// real pages and scripts to allow; until then the defaults below are deny-by-default where safe.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  basePath: BASE_PATH,
  async redirects() {
    // Local convenience: the bare origin opens the app. In production theoutsidein.nz/ is the website.
    return [{ source: "/", destination: BASE_PATH, basePath: false, permanent: false }];
  },
  // The floating development indicator covers the sidebar's sign-out control.
  devIndicators: false,
  // Logo uploads (2 MB, checked in src/server/logo.ts) plus multipart overhead.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
