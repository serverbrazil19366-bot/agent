"""Builds Sakthi's portfolio from scripts/content.py.

    python3 scripts/build.py

Writes index.html, work/<slug>.html, 404.html, sitemap.xml and robots.txt.
Layout follows a warm editorial portfolio style: cream background, heavy
condensed headings (Phudu), Instrument Sans body, orange accent, dark mode.
"""

import datetime
import hashlib
import html
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from content import (ABOUT, ARTICLES, STORIES, BRING, DESIGNS, FAQS, KEYWORD_PAGES, CARD_HIGHLIGHTS, PRINT, PRODUCTS, PROJECT_SEO, EDUCATION, EXPERIENCE, PROFILE, PROJECTS, RESULTS, SERVICES,  # noqa: E402
                     SKILL_TABS, SOFT_SKILLS, STATS, TESTIMONIALS, TICKER, TOOLS, VIDEOS)

SITE = os.environ.get("PORTFOLIO_URL", "https://saktheeswaran.netlify.app/")
WA = f"https://wa.me/{PROFILE['whatsapp']}"
EMAIL = PROFILE["email"]

with open(os.path.join(ROOT, "scripts", "image-dims.json")) as f:
    DIMS = json.load(f)


def esc(t):
    return html.escape(t, quote=False)


def attr(t):
    return html.escape(t, quote=True)


def version(rel):
    with open(os.path.join(ROOT, rel), "rb") as fh:
        return hashlib.sha1(fh.read()).hexdigest()[:10]


def img(key, alt, sizes, prefix="", eager=False, cls=""):
    """Responsive WebP from assets/<key>-w<width>.webp (two widths per image)."""
    w, h = DIMS[key]
    folder = os.path.join(ROOT, "assets", os.path.dirname(key))
    base = os.path.basename(key)
    widths = sorted(int(n.rsplit("-w", 1)[1][:-5]) for n in os.listdir(folder) if n.startswith(base + "-w"))
    srcset = ", ".join(f"{prefix}assets/{key}-w{x}.webp {x}w" for x in widths)
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    c = f' class="{cls}"' if cls else ""
    return (f'<img alt="{attr(alt)}"{c} decoding="async" height="{h}" {load} sizes="{sizes}" '
            f'src="{prefix}assets/{key}-w{widths[-1]}.webp" srcset="{srcset}" width="{w}"/>')


def svg(paths, cls="ic", sw="1.7"):
    return (f'<svg aria-hidden="true" class="{cls}" fill="none" stroke="currentColor" stroke-linecap="round" '
            f'stroke-linejoin="round" stroke-width="{sw}" viewbox="0 0 24 24">{paths}</svg>')


IMG_MODAL = '<div aria-hidden="true" aria-label="Design preview" aria-modal="true" class="img-modal" id="imgModal" role="dialog"><button aria-label="Close" class="vm-close" type="button">✕</button><button aria-label="Previous design" class="im-nav im-prev" type="button">‹</button><figure><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" decoding="async"/><figcaption></figcaption></figure><button aria-label="Next design" class="im-nav im-next" type="button">›</button></div>'

ARROW = svg('<path d="M5 12h14M13 6l6 6-6 6"/>', "ic arrow", "2")
ARROW_UR = svg('<path d="M7 17 17 7M8 7h9v9"/>', "ic arrow", "2")
DOWNLOAD = svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', "ic", "2")
CHECK = svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', "ic check", "2.2")
STAR = '<svg aria-hidden="true" class="star" viewbox="0 0 24 24"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="currentColor"/></svg>'
I = {
    "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    "pin": '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "check": '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    "chat": '<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    "strategy": '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12 20 4M16 4h4v4"/>',
    "seo": '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M8.5 12.5l2-2 1.5 1.5 2.5-3"/>',
    "web": '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M9 14l-2 1.5L9 17M15 14l2 1.5-2 1.5"/>',
    "social": '<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/><path d="M12 15.5s-3.5-2-3.5-4.3a1.8 1.8 0 0 1 3.5-.6 1.8 1.8 0 0 1 3.5.6c0 2.3-3.5 4.3-3.5 4.3z"/>',
    "content": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
    "ai": '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><rect x="7" y="7" width="10" height="10" rx="2.5"/><path d="M10 12h4M12 10v4"/>',
    "lead": '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/><path d="m15.5 8.5 4-4M17 4.5h2.5V7"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    "moon": '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    "play": '<path d="M8 5v14l11-7z" fill="currentColor"/>',
}
SOCIAL_ICONS = {
    "LinkedIn": '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8 10.5V16M8 7.8h.01M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6v3"/>',
    "Instagram": '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
    "WhatsApp": '<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>',
    "Email": I["mail"],
}


def socials(cls="socials"):
    items = [(n, u) for n, u in PROFILE["social"]] + [("WhatsApp", WA), ("Email", f"mailto:{EMAIL}")]
    return f'<div class="{cls}">' + "".join(
        f'<a aria-label="{n}" href="{u}"{"" if u.startswith("mailto") else " rel=\"noopener\" target=\"_blank\""}>{svg(SOCIAL_ICONS[n])}</a>'
        for n, u in items) + "</div>"


def btn(label, href, kind="btn-dark", icon=ARROW, target=False, extra=""):
    t = ' rel="noopener" target="_blank"' if target else ""
    return f'<a class="btn {kind}" href="{href}"{t}{extra}><span>{label}</span>{icon}</a>'


def sec_head(num, kicker, title, lead="", center=False, tid=""):
    return f'''<div class="sec-head{" center" if center else ""}" data-reveal="">
<span aria-hidden="true" class="sec-num">{num}</span>
<span class="kicker">{kicker}</span>
<h2{f' id="{tid}"' if tid else ""}>{title}</h2>
{f'<p class="sec-lead">{lead}</p>' if lead else ""}
</div>'''


def fit(text, limit):
    """Shortens text at a word boundary so search results don't cut it off."""
    if len(text) <= limit:
        return text
    cut = text[: limit - 1].rsplit(" ", 1)[0].rstrip(",;:–- ")
    return cut + "…"


def head(title, desc, path, prefix, schema, preload=""):
    if len(title) > 65 and title.endswith(" | S Saktheeswaran"):
        title = title[: -len(" | S Saktheeswaran")]
    desc = fit(desc, 158)
    pre = f'<link as="image" href="{prefix}assets/{preload}" rel="preload"/>\n' if preload else ""
    return f'''<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport"/>
<title>{esc(title)}</title>
<meta content="{attr(desc)}" name="description"/>
<meta content="index, follow, max-image-preview:large" name="robots"/>
<link href="{SITE}{path}" rel="canonical"/>
<meta content="#F5F1EA" name="theme-color"/>
<meta content="profile" property="og:type"/>
<meta content="S Saktheeswaran" property="og:site_name"/>
<meta content="S Saktheeswaran" name="application-name"/>
<meta content="{attr(title)}" property="og:title"/>
<meta content="{attr(desc)}" property="og:description"/>
<meta content="{SITE}{path}" property="og:url"/>
<meta content="{SITE}assets/og.jpg" property="og:image"/>
<meta content="summary_large_image" name="twitter:card"/>
<link href="{prefix}assets/favicon-32.png" rel="icon" sizes="32x32" type="image/png"/>
<link href="{prefix}assets/favicon.png" rel="icon" sizes="48x48" type="image/png"/>
<link href="{prefix}assets/favicon-192.png" rel="icon" sizes="192x192" type="image/png"/>
<link href="{prefix}assets/apple-touch-icon.png" rel="apple-touch-icon"/>
<link href="https://fonts.googleapis.com" rel="preconnect"/>
<link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
<link href="https://fonts.googleapis.com/css2?family=Phudu:wght@600;700;800;900&amp;family=Instrument+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>
{pre}<link href="{prefix}css/style.css?v={version("css/style.css")}" rel="stylesheet"/>
<script>(function(d){{d.classList.add("js");if("scrollRestoration"in history)history.scrollRestoration="manual";try{{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))d.setAttribute("data-theme","dark");}}catch(e){{}}}})(document.documentElement);</script>
<script type="application/ld+json">
{json.dumps(schema, indent=1, ensure_ascii=False)}
</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
'''


SVC_LINKS = {"Search Engine Optimization": "seo-expert-tamil-nadu.html", "Marketing Automation": "marketing-automation-expert.html",
             "Google & Meta Ads": "digital-marketing-expert-tamil-nadu.html", "Website Development": "freelance-digital-marketer-tamil-nadu.html",
             "Lead Generation Automation": "insights/automated-lead-outreach-system.html",
             "WhatsApp Business API Campaigns": "insights/whatsapp-business-api-campaign-platform.html",
             "Custom SaaS & Business Tools": "custom-saas-tool-development.html"}


def svc_more(t, prefix):
    u = SVC_LINKS.get(t)
    return f'<a class="svc-link" href="{prefix}{u}">Learn more {ARROW}</a>' if u else ""


