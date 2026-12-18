#!/usr/bin/env python3
"""Astra Nexora upgrade build.

Reads the original ChatGPT-made pages from ./source and writes a clean static
site into ./site: shared header/footer, clean URLs, one JS file, local images,
SEO tags, sitemap/robots. Original files in ./source are never modified.

    python3 build.py
"""
import content
import html as H
import json
import os
import re
import shutil
import subprocess
import urllib.parse as up

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "source")
OUT = os.path.join(ROOT, "site")

SITE_URL = "https://www.astranexora.com"      # placeholder: change when the domain is final
FORM_ENDPOINT = os.environ.get("FORM_ENDPOINT", "")
EMAIL = "astranexora.connect@gmail.com"
WHATSAPP = "918838417707"
LINKEDIN = "https://www.linkedin.com/company/astra-nexora/"
LEADREACH_URL = "https://leadreach-46-202-164-123.sslip.io/"

# source file -> (new url, nav key)
PAGES = {
    "Home/index.html": ("/", "home"),
    "Solutions/solutions.html": ("/solutions/", "solutions"),
    "Products/products.html": ("/products/", "products"),
    "Marketplace/marketplace.html": ("/marketplace/", "marketplace"),
    "Digital Store/digital-store.html": ("/digital-store/", "store"),
    "Developers/developers.html": ("/developers/", "developers"),
    "Insights/insights.html": ("/insights/", "insights"),
    "About/about.html": ("/about/", "about"),
    "Contact Us/contact.html": ("/contact/", "contact"),
    "Privacy Policy/privacy.html": ("/privacy/", "privacy"),
    "Terms & Conditions/terms.html": ("/terms/", "terms"),
    "404 Error Page/404.html": ("/404.html", "404"),
}
NAV = [("home", "/", "Home"), ("solutions", "/solutions/", "Solutions"), ("products", "/products/", "Products"),
       ("marketplace", "/marketplace/", "Marketplace"), ("store", "/digital-store/", "Digital Store"),
       ("developers", "/developers/", "Developers"), ("insights", "/insights/", "Insights"), ("about", "/about/", "About")]

# third-party-brand photos swapped for neutral ones
SWAP = {
    "1432888622747-4eb9a8efeb07": "1557838923-2985c318be48",   # facebook -> digital marketing tiles
    "1611162616305-c69b3fa7fbe0": "1522202176988-66273c2fd55f",  # instagram -> team
    "1611162617474-5b21e879e113": "1492619375914-88005aa9e8fb",  # netflix -> video editing
    "1626785774573-4b799315345d": "1558655146-d09347e92766",     # adobe -> design on screen
    "1676299081847-824916de030a": "1677442136019-21780ecad995",  # openai -> AI
    "1559028006-448665bd7c7f": "1551288049-bebda4e38f71",        # exchange dashboard -> analytics
}

ASSET_MAP = {
    "astra-nexora-full-logo.png": "/img/brand/an-logo.webp",
    "astra-nexora-white-logo.png": "/img/brand/an-logo-white.webp",
    "saktheeswaran-founder.jpg": "/img/founder.webp",
    "Astra Nexora Digital Growth Workspace.png": "/img/hero-workspace.webp",
}

DESC = {}


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def write(p, s, mode="w"):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, mode, encoding="utf-8") as f:
        f.write(s)


# ---------------------------------------------------------------- URL rewriting
def map_url(old_page, val):
    if not val or val.startswith(("http:", "https:", "mailto:", "tel:", "data:", "javascript:", "//")):
        return val
    if val.startswith("#"):
        return val
    path, _, frag = val.partition("#")
    path = up.unquote(path)
    base = os.path.dirname(old_page)
    full = os.path.normpath(os.path.join(base, path)).replace("\\", "/")
    if full in PAGES:
        url = PAGES[full][0]
        if full == "Home/index.html" and frag == "contact":
            return "/contact/"
        return url + ("#" + frag if frag else "")
    name = os.path.basename(full)
    if name in ASSET_MAP:
        return ASSET_MAP[name]
    return val


def fix_attrs(old_page, s):
    def rep(m):
        return '%s="%s"' % (m.group(1), map_url(old_page, m.group(2)))
    return re.sub(r'\b(href|src)="([^"]*)"', rep, s)


