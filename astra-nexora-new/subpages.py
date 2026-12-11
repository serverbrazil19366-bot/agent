"""Generates the service, product, industry, academy and article sub-pages into public/site."""
import json, re, html as H
from pathlib import Path
import data_services as DS, data_misc as DM, data_services_extra as DX

HERE = Path(__file__).parent
import os
SITE = os.environ.get("SITE_URL", "https://astranexora.com").rstrip("/")
UNS = "https://images.unsplash.com/{}?auto=format&fit=crop&w={}&q=80"
LOGO, LOGO_W = "/site/assets/astra-nexora-full-logo.png", "/site/assets/astra-nexora-white-logo.png"
esc = lambda s: H.escape(s, quote=True)

def slugify(t): return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")

BASE_CSS = re.search(r"<style>(.*?)</style>", (HERE / "source/Products/products.html").read_text(encoding="utf-8"), re.S).group(1)
EXTRA_CSS = """
.section{padding:66px 0}.section-head{margin-bottom:30px}.cta{padding:60px 0}
.glance{background:#fff;border-bottom:1px solid var(--line)}.glance-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:0}.glance-grid div{padding:22px 24px;border-right:1px solid var(--line)}.glance-grid div:last-child{border:0}.glance-grid b{display:block;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:var(--blue);margin-bottom:6px}.glance-grid span{font-size:14px;color:var(--text);font-weight:600;line-height:1.5}
.why-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:start}.why-grid h2{margin:12px 0 16px}.why-grid>div>p{font-size:16px;margin:0 0 24px}
.pair{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-bottom:12px;background:#fff}.pair div{padding:16px 18px;font-size:14px;line-height:1.65}.pair .p{background:#fff5f3;color:#8a3a2a;font-weight:700}.pair .s{color:#34445f}.pair small{display:block;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;font-weight:800;margin-bottom:4px;opacity:.75}
.why-img{width:100%;height:100%;min-height:380px;object-fit:cover;border-radius:20px;position:sticky;top:100px}
.check-cols{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 28px}.check-cols div{font-size:14px;color:var(--text);padding:9px 0 9px 26px;position:relative;border-bottom:1px solid #eef2f8;line-height:1.5}.check-cols div:before{content:"✓";position:absolute;left:0;color:var(--blue);font-weight:800}
.group-title{display:flex;align-items:center;gap:14px;margin:6px 0 14px}.group-title h3{font-size:18px}.group-title i{flex:1;height:1px;background:var(--line)}
.recv{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.recv div{padding:26px;border:1px solid var(--line);border-radius:16px;background:#fff}.recv b{display:block;font-family:'Space Grotesk';font-size:30px;color:var(--cyan);margin-bottom:10px}.recv p{margin:0;font-size:15px;color:var(--text);line-height:1.6}
.step-do{margin-top:14px;padding-top:12px;border-top:1px solid #ffffff20;font-size:12px;color:#8ce8ff}
@media(max-width:900px){.glance-grid{grid-template-columns:1fr 1fr}.glance-grid div{border-bottom:1px solid var(--line)}.why-grid{grid-template-columns:1fr}.why-img{position:static;min-height:260px;height:260px}.check-cols,.recv{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.section{padding:52px 0}.glance-grid,.check-cols,.recv,.pair{grid-template-columns:1fr}.glance-grid div{border-right:0}}

.crumbs{font-size:12px;color:var(--body);margin-bottom:18px}.crumbs a{color:var(--blue);font-weight:700}.crumbs span{margin:0 6px;opacity:.6}
.simple-box{margin-top:24px;padding:20px 22px;border-left:4px solid var(--blue);background:#fff;border-radius:0 14px 14px 0;box-shadow:0 10px 30px #06163210;max-width:560px}
.simple-box b{display:block;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--blue);margin-bottom:6px}.simple-box p{margin:0;font-size:15px;color:var(--text)}
.three{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.three .category-card p{font-size:14px;line-height:1.7}
.chip-group{margin-bottom:26px}.chip-group h3{font-size:17px;margin-bottom:12px}
.chips{display:flex;flex-wrap:wrap;gap:10px}.chips span{font-size:13px;font-weight:600;background:#fff;border:1px solid var(--line);padding:10px 15px;border-radius:30px;color:var(--text)}
.steps{grid-template-columns:repeat(4,1fr)}.get-list{display:grid;gap:14px;max-width:760px}.get-list div{display:flex;gap:12px;font-size:15px;color:var(--text);line-height:1.6}.get-list span{color:var(--blue);font-weight:800}
.rel-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.rel-card{display:block;padding:24px;border:1px solid var(--line);border-radius:16px;background:#fff;transition:.25s}.rel-card:hover{border-color:#b8d0ff;transform:translateY(-4px);box-shadow:0 12px 35px #075bff0d}.rel-card h3{font-size:17px;margin-bottom:8px}.rel-card p{font-size:13px;margin:0 0 10px}.rel-card span{font-size:12px;color:var(--blue);font-weight:800}
.hero-plain{padding:70px 0 80px}.hero-plain .hero-copy{max-width:760px}.hero-plain .hero-image{height:360px}@media(max-width:760px){.hero-plain .hero-image{height:240px}}
.article{max-width:760px;margin:auto}.article p{font-size:17px;line-height:1.9;color:#34445f;margin:0 0 22px}.article-hero-img{width:100%;height:380px;object-fit:cover;border-radius:20px;margin:30px 0 38px}
.meta-line{font-size:12px;font-weight:700;color:var(--body);display:flex;gap:16px;flex-wrap:wrap;margin-top:14px}
.status-pill{display:inline-block;font-size:11px;font-weight:800;color:var(--blue);background:#edf4ff;padding:7px 13px;border-radius:30px;margin-bottom:10px}
.note-box{background:#fff8e6;border:1px solid #f1dfa8;color:#6b5513;border-radius:14px;padding:18px 20px;font-size:14px;line-height:1.7;margin-top:28px}
.list-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.list-cards div{padding:18px 20px;border:1px solid var(--line);border-radius:14px;background:#fff;font-size:14px;font-weight:600;color:var(--text)}
@media(max-width:900px){.three,.rel-grid,.steps,.list-cards{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.three,.rel-grid,.steps,.list-cards{grid-template-columns:1fr}.article-hero-img{height:240px}.hero-plain{padding:50px 0 55px}}
"""
SOL_LINKS = None