def header(prefix, home):
    links = [("About", "about"), ("Skills", "skills"), ("Experience", "experience"), ("Products", "products"), ("Work", "work"),
             ("Services", "services"), ("Videos", "videos"), ("Design", "design"), ("Contact", "contact")]
    nav = "".join(f'<a href="{home}#{a}">{n}</a>' for n, a in links)
    return f'''<header class="site-header" id="header">
<div class="wrap header-in">
<a aria-label="{PROFILE["name"]} home" class="logo" href="{home}#top">SAKTHI<i>.</i></a>
<nav aria-label="Main" class="nav">{nav}</nav>
<div class="h-tools">
<button aria-label="Switch colour theme" class="theme-btn" type="button">{svg(I["moon"], "ic moon")}{svg(I["sun"], "ic sun")}</button>
{btn("Hire Me", f"{home}#contact", "btn-dark btn-sm hire")}
<button aria-controls="menu" aria-expanded="false" aria-label="Open menu" class="burger" type="button"><span></span><span></span></button>
</div>
</div>
<nav aria-label="Mobile" class="menu" id="menu">{nav}<div class="menu-foot">{btn("Hire Me", f"{home}#contact", "btn-accent")}{socials()}</div></nav>
</header>'''


def footer(prefix, home):
    return f'''<footer class="footer">
<div class="wrap foot-in">
<a class="logo" href="{home}#top">SAKTHI<i>.</i></a>
<nav aria-label="Footer">{"".join(f'<a href="{home}#{a}">{n}</a>' for n, a in [("About", "about"), ("Work", "work"), ("Services", "services"), ("Videos", "videos"), ("Contact", "contact")])}</nav>
{socials()}
</div>
<nav aria-label="Services" class="wrap foot-svc"><b>Services</b>{"".join(f'<a href="{prefix}{k["slug"]}.html">{esc(k["nav"])}</a>' for k in KEYWORD_PAGES)}</nav>
<div class="wrap foot-bottom">
<span>© 2026 {PROFILE["name"]}. All rights reserved.</span>
<span>Founder of <a href="{PROFILE["agency"][1]}" rel="noopener" target="_blank">{PROFILE["agency"][0]}</a></span>
</div>
</footer>
<a aria-label="Chat on WhatsApp" class="wa-float" href="{WA}" rel="noopener" target="_blank">{svg(SOCIAL_ICONS["WhatsApp"])}</a>
<script defer src="{prefix}js/vendor/gsap.min.js"></script>
<script defer src="{prefix}js/vendor/ScrollTrigger.min.js"></script>
<script defer src="{prefix}js/vendor/lenis.min.js"></script>
<script defer src="{prefix}js/main.js?v={version("js/main.js")}"></script>
</body>
</html>
'''


