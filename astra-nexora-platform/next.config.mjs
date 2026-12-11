/** @type {import('next').NextConfig} */
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.dirname(fileURLToPath(import.meta.url));
const nextConfig = {
  webpack(config) { config.resolve.alias["@"] = path.join(root, "src"); return config; },
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  experimental: { serverActions: { bodySizeLimit: "30mb" } },
  async rewrites() {
    const pages = ["solutions", "products", "marketplace", "digital-store", "developers", "insights", "about", "contact", "privacy", "terms", "academy", "partnerships", "resources", "support-center"];
    return {
      beforeFiles: [
        { source: "/", destination: "/site/index.html" },
        ...pages.flatMap((p) => [
          { source: `/${p}`, destination: `/site/${p}/index.html` },
          { source: `/${p}/`, destination: `/site/${p}/index.html` },
        ]),
        { source: "/404.html", destination: "/site/404.html" },
        ...["solutions", "products", "insights", "academy"].flatMap((g) => [
          { source: `/${g}/:slug`, destination: `/site/${g}/:slug/index.html` },
          { source: `/${g}/:slug/`, destination: `/site/${g}/:slug/index.html` },
        ]),
        { source: "/solutions/industries/:slug", destination: "/site/solutions/industries/:slug/index.html" },
      ],
    };
  },
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }];
  },
};
export default nextConfig;