def nav(active=""):
    items = [("/", "Home"), ("/solutions", "Solutions"), ("/products", "Products"), ("/marketplace", "Marketplace"), ("/digital-store", "Digital Store"),
             ("/developers", "Developers"), ("/insights", "Insights"), ("/about", "About")]
    a = "".join(f'<a href="{u}"{" class=\"anx-active\" aria-current=\"page\"" if n == active else ""}>{n}</a>' for u, n in items)
    return f'''<header class="anx-header"><div class="anx-nav"><a class="anx-logo" href="/" aria-label="Astra Nexora Home"><img src="{LOGO}" alt="Astra Nexora"></a>
<button class="anx-menu-btn" type="button" aria-label="Toggle navigation" aria-expanded="false">☰</button>
<nav class="anx-links" aria-label="Main navigation">{a}<a class="anx-cta" href="/contact">Let's Talk ↗</a></nav></div></header>'''

FOOTER = f'''<footer class="footer"><div class="container"><div class="footer-grid">
<div class="footer-about"><a class="footer-logo" href="/"><img src="{LOGO_W}" alt="Astra Nexora"></a><p>Bringing digital thinking, creative strategy and emerging technology together to help businesses move forward.</p></div>
<div class="footer-col"><h4>Explore</h4><a href="/">Home</a><a href="/solutions">Solutions</a><a href="/products">Products</a><a href="/marketplace">Marketplace</a><a href="/digital-store">Digital Store</a></div>
<div class="footer-col"><h4>Company</h4><a href="/about">About Us</a><a href="/developers">Developers</a><a href="/insights">Insights</a><a href="/academy">Academy</a><a href="/contact">Contact</a></div>
<div class="footer-col"><h4>Get in Touch</h4><a href="/contact">Start a Conversation ↗</a><a href="https://www.linkedin.com/company/astra-nexora/" target="_blank" rel="noopener">LinkedIn ↗</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div>
</div><div class="footer-bottom"><span>© <span id="year"></span> Astra Nexora. All rights reserved.</span><span>Strategy. Creativity. Technology.</span></div></div></footer>'''

JS = """<script>
(function(){var h=document.querySelector('.anx-header'),b=h.querySelector('.anx-menu-btn'),n=h.querySelector('.anx-links');
b.addEventListener('click',function(){var o=n.classList.toggle('anx-open');b.setAttribute('aria-expanded',String(o));b.textContent=o?'×':'☰'});})();
document.getElementById('year').textContent=new Date().getFullYear();
document.querySelectorAll('.faq-question').forEach(function(q){q.addEventListener('click',function(){q.closest('.faq-item').classList.toggle('open')})});
</script>"""