def faq_schema(faqs):
    return {"@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}


def faq_list(faqs):
    return '<div class="faq-list">' + "".join(
        f'<details class="faq-item" data-reveal=""><summary>{esc(q)}<span aria-hidden="true">+</span></summary><p>{esc(a)}</p></details>'
        for q, a in faqs) + "</div>"


def work_card(p, prefix, i, n=None):
    n = n or len(PROJECTS)
    if (n - 2) % 3 == 1:
        cls = " full" if i == 0 else (" wide" if i < 3 else "")
    else:
        cls = " wide" if i < 2 or ((n - 2) % 3 == 2 and i >= n - 2) else ""
    meta = dict(p["meta"])
    client = meta.get("Client", "").split(" (")[0]
    metric, wins = CARD_HIGHLIGHTS.get(p["slug"], ("", []))
    badge = f'<span class="wc-metric"><i></i>{esc(metric)}</span>' if metric else ""
    wins_html = f'<ul class="wc-wins">{"".join(f"<li>{CHECK}<span>{esc(w)}</span></li>" for w in wins)}</ul>' if wins else ""
    return f'''<a class="work-card{cls}" data-reveal="" data-tag="{p["tag"]}" href="{prefix}work/{p["slug"]}.html">
<div class="wc-media">{img(p["cover"], p["title"] + " project screenshot", "(min-width: 1001px) 640px, 92vw", prefix)}<span class="wc-client">{esc(client)}</span>{badge}<span class="wc-go">{ARROW_UR}</span></div>
<div class="wc-body">
<span class="wc-cat">{esc(p["category"])} <em>· {esc(meta.get("Year", ""))}</em></span>
<h3>{esc(p["title"])}</h3>
<p>{esc(p["summary"])}</p>
{wins_html}
<div class="wc-foot"><ul class="chips">{"".join(f"<li>{esc(t)}</li>" for t in p["tools"][:3])}</ul><span class="wc-more">View case study {ARROW}</span></div>
</div>
</a>'''


def product_card(x, prefix):
    pts = "".join(f"<li>{CHECK}<span>{esc(t)}</span></li>" for t in x["points"])
    return f'''<article class="prod-card" data-reveal="">
<a class="pc-media" href="{prefix}products/{x["slug"]}.html">{img(x["cover"], x["name"] + " SaaS product screenshot", "(min-width: 1001px) 680px, 92vw", prefix)}</a>
<div class="pc-body">
<div class="pc-top"><span class="pc-badge"><i></i>{esc(x["status"])}</span><span class="wc-cat">{esc(x["category"])}</span></div>
<h3>{esc(x["name"])}</h3>
<p>{esc(x["pitch"])}</p>
<ul class="pc-points">{pts}</ul>
<p class="pc-price">{esc(x["price"])}</p>
<div class="actions">{btn("View product", f"{prefix}products/{x['slug']}.html", "btn-dark")}{btn(f"Try {x['name']}", x["try"], "btn-accent", ARROW_UR, target=True)}</div>
<ul class="chips">{"".join(f"<li>{esc(t)}</li>" for t in x["tools"][:4])}</ul>
</div>
</article>'''


def home():
    p, h = "", ""
    title = "S Saktheeswaran | Digital Marketing Expert & Founder, Astra Nexora"
    desc = (f"{PROFILE['name']} (Sakthi), founder of Astra Nexora, is a digital marketing and SEO expert in Tamil "
            "Nadu: SEO, websites, ads and marketing automation.")
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "Person", "@id": SITE + "#person", "name": PROFILE["name"],
         "alternateName": ["Sakthi", "S Saktheeswaran", "Saktheeswaran S", "Saktheeswaran"],
         "description": "Founder & CEO of Astra Nexora and a digital marketing and SEO expert from Ramanathapuram, Tamil Nadu, working with businesses in Chennai and across Tamil Nadu.",
         "jobTitle": "Founder & CEO, Astra Nexora", "url": SITE, "email": EMAIL, "image": [
             {"@type": "ImageObject", "contentUrl": SITE + "assets/img/s-saktheeswaran-seo-expert-tamil-nadu-w900.webp", "width": 900, "height": 1125,
              "name": "S. Saktheeswaran, Founder of Astra Nexora", "caption": "S. Saktheeswaran (Sakthi), Founder & CEO of Astra Nexora"},
             {"@type": "ImageObject", "contentUrl": SITE + "assets/img/saktheeswaran-digital-marketing-expert-tamil-nadu-w1000.webp",
              "name": "Saktheeswaran, digital marketing expert, Tamil Nadu", "caption": "Saktheeswaran, founder of Astra Nexora"},
             {"@type": "ImageObject", "contentUrl": SITE + "assets/img/sakthi-saktheeswaran-astra-nexora-ceo-w800.webp",
              "name": "Sakthi, CEO of Astra Nexora", "caption": "Sakthi (S. Saktheeswaran), CEO of Astra Nexora"}],
         "alumniOf": {"@type": "CollegeOrUniversity", "name": "Einstein College of Arts & Science, Tirunelveli"},
         "address": {"@type": "PostalAddress", "addressLocality": "Ramanathapuram", "addressRegion": "Tamil Nadu", "addressCountry": "IN"},
         "homeLocation": {"@type": "Place", "name": "Ramanathapuram, Tamil Nadu, India"},
         "areaServed": [{"@type": "City", "name": "Ramanathapuram"}, {"@type": "City", "name": "Chennai"}, {"@type": "State", "name": "Tamil Nadu"}, {"@type": "Country", "name": "India"}],
         "sameAs": [u for _, u in PROFILE["social"]] + [PROFILE["agency"][1]],
         "worksFor": {"@id": PROFILE["agency"][1] + "#org"},
         "knowsAbout": ["Digital marketing", "SEO", "Local SEO", "Website development", "n8n automation", "WhatsApp automation", "Google Ads", "Meta Ads", "Google Analytics 4"]},
        {"@type": "Organization", "@id": PROFILE["agency"][1] + "#org", "name": "Astra Nexora", "url": PROFILE["agency"][1],
         "founder": {"@id": SITE + "#person"}},
        {"@type": "ProfilePage", "url": SITE, "name": title, "mainEntity": {"@id": SITE + "#person"}},
        {"@type": "WebSite", "@id": SITE + "#website", "name": "S Saktheeswaran", "alternateName": ["Saktheeswaran", "Sakthi", "S. Saktheeswaran – Digital Marketing Expert"], "url": SITE, "inLanguage": "en-IN", "publisher": {"@id": SITE + "#person"}},
        faq_schema(FAQS),
    ]}

    stats = "".join(f'<li><b data-count="{n}">{n}</b><span>{esc(t)}</span></li>' for n, t in STATS)
    ticker = "".join(f"<span>{esc(t)}</span><i>✦</i>" for t in TICKER)
    tabs = "".join(f'<button aria-selected="{"true" if i == 0 else "false"}" class="tab" data-tab="t{i}" role="tab" type="button">{esc(n)}</button>'
                   for i, (n, _) in enumerate(SKILL_TABS))
    panels = "".join(
        f'<div class="panel{" on" if i == 0 else ""}" id="t{i}" role="tabpanel">' + "".join(
            f'<div class="skill"><div class="sk-top"><h3>{esc(a)}</h3><span>{k:02d}</span></div><p>{esc(b)}</p><span class="sk-line"><i></i></span></div>'
            for k, (a, b) in enumerate(items, 1)) + "</div>"
        for i, (_, items) in enumerate(SKILL_TABS))
    tools = "".join(
        f'<li>{f"<img alt=\"\" height=\"28\" loading=\"lazy\" src=\"assets/tools/{k}.webp\" width=\"28\"/>" if k else svg(I["check"])}<span>{esc(n)}</span></li>'
        for n, k in TOOLS)
    soft = "".join(f"<li>{esc(s)}</li>" for s in SOFT_SKILLS)
    exp = "".join(
        f'<li class="xp" data-reveal=""><span class="xp-date">{esc(d)}</span><h3>{esc(r)}</h3><span class="xp-co">{esc(c)}</span>'
        f'{f"<p>{esc(t)}</p>" if t else ""}{"<ul>" + "".join(f"<li>{esc(x)}</li>" for x in pts) + "</ul>" if pts else ""}</li>'
        for d, r, c, t, pts in EXPERIENCE)
    edu = "".join(f'<li class="edu" data-reveal=""><span class="xp-date">{esc(d)}</span><h3>{esc(r)}</h3><span class="xp-co">{esc(c)}</span></li>' for d, r, c in EDUCATION)
    bring = "".join(f'<li>{CHECK}<div><b>{esc(a)}</b><span>{esc(b)}</span></div></li>' for a, b in BRING)
    filters = "".join(f'<button aria-pressed="{"true" if k == "all" else "false"}" class="filter" data-filter="{k}" type="button">{n}</button>'
                      for k, n in [("all", "All"), ("web", "Websites"), ("seo", "SEO"), ("auto", "Automation"), ("social", "Social")])
    works = "\n".join(work_card(x, p, i) for i, x in enumerate(PROJECTS))
    products = "\n".join(product_card(x, p) for x in PRODUCTS)
    services = "".join(
        f'<li class="svc" data-reveal=""><span class="svc-ic">{svg(I[ic])}</span><h3>{esc(t)}</h3><p>{esc(d)}</p>{svc_more(t, p)}<span aria-hidden="true" class="svc-n">{k:02d}</span></li>'
        for k, (t, d, ic) in enumerate(SERVICES, 1))
    videos = "".join(
        f'''<li class="vid{" tall" if kind == "short" else ""}" data-reveal="">
<button aria-label="Play: {attr(title)}" class="vid-btn" data-yt="{vid}" type="button">
<img alt="{attr(title)} video thumbnail" height="360" loading="lazy" src="assets/videos/{vid}.webp" width="480"/>
<span class="vid-play">{svg(I["play"], "ic", "0")}</span>
</button>
<span class="vid-cat">{esc(cat)}</span><h3>{esc(title)}</h3><p>{esc(d)}</p>
</li>''' for vid, kind, cat, title, d in VIDEOS)
    designs = "".join(
        f'''<li class="dz">
<button aria-label="View larger: {attr(title)}" class="dz-btn" data-full="assets/design/{key}-w{DIMS["design/" + key][0]}.webp" data-cap="{attr(client + " · " + fmt)}" type="button">
{img("design/" + key, client + ": " + title, "(min-width: 1001px) 380px, (min-width: 701px) 45vw, 90vw")}
<span aria-hidden="true" class="dz-zoom">{svg('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', "ic", "2")}</span>
</button>
<span class="vid-cat">{esc(client)} · {esc(fmt)}</span><h3>{esc(title)}</h3>
</li>''' for key, client, fmt, title in DESIGNS)
    p_client, p_title, p_items = PRINT
    prints = "".join(
        f'''<li class="dz">
<button aria-label="View larger: {attr(label)}" class="dz-btn" data-full="assets/design/{key}-w{DIMS["design/" + key][0]}.webp" data-cap="{attr(p_client + " · " + label)}" type="button">
{img("design/" + key, p_client + " " + label.lower(), "(min-width: 1001px) 640px, 90vw" if "brochure" in key else "(min-width: 1001px) 380px, 90vw")}
<span aria-hidden="true" class="dz-zoom">{svg('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', "ic", "2")}</span>
</button>
<span class="vid-cat">{esc(label)}</span>
</li>''' for key, label in p_items)
    quotes = "".join(
        f'''<li class="quote" data-reveal=""><div class="stars">{STAR * 5}</div><blockquote>“{esc(q)}”</blockquote>
<div class="q-who"><span class="q-av">{esc(n[:1])}</span><div><b>{esc(n)}</b><small>{esc(r)}</small></div></div></li>''' for q, n, r in TESTIMONIALS)
    results = "".join(f'<li><b>{esc(n)}</b><span>{esc(t)}</span></li>' for n, t in [STATS[2]] + RESULTS)
    hero_stats = "".join(f'<li><b>{esc(n)}</b><span>{esc(t)}</span></li>' for n, t in STATS)
    BIG_MARQUEE = "".join("<span>Let's work together</span><i>✦</i>" for _ in range(4))
    options = "".join(f'<option>{esc(t)}</option>' for t, _, _ in SERVICES) + "<option>Job opportunity</option><option>Something else</option>"

    body = f'''{header(p, h)}

<main id="main">

<section class="hero" id="top">
<div aria-hidden="true" class="hero-glow"></div>
<div aria-hidden="true" class="hero-grid-bg"></div>
<div class="wrap hero-in">
<div class="hero-copy">
<span class="avail"><i></i>Available for freelance &amp; full-time work</span>
<p class="hello">Hello, I'm</p>
<h1 class="hero-name"><span class="hn-s">S</span> <span class="hn-line">{esc(PROFILE["first"]).upper()}</span></h1>
<p class="hero-role">{esc(PROFILE["role"])}</p>
<p class="hero-lead">{esc(PROFILE["lead"])}</p>
<div class="actions">
{btn("View My Work", "#work", "btn-dark")}
{btn("Download CV", PROFILE["resume"], "btn-line", DOWNLOAD, target=True)}
</div>
<div class="hero-foot">
<ul class="hero-stats">{hero_stats}</ul>
{socials()}
</div>
</div>
<div class="hero-figure">
<span aria-hidden="true" class="hf-ring"></span>
<span aria-hidden="true" class="hf-sun"></span>
<span aria-hidden="true" class="hf-dots"></span>
<div class="hf-cut">{img("img/s-saktheeswaran-founder-astra-nexora", "S. Saktheeswaran (Sakthi), Founder & CEO of Astra Nexora, digital marketing and SEO expert in Tamil Nadu", "(min-width: 901px) 440px, 80vw", p, eager=True)}</div>
<svg aria-hidden="true" class="hv-badge" viewbox="0 0 200 200"><defs><path d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0" id="badgePath"/></defs><circle cx="100" cy="100" fill="currentColor" r="98"/><text><textPath href="#badgePath">SEO · AUTOMATION · WEBSITES · GROWTH ·</textPath></text><path class="hb-star" d="M100 74c2.6 15.4 10 22.8 25.4 25.4C110 102 102.6 109.4 100 124.8 97.4 109.4 90 102 74.6 99.4 90 96.8 97.4 89.4 100 74z"/></svg>
<div class="hf-tag hf-tag-a"><b>SEO</b> &amp; Local SEO</div>
<div class="hf-tag hf-tag-b"><b>n8n</b> AI Automation</div>
<div class="hv-chip"><i></i><span><b>Founder &amp; CEO</b>Astra Nexora</span></div>
</div>
</div>
</section>

<div aria-hidden="true" class="ticker"><div class="ticker-track">{ticker}{ticker}</div></div>

<section aria-labelledby="aboutTitle" class="sec about" id="about">
<div class="wrap about-in">
<div class="about-photo" data-reveal="">
<div class="ap-img">{img("img/saktheeswaran-digital-marketing-expert-tamil-nadu", "Saktheeswaran, digital marketing expert and founder of Astra Nexora, Tamil Nadu", "(min-width: 1001px) 440px, 90vw", p)}</div>
<div class="ap-badge"><b>2+</b><span>Years<br/>active</span></div>
</div>
<div class="about-copy">
{sec_head("01", "Who I am", 'Helping businesses <em>grow online</em> with smart marketing', tid="aboutTitle")}
{"".join(f'<p data-reveal="">{esc(t)}</p>' for t in ABOUT)}
<ul class="facts" data-reveal="">
<li><small>Name</small><b>{esc(PROFILE["name"])}</b></li>
<li><small>Location</small><b>{esc(PROFILE["location"])}</b></li>
<li><small>Education</small><b>BBA, Einstein College</b></li>
<li><small>Email</small><b><a href="mailto:{EMAIL}">{EMAIL}</a></b></li>
</ul>
<ul class="stats" data-reveal="">{stats}</ul>
<div class="actions" data-reveal="">{btn("Get In Touch", "#contact", "btn-dark")}{btn("Download CV", PROFILE["resume"], "btn-line", DOWNLOAD, target=True)}</div>
</div>
</div>
</section>

<section aria-labelledby="skillsTitle" class="sec skills" id="skills">
<div class="wrap">
{sec_head("02", "My expertise", 'Skills &amp; <em>capabilities</em>', tid="skillsTitle")}
<div class="skills-in">
<div class="skills-main" data-reveal="">
<div aria-label="Skill groups" class="tabs" role="tablist">{tabs}</div>
{panels}
</div>
<aside class="skills-side" data-reveal="">
<div class="side-box"><h3>Tools &amp; stack</h3><ul class="tools">{tools}</ul></div>
<div class="side-box"><h3>Soft skills</h3><ul class="chips">{soft}</ul></div>
</aside>
</div>
</div>
</section>

<section aria-labelledby="xpTitle" class="sec experience" id="experience">
<div class="wrap">
{sec_head("03", "Career path", 'Experience &amp; <em>education</em>', tid="xpTitle")}
<div class="xp-in">
<div><span class="col-label">Work experience</span><div class="tl-wrap"><span aria-hidden="true" class="tl-progress"><i></i></span><ol class="timeline main">{exp}</ol></div></div>
<div>
<span class="col-label">Education</span><ul class="timeline">{edu}</ul>
<span class="col-label bring-label">What I bring</span>
<ul class="bring" data-reveal="">{bring}</ul>
<p class="bring-note" data-reveal="">“I don't outsource strategy. I execute it myself.”</p>
</div>
</div>
</div>
</section>

<section aria-labelledby="prodTitle" class="sec products" id="products">
<div class="wrap">
<div class="work-head">
{sec_head("", "Products", 'Tools I <em>build</em>', "SaaS products I design, build and run myself. Try them live.", tid="prodTitle")}
</div>
<div class="prod-list">
{products}
<div class="prod-soon" data-reveal=""><span class="pc-badge soon">Custom tools</span><p>More tools are on the way, and I build them for clients too: lead finders, WhatsApp platforms, booking portals and dashboards made for your business. <a href="custom-saas-tool-development.html">See custom tools {ARROW_UR}</a></p></div>
</div>
</div>
</section>

<section aria-labelledby="workTitle" class="sec work" id="work">
<div class="wrap">
<div class="work-head">
{sec_head("04", "Selected work", 'Recent <em>projects</em>', "Real client work: websites, SEO, automation and campaigns. Every project shows the problem, what I built and the result.", tid="workTitle")}
<div aria-label="Filter projects" class="filters" data-reveal="">{filters}</div>
</div>
<div class="brand-strip" data-reveal=""><span class="bs-label">Brands I've worked with</span><ul>{"".join(f"<li><b>{esc(n)}</b><small>{esc(d)}</small></li>" for n, d in [("ProPedoZR", "Pediatric dental products"), ("Ankhor Dental Lab", "Dental laboratory"), ("Akeela Dental Care", "Dental clinic, Chennai"), ("GUGGULR", "Premium gift boxes"), ("Astra Nexora", "My agency")])}</ul><span class="bs-count"><b>{len(PROJECTS)}</b> case studies</span></div>
<div class="work-grid">
{works}
</div>
</div>
</section>

<section aria-labelledby="svcTitle" class="sec services" id="services">
<div class="wrap">
<div class="work-head">
{sec_head("05", "What I offer", 'Services I <em>provide</em>', tid="svcTitle")}
<p class="sec-lead side" data-reveal="">End-to-end digital marketing for businesses in <a href="digital-marketing-expert-ramanathapuram.html">Ramanathapuram</a>, <a href="digital-marketing-expert-chennai.html">Chennai</a> and across Tamil Nadu, plus <a href="custom-saas-tool-development.html">custom software and SaaS tools</a> built for your business.</p>
</div>
<ul class="svc-grid">{services}</ul>
</div>
</section>

<section aria-labelledby="insTitle" class="sec insights" id="insights">
<div class="wrap">
{sec_head("", "Insights", 'Guides from <em>real projects</em>', "What I've learned building SEO and automation for real businesses.", tid="insTitle")}
<div class="ins-bar" data-reveal="">
<div class="ins-filters" role="group" aria-label="Filter guides">{ins_filters()}</div>
<span class="ins-count">{len(ARTICLES)} case studies · {len(set(a["kicker"].split(" · ")[1] for a in ARTICLES))} clients</span>
</div>
<div class="ins-layout">{article_feature(ARTICLES[0], "")}<div class="ins-grid">{"".join(article_tile(a, "") for a in ARTICLES[1:])}</div></div>
</div>
</section>

<section aria-labelledby="vidTitle" class="sec videos" id="videos">
<div class="wrap">
{sec_head("06", "Video work", 'Campaigns &amp; <em>reels</em>', "Marketing videos, promotional shorts and creative content I've produced.", center=True, tid="vidTitle")}
<ul class="vid-grid">{videos}</ul>
</div>
</section>

<section aria-labelledby="dzTitle" class="sec design" id="design">
<div class="wrap">
{sec_head("07", "Graphic design", 'Posters &amp; <em>print</em>', "Social media posters, product ads and print pieces I designed for dental brands.", tid="dzTitle")}
<ul class="dz-grid">{designs}</ul>
<div class="dz-bro">
<div class="dz-bro-head"><span class="vid-cat">{esc(p_client)} · Print</span><h3>{p_title}</h3></div>
<ul class="dz-bro-grid">{prints}</ul>
</div>
</div>
</section>

<section aria-labelledby="qTitle" class="sec quotes" id="testimonials">
<div class="wrap">
{sec_head("08", "Kind words", 'What clients <em>say about me</em>', center=True, tid="qTitle")}
<ul class="results" data-reveal="">{results}</ul>
<ul class="q-grid">{quotes}</ul>
</div>
</section>

<section aria-labelledby="faqTitle" class="sec faq" id="faq">
<div class="wrap faq-in">
{sec_head("09", "Questions", 'Good to <em>know</em>', "Quick answers about me, Astra Nexora and how I work.", tid="faqTitle")}
{faq_list(FAQS)}
</div>
</section>

<div aria-hidden="true" class="big-marquee"><div class="bm-track">{BIG_MARQUEE}</div></div>

<section aria-labelledby="contactTitle" class="sec contact" id="contact">
<div class="wrap">
<div class="contact-head" data-reveal="">
<span aria-hidden="true" class="sec-num">08</span>
<span class="kicker">Let's connect</span>
<h2 id="contactTitle">Got a project <em>in mind?</em></h2>
<p class="sec-lead">Open to freelance projects and full-time roles. Tell me what you need and I'll reply on WhatsApp.</p>
</div>
<div class="contact-in">
<div class="contact-info" data-reveal="">
<div class="ci-photo">{img("img/sakthi-saktheeswaran-astra-nexora-ceo", "Sakthi (S. Saktheeswaran), CEO of Astra Nexora digital marketing agency", "(min-width: 1001px) 480px, 90vw", p)}<span class="ci-tag"><i></i>Usually replies within a day</span></div>
<a class="big-mail" href="mailto:{EMAIL}">{EMAIL}</a>
<ul class="info-list">
<li>{svg(I["pin"])}<div><small>Location</small><b>{esc(PROFILE["location"])}</b></div></li>
<li>{svg(I["chat"])}<div><small>WhatsApp</small><b><a href="{WA}" rel="noopener" target="_blank">Chat with me</a></b></div></li>
<li>{svg(I["check"])}<div><small>Availability</small><b class="ok">Open for projects ✓</b></div></li>
<li>{svg(I["globe"])}<div><small>Agency</small><b><a href="{PROFILE["agency"][1]}" rel="noopener" target="_blank">{PROFILE["agency"][0]}</a></b></div></li>
</ul>
<span class="col-label">Find me on</span>
{socials()}
</div>
<form class="form" data-reveal="" id="contactForm" novalidate="">
<div class="field"><label for="f-name">Your name *</label><input autocomplete="name" id="f-name" name="name" placeholder="Your full name" required="" type="text"/><span class="err" id="f-nameErr"></span></div>
<div class="field"><label for="f-email">Email</label><input autocomplete="email" id="f-email" name="email" placeholder="you@example.com" type="email"/></div>
<div class="field"><label for="f-phone">Phone *</label><input autocomplete="tel" id="f-phone" inputmode="tel" name="phone" placeholder="+91" required="" type="tel"/><span class="err" id="f-phoneErr"></span></div>
<div class="field"><label for="f-service">Looking for</label><select id="f-service" name="service">{options}</select></div>
<div class="field full"><label for="f-msg">Tell me about it *</label><textarea id="f-msg" name="message" placeholder="Your project, goals or the role" required="" rows="4"></textarea><span class="err" id="f-msgErr"></span></div>
<button class="btn btn-accent full" type="submit"><span>Send on WhatsApp</span>{ARROW}</button>
<p class="form-note">This opens WhatsApp with your message filled in. Nothing is stored here.</p>
</form>
</div>
</div>
</section>

</main>

{IMG_MODAL}
<div aria-hidden="true" class="vid-modal" id="vidModal"><div class="vm-box"><button aria-label="Close video" class="vm-close" type="button">✕</button><div class="vm-frame"></div></div></div>

{footer(p, h)}'''
    return head(title, desc, "", p, schema, preload="img/s-saktheeswaran-founder-astra-nexora-w629.webp") + body


