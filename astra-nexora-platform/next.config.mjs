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
    const pages = ["solutions", "products", "marketplace", "digital-store", "developers", "insights", "about", "contact", "privacy", "terms", "academy", "partnerships", "advertise", "how-we-work", "pricing", "faq", "process", "book-a-call", "website-audit", "glossary", "our-work", "whats-new", "careers", "newsletter", "refund-policy", "cookie-policy", "ta", "resources", "support-center"];
    return {
      beforeFiles: [
        { source: "/", destination: "/site/index.html" },
        ...pages.flatMap((p) => [
          { source: `/${p}`, destination: `/site/${p}/index.html` },
          { source: `/${p}/`, destination: `/site/${p}/index.html` },
        ]),
        { source: "/404.html", destination: "/site/404.html" },
        ...["solutions", "products", "insights", "academy", "marketplace", "digital-store"].flatMap((g) => [
          { source: `/${g}/:slug`, destination: `/site/${g}/:slug/index.html` },
          { source: `/${g}/:slug/`, destination: `/site/${g}/:slug/index.html` },
        ]),
        { source: "/solutions/:a/:b", destination: "/site/solutions/:a/:b/index.html" },
        { source: "/solutions/:a/:b/", destination: "/site/solutions/:a/:b/index.html" },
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
    }, 
    { source: "/site/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/site/art/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/site/assets/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/site/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }];
  },
};
export default nextConfig;
