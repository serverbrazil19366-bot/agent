/** @type {import('next').NextConfig} */
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.dirname(fileURLToPath(import.meta.url));
const nextConfig = {
  webpack(config) { config.resolve.alias["@"] = path.join(root, "src"); return config; },
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  experimental: { serverActions: { bodySizeLimit: "30mb" } },
  // Service items now live on their category page as expandable cards; old item links keep working.
  async redirects() {
    return [
      { source: "/solutions/:a(digital-marketing|social-media-marketing|content-marketing|graphic-design-branding|video-production|website-development|e-commerce-solutions|ai-automation|crm-lead-management|software-technology|digital-products|seo-analytics|customer-engagement|digital-transformation|industry-solutions|emerging-technology)/:b", destination: "/solutions/:a#:b", permanent: true },
      { source: "/solutions/:a(digital-marketing|social-media-marketing|content-marketing|graphic-design-branding|video-production|website-development|e-commerce-solutions|ai-automation|crm-lead-management|software-technology|digital-products|seo-analytics|customer-engagement|digital-transformation|industry-solutions|emerging-technology)/:b/", destination: "/solutions/:a#:b", permanent: true },
    ];
  },
  async rewrites() {
    const pages = ["solutions", "products", "marketplace", "digital-store", "developers", "insights", "about", "contact", "privacy", "terms", "academy", "partnerships", "advertise", "how-we-work", "pricing", "faq", "process", "book-a-call", "website-audit", "glossary", "our-work", "whats-new", "careers", "newsletter", "refund-policy", "cookie-policy", "ta", "resources", "support-center"];
    return {
      beforeFiles: [
        { source: "/", destination: "/site/index.html" },
        ...pages.flatMap((p) => [
          { source: `/${p}`, destination: `/site/${p}/index.html` },
          { source: `/${p}/`, destination: `/site/${p}/index.html` },
        ]),
        { source: "/solutions/industries/:b", destination: "/site/solutions/industries/:b/index.html" },
        { source: "/solutions/industries/:b/", destination: "/site/solutions/industries/:b/index.html" },
        { source: "/404.html", destination: "/site/404.html" },
        ...["solutions", "products", "insights", "academy", "marketplace", "digital-store"].flatMap((g) => [
          { source: `/${g}/:slug`, destination: `/site/${g}/:slug/index.html` },
          { source: `/${g}/:slug/`, destination: `/site/${g}/:slug/index.html` },
        ]),
      ],
    };
  },
  serverExternalPackages: ["@prisma/client", "bcryptjs", "pdfkit"],
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
      ],
    }, 
    { source: "/site/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/site/art/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/site/assets/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/site/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }];
  },
};
export default nextConfig;
