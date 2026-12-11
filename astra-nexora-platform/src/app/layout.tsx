import "./globals.css";
import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/Chrome";

export const metadata: Metadata = {
  title: { default: "Astra Nexora", template: "%s | Astra Nexora" },
  description: "Find freelancers, submit projects and grow your business with Astra Nexora.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="/css/upgrade.css" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body><SiteHeader /><main id="main" className="app">{children}</main><SiteFooter /><script src="/js/app.js" defer /></body>
    </html>
  );
}