def work_page(pr, i, items=PROJECTS, folder="work"):
    p, h = "../", "../index.html"
    product = folder == "products"
    path = f"{folder}/{pr['slug']}.html"
    schema = {"@context": "https://schema.org", "@graph": [
        ({"@type": "SoftwareApplication", "name": pr["name"], "description": pr["summary"], "url": SITE + path,
          "applicationCategory": "BusinessApplication", "operatingSystem": "Web", "sameAs": pr["try"],
          "offers": {"@type": "Offer", "price": "3499", "priceCurrency": "INR"},
          "creator": {"@type": "Person", "name": PROFILE["name"], "url": SITE}} if product else
         {"@type": "CreativeWork", "name": pr["title"], "description": pr["summary"], "url": SITE + path,
          "creator": {"@type": "Person", "name": PROFILE["name"], "url": SITE}}),
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE},
            {"@type": "ListItem", "position": 2, "name": "Products" if product else "Work", "item": SITE + ("#products" if product else "#work")},
            {"@type": "ListItem", "position": 3, "name": pr["title"], "item": SITE + path}]},
    ]}
    meta = "".join(f'<li><small>{esc(k)}</small><b>{esc(v)}</b></li>' for k, v in pr["meta"])
    secs = "".join(f'<div class="cs-row" data-reveal=""><h2><span>{k:02d}</span>{esc(t)}</h2><p>{esc(d)}</p></div>'
                   for k, (t, d) in enumerate(pr["sections"], 1))
    gallery = ""
    if pr["gallery"]:
        figs = "".join(
            f'<figure class="cs-fig{" phone" if g.endswith("-m") else ""}" data-reveal="">{img(g, pr["title"] + " screenshot", "(min-width: 1001px) 900px, 92vw", p)}</figure>'
            for g in pr["gallery"])
        gallery = f'<section class="sec cs-gallery"><div class="wrap gal-grid">{figs}</div></section>'
    if pr.get("creatives"):
        cards = "".join(
            f'''<li class="dz">
<button aria-label="View larger: {attr(t)}" class="dz-btn" data-full="{p}assets/work/{key}-w{DIMS["work/" + key][0]}.webp" data-cap="{attr(t)}" type="button">
{img("work/" + key, pr["meta"][2][1] + " product creative: " + t, "(min-width: 1001px) 300px, 50vw", p)}
<span aria-hidden="true" class="dz-zoom">{svg('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', "ic", "2")}</span>
</button>
</li>''' for key, t in pr["creatives"])
        gallery += f'''<section aria-labelledby="crTitle" class="sec design cs-creatives"><div class="wrap">
{sec_head("", "Product creatives", 'Posts I <em>designed</em>', "Product creatives designed in Canva and edited for the brand's Instagram.", tid="crTitle")}
<ul class="cr-grid">{cards}</ul>
</div></section>'''
    st = STORIES.get(pr["slug"])
    story = ""
    if st:
        gp, gs, gr = st["glance"]
        glance = "".join(f'<li class="gl" data-reveal=""><span class="gl-ic">{svg(I[ic])}</span><small>{lab}</small><p>{esc(t)}</p></li>'
                         for lab, t, ic in [("The problem", gp, "seo"), ("The solution", gs, "ai"), ("The result", gr, "check")])
        paras = lambda ps: "".join(f"<p>{esc(x)}</p>" for x in ps)
        def media(keys):
            if not keys:
                return ""
            desk = [k for k in keys if not k.endswith("-m")]
            ph = [k for k in keys if k.endswith("-m")]
            cls = "pair" if len(desk) == 2 else ("with-phone" if desk and ph else ("phone-only" if ph else "single"))
            out = "".join(f'<figure class="ft-shot">{img(k, pr["title"] + " screenshot", "(min-width: 1001px) 640px, 92vw", p)}</figure>' for k in desk)
            out += "".join(f'<figure class="ft-phone">{img(k, pr["title"] + " on mobile", "220px", p)}</figure>' for k in ph)
            return f'<div class="ft-media {cls}">{out}</div>'
        feats = "".join(
            f'<div class="ft{" no-media" if not ks else ""}" data-reveal=""><div class="ft-text"><span class="ft-n">{n:02d}</span>'
            f'<h3>{esc(t)}</h3><p>{esc(d)}</p></div>{media(ks)}</div>'
            for n, (t, d, ks) in enumerate(st["features"], 1))
        results = "".join(f"<li>{CHECK}<span>{esc(x)}</span></li>" for x in st["results"])
        ins = next((a for a in ARTICLES if a["slug"] == st["insight"]), None)
        insight = (f'<section class="sec cs-insight"><div class="wrap">{article_card(ins, p)}</div></section>' if ins else "")
        story = f'''<section class="sec cs-glance"><div class="wrap"><ul class="gl-grid">{glance}</ul></div></section>

<section class="sec cs-body cs-story">
<div class="wrap cs-in">
<div class="cs-text">
<div class="cs-row" data-reveal=""><h2><span>01</span>The challenge</h2>{paras(st["challenge"])}</div>
<div class="cs-row" data-reveal=""><h2><span>02</span>My approach</h2>{paras(st["approach"])}</div>
</div>
<aside class="cs-side" data-reveal=""><h3>What I delivered</h3><ul class="kw-list">{"".join(f"<li>{CHECK}<span>{esc(x)}</span></li>" for x in st["services"])}</ul>
<h3>Tools used</h3><ul class="chips">{"".join(f"<li>{esc(t)}</li>" for t in pr["tools"])}</ul>
<h3>Want something similar?</h3><p>Tell me about your business and goals.</p>{btn("Chat on WhatsApp", WA, "btn-dark btn-sm", target=True)}</aside>
</div>
</section>

<section class="sec cs-build">
<div class="wrap">
{sec_head("03", "What I built", 'The solution, <em>step by step</em>', tid="buildTitle")}
<div class="ft-list">{feats}</div>
</div>
</section>

<section class="sec cs-results">
<div class="wrap res-in">
<div>{sec_head("04", "The result", 'What <em>changed</em>', tid="resTitle")}</div>
<ul class="res-list" data-reveal="">{results}</ul>
</div>
</section>
'''
        gallery = gallery.split("</section>", 1)[1] if gallery.startswith('<section class="sec cs-gallery">') else gallery
        gallery = story + gallery + insight
    nxt = items[(i + 1) % len(items)]
    live = btn(f"Try {pr['name']}" if product else "Visit live site", pr["live"], "btn-accent", ARROW_UR, target=True) if pr["live"] else ""
    body = f'''{header(p, h)}

<main id="main">
<section class="cs-hero" id="top">
<div class="wrap">
<a class="back" href="{h}#{"products" if product else "work"}">← All {"products" if product else "projects"}</a>
<span class="kicker">{esc(pr["category"])}</span>
<h1>{esc(pr["title"])}</h1>
<p class="sec-lead">{esc(pr["summary"])}</p>
<ul class="cs-meta">{meta}</ul>
<div class="actions">{live}{btn("Talk to me about it" if product else "Start a project", h + "#contact", "btn-dark")}</div>
</div>
<div class="wrap"><figure class="cs-cover">{img(pr["cover"], pr["title"] + " screenshot", "(min-width: 1001px) 1200px, 94vw", p, eager=True)}</figure></div>
</section>

{"" if st else f'''<section class="sec cs-body">
<div class="wrap cs-in">
<div class="cs-text">{secs}</div>
<aside class="cs-side" data-reveal=""><h3>Tools used</h3><ul class="chips">{"".join(f"<li>{esc(t)}</li>" for t in pr["tools"])}</ul>
<h3>Want something similar?</h3><p>Tell me about your business and goals.</p>{btn("Chat on WhatsApp", WA, "btn-dark btn-sm", target=True)}</aside>
</div>
</section>'''}

{gallery}

{founder_band(p, "img/sakthi-pockets" if product else "img/sakthi-lean", "Built by" if product else "The person behind this project")}

{"" if product and len(items) < 2 else f'''<section class="sec next-sec">
<div class="wrap">
<a class="next-card" href="{nxt["slug"]}.html">
<span class="kicker">Next {"product" if product else "project"}</span>
<h2>{esc(nxt["title"])}</h2>
<span class="next-go">{ARROW_UR}</span>
</a>
</div>
</section>'''}
</main>
{IMG_MODAL if pr.get("creatives") else ""}

{footer(p, h)}'''
    t, d = PROJECT_SEO.get(pr["slug"], (pr["title"], pr["summary"]))
    return head(f"{t} | S Saktheeswaran", d, path, p, schema) + body


