#!/usr/bin/env python3
"""Convert the hand-designed pages in ./source into the platform's public/site tree.

- rewrites relative links/assets to clean routes (/about, /site/assets/...)
- injects forms.js, which posts the page forms to /api/forms (database + email)
Usage: python3 build.py [PLATFORM_DIR]   (default ../astra-nexora-platform)
"""
import re, shutil, sys, posixpath
from pathlib import Path
from urllib.parse import unquote

HERE = Path(__file__).parent
SRC = HERE / "source"
PLATFORM = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "astra-nexora-platform"
OUT = PLATFORM / "public" / "site"

PAGES = {  # source file -> route
    "Home/index.html": "/", "Solutions/solutions.html": "/solutions", "Products/products.html": "/products",
    "Marketplace/marketplace.html": "/marketplace", "Digital Store/digital-store.html": "/digital-store",
    "Developers/developers.html": "/developers", "Insights/insights.html": "/insights", "About/about.html": "/about",
    "Contact Us/contact.html": "/contact", "Privacy Policy/privacy.html": "/privacy", "Terms & Conditions/terms.html": "/terms",
    "Nexora Academy/academy.html": "/academy", "Partnerships/partnerships.html": "/partnerships",
    "Resources/resources.html": "/resources", "Support Center/support-center.html": "/support-center",
    "404 Error Page/404.html": "/404.html",
}
FILES = {  # non-page files -> served path
    "Home/style.css": "/site/assets/home.css", "Home/script.js": "/site/assets/home.js",
    "Solutions/solutions.css": "/site/assets/solutions.css",
}
for p in (SRC / "Home" / "assets").iterdir():
    FILES[f"Home/assets/{p.name}"] = f"/site/assets/{p.name.replace(' ', '-')}"

ATTR = re.compile(r'(\b(?:href|src)=)(["\'])([^"\']*)\2')

def rewrite(page: str, m: re.Match) -> str:
    attr, q, val = m.groups()
    if not val or val.startswith(("#", "http:", "https:", "//", "mailto:", "tel:", "data:", "javascript:", "/")):
        return m.group(0)
    path, _, frag = unquote(val).partition("#")
    path = path.split("?")[0]
    if not path:
        return m.group(0)
    target = posixpath.normpath(posixpath.join(posixpath.dirname(page), path))
    # bare "solutions.html" style links inside a page folder, or links to "index.html" of home
    new = PAGES.get(target) or FILES.get(target)
    if new is None:
        base = posixpath.basename(path)
        new = next((r for s, r in PAGES.items() if posixpath.basename(s) == base), None)
    if new is None:
        print(f"  unresolved in {page}: {val}")
        return m.group(0)
    return f"{attr}{q}{new}{'#' + frag if frag else ''}{q}"

def main() -> None:
    (OUT / "assets").mkdir(parents=True, exist_ok=True)
    for s, r in FILES.items():
        shutil.copyfile(SRC / s, PLATFORM / "public" / r.lstrip("/"))
    shutil.copyfile(HERE / "forms.js", OUT / "assets" / "forms.js")
    for src, route in PAGES.items():
        html = (SRC / src).read_text(encoding="utf-8")
        html = ATTR.sub(lambda m: rewrite(src, m), html)
        # old inline menu scripts target pre-redesign class names
        for a, b in (("querySelector('.menu-btn')", "querySelector('.anx-menu-btn')"), ("querySelector('.menu-toggle')", "querySelector('.anx-menu-btn')"),
                     ("querySelector('.nav-links')", "querySelector('.anx-links')"), ('getElementById("menuToggle")', "querySelector('.anx-menu-btn')"),
                     ('getElementById("mainNav")', "querySelector('.anx-links')")):
            html = html.replace(a, b)
        html = html.replace("</body>", '<script src="/site/assets/forms.js" defer></script>\n</body>', 1)
        dest = OUT / "index.html" if route == "/" else OUT / "404.html" if route == "/404.html" else OUT / route.strip("/") / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(html, encoding="utf-8")
    print(f"built {len(PAGES)} pages -> {OUT}")

main()
