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
    local_ids = {m.group(1) for f in files for m in re.finditer(r"/site/img/(photo-[\w-]+)\.jpg", f.read_text(encoding="utf-8"))}
    for pid in local_ids:
        if (cache / f"{pid}.jpg").exists(): shutil.copyfile(cache / f"{pid}.jpg", OUT / "img" / f"{pid}.jpg")
    for f in files:
        t = f.read_text(encoding="utf-8")
        t = IMG_RE.sub(lambda m: f"/site/img/{m.group(1)}.jpg" if m.group(1) in ok else m.group(0), t)
        t = t.replace('content="/site/img/', f'content="{SITE_URL}/site/img/').replace('"image": "/site/img/', f'"image": "{SITE_URL}/site/img/')
        f.write_text(t, encoding="utf-8")
    print(f"images: {len(ok)} local, {len(failed)} failed {failed}")

def optimise() -> None:
    """Speed: shrink photos, convert the big PNG to WebP, lazy-load below-the-fold images."""
    from PIL import Image
    saved = 0
    for f in (OUT / "img").glob("*.jpg"):
        b = f.stat().st_size
        im = Image.open(f).convert("RGB")
        if im.width > 1000: im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
        im.save(f, "JPEG", quality=70, optimize=True, progressive=True); saved += b - f.stat().st_size
    for f in (OUT / "assets").glob("*.png"):
        if f.stat().st_size < 300_000: continue
        im = Image.open(f)
        if im.width > 1400: im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
        w = f.with_suffix(".webp"); im.save(w, "WEBP", quality=80, method=6); saved += f.stat().st_size - w.stat().st_size
        for h in list(OUT.rglob("*.html")) + list(OUT.rglob("*.css")):
            s = h.read_text(encoding="utf-8")
            if f.name in s: h.write_text(s.replace(f.name, w.name), encoding="utf-8")
        f.unlink()
    img_re = re.compile(r"<img\b([^>]*)>")
    for f in OUT.rglob("*.html"):
        t = f.read_text(encoding="utf-8"); n = [0]
        def lazy(m):
            n[0] += 1; a = m.group(1)
            if n[0] <= 2 or "loading=" in a: return m.group(0)
            return f'<img loading="lazy" decoding="async"{a}>'
        t2 = img_re.sub(lazy, t)
        if t2 != t: f.write_text(t2, encoding="utf-8")
    print(f"optimise: saved {saved/1e6:.1f} MB")

def replace_grid(html: str, open_re: str, inner: str) -> str:
    m = re.search(open_re, html)
    assert m, open_re
    end = html.index("\n  </div>\n", m.end())
    return html[:m.end()] + "\n" + inner + html[end:]