def not_found():
    p, h = "/", "/index.html"
    body = f'''{header(p, h)}
<main id="main"><section class="cs-hero nf"><div class="wrap"><span class="kicker">Error 404</span><h1>This page <em>isn't here.</em></h1>
<p class="sec-lead">The link may be old or mistyped.</p><div class="actions">{btn("Go home", "/", "btn-dark")}</div></div></section></main>
{footer(p, h)}'''
    return head(f"Page not found | {PROFILE['name']}", "Page not found.", "404.html", p, {"@context": "https://schema.org", "@type": "WebPage"}).replace(
        '<meta content="index, follow, max-image-preview:large" name="robots"/>', '<meta content="noindex" name="robots"/>') + body


def _client(a):
    return a["kicker"].split(" · ")[1]


def _ctag(a):
    return _client(a).split()[0].lower()


def ins_filters():
    clients = list(dict.fromkeys(_client(a) for a in ARTICLES))
    return ('<button aria-pressed="true" class="ins-filter" data-f="all" type="button">All</button>'
            + "".join(f'<button aria-pressed="false" class="ins-filter" data-f="{c.split()[0].lower()}" type="button">{esc(c)}</button>' for c in clients))


def article_feature(a, prefix):
    typ = a["kicker"].split(" · ")[0]
    return (f'<a class="ins-feature" data-c="{_ctag(a)}" data-reveal="" href="{prefix}insights/{a["slug"]}.html">'
            f'<div class="ins-media">{img(a["cover"][0], a["cover"][1], "(min-width: 1001px) 720px, 92vw", prefix)}<span class="ins-badge">Featured</span></div>'
            f'<div class="ins-body"><div class="ins-tags"><span class="ins-client">{esc(_client(a))}</span><span>{esc(typ)}</span><span>{esc(a["read"])}</span></div>'
            f'<h3>{esc(a["seo_title"])}</h3><p>{esc(a["desc"])}</p>'
            f'<ul class="ins-points">{"".join(f"<li>{CHECK}<span>{esc(x)}</span></li>" for x in a["checklist"][:3])}</ul>'
            f'<span class="ins-go">Read the case study {ARROW}</span></div></a>')