def page(title, desc, body, active="", path="", image=None, jsonld=None, kind="website"):
    canon = f"{SITE}{path}"
    ld = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ""
    og_img = f'<meta property="og:image" content="{esc(image)}">' if image else ""
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(title)} | Astra Nexora</title><meta name="description" content="{esc(desc)}"><meta name="theme-color" content="#061632">
<link rel="canonical" href="{canon}"><link rel="icon" href="/icon.png">
<meta property="og:title" content="{esc(title)} | Astra Nexora"><meta property="og:description" content="{esc(desc)}"><meta property="og:type" content="{kind}"><meta property="og:url" content="{canon}">{og_img}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{BASE_CSS}{EXTRA_CSS}</style>{ld}</head><body>
{nav(active)}<main>{body}</main>{FOOTER}{JS}</body></html>'''

def crumbs(*parts):
    out = ['<a href="/">Home</a>']
    for p in parts: out.append(f'<a href="{p[1]}">{esc(p[0])}</a>' if p[1] else esc(p[0]))
    return '<div class="crumbs">' + "<span>›</span>".join(out) + "</div>"

def faq(items):
    rows = "".join(f'<div class="faq-item"><button class="faq-question" type="button">{esc(q)}<span>+</span></button><div class="faq-answer"><p>{esc(a)}</p></div></div>' for q, a in items)
    return f'<section class="section faq-section"><div class="container"><div class="section-head"><span class="eyebrow">Common questions</span><h2>Questions people ask</h2></div><div class="faq-list">{rows}</div></div></section>'

def cta(title, text, label="Start a conversation", href="/contact"):
    return f'<section class="cta"><div class="container"><div class="cta-card" style="grid-template-columns:1fr"><div class="cta-content"><span class="eyebrow">LET\'S TALK</span><h2>{esc(title)}</h2><p>{esc(text)}</p><a class="btn" href="{href}">{esc(label)} <span>→</span></a></div></div></div></section>'

def write(out, route, content):
    d = out / route.strip("/"); d.mkdir(parents=True, exist_ok=True); (d / "index.html").write_text(content, encoding="utf-8")

def sectors(sv):
    if sv["slug"] != "industry-solutions": return ""
    cards = "".join(f'<a class="rel-card" href="/solutions/industries/{i["slug"]}"><h3>{esc(i["name"])}</h3><p>{esc(i["plain"])}</p><span>See how we help →</span></a>' for i in DM.INDUSTRIES)
    return f'<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Choose your sector</span><h2>Sectors we focus on</h2></div><div class="rel-grid">{cards}</div></div></section>'

def generate(out: Path):
    services = json.loads((HERE / "services.json").read_text(encoding="utf-8"))
    assert len(services) == len(DS.S), "services.json and data_services.py are out of step"
    urls = []
    by_slug = {}
    for sv, x in zip(DS.S, services):
        sv = dict(sv); sv.update(title=x["title"], label=x["label"], intro=x["intro"], image=x["image"], alt=x["alt"], groups=x["groups"]); by_slug[sv["slug"]] = sv
    for sv in by_slug.values():
        route = f'/solutions/{sv["slug"]}'; urls.append(route)
        x = DX.X[sv["slug"]]
        groups = "".join(f'<div class="chip-group">{"<div class=group-title><h3>"+esc(g["title"])+"</h3><i></i></div>" if g["title"] else ""}<div class="check-cols">{"".join("<div>"+esc(i)+"</div>" for i in g["items"])}</div></div>' for g in sv["groups"])
        do = {"Discover": "You share your goals and context.", "Strategize": "You review and approve the plan.", "Build": "You give feedback along the way.", "Improve": "You tell us what to adjust next."}
        steps = "".join(f'<div class="journey-card"><div class="journey-number">0{i}</div><h3>{n}</h3><p>{esc(t)}</p><div class="step-do">You: {do[n]}</div></div>' for i, (n, t) in enumerate(DS.STEPS, 1))
        rel = "".join(f'<a class="rel-card" href="/solutions/{r}"><h3>{esc(by_slug[r]["title"])}</h3><p>{esc(by_slug[r]["plain"])}</p><span>Learn more →</span></a>' for r in sv["related"])
        pairs = "".join(f'<div class="pair"><div class="p"><small>The problem</small>{esc(a)}</div><div class="s"><small>How we help</small>{esc(b)}</div></div>' for a, b in x["problems"])
        why_img = by_slug[sv["related"][0]]["image"]
        glance = [("Best for", sv["for_you"][0].rstrip(".")), ("What we do", sv["plain"].split(",")[0].rstrip(".")), ("How we work", "Four clear steps, shared at every stage"), ("Next step", "A conversation about your business")]
        gl = "".join(f"<div><b>{a}</b><span>{esc(b)}</span></div>" for a, b in glance)
        recv = "".join(f"<div><b>0{i}</b><p>{esc(t)}</p></div>" for i, t in enumerate(sv["get"], 1))
        faqs = sv["faq"] + [f for f in DX.EXTRA_FAQ if f[0] not in [q for q, _ in sv["faq"]]][: max(0, 5 - len(sv["faq"]))]
        body = f'''<section class="hero hero-plain"><div class="container"><div class="hero-grid"><div class="hero-copy">{crumbs(("Solutions","/solutions"),(sv["title"],""))}