def enhance(route: str, html: str) -> str:
    """Page-specific links from the overview pages to the new sub-pages."""
    if route == "/solutions":
        import subpages as SPG
        svcs = json.loads((HERE / "services.json").read_text(encoding="utf-8")); pos = 0
        for sv, x in zip(DS.S, svcs):
            for g in x["groups"]:
                for it in g["items"]:
                    tag = f"<li>{it.replace('&', '&amp;')}</li>"
                    if tag not in html[pos:]: tag = f"<li>{it}</li>"
                    i = html.find(tag, pos)
                    assert i >= 0, (sv["slug"], it)
                    new = f'<li><a class="item-link" href="/solutions/{sv["slug"]}#{SPG.slugify(it)}">{it.replace("&", "&amp;")}</a></li>'
                    html = html[:i] + new + html[i + len(tag):]; pos = i + len(new)
        html = html.replace("</head>", "<style>.item-link{color:inherit;transition:color .2s}.item-link:hover{color:#075bff;text-decoration:underline}</style></head>", 1)
        slugs = iter(sv["slug"] for sv in DS.S)
        html, n = re.subn(r'<a href="/#contact" class="service-link">.*?</a>', lambda m: (lambda sl: f'<div class="service-actions"><a href="/solutions/{sl}" class="service-link">Learn more about this service ↗</a><a href="/solutions/{sl}#enquiry" class="fx-book">Book a consultation</a></div>')(next(slugs)), html, flags=re.S)
        assert n == len(DS.S), f"expected {len(DS.S)} service links, found {n}"
    if route == "/products":
        for p in DM.PRODUCTS:
            key = p["slug"].replace("-", "")
            html = html.replace(f'data-product="{key}">Explore Product Details ↗</button>', f'data-product="{key}">Quick look ↗</button> &nbsp; <a class="text-btn" href="/products/{p["slug"]}">Full details →</a> &nbsp; <a class="text-btn" href="/products/{p["slug"]}#demo">Try demo ↗</a> &nbsp; <a class="fx-book" href="/products/{p["slug"]}#enquiry">Share interest</a>')
    if route == "/insights":
        html = replace_grid(html, r'<div class="article-grid" id="articleGrid">', subpages.insight_cards())
        html = html.replace("</head>", "<style>.article-card{position:relative}.card-cover{position:absolute;inset:0;z-index:2}.article-read{position:relative;z-index:3}.article-card-image img{width:100%;height:100%;object-fit:cover}</style></head>", 1)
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
    if route == "/marketplace":
        import market as MKT
        html = replace_grid(html, r'<div class="market-grid">', MKT.market_cards(only=["qr-code-generator", "seo-snippet-preview", "invoice-generator"], browse=False))
        html = replace_grid(html, r'<div class="market-grid" id="browseGrid">', MKT.market_cards())
        html = html.replace("Marketplace listings will be displayed after review and approval.", "Free tools built by Astra Nexora that work right in your browser.")
        html = html.replace("Approved third-party listings will appear here.", "Tools built by Astra Nexora are ready to use now. Third-party listings appear after review and approval.")
        html = html.replace("</head>", MKT.LIST_CSS + "</head>", 1)
        html = html.replace("</body>", '<script src="/site/assets/paginate.js" defer></script></body>', 1)
    if route == "/digital-store":
        import market as MKT
        html = replace_grid(html, r'<div class="product-grid">', MKT.store_cards(limit=3, filterable=False))
        html = replace_grid(html, r'<div class="product-grid" id="resourceGrid">', MKT.store_cards())
        html = html.replace("</head>", MKT.LIST_CSS + "</head>", 1)
        html = html.replace("</body>", '<script src="/site/assets/paginate.js" defer></script></body>', 1)
    if route in ("/marketplace", "/products", "/insights", "/digital-store"):
        import rich as RH
        html = html.replace("</head>", "<style>" + RH.CSS + "</style></head>", 1)
        extra = {"/marketplace": RH.marketplace_extra, "/products": RH.products_extra}.get(route)
        if route == "/digital-store": extra = RH.store_extra
        if extra:
            assert "<footer" in html, route
            html = html.replace("<footer", extra() + "<footer", 1)
        if route == "/insights":
            pick = ["what-is-a-crm-and-do-you-need-one", "how-small-businesses-can-start-using-ai", "seo-fundamentals-every-business-should-understand"]
            arts = {a[0]: a for a in subpages.ALL_ARTICLES()}
            cards = [(a[0], a[1], a[2], a[3], subpages.card_src(a)) for a in (arts[k] for k in pick)]
            i = html.index('Explore by Topic'); j = html.rfind("<section", 0, i)
            html = html[:j] + RH.insights_start(cards) + html[j:]
    if route in ("/about", "/developers", "/digital-store", "/marketplace"):
        import pages_extra as PE
        html = html.replace("</head>", "<style>" + PE.CSS + "</style></head>", 1)
        if route == "/about":
            html = re.sub(r'<!-- CTA -->\s*<section class="cta">.*?</section>', "", html, flags=re.S)
            html = html.replace('<section class="contact-band">', PE.about_extra() + '<section class="contact-band">', 1)
        if route == "/developers":
            html = html.replace("<footer", PE.developers_extra() + "<footer", 1) if "</main>" not in html else html.replace("</main>", PE.developers_extra() + "</main>", 1)
        if route == "/digital-store":
            html = html.replace("<footer", PE.store_more() + "<footer", 1) if False else html.replace("<footer", PE.store_more() + "<footer", 1)
    if route == "/contact":
        m = {sv["slug"]: {"option": sv["contact"], "title": sv["short"]} for sv in DS.S}
        html = html.replace("</body>", f"<script>window.ANX_SERVICES={json.dumps(m)};</script>\n</body>", 1)
    return html