def article_tile(a, prefix):
    typ = a["kicker"].split(" · ")[0]
    return (f'<a class="ins-tile" data-c="{_ctag(a)}" data-reveal="" href="{prefix}insights/{a["slug"]}.html"><div class="ins-tile-in">'
            f'<div class="ins-media">{img(a["cover"][0], a["cover"][1], "(min-width: 1001px) 400px, 92vw", prefix)}</div>'
            f'<div class="ins-body"><div class="ins-tags"><span class="ins-client">{esc(_client(a))}</span><span>{esc(typ)}</span></div>'
            f'<h3>{esc(a["seo_title"].split(": ")[0])}</h3><p>{esc(a["desc"])}</p>'
            f'<span class="ins-go">{esc(a["read"])} <i>Read {ARROW}</i></span></div></div></a>')


def article_card(a, prefix):
    return (f'<a class="ins-card" data-reveal="" href="{prefix}insights/{a["slug"]}.html">'
            f'<div class="ins-media">{img(a["cover"][0], a["cover"][1], "(min-width: 761px) 600px, 92vw", prefix)}</div><span class="vid-cat">{esc(a["kicker"])} · {esc(a["read"])}</span>'
            f'<h3>{esc(a["seo_title"])}</h3><p>{esc(a["desc"])}</p><span class="ins-go">Read the guide {ARROW}</span></a>')


def article_page(a):
    p, h = "../", "../index.html"
    path = f"insights/{a['slug']}.html"
    plain_h1 = a["h1"].replace("<em>", "").replace("</em>", "")
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "BlogPosting", "headline": a["seo_title"], "description": a["desc"], "url": SITE + path,
         "datePublished": a["date"], "dateModified": a["date"], "image": f"{SITE}assets/{a['cover'][0]}-w1600.webp",
         "author": {"@type": "Person", "@id": SITE + "#person", "name": PROFILE["name"], "url": SITE},
         "publisher": {"@type": "Person", "name": PROFILE["name"], "url": SITE}, "mainEntityOfPage": SITE + path},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE},
            {"@type": "ListItem", "position": 2, "name": "Insights", "item": SITE + "#insights"},
            {"@type": "ListItem", "position": 3, "name": plain_h1, "item": SITE + path}]},
        faq_schema(a["faqs"]),
    ]}
    def figs(n):
        fs = a["figs"].get(n, [])
        if not fs:
            return ""
        def one(key, cap):
            phone = key.endswith("-m")
            return (f'<figure class="art-fig{" phone" if phone else ""}">{img(key, cap, "200px" if phone else "(min-width: 1001px) 720px, 92vw", p)}'
                    f'<figcaption>{esc(cap)}</figcaption></figure>')
        return f'<div class="art-figs n{len(fs)}" data-reveal="">' + "".join(one(k, c) for k, c in fs) + "</div>"
    body_html = "".join(f'<h2>{esc(t)}</h2>' + "".join(f"<p>{esc(x)}</p>" for x in ps) + figs(n)
                        for n, (t, ps) in enumerate(a["sections"]))
    items = "".join(f"<li>{CHECK}<span>{esc(x)}</span></li>" for x in a["checklist"])
    projs = [x for x in PROJECTS if x["slug"] in a["projects"]]
    cards = "".join(work_card(x, p, i, len(projs)) for i, x in enumerate(projs))
    others = "".join(f'<a href="../{k["slug"]}.html">{esc(k["seo_title"].split(" | ")[0])} {ARROW_UR}</a>' for k in KEYWORD_PAGES)
    others += "".join(f'<a href="{o["slug"]}.html">{esc(o["seo_title"])} {ARROW_UR}</a>' for o in ARTICLES if o is not a)
    body = f'''{header(p, h)}

<main id="main">
<section class="cs-hero kw-hero" id="top">
<div class="wrap">
<a class="back" href="{h}#insights">← All insights</a>
<span class="kicker">{esc(a["kicker"])}</span>
<h1>{a["h1"]}</h1>
<p class="art-meta">By <a href="{h}#about">{esc(PROFILE["name"])}</a>, founder of Astra Nexora · <time datetime="{a["date"]}">{datetime.date.fromisoformat(a["date"]).strftime("%-d %b %Y")}</time> · {esc(a["read"])}</p>
</div>
<div class="wrap"><figure class="cs-cover art-cover">{img(a["cover"][0], a["cover"][1], "(min-width: 1001px) 1200px, 94vw", p, eager=True)}</figure></div>
</section>

<section class="sec cs-body">
<div class="wrap cs-in">
<article class="art-body"><p class="art-lead">{esc(a["intro"])}</p>{body_html}</article>
<aside class="cs-side" data-reveal=""><h3>Quick checklist</h3><ul class="kw-list">{items}</ul>
<h3>Need help with this?</h3><p>I'm {esc(PROFILE["name"])} (Sakthi), founder of <a href="{PROFILE["agency"][1]}" rel="noopener" target="_blank">Astra Nexora</a>, based in Ramanathapuram and working across Tamil Nadu.</p>{btn("Chat on WhatsApp", WA, "btn-dark btn-sm", target=True)}</aside>
</div>
</section>

<section class="sec kw-work-sec">
<div class="wrap">
{sec_head("", "From the projects", 'The work behind <em>this guide</em>', tid="artWork")}
<div class="work-grid kw-work{" three" if len(projs) == 3 else ""}">{cards}</div>
</div>
</section>

<section class="sec faq">
<div class="wrap faq-in">
{sec_head("", "FAQ", 'Common <em>questions</em>', tid="artFaq")}
{faq_list(a["faqs"])}
</div>
</section>

{founder_band(p, "img/sakthi-lean", "Written by")}

{explore(p, a["slug"])}
</main>

{footer(p, h)}'''
    return (head(a["seo_title"], a["desc"], path, p, schema)
            .replace('content="profile" property="og:type"', 'content="article" property="og:type"')
            .replace(f'content="{SITE}assets/og.jpg" property="og:image"', f'content="{SITE}assets/{a["cover"][0]}-w1600.webp" property="og:image"')) + body