def fix_unsplash(s):
    def rep(m):
        i = m.group(1)
        i = SWAP.get(i, i)
        return "/img/%s.webp" % i
    return re.sub(r"https://images\.unsplash\.com/photo-([\w-]+)\?[^\"')\s]*", rep, s)


# ---------------------------------------------------------------- shared pieces
def header(active):
    links = []
    for key, url, label in NAV:
        cur = ' class="is-active" aria-current="page"' if key == active else ""
        links.append('<a href="%s"%s>%s</a>' % (url, cur, label))
    return f'''<a class="skip" href="#main">Skip to content</a>
<div class="nx-progress" aria-hidden="true"></div>
<header class="nx-header" id="top">
 <div class="nx-bar">
  <a class="nx-brand" href="/" aria-label="Astra Nexora, home"><img src="/img/brand/an-logo.webp" width="150" height="62" alt="Astra Nexora, the next era in digital marketing"></a>
  <button class="nx-toggle" type="button" aria-expanded="false" aria-controls="nx-nav" aria-label="Open menu">Menu</button>
  <nav class="nx-nav" id="nx-nav" aria-label="Main navigation">
   {"".join(links)}
   <a class="nx-login" href="/login" data-account>Sign in</a>
   <a class="nx-cta" href="/contact/">Let&rsquo;s Talk</a>
  </nav>
 </div>
</header>'''


def footer():
    return f'''<footer class="nx-footer">
 <div class="nx-fwrap">
  <div class="nx-fgrid">
   <div class="nx-fbrand">
    <a href="/" aria-label="Astra Nexora, home"><img src="/img/brand/an-logo-white.webp" width="190" height="60" alt="Astra Nexora" loading="lazy"></a>
    <p>Digital marketing, websites, automation and software, built from Ramanathapuram, Tamil Nadu.</p>
    <div class="nx-social">
     <a href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a>
     <a href="mailto:{EMAIL}">Email</a>
     <a href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a>
    </div>
   </div>
   <div class="nx-fcol"><h4>Explore</h4>
    <a href="/">Home</a><a href="/solutions/">Solutions</a><a href="/products/">Products</a><a href="/marketplace/">Marketplace</a><a href="/digital-store/">Digital Store</a></div>
   <div class="nx-fcol"><h4>Company</h4>
    <a href="/about/">About</a><a href="/developers/">Developers</a><a href="/insights/">Insights</a><a href="/contact/">Contact</a></div>
   <div class="nx-fcol"><h4>Services</h4>
    <a href="/services/web-development">Web Development</a><a href="/services/digital-marketing">Digital Marketing</a><a href="/services/automation">Automation</a><a href="/services/portfolio-websites">Portfolio Websites</a><a href="/services/hosting-domain">Hosting &amp; Domain</a></div>
   <div class="nx-fcol"><h4>Platform</h4>
    <a href="/projects/submit">Submit a project</a><a href="/freelancers">Find freelancers</a><a href="/become-a-freelancer">Become a freelancer</a><a href="/login">Sign in</a></div>
   <div class="nx-fcol"><h4>Legal</h4>
    <a href="/privacy/">Privacy Policy</a><a href="/terms/">Terms &amp; Conditions</a><a href="/policies/refund-policy">Refund Policy</a><a href="/policies/seller-policy">Seller Policy</a><a href="/policies/freelancer-policy">Freelancer Policy</a></div>
   <div class="nx-fcol"><h4>Contact</h4>
    <a href="mailto:{EMAIL}">{EMAIL}</a>
    <a href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener">WhatsApp: +91 88384 17707</a>
    <span>Ramanathapuram, Tamil Nadu, India</span></div>
  </div>
  <div class="nx-fbottom">
   <span>&copy; <span id="year">2026</span> Astra Nexora. All rights reserved.</span>
   <span>Strategy. Creativity. Technology.</span>
  </div>
 </div>
</footer>
<a class="nx-wa" href="https://wa.me/{WHATSAPP}?text=Hi%20Astra%20Nexora%2C%20I%20would%20like%20to%20discuss%20a%20project." target="_blank" rel="noopener" aria-label="Chat on WhatsApp">WhatsApp</a>'''