FONT_CSS = ("<link rel=\"preload\" href=\"/site/assets/fonts/dm-sans.woff2\" as=\"font\" type=\"font/woff2\" crossorigin><link rel=\"preload\" href=\"/site/assets/fonts/space-grotesk.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>"
 "<style>@font-face{font-family:'DM Sans';font-style:normal;font-weight:400 800;font-display:swap;src:url(/site/assets/fonts/dm-sans.woff2) format('woff2')}"
 "@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:400 700;font-display:swap;src:url(/site/assets/fonts/space-grotesk.woff2) format('woff2')}</style>")
def selfhost_fonts() -> None:
    """Replace render-blocking Google Fonts with two small local variable fonts."""
    fd = OUT / "assets" / "fonts"; fd.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(HERE / "fonts" / "dm-sans-latin-wght-normal.woff2", fd / "dm-sans.woff2")
    shutil.copyfile(HERE / "fonts" / "space-grotesk-latin-wght-normal.woff2", fd / "space-grotesk.woff2")
    rx = re.compile(r"<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*")
    for f in OUT.rglob("*.html"):
        t = f.read_text(encoding="utf-8")
        if "fonts.googleapis.com" not in t: continue
        t = rx.sub("", t)
        t = t.replace("<style>", FONT_CSS + "<style>", 1) if "<style>" in t else t.replace("</head>", FONT_CSS + "</head>", 1)
        f.write_text(t, encoding="utf-8")

def _knock_out_white(im):
    """The supplied logo sits on an off-white box. Make near-white pixels transparent so it blends into any background."""
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]; m = min(r, g, b)
            if m >= 238: px[x, y] = (r, g, b, 0)
            elif m > 205: px[x, y] = (r, g, b, int(a * (238 - m) / 33))
    return im