def founder_band(prefix, photo="img/sakthi-lean", title=None):
    """Meet-the-founder band shown on inner pages: photo, short bio, facts and links."""
    facts = [("Based in", "Ramanathapuram, Tamil Nadu"), ("Role", "Founder & CEO, Astra Nexora"),
             ("Works with", "Chennai & all of Tamil Nadu"), ("Education", "BBA, Einstein College")]
    facts_html = "".join(f"<li><small>{esc(a)}</small><b>{esc(b)}</b></li>" for a, b in facts)
    stats = "".join(f"<li><b>{esc(n)}</b><span>{esc(t)}</span></li>" for n, t in STATS)
    agency = PROFILE["agency"]
    return f'''<section aria-labelledby="fbTitle" class="sec founder-band">
<div class="wrap fb-grid">
<div class="fb-photo" data-reveal="">
<div class="fb-frame">{img(photo, "S. Saktheeswaran (Sakthi), founder and CEO of Astra Nexora, digital marketing expert from Ramanathapuram", "(min-width: 1001px) 420px, 80vw", prefix)}</div>
<div class="fb-badge"><i></i><div><b>Founder &amp; CEO</b><span>Astra Nexora</span></div></div>
</div>
<div class="fb-copy" data-reveal="">
<span class="kicker">{esc(title or "The person behind the work")}</span>
<h2 id="fbTitle">S. Saktheeswaran <em>(Sakthi)</em></h2>
<p>I'm a digital marketer from Ramanathapuram and the founder of <a href="{agency[1]}" rel="noopener" target="_blank">{esc(agency[0])}</a>. I plan and do the work myself: SEO, Google Maps, websites, ads, social media and the automation that ties it together, for clinics, labs, brands and local businesses across Tamil Nadu.</p>
<ul class="fb-facts">{facts_html}</ul>
<ul class="fb-stats">{stats}</ul>
<div class="actions">{btn("Chat on WhatsApp", WA, "btn-accent", target=True)}{btn("LinkedIn", PROFILE["social"][0][1], "btn-dark", ARROW_UR, target=True)}{btn("About me", prefix + "index.html#about", "btn-line")}</div>
</div>
</div>
</section>'''


def explore(prefix, skip="", extra=()):
    """Grouped 'explore more' links that replace the long pill list."""
    def li(href, label, blank=False):
        t = ' rel="noopener" target="_blank"' if blank else ""
        return f'<li><a href="{href}"{t}><span>{esc(label)}</span>{ARROW_UR}</a></li>'
    kw = "".join(li(f"{prefix}{o['slug']}.html", o["seo_title"].split(" | ")[0]) for o in KEYWORD_PAGES if o["slug"] != skip)
    arts = "".join(li(f"{prefix}insights/{a['slug']}.html", a["seo_title"]) for a in ARTICLES if a["slug"] != skip)
    ext = "".join(li(u, t, True) for t, u in extra)
    ext_col = f'<div class="ex-col"><h3>On the Astra Nexora site</h3><ul>{ext}</ul></div>' if ext else ""
    return f'''<section aria-labelledby="exTitle" class="sec explore">
<div class="wrap">
{sec_head("", "Keep exploring", 'More from <em>Sakthi</em>', tid="exTitle")}
<div class="ex-grid{"" if ext else " one"}" data-reveal="">
<div class="ex-col"><h3>Case studies &amp; guides</h3><ul>{arts}</ul></div>
{ext_col}
</div>
</div>
</section>'''


TRUST_NUMBERS = [("150", "doctors messaged on day one, 0 failed (ProPedoZR)"), ("205", "leads found in 2 days by my outreach system"),
                 ("4", "custom tools built: LeadReach, outreach, WhatsApp & booking platforms"), ("{n}", "case studies with real results")]
WHY_ME = [("I do the work myself", "No juniors, no outsourcing. The person you talk to is the person who builds your website, SEO and campaigns."),
          ("Real, documented results", "Every project on this site shows the problem, what I built and what changed, with real numbers where they exist."),
          ("I build my own tools", "LeadReach, an outreach system and WhatsApp platforms I built and run, so I can build the right tool for your business too."),
          ("Local, in Tamil or English", "From Ramanathapuram, working with businesses in Chennai and across Tamil Nadu. We can talk in the language you prefer."),
          ("Clear reports, no jargon", "Search Console, GA4 and simple monthly reports that show calls, enquiries and rankings, not vanity numbers."),
          ("One system, not scattered work", "Website, Google profile, SEO, ads, social and WhatsApp follow-up planned together towards more enquiries.")]


def rich_blocks(k, p, h):
    """Extra trust-building sections for location and service pages."""
    svcs = "".join(
        f'''<li class="svc" data-reveal=""><span class="svc-ic">{svg(I[ic])}</span><h3>{esc(t)}</h3><p>{esc(d)}</p>{svc_more(t, p)}<span aria-hidden="true" class="svc-n">{n:02d}</span></li>'''
        for n, (t, d, ic) in enumerate(SERVICES, 1))
    why = "".join(f'<li data-reveal="">{CHECK}<div><h3>{esc(t)}</h3><p>{esc(d)}</p></div></li>' for t, d in WHY_ME)
    inds = k.get("industries", [])
    ind_html = f'''<div class="kw-inds" data-reveal=""><h3>Businesses I help{esc(" in " + k["city"]) if k.get("city") else ""}</h3><ul class="chips">{"".join(f"<li>{esc(x)}</li>" for x in inds)}</ul></div>''' if inds else ""
    quotes = "".join(
        f'''<li class="quote" data-reveal=""><div class="stars">{STAR * 5}</div><blockquote>“{esc(q)}”</blockquote>
<div class="q-who"><span class="q-av">{esc(n[:1])}</span><div><b>{esc(n)}</b><small>{esc(r)}</small></div></div></li>''' for q, n, r in TESTIMONIALS)
    prods = "".join(product_card(x, p) for x in PRODUCTS)
    return {
        "services": f'''<section aria-labelledby="kwSvc" class="sec services kw-svcs">
<div class="wrap">
<div class="work-head">
{sec_head("", "What I can do for you", 'Every service, <em>one person</em>', tid="kwSvc")}
<p class="sec-lead side" data-reveal="">Pick one service or let me run the whole system. Every project starts with a free check of where you're losing customers today.</p>
</div>
<ul class="svc-grid">{svcs}</ul>
</div>
</section>''',
        "why": f'''<section aria-labelledby="kwWhy" class="sec kw-why">
<div class="wrap">
{sec_head("", "Why businesses trust me", 'Why work <em>with me</em>', tid="kwWhy")}
<ul class="why-grid">{why}</ul>
{ind_html}
</div>
</section>''',
        "products": f'''<section aria-labelledby="kwProd" class="sec products">
<div class="wrap">
<div class="work-head">
{sec_head("", "Tools I build", 'Software for <em>your business</em>', "I build custom tools and SaaS products around how a business works. LeadReach is one I built and run myself.", tid="kwProd")}
</div>
<div class="prod-list">{prods}
<div class="prod-soon" data-reveal=""><span class="pc-badge soon">Custom tools</span><p>Need a lead finder, WhatsApp campaign platform, booking portal or dashboard built for your business? <a href="{WA}" rel="noopener" target="_blank">Tell me what you need {ARROW_UR}</a></p></div>
</div>
</div>
</section>''',
        "quotes": f'''<section aria-labelledby="kwQ" class="sec quotes">
<div class="wrap">
{sec_head("", "Kind words", 'What clients <em>say</em>', center=True, tid="kwQ")}
<ul class="q-grid">{quotes}</ul>
</div>
</section>''',
    }