def head(old, url, title, desc, key):
    canon = SITE_URL + (url if url != "/404.html" else "/")
    og = SITE_URL + "/img/og-image.jpg"
    org = {"@context": "https://schema.org", "@type": "Organization", "name": "Astra Nexora",
           "url": SITE_URL + "/", "logo": SITE_URL + "/img/brand/an-logo.png",
           "email": EMAIL, "sameAs": [LINKEDIN],
           "address": {"@type": "PostalAddress", "addressLocality": "Ramanathapuram",
                       "addressRegion": "Tamil Nadu", "addressCountry": "IN"}}
    ld = [org]
    if key == "home":
        ld.append({"@context": "https://schema.org", "@type": "WebSite", "name": "Astra Nexora", "url": SITE_URL + "/"})
    robots = '<meta name="robots" content="noindex">' if key == "404" else ""
    return f'''<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{H.escape(title)}</title>
<meta name="description" content="{H.escape(desc, quote=True)}">
{robots}
<meta name="theme-color" content="#061632">
<link rel="canonical" href="{canon}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Astra Nexora">
<meta property="og:title" content="{H.escape(title, quote=True)}">
<meta property="og:description" content="{H.escape(desc, quote=True)}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="/img/brand/favicon-32.png">
<link rel="apple-touch-icon" href="/img/brand/favicon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
<meta name="form-endpoint" content="{FORM_ENDPOINT}">'''


def faq_ld(body):
    qs = re.findall(r'<button[^>]*class="faq-question"[^>]*>(.*?)</button>.*?<div class="faq-answer">(.*?)</div>', body, re.S)
    items = []
    for q, a in qs:
        q = re.sub(r"<[^>]+>", "", q).replace("+", "").strip()
        a = re.sub(r"<[^>]+>", " ", a)
        a = re.sub(r"\s+", " ", a).strip()
        if q and a:
            items.append({"@type": "Question", "name": q,
                          "acceptedAnswer": {"@type": "Answer", "text": a}})
    if not items:
        return None
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": items}


# ---------------------------------------------------------------- per-page patches
def patch_products(body):
    # LeadReach is live: status, copy, real screenshot, link
    old_card = re.search(r'<span class="status">Concept</span>\s*<img src="[^"]*" alt="Lead management analytics dashboard" loading="lazy">', body)
    assert old_card, "LeadReach card not found"
    body = body.replace(old_card.group(0),
                        '<span class="status live">Live</span>\n     <img src="/img/leadreach-cover-w800.webp" alt="LeadReach landing page: new clients on autopilot" loading="lazy">')
    body = body.replace(
        "A lead generation and management concept designed to help businesses organise enquiries, track prospects and improve customer follow-up processes.",
        "A live lead generation product. It finds high-rated local businesses on Google Maps, reaches them on WhatsApp and email, and collects every reply in one inbox.")
    body = body.replace("<span>Lead Management</span><span>Follow-up Workflow</span><span>Customer Engagement</span>",
                        "<span>Google Maps leads</span><span>WhatsApp &amp; email outreach</span><span>One reply inbox</span>")
    # modal footer: enquire + visit
    body = body.replace('<a class="btn" href="/contact/" id="modalContact">Enquire About This Product</a>',
                        '<div class="modal-actions"><a class="btn" href="/contact/" id="modalContact">Enquire About This Product</a>'
                        '<a class="btn btn-light" href="%s" id="modalVisit" target="_blank" rel="noopener" hidden>Visit LeadReach</a></div>' % LEADREACH_URL)
    return body


def product_info_js():
    s = read(os.path.join(SRC, "Products/products.html"))
    m = re.search(r"const productInfo=(\{.*?\n\});", s, re.S)
    assert m, "productInfo not found"
    js = subprocess.run(["node", "-e", "console.log(JSON.stringify(%s))" % m.group(1)],
                        capture_output=True, text=True, check=True).stdout
    info = json.loads(js)
    lr = info["leadreach"]
    lr["status"] = "Live"
    lr["description"] = ("LeadReach finds high-rated local businesses on Google Maps, reaches them on WhatsApp and email "
                         "from your own number, and collects every reply in one inbox. It is live, with monthly plans on its own site.")
    lr["features"] = "Google Maps lead search, WhatsApp and email outreach from your own number, and a single reply inbox. Plans and daily lead limits are shown on the LeadReach site."
    lr["url"] = LEADREACH_URL
    return info