<span class="eyebrow">{esc(sv["label"])}</span><h1 style="font-size:clamp(38px,5vw,60px)">{esc(sv["title"])}</h1><p>{esc(sv["intro"])}</p>
<div class="simple-box"><b>In simple words</b><p>{esc(sv["plain"])}</p></div>
<div class="hero-actions"><a class="btn" href="/contact?service={esc(sv["slug"])}">Talk to us about this ↗</a><a class="btn btn-light" href="/solutions">All solutions</a></div></div>
<div class="hero-visual"><img class="hero-image" src="{sv["image"]}" alt="{esc(sv["alt"])}"><div class="hero-image-overlay"></div></div></div></div></section>
<section class="glance"><div class="container glance-grid">{gl}</div></section>
<section class="section"><div class="container why-grid"><div><span class="eyebrow">Why it matters</span><h2>Why {esc(sv["short"])} matters for your business</h2><p>{esc(x["why"])}</p>{pairs}</div>
<img class="why-img" src="{why_img}" alt="" loading="lazy"></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">What we can do</span><h2>What this service can include</h2><p>These are the areas we can help with. We agree together which ones fit your business, so you only pay attention to what matters to you.</p></div>{groups}</div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Is this for you?</span><h2>You may need this if…</h2></div>
<div class="three">{"".join(f'<div class="category-card"><div class="category-icon">✓</div><p>{esc(t)}</p></div>' for t in sv["for_you"])}</div></div></section>
<section class="section journey"><div class="container"><div class="section-head"><span class="eyebrow">How it works</span><h2>Four simple steps</h2><p>Every project follows the same clear path, so you always know what is happening and what we need from you.</p></div><div class="journey-grid steps">{steps}</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">What you get</span><h2>What you receive</h2></div><div class="recv">{recv}</div></div></section>
{sectors(sv)}{faq(faqs)}
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Related</span><h2>You may also need</h2></div><div class="rel-grid">{rel}</div></div></section>
{cta("Ready to talk about "+sv["short"]+"?", "Tell us about your business and what you want to achieve. We will reply with honest advice on how we can help.", "Talk to us about this", "/contact?service="+sv["slug"])}'''
        ld = {"@context": "https://schema.org", "@type": "Service", "name": sv["title"], "description": sv["plain"], "provider": {"@type": "Organization", "name": "Astra Nexora"}}
        write(out, route, page(sv["title"], sv["plain"], body, "Solutions", route, jsonld=ld))

    # industries
    for ind in DM.INDUSTRIES:
        route = f'/solutions/industries/{ind["slug"]}'; urls.append(route)
        rel = "".join(f'<a class="rel-card" href="/solutions/{r}"><h3>{esc(by_slug[r]["title"])}</h3><p>{esc(by_slug[r]["plain"])}</p><span>Learn more →</span></a>' for r in ind["services"])
        body = f'''<section class="hero hero-plain"><div class="container"><div class="hero-copy">{crumbs(("Solutions","/solutions"),("Industry Solutions","/solutions/industry-solutions"),(ind["name"],""))}
<span class="eyebrow">SOLUTIONS BY INDUSTRY</span><h1 style="font-size:clamp(38px,5vw,60px)">{esc(ind["name"])}</h1><p>{esc(ind["plain"])}</p>
<div class="hero-actions"><a class="btn" href="/contact?service=industry-solutions">Talk to us ↗</a></div></div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">What this sector needs</span><h2>Common challenges</h2></div><div class="three">{"".join(f'<div class="category-card"><div class="category-icon">•</div><p>{esc(t)}</p></div>' for t in ind["needs"])}</div></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">How we can help</span><h2>Where we can help</h2></div><div class="list-cards">{"".join(f"<div>{esc(t)}</div>" for t in ind["help"])}</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Services</span><h2>Services we use for this sector</h2></div><div class="rel-grid">{rel}</div></div></section>
{cta("Tell us about your "+ind["name"].lower()+" business","Every business is different. Share what you need and we will give honest advice.","Talk to us","/contact?service=industry-solutions")}'''
        write(out, route, page(ind["name"] + " Solutions", ind["plain"], body, "Solutions", route))

    # products
    for p in DM.PRODUCTS:
        route = f'/products/{p["slug"]}'; urls.append(route)
        body = f'''<section class="hero hero-plain"><div class="container"><div class="hero-copy">{crumbs(("Products","/products"),(p["name"],""))}