def keyword_page(k):
    p, h = "", "index.html"
    path = f"{k['slug']}.html"
    plain_h1 = k["h1"].replace("<em>", "").replace("</em>", "").replace("&amp;", "&")
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": k["seo_title"], "description": k["desc"], "url": SITE + path,
         "about": {"@id": SITE + "#person"}},
        {"@type": "Service", "name": plain_h1, "description": k["desc"], "url": SITE + path,
         "provider": {"@type": "Person", "@id": SITE + "#person", "name": PROFILE["name"], "url": SITE},
         "areaServed": [{"@type": "City", "name": c} for c in k.get("area", [])] + [{"@type": "State", "name": "Tamil Nadu"}, {"@type": "Country", "name": "India"}]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE},
            {"@type": "ListItem", "position": 2, "name": plain_h1, "item": SITE + path}]},
        faq_schema(k["faqs"]),
    ]}
    secs = "".join(f'<div class="cs-row" data-reveal=""><h2><span>{n:02d}</span>{esc(t)}</h2><p>{esc(d)}</p></div>'
                   for n, (t, d) in enumerate(k["sections"], 1))
    items = "".join(f"<li>{CHECK}<span>{esc(x)}</span></li>" for x in k["list"])
    projs = [x for x in PROJECTS if x["slug"] in k["projects"]]
    cards = "".join(work_card(x, p, i, len(projs)) for i, x in enumerate(projs))
    others = "".join(f'<a href="{o["slug"]}.html">{esc(o["seo_title"].split(" | ")[0])} {ARROW_UR}</a>' for o in KEYWORD_PAGES if o is not k)
    others += "".join(f'<a href="insights/{a["slug"]}.html">{esc(a["seo_title"])} {ARROW_UR}</a>' for a in ARTICLES)
    ext = {"custom-saas-tool-development": [("Custom SaaS & business tool development", "../services/custom-saas-development"), ("LeadReach case study", "../projects/leadreach-saas")],
           "digital-marketing-expert-chennai": [("Digital marketing agency in Chennai", "../digital-marketing-agency-chennai"), ("Digital marketing for dentists", "digital-marketing-for-dentists")],
           "digital-marketing-expert-ramanathapuram": [("Digital marketing company in Ramanathapuram", "../digital-marketing-company-ramanathapuram"), ("Google Business Profile guide", "google-business-profile-guide")],
           "seo-expert-tamil-nadu": [("SEO services cost in India", "seo-services-cost-india"), ("Local SEO guide", "local-seo-guide")],
           "digital-marketing-expert-tamil-nadu": [("How to choose a digital marketing agency", "digital-marketing-agency-tamil-nadu"), ("Digital marketing for dentists", "digital-marketing-for-dentists")],
           "marketing-automation-expert": [("WhatsApp marketing & automation guide", "whatsapp-marketing-automation-small-business")],
           "freelance-digital-marketer-tamil-nadu": [("Website design cost in Tamil Nadu", "website-design-cost-tamil-nadu"), ("Google Ads for small business", "google-ads-small-business-india")]}
    extra = [(t, f'{PROFILE["agency"][1]}{u[3:] if u.startswith("../") else "blog/" + u}.html') for t, u in ext.get(k["slug"], [])]
    rb = rich_blocks(k, p, h)
    trust = "".join(f"<li><b>{esc(n.format(n=len(PROJECTS)))}</b><span>{esc(t)}</span></li>" for n, t in TRUST_NUMBERS)
    body = f'''{header(p, h)}

<main id="main">
<section class="cs-hero kw-hero kw-split" id="top">
<div class="wrap kw-grid">
<div class="kw-copy">
<a class="back" href="{h}#top">← {esc(PROFILE["name"])}</a>
<span class="kicker">{esc(k["kicker"])}</span>
<h1>{k["h1"]}</h1>
<p class="sec-lead">{esc(k["lead"])}</p>
<div class="actions">{btn("Chat on WhatsApp", WA, "btn-accent", target=True)}{btn("See my work", h + "#work", "btn-dark")}</div>
<ul class="kw-proof">{"".join(f"<li><b>{esc(n)}</b><span>{esc(t)}</span></li>" for n, t in STATS)}</ul>
</div>
<div class="kw-visual" aria-hidden="true">
<span class="kw-disc"></span>
{img("img/sakthi-cut", "", "(min-width: 1001px) 440px, 70vw", p, eager=True, cls="kw-cut")}
<span class="kw-chip c1"><i></i>{esc(k.get("area", ["Tamil Nadu"])[0])}</span>
<span class="kw-chip c2">Founder · Astra Nexora</span>
</div>
</div>
</section>

<section aria-label="Proof" class="kw-trust"><ul class="wrap kw-trust-in">{trust}</ul></section>

<section class="sec cs-body">
<div class="wrap cs-in">
<div class="cs-text">{secs}</div>
<aside class="cs-side" data-reveal=""><h3>{esc(k["list_title"])}</h3><ul class="kw-list">{items}</ul>
<h3>About me</h3><p>I'm {esc(PROFILE["name"])} (Sakthi), founder &amp; CEO of <a href="{PROFILE["agency"][1]}" rel="noopener" target="_blank">Astra Nexora</a>, based in Ramanathapuram and working across Tamil Nadu.</p>{btn("Chat on WhatsApp", WA, "btn-dark btn-sm", target=True)}</aside>
</div>
</section>

{rb["services"]}

<section class="sec kw-process">
<div class="wrap">
{sec_head("", "How I work", 'Step by <em>step</em>', tid="kwSteps")}
<ol class="kw-steps">{"".join(f'<li data-reveal=""><span>{n:02d}</span><h3>{esc(t)}</h3><p>{esc(d)}</p></li>' for n, (t, d) in enumerate(k["process"], 1))}</ol>
<div class="kw-tools" data-reveal=""><span class="col-label">Tools I use</span><ul class="chips">{"".join(f"<li>{esc(t)}</li>" for t in k["tools"])}</ul></div>
</div>
</section>

<section class="sec kw-work-sec">
<div class="wrap">
{sec_head("", "Related work", 'Projects that <em>show how</em>', tid="kwWork")}
<div class="work-grid kw-work{" three" if len(projs) == 3 else ""}">{cards}</div>
</div>
</section>

{rb["products"]}

{rb["why"]}

{rb["quotes"]}

<section class="sec faq">
<div class="wrap faq-in">
{sec_head("", "FAQ", 'Common <em>questions</em>', tid="kwFaq")}
{faq_list(k["faqs"])}
</div>
</section>

{founder_band(p, "img/s-saktheeswaran-seo-expert-tamil-nadu", "Who you'll work with")}

{explore(p, k["slug"], extra)}
</main>

{footer(p, h)}'''
    return head(k["seo_title"], k["desc"], path, p, schema) + body


LLMS = f"""# {PROFILE["name"]} (Sakthi)

> {PROFILE["name"]} (Sakthi) is a digital marketing and SEO expert from Ramanathapuram, Tamil Nadu, India, and the founder & CEO of Astra Nexora ({PROFILE["agency"][1]}), a digital marketing agency founded in 2025. He works on SEO and local SEO, websites, Google and Meta ads, n8n and WhatsApp automation and social media creatives.

- Portfolio: {SITE}
- LinkedIn: {PROFILE["social"][0][1]}
- Email: {EMAIL}
- Location: Ramanathapuram, Tamil Nadu, India (works with clients in Ramanathapuram, Chennai, across Tamil Nadu and India)

## Pages
""" + "".join(f"- [{k['seo_title'].split(' | ')[0]}]({SITE}{k['slug']}.html): {k['desc']}\n" for k in KEYWORD_PAGES) + """
## Insights
""" + "".join(f"- [{a['seo_title']}]({SITE}insights/{a['slug']}.html): {a['desc']}\n" for a in ARTICLES) + """
## Products (SaaS tools built by S. Saktheeswaran)
""" + "".join(f"- [{x['name']}]({SITE}products/{x['slug']}.html): {x['summary']} Live: {x['try']}\n" for x in PRODUCTS) + """
## Case studies
""" + "".join(f"- [{x['title']}]({SITE}work/{x['slug']}.html): {x['summary']}\n" for x in PROJECTS)


def main():
    with open(os.path.join(ROOT, "index.html"), "w") as f:
        f.write(home())
    os.makedirs(os.path.join(ROOT, "work"), exist_ok=True)
    for i, pr in enumerate(PROJECTS):
        with open(os.path.join(ROOT, "work", f"{pr['slug']}.html"), "w") as f:
            f.write(work_page(pr, i))
    os.makedirs(os.path.join(ROOT, "products"), exist_ok=True)
    for i, pr in enumerate(PRODUCTS):
        with open(os.path.join(ROOT, "products", f"{pr['slug']}.html"), "w") as f:
            f.write(work_page(pr, i, PRODUCTS, "products"))
    for k in KEYWORD_PAGES:
        with open(os.path.join(ROOT, f"{k['slug']}.html"), "w") as f:
            f.write(keyword_page(k))
    os.makedirs(os.path.join(ROOT, "insights"), exist_ok=True)
    for a in ARTICLES:
        with open(os.path.join(ROOT, "insights", f"{a['slug']}.html"), "w") as f:
            f.write(article_page(a))
    with open(os.path.join(ROOT, "404.html"), "w") as f:
        f.write(not_found())
    urls = ([""] + [f"{k['slug']}.html" for k in KEYWORD_PAGES] + [f"insights/{a['slug']}.html" for a in ARTICLES]
            + [f"products/{x['slug']}.html" for x in PRODUCTS] + [f"work/{x['slug']}.html" for x in PROJECTS])
    today = datetime.date.today().isoformat()
    with open(os.path.join(ROOT, "sitemap.xml"), "w") as f:
        imgs = [("s-saktheeswaran-founder-astra-nexora-w629", "S. Saktheeswaran, Founder and CEO of Astra Nexora"),
                ("s-saktheeswaran-seo-expert-tamil-nadu-w900", "S. Saktheeswaran, SEO and digital marketing expert, Tamil Nadu"),
                ("saktheeswaran-digital-marketing-expert-tamil-nadu-w1000", "Saktheeswaran, digital marketing expert and founder of Astra Nexora"),
                ("sakthi-saktheeswaran-astra-nexora-ceo-w800", "Sakthi (S. Saktheeswaran), CEO of Astra Nexora")]
        home_imgs = "".join(f"<image:image><image:loc>{SITE}assets/img/{n}.webp</image:loc><image:title>{t}</image:title></image:image>" for n, t in imgs)
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
                + "".join(f"  <url><loc>{SITE}{u}</loc><lastmod>{today}</lastmod>{home_imgs if u == '' else ''}</url>\n" for u in urls) + "</urlset>\n")
    with open(os.path.join(ROOT, "llms.txt"), "w") as f:
        f.write(LLMS)
    with open(os.path.join(ROOT, "robots.txt"), "w") as f:
        f.write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n")
    print(f"Built index.html, {len(PROJECTS)} project pages, 404, sitemap and robots")


if __name__ == "__main__":
    main()