def patch_marketplace(body):
    # file uploads cannot be delivered without a backend: ask for assets by reply instead
    body = re.sub(r'<div class="form-group full">\s*<label for="productLogo">.*?</div>\s*<div class="form-group full">\s*<label for="productScreenshots">.*?</div>',
                  '<div class="form-group full"><p class="form-help" style="margin:0">Logo and screenshots: we will ask for these by reply once your product is shortlisted, so there is nothing to upload here.</p></div>',
                  body, flags=re.S)
    return body


CAT_PHOTOS = ["1454165804606-c3d57bc86b40", "1551288049-bebda4e38f71", "1485827404703-89b55fcc595e",
              "1576091160399-112ba8d25d1d", "1460925895917-afdab827c52f", "1498050108023-c5249f4df085"]


def strip_icons(body):
    it = iter(CAT_PHOTOS)
    body = re.sub(r'<div class="category-icon">[^<]*</div>',
                  lambda m: '<img class="category-photo" src="/img/%s.webp" alt="" loading="lazy" width="600" height="400">' % next(it), body)
    body = re.sub(r'<div class="(?:info-icon|detail-icon)">[^<]*</div>\s*', '', body)
    body = re.sub(r'<span>[\u2197\u2192]</span>', '', body)
    body = re.sub(r'\s*[\u2197\u2192](?=\s*(?:<|$))', '', body)
    body = body.replace('<span>\u2713</span>', '')
    body = re.sub(r'<div class="check">', '<div class="check tick">', body)
    body = re.sub(r'<div>(?=Websites and digital|Software and application|AI and automation|Product design|Practical digital|Ready-to-use|Useful tools|Submit your own|Showcase product|Share your website|Get listed|Business-specific|Website and platform|Workflow and process|Product planning)', '<div class="tick">', body)
    body = re.sub(r'<span>[\u25f7\u25c9] ', '<span>', body)
    body = re.sub(r'<svg.*?</svg>\s*', '', body, flags=re.S)
    body = body.replace('Chennai, Tamil Nadu, India', 'Ramanathapuram, Tamil Nadu, India')
    body = body.replace('>×</button>', '>Close</button>')
    return body


def patch_misc(body):
    body = strip_icons(body)
    body = body.replace('placeholder="https://example.com"', 'placeholder="https://"')
    body = body.replace('placeholder="https://demo.example.com"', 'placeholder="https://"')
    body = body.replace('placeholder="https://yourportfolio.com"', 'placeholder="https://"')
    body = re.sub(r'placeholder="https://github\.com/yourprofile[^"]*"', 'placeholder="https://"', body)
    body = body.replace("hello@astranexora.com", EMAIL)
    body = re.sub(r"mailto:%s\?subject=[^\"]*" % re.escape(EMAIL), "/contact/", body)
    body = body.replace('href="mailto:%s"' % EMAIL, 'href="mailto:%s"' % EMAIL)
    return body


def sub_css(s):
    s = s.replace("Manrope", "DM Sans")
    return s