<span class="status-pill">{esc(p["status"])} · {esc(p["tag"])}</span><h1 style="font-size:clamp(38px,5vw,60px)">{esc(p["name"])}</h1><p>{esc(p["plain"])}</p>
<div class="hero-actions"><a class="btn" href="/contact">Share your interest ↗</a><a class="btn btn-light" href="/products">All products</a></div></div></div></section>
<section class="section"><div class="container"><div class="intro"><div><span class="eyebrow">The problem</span><h2>Why this exists</h2><p>{esc(p["problem"])}</p></div>
<img class="intro-image" src="{UNS.format(p["img"],1100)}" alt="{esc(p["name"])}" loading="lazy"></div></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">Direction</span><h2>What we are exploring</h2></div><div class="list-cards">{"".join(f"<div>{esc(t)}</div>" for t in p["ideas"])}</div><div class="note-box"><b>Please note:</b> {esc(p["note"])}</div></div></section>
{cta("Interested in "+p["name"]+"?","Tell us what you would want from it. Your feedback helps shape what we build.","Share your interest","/contact")}'''
        write(out, route, page(p["name"], p["plain"], body, "Products", route, UNS.format(p["img"], 1200)))

    # academy
    for a in DM.ACADEMY:
        route = f'/academy/{a["slug"]}'; urls.append(route)
        body = f'''<section class="hero hero-plain"><div class="container"><div class="hero-copy">{crumbs(("Nexora Academy","/academy"),(a["name"],""))}
<span class="status-pill">Learning area · Content being developed</span><h1 style="font-size:clamp(38px,5vw,60px)">{esc(a["name"])}</h1><p>{esc(a["plain"])}</p>
<div class="hero-actions"><a class="btn" href="/contact">Tell us what you want to learn ↗</a><a class="btn btn-light" href="/academy">All learning areas</a></div></div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Planned topics</span><h2>What this area will cover</h2></div><div class="list-cards">{"".join(f"<div>{esc(t)}</div>" for t in a["topics"])}</div>
<div class="note-box">Nexora Academy is being developed. Courses and guides will be introduced step by step. Tell us what you would like to learn and we will take it into account.</div></div></section>
{cta("Help shape Nexora Academy","Which skills would help you or your team most? Send us your thoughts.","Share your ideas","/contact")}'''
        write(out, route, page(a["name"] + " Learning Area", a["plain"], body, "", route))

    # articles
    for slug, title, cat, mins, img, paras in DM.ARTICLES:
        route = f'/insights/{slug}'; urls.append(route)
        body = f'''<section class="hero hero-plain"><div class="container"><div class="hero-copy">{crumbs(("Insights","/insights"),(cat,""))}
<span class="eyebrow">{esc(cat)}</span><h1 style="font-size:clamp(34px,4.6vw,54px)">{esc(title)}</h1><div class="meta-line"><span>{mins} min read</span><span>By Astra Nexora</span></div></div></div></section>
<section class="section"><div class="container"><article class="article"><img class="article-hero-img" src="{UNS.format(img,1400)}" alt="{esc(title)}">
{"".join(f"<p>{esc(t)}</p>" for t in paras)}<p style="font-size:14px;color:var(--body)">This article is general information for learning purposes and is not professional, legal or financial advice.</p>
<a class="btn btn-light" href="/insights">← All articles</a></article></div></section>
{cta("Want help putting this into practice?","Talk to us about your business. We will give honest, practical suggestions.","Start a conversation","/contact")}'''
        ld = {"@context": "https://schema.org", "@type": "Article", "headline": title, "image": UNS.format(img, 1400), "author": {"@type": "Organization", "name": "Astra Nexora"}, "publisher": {"@type": "Organization", "name": "Astra Nexora"}}
        write(out, route, page(title, paras[0][:155], body, "Insights", route, UNS.format(img, 1200), ld, "article"))
    (out / "_subpage_urls.json").write_text(json.dumps(urls), encoding="utf-8")
    return urls, by_slug
