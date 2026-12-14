// Fills the __SITE_URL__ placeholder in the static pages with this server's SITE_URL.
// Runs before the server starts. Safe to run again, and follows a changed SITE_URL.
import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "public", "site");
const site = (process.env.SITE_URL || "http://localhost:3100").replace(/\/+$/, "");
const marker = path.join(root, ".site-url");
const prev = fs.existsSync(marker) ? fs.readFileSync(marker, "utf8").trim() : "__SITE_URL__";
if (!fs.existsSync(root) || prev === site) process.exit(0);

let changed = 0;
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) {
      const t = fs.readFileSync(p, "utf8");
      if (t.includes(prev)) { fs.writeFileSync(p, t.split(prev).join(site)); changed++; }
    }
  }
};
walk(root);
fs.writeFileSync(marker, site);
console.log(`SITE_URL applied to ${changed} pages: ${site}`);
