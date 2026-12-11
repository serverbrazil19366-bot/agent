#!/usr/bin/env python3
"""Convert the hand-designed pages in ./source into the platform's public/site tree.

- rewrites relative links/assets to clean routes (/about, /site/assets/...)
- injects forms.js, which posts the page forms to /api/forms (database + email)
Usage: python3 build.py [PLATFORM_DIR]   (default ../astra-nexora-platform)
"""
import re, shutil, sys, posixpath, json, os, subprocess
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

sys.path.insert(0, str(HERE))
import subpages, images as IM, data_services as DS, data_misc as DM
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

SITE_URL = os.environ.get("SITE_URL", "https://astranexora.com").rstrip("/")
IMG_RE = re.compile(r'https://images\.unsplash\.com/(photo-[\w-]+)\?[^"\'\s)<]*')

def localise_images() -> None:
    """Download each remote stock photo once (cached in ./images) and point every page at the local copy."""
    cache = HERE / "images"; cache.mkdir(exist_ok=True)
    (OUT / "img").mkdir(parents=True, exist_ok=True)
    files = list(OUT.rglob("*.html"))
    ids = sorted({m.group(1) for f in files for m in IMG_RE.finditer(f.read_text(encoding="utf-8"))})
    failed = []
    for pid in ids:
        dst = cache / f"{pid}.jpg"
        if not dst.exists() or dst.stat().st_size < 5000:
            url = f"https://images.unsplash.com/{pid}?auto=format&fit=crop&w=1400&q=78"
            subprocess.run(["curl", "-sfL", "-m", "40", "-o", str(dst), url], check=False)
        if dst.exists() and dst.stat().st_size >= 5000: shutil.copyfile(dst, OUT / "img" / f"{pid}.jpg")
        else:
            failed.append(pid); dst.unlink(missing_ok=True)
    ok = set(ids) - set(failed)
    for f in files:
        t = f.read_text(encoding="utf-8")
        t = IMG_RE.sub(lambda m: f"/site/img/{m.group(1)}.jpg" if m.group(1) in ok else m.group(0), t)
        t = t.replace('content="/site/img/', f'content="{SITE_URL}/site/img/').replace('"image": "/site/img/', f'"image": "{SITE_URL}/site/img/')
        f.write_text(t, encoding="utf-8")
    print(f"images: {len(ok)} local, {len(failed)} failed {failed}")

def enhance(route: str, html: str) -> str:
    """Page-specific links from the overview pages to the new sub-pages."""
    if route == "/solutions":
        slugs = iter(sv["slug"] for sv in DS.S)
        html, n = re.subn(r'<a href="/#contact" class="service-link">.*?</a>', lambda m: (lambda sl: f'<div class="service-actions"><a href="/solutions/{sl}" class="service-link">Learn more about this service ↗</a><a href="/solutions/{sl}#enquiry" class="fx-book">Book a consultation</a></div>')(next(slugs)), html, flags=re.S)
        assert n == len(DS.S), f"expected {len(DS.S)} service links, found {n}"
    if route == "/products":
        for p in DM.PRODUCTS:
            key = p["slug"].replace("-", "")
            html = html.replace(f'data-product="{key}">Explore Product Details ↗</button>', f'data-product="{key}">Quick look ↗</button> &nbsp; <a class="text-btn" href="/products/{p["slug"]}">Full details →</a> &nbsp; <a class="fx-book" href="/products/{p["slug"]}#enquiry">Share interest</a>')
    if route == "/insights":
        titles = {a[1]: a[0] for a in DM.ARTICLES}
        def art(m):
            cls, attrs, label = m.group(1), m.group(2), m.group(3)
            t = re.search(r'data-title="([^"]*)"', attrs)
            slug = titles.get(t.group(1).replace("&amp;", "&")) if t else None
            if not slug: return m.group(0)
            return f'<a class="{cls.replace(" article-open", "")}" href="/insights/{slug}">{label}</a>'
        html = re.sub(r'<button\s+class="((?:article-read|read-link)[^"]*)"([^>]*)>\s*(.*?)\s*</button>', art, html, flags=re.S)
        html = html.replace("</head>", "<style>a.article-read,a.read-link{text-decoration:none;display:inline-block;cursor:pointer}</style></head>", 1)
    if route == "/academy":
        slugs = iter(a["slug"] for a in DM.ACADEMY)
        html = re.sub(r"<span>Explore subject area ↗</span>", lambda m: (lambda sl: f'<a href="/academy/{sl}"><span>Explore subject area ↗</span></a> <a class="fx-book" style="margin-left:8px" href="/academy/{sl}#enquiry">Enquire</a>')(next(slugs, "")), html)
    if route == "/contact":
        m = {sv["slug"]: {"option": sv["contact"], "title": sv["short"]} for sv in DS.S}
        html = html.replace("</body>", f"<script>window.ANX_SERVICES={json.dumps(m)};</script>\n</body>", 1)
    return html

def main() -> None:
    (OUT / "assets").mkdir(parents=True, exist_ok=True)
    for s, r in FILES.items():
        shutil.copyfile(SRC / s, PLATFORM / "public" / r.lstrip("/"))
    shutil.copyfile(HERE / "forms.js", OUT / "assets" / "forms.js")
    for n in ("fx.css", "fx.js"): shutil.copyfile(HERE / n, OUT / "assets" / n)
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
        html = enhance(route, html)
        dest.write_text(html, encoding="utf-8")
    urls, _ = subpages.generate(OUT)
    localise_images()
    alloc = IM.Alloc()
    for f in OUT.rglob('*.html'):
        t = f.read_text(encoding='utf-8'); n = IM.dedupe_page(t, alloc)
        if 'assets/fx.js' not in n:
            n = n.replace('</head>', '<link rel="stylesheet" href="/site/assets/fx.css">\n</head>', 1).replace('</body>', '<script src="/site/assets/fx.js" defer></script>\n</body>', 1)
        if n != t: f.write_text(n, encoding='utf-8')
    print(f"built {len(PAGES)} pages + {len(urls)} sub-pages -> {OUT}")

main()