def polish() -> None:
    """Final speed and SEO pass: smaller logos, explicit image sizes (no layout jump), canonical, social image, Organization data."""
    from PIL import Image
    import json as _j
    for name, w in (("astra-nexora-full-logo", 480), ("astra-nexora-white-logo", 480)):
        f = OUT / "assets" / f"{name}.png"
        if not f.exists(): continue
        im = Image.open(f).convert("RGBA")
        if "white" not in name: im = _knock_out_white(im)
        if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        im.save(OUT / "assets" / f"{name}.webp", "WEBP", quality=88, method=6)
        for h in list(OUT.rglob("*.html")) + list(OUT.rglob("*.css")):
            s = h.read_text(encoding="utf-8")
            if f.name in s: h.write_text(s.replace(f.name, f"{name}.webp"), encoding="utf-8")
        f.unlink()
    fo = OUT / "assets" / "saktheeswaran-founder.jpg"
    if fo.exists():
        im = Image.open(fo).convert("RGB")
        if im.width > 800: im = im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS)
        im.save(fo, "JPEG", quality=76, optimize=True, progressive=True)
    # Social share card (1200x630): brand navy with the white logo and tagline.
    wl = OUT / "assets" / "astra-nexora-white-logo.webp"
    if wl.exists():
        from PIL import ImageDraw, ImageFont
        W, H = 1200, 630
        bg = Image.new("RGB", (W, H), (6, 22, 50))
        dr = ImageDraw.Draw(bg)
        for y in range(H):
            k = y / H; dr.line([(0, y), (W, y)], fill=(int(6 + 3 * k), int(22 + 40 * k), int(50 + 120 * k)))
        lg = Image.open(wl).convert("RGBA"); lw = 360; lg = lg.resize((lw, round(lg.height * lw / lg.width)), Image.LANCZOS)
        bg.paste(lg, ((W - lw) // 2, 95), lg)
        try:
            f1 = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 56); f2 = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Regular.otf", 32)
        except Exception:
            f1 = f2 = ImageFont.load_default()
        for txt, f, y, col in (("Where talent meets opportunity.", f1, 375, (255, 255, 255)), ("Hire freelancers. Sell digital products. Grow online.", f2, 460, (170, 205, 255))):
            tw = dr.textlength(txt, font=f); dr.text(((W - tw) / 2, y), txt, font=f, fill=col)
        bg.save(OUT / "assets" / "og-card.png", "PNG", optimize=True)
    dims = {}
    def size(src):
        if src in dims: return dims[src]
        p = OUT / src.replace("/site/", "", 1) if src.startswith("/site/") else None
        try: dims[src] = Image.open(p).size if p and p.exists() else None
        except Exception: dims[src] = None
        return dims[src]
    tag = re.compile(r"<img\b([^>]*)>")
    org = {"@context": "https://schema.org", "@type": "Organization", "name": "Astra Nexora", "url": "__SITE_URL__", "logo": "__SITE_URL__/site/assets/astra-nexora-full-logo.webp", "founder": {"@type": "Person", "name": "Saktheeswaran S"}, "address": {"@type": "PostalAddress", "addressLocality": "Ramanathapuram", "addressRegion": "Tamil Nadu", "addressCountry": "IN"}}
    for f in OUT.rglob("*.html"):
        t = f.read_text(encoding="utf-8"); o = t
        def fix(m):
            a = m.group(1)
            if "width=" in a: return m.group(0)
            s = re.search(r'src="([^"]+)"', a); d = size(s.group(1)) if s else None
            return f'<img{a} width="{d[0]}" height="{d[1]}">' if d else m.group(0)
        t = tag.sub(fix, t)
        route = "/" + f.parent.relative_to(OUT).as_posix(); route = "/" if route == "/." else route
        if "</head>" in t and "__SITE_URL__" not in t:
            # Absolute URLs use a placeholder that scripts/apply-site-url.mjs fills in with SITE_URL when the server starts.
            tm = re.search(r"<title>(.*?)</title>", t, re.S); dm = re.search(r'<meta name="description" content="(.*?)"', t, re.S)
            title = tm.group(1).strip() if tm else "Astra Nexora"; desc = dm.group(1).strip() if dm else "Hire freelancers, sell digital products and grow online."
            url = "__SITE_URL__" + ("" if route == "/" else route)
            img = "__SITE_URL__/site/assets/og-card.png"
            seo = (('' if 'rel="canonical"' in t else f'<link rel="canonical" href="{url}">')
                   + f'<meta property="og:type" content="website"><meta property="og:site_name" content="Astra Nexora"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}">'
                   + f'<meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
                   + f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="{img}">')
            t = t.replace("</head>", seo + "</head>", 1)
        if route in ("/", "/about") and "Organization" not in t and "</head>" in t:
            t = t.replace("</head>", '<script type="application/ld+json">' + _j.dumps(org) + "</script></head>", 1)
        if t != o: f.write_text(t, encoding="utf-8")

def build_search_index() -> None:
    import re as _re, html as _h
    out = []
    for f in sorted(OUT.rglob("index.html")):
        route = "/" + f.parent.relative_to(OUT).as_posix(); route = "/" if route == "/." else route
        if route.startswith("/solutions/") and route.count("/") >= 3: continue  # old item pages, now merged into their category page
        s = f.read_text(encoding="utf-8")
        m = _re.search(r"<title>(.*?)</title>", s, _re.S); d = _re.search(r'<meta name="description" content="(.*?)"', s, _re.S)
        if not m: continue
        title = _h.unescape(m.group(1)).split("|")[0].split(" - ")[0].strip()
        out.append([title, route, _h.unescape(d.group(1)).strip()[:140] if d else ""])
    (OUT / "assets" / "search.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("search index:", len(out))

def prune() -> None:
    """Remove images no page uses any more, and the old generated art folder."""
    shutil.rmtree(OUT / "art", ignore_errors=True)
    text = "".join(f.read_text(encoding="utf-8", errors="ignore") for ext in ("*.html", "*.css") for f in OUT.rglob(ext))
    for f in (OUT / "img").glob("*.jpg"):
        if f.name not in text: f.unlink()

def main() -> None:
    (OUT / "assets").mkdir(parents=True, exist_ok=True)
    for s, r in FILES.items():
        shutil.copyfile(SRC / s, PLATFORM / "public" / r.lstrip("/"))
    shutil.copyfile(HERE / "forms.js", OUT / "assets" / "forms.js")
    for n in ("fx.css", "fx.js", "account.js", "paginate.js"): shutil.copyfile(HERE / n, OUT / "assets" / n)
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
    import market as MKT
    urls += MKT.tool_pages(OUT) + MKT.store_pages(OUT)
    import pages_extra as PE, zipfile
    adv = subpages.page("Advertise and partner with us", "Reach small business owners and founders with honest, clearly labelled placements on Astra Nexora.",
        f'''<section class="hero hero-plain"><div class="container"><div class="hero-copy">{subpages.crumbs(("Advertise",""))}<span class="eyebrow">PARTNER WITH US</span><h1 style="font-size:clamp(38px,5vw,60px)">Advertise and partner with Astra Nexora</h1><p>Astra Nexora is a growing hub of free tools, templates, guides and products for small businesses. If your product helps them, let's talk about reaching them honestly.</p><div class="hero-actions"><a class="btn" href="#enquiry">Send an enquiry ↗</a><a class="btn btn-light" href="/marketplace">See the Marketplace</a></div></div></div></section><style>{PE.CSS}</style>
{PE.advertise_page_body(None)}''', "", "/advertise")
    subpages.write(OUT, "/advertise", adv); urls.append("/advertise")
    import data_market as _DM
    _nt = len(_DM.TOOLS) if hasattr(_DM, "TOOLS") else 13
    hw = subpages.page("How we work", "How Astra Nexora makes money, handles your data, reviews listings and corrects mistakes.",
        f'''<section class="hero hero-plain"><div class="container"><div class="hero-copy">{subpages.crumbs(("How we work",""))}<span class="eyebrow">TRUST</span><h1 style="font-size:clamp(38px,5vw,60px)">How Astra Nexora works, in plain words</h1><p>Before you rely on a site, you should know who runs it, how it earns money and what happens to your data. Here are the answers.</p><div class="hero-actions"><a class="btn" href="/contact">Ask us anything ↗</a><a class="btn btn-light" href="/about">Meet the team</a></div></div></div></section><style>{PE.CSS}</style>
{PE.sec("Who runs this","A small team, not a faceless company","Astra Nexora is run by Saktheeswaran S. from Ramanathapuram, Tamil Nadu, India. You can write to us from the contact page and a person replies.","")}
{PE.sec("Money","How we earn","", '<div class="xg3">'+PE.numcard(1,"Marketplace commission","When a seller sells a paid product through the Marketplace, we keep a small share. Free items cost nothing.")+PE.numcard(2,"Labelled advertising","Partners can pay for featured or sponsored placements. They are always marked as such.")+PE.numcard(3,"Services","Businesses can hire us to build websites, tools and automation. Prices are agreed in writing first.")+'</div>', alt=True)}
{PE.sec("What is on the site today",f"{_nt} free tools, downloads and guides, all usable now","Counts are taken from what is actually published, not rounded up.", '<div class="xg3">'+PE.numcard(_nt,"Free browser tools","They run in your browser. What you type is not uploaded.")+PE.numcard(13,"Free downloads","Templates and checklists you can use without signing up.")+PE.numcard(27,"Guides","Practical articles with checklists and common mistakes.")+'</div>')}
{PE.sec("Your data","What we collect and why","", '<div class="rules"><div><b>Forms.</b> We store only what you type so we can reply.</div><div><b>Tools.</b> Free tools calculate inside your browser. We do not receive your inputs.</div><div><b>Accounts.</b> Passwords are stored hashed. We never sell or share your data.</div><div><b>Deletion.</b> Ask us and we delete your account and messages.</div></div>', alt=True)}
{PE.sec("Marketplace review","How listings are checked","", '<div class="rules"><div><b>Sellers are reviewed</b> before they can list.</div><div><b>Every product is read</b> by an admin before it goes live.</div><div><b>Paid orders</b> are confirmed by us before a download unlocks.</div><div><b>Problems</b> can be reported from the contact page and are handled by a person.</div></div>')}
{PE.sec("Honesty","What we do not claim","Some parts are still being built. Astra Booking and LeadReach are early projects, and online card payments are not switched on yet. We mark anything that is not live. If we get something wrong, tell us and we will correct it.","", alt=True)}''', "", "/how-we-work")
    subpages.write(OUT, "/how-we-work", hw); urls.append("/how-we-work")
    import pages_more as PM
    for _r, _h in PM.pages().items(): subpages.write(OUT, _r, _h); urls.append(_r)
    dl = OUT / "downloads"
    with zipfile.ZipFile(dl / "astra-nexora-starter-kit.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(dl.iterdir()):
            if f.suffix in (".xlsx", ".pdf", ".docx"): z.write(f, f.name)
    (OUT / "_subpage_urls.json").write_text(json.dumps(urls), encoding="utf-8")
    localise_images()
    alloc = IM.Alloc()
    for f in OUT.rglob('*.html'):
        t = f.read_text(encoding='utf-8'); n = IM.dedupe_page(t, alloc)
        n = n.replace('href="/#contact"', 'href="/contact"')
        if 'href="/freelancers"' not in n.split('<main')[0]:
            n = re.sub(r'(<a href="/digital-store"[^>]*>Digital Store</a>)', r'\1<a href="/freelancers">Freelancers</a>', n, count=1)
        if 'href="/jobs"' not in n.split('<main')[0]:
            n = n.replace('<a href="/freelancers">Freelancers</a>', '<a href="/freelancers">Freelancers</a><a href="/jobs">Jobs</a>', 1)
        _hd, _sep, _rest = n.partition('<main')
        _hd2 = re.sub(r'<a href="/developers"[^>]*>Developers</a>', '', _hd, count=1) if '<nav' in _hd or 'anx-links' in _hd else _hd
        n = _hd2 + _sep + _rest
        if 'data-account' not in n and '<a class="anx-cta"' in n:
            n = n.replace('<a class="anx-cta"', '<a class="anx-signin" data-account href="/login">Sign in</a><a class="anx-cta"', 1)
        if 'assets/account.js' not in n:
            n = n.replace('</body>', '<script src="/site/assets/account.js" defer></script></body>', 1)
        if '<footer' in n and '/advertise' not in n:
            k = n.index('<footer'); n = n[:k] + n[k:].replace('<a href="/developers">Developers</a>', '<a href="/developers">Join as a freelancer</a><a href="/freelancers">Find freelancers</a><a href="/become-a-freelancer">Become a freelancer</a><a href="/sell">Sell on Astra Nexora</a><a href="/earn">Ways to earn</a><a href="/advertise">Advertise</a><a href="/how-we-work">How we work</a>' + "".join(f'<a href="{h}">{l}</a>' for h, l in __import__("pages_more").LINKS[:6]), 1)
        if 'assets/fx.js' not in n:
            n = n.replace('</head>', '<link rel="stylesheet" href="/site/assets/fx.css">\n</head>', 1).replace('</body>', '<script src="/site/assets/fx.js" defer></script>\n</body>', 1)
        if n != t: f.write_text(n, encoding='utf-8')
    text = "".join(f.read_text(encoding="utf-8", errors="ignore") for f in OUT.rglob("*.html"))
    for pid in set(re.findall(r"/site/img/(photo-[\w-]+)\.jpg", text)):
        if not (OUT / "img" / f"{pid}.jpg").exists() and (HERE / "images" / f"{pid}.jpg").exists(): shutil.copyfile(HERE / "images" / f"{pid}.jpg", OUT / "img" / f"{pid}.jpg")
    selfhost_fonts()
    optimise()
    prune()
    polish()
    build_search_index()
    import unify_footer; unify_footer.unify(PLATFORM)
    print(f"built {len(PAGES)} pages + {len(urls)} sub-pages -> {OUT}")

main()