# ---------------------------------------------------------------- build
def build():
    if os.path.isdir(OUT):
        for n in os.listdir(OUT):
            if n not in ("img",):
                p = os.path.join(OUT, n)
                shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    # css/js are authored in ./assets-src
    for n in ("css", "js"):
        shutil.copytree(os.path.join(ROOT, "assets-src", n), os.path.join(OUT, n), dirs_exist_ok=True)
    for n in ("home.css", "solutions.css"):
        pth = os.path.join(SRC, "Home/style.css" if n == "home.css" else "Solutions/solutions.css")
        write(os.path.join(OUT, "css", n), sub_css(read(pth)))
    # globe for home: pulled from the corporate site's main.js
    write(os.path.join(OUT, "js", "globe.js"), open(os.path.join(ROOT, "assets-src", "js", "globe.js")).read())

    prod_info = product_info_js()
    urls = []
    for old, (url, key) in PAGES.items():
        s = read(os.path.join(SRC, old))
        title = re.search(r"<title>(.*?)</title>", s, re.S).group(1).strip()
        dm = re.search(r'<meta name="description" content="(.*?)"', s, re.S)
        desc = H.unescape(dm.group(1)) if dm else title
        if key in content.SEO:
            title, desc = content.SEO[key]
        styles = re.findall(r"<style[^>]*>(.*?)</style>", s, re.S)
        # body region
        b0 = s.find("</header>") + len("</header>")
        f0 = s.find("<footer")
        f1 = s.find("</footer>") + len("</footer>")
        s0 = s.find("<script", f1)
        main_part = s[b0:f0]
        tail = s[f1:s0] if s0 > 0 else s[f1:s.find("</body>")]
        body = main_part + tail
        body = re.sub(r"<main(?![^>]*\bid=)", '<main id="main"', body, count=1)
        if 'id="main"' not in body:
            body = '<div id="main">' + body + "</div>"
        body, _missing = content.apply_text(key, body)
        body = content.add_faq(key, body)
        body = content.add_cta(key, body)
        body = content.fix_links(body)
        if _missing:
            print("  content not matched on", key, [m[:40] for m in _missing])
        body = fix_unsplash(body)
        body = fix_attrs(old, body)
        body = patch_misc(body)
        if key == "products":
            body = patch_products(body)
        if key == "marketplace":
            body = patch_marketplace(body)
        # honest newsletter / forms get a data hook
        body = re.sub(r'(id="newsletterForm"[^>]*>\s*<input )(?![^>]*name=)', r'\1name="email" ', body)
        body = body.replace('<form id="productForm">', '<form id="productForm" novalidate>')
        body = body.replace('class="newsletter-form" id="newsletterForm"', 'class="newsletter-form" id="newsletterForm" novalidate')
        css = "\n".join(sub_css(fix_unsplash(x)) for x in styles)
        extra_link = ""
        if key == "home":
            extra_link = '<link rel="stylesheet" href="/css/home.css">'
        if key == "solutions":
            extra_link = '<link rel="stylesheet" href="/css/solutions.css">'
        ld = [faq_ld(body)] if faq_ld(body) else []
        ld_html = "".join('<script type="application/ld+json">%s</script>' % json.dumps(x) for x in ld)
        extra_js = ""
        if key == "products":
            extra_js = "<script>window.PRODUCT_INFO=%s;</script>" % json.dumps(prod_info)
        h = head(old, url, title, desc, key)
        # home: add canvas globe into hero visual
        if key == "home":
            body = body.replace('<div class="hero-image-wrap reveal">',
                                '<div class="hero-image-wrap reveal">', 1)
        page = f'''<!doctype html>
<html lang="en">
<head>
{h}
{extra_link}
<style>{css}</style>
<link rel="stylesheet" href="/css/upgrade.css">
{ld_html}
</head>
<body class="pg-{key}">
{header(key)}
{body}
{footer()}
{extra_js}
<script src="/js/app.js" defer></script>
</body>
</html>
'''
        dest = os.path.join(OUT, "404.html") if url == "/404.html" else os.path.join(OUT, url.strip("/"), "index.html")
        write(dest, page)
        if key not in ("404",):
            urls.append(url)

    write(os.path.join(OUT, "sitemap.xml"),
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          "".join("<url><loc>%s%s</loc></url>\n" % (SITE_URL, u) for u in urls) + "</urlset>\n")
    write(os.path.join(OUT, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n" % SITE_URL)
    write(os.path.join(OUT, "_headers"),
          "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n"
          "/img/*\n  Cache-Control: public, max-age=31536000, immutable\n")
    print("Built %d pages" % len(urls))
    pd = os.environ.get("PLATFORM_DIR")
    if pd:
        export_platform(pd)


def export_platform(pd):
    """Copy the static site into the Next.js app so one server serves everything."""
    pub = os.path.join(pd, "public")
    for n in ("css", "js", "img"):
        shutil.copytree(os.path.join(OUT, n), os.path.join(pub, n), dirs_exist_ok=True)
    sd = os.path.join(pub, "site")
    shutil.rmtree(sd, ignore_errors=True)
    for r, _, fs in os.walk(OUT):
        rel = os.path.relpath(r, OUT)
        if rel.split(os.sep)[0] in ("css", "js", "img"):
            continue
        for f in fs:
            if f in ("robots.txt", "sitemap.xml", "_headers"):
                continue
            dst = os.path.join(sd, rel, f) if rel != "." else os.path.join(sd, f)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy(os.path.join(r, f), dst)
    pp = os.path.join(pd, "src", "partials")
    os.makedirs(pp, exist_ok=True)
    write(os.path.join(pp, "header.html"), header(None))
    write(os.path.join(pp, "footer.html"), footer())
    print("Exported to platform:", pd)


if __name__ == "__main__":
    build()
