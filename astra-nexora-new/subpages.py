"""Generates the service, product, industry, academy and article sub-pages into public/site."""
import json, re, html as H
from pathlib import Path
import data_services as DS, data_misc as DM, data_services_extra as DX, data_services_detail as DD, images as IM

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
.enq-card{display:grid;grid-template-columns:.9fr 1.1fr;gap:44px;padding:44px;border:1px solid #dbe6fb;border-radius:24px;background:linear-gradient(120deg,#fff,#f0f6ff);box-shadow:0 20px 60px rgba(16,49,100,.08)}
.enq-copy h2{margin:12px 0 14px}.enq-copy p{font-size:15px}.enq-copy ul{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:11px}.enq-copy li{font-size:14px;color:var(--text);font-weight:600;padding-left:26px;position:relative}.enq-copy li:before{content:"✓";position:absolute;left:0;color:var(--blue);font-weight:800}
.enq-form{display:grid;gap:14px}.enq-form .row{display:grid;grid-template-columns:1fr 1fr;gap:14px}.enq-form label{font-size:12px;font-weight:800;color:var(--navy);display:block;margin-bottom:6px}
.enq-form input,.enq-form textarea{width:100%;padding:13px 15px;border:1px solid #cfdcf3;border-radius:11px;font:inherit;font-size:14px;background:#fff;color:var(--text)}.enq-form input:focus,.enq-form textarea:focus{outline:2px solid #075bff40;border-color:var(--blue)}.enq-form textarea{min-height:110px;resize:vertical}
.enq-form .btn{width:100%;padding:16px}.enq-note{font-size:12px;color:var(--body);margin:0}
.float-enq{position:fixed;right:20px;bottom:20px;z-index:9000;background:var(--blue);color:#fff;padding:14px 20px;border-radius:40px;font-size:13px;font-weight:800;box-shadow:0 12px 30px #075bff55;transition:.25s}.float-enq:hover{transform:translateY(-3px)}
.take{background:#f3f8ff;border:1px solid #dbe6fb;border-radius:16px;padding:22px 26px;margin:0 0 30px}.take b{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--blue)}.take ul{margin:12px 0 0;padding-left:20px}.take li{font-size:15px;line-height:1.7;color:#34445f;margin:6px 0}
.detail-grid{display:grid;grid-template-columns:1.25fr .75fr;gap:34px;align-items:start}.detail-list{display:grid;gap:14px}.detail-item{display:grid;grid-template-columns:44px 1fr;gap:16px;padding:20px;border:1px solid var(--line);border-radius:14px;background:#fff}.detail-item i{font-style:normal;font-family:'Space Grotesk';font-weight:700;font-size:20px;color:var(--blue);background:#edf4ff;border-radius:11px;display:grid;place-items:center;height:44px}.detail-item h3{font-size:16px;margin-bottom:5px}.detail-item p{margin:0;font-size:14px;line-height:1.7}
.side-box{padding:24px;border-radius:16px;background:#fff7f3;border:1px solid #f4d9cc}.side-box h3{font-size:16px;margin-bottom:12px}.side-box ul{margin:0;padding-left:18px}.side-box li{font-size:14px;line-height:1.7;color:#6b3a2b;margin:7px 0}
.example{margin-top:18px;padding:22px 24px;border-radius:16px;background:#f3f8ff;border:1px dashed #9db9ee}.example small{display:block;font-size:10px;letter-spacing:1.6px;text-transform:uppercase;font-weight:800;color:var(--blue);margin-bottom:8px}.example p{margin:0;font-size:14px;line-height:1.8;color:#34445f}
@media(max-width:900px){.enq-card{grid-template-columns:1fr;padding:28px 22px}.detail-grid{grid-template-columns:1fr}.enq-form .row{grid-template-columns:1fr}}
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
.hero.hero-plain{padding:56px 0 64px;min-height:0}.hero-plain .hero-copy{max-width:760px}.hero-plain .hero-image{height:360px}@media(max-width:760px){.hero-plain .hero-image{height:240px}}
.article{max-width:760px;margin:auto}.article p{font-size:17px;line-height:1.9;color:#34445f;margin:0 0 22px}.article-hero-img{width:100%;height:380px;object-fit:cover;border-radius:20px;margin:30px 0 38px}
.meta-line{font-size:12px;font-weight:700;color:var(--body);display:flex;gap:16px;flex-wrap:wrap;margin-top:14px}
.status-pill{display:inline-block;font-size:11px;font-weight:800;color:var(--blue);background:#edf4ff;padding:7px 13px;border-radius:30px;margin-bottom:10px}
.note-box{background:#fff8e6;border:1px solid #f1dfa8;color:#6b5513;border-radius:14px;padding:18px 20px;font-size:14px;line-height:1.7;margin-top:28px}
.list-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.list-cards div{padding:18px 20px;border:1px solid var(--line);border-radius:14px;background:#fff;font-size:14px;font-weight:600;color:var(--text)}
@media(max-width:900px){.three,.rel-grid,.steps,.list-cards{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.three,.rel-grid,.steps,.list-cards{grid-template-columns:1fr}.article-hero-img{height:240px}.hero-plain{padding:50px 0 55px}}
.item-link{display:flex;justify-content:space-between;gap:8px;color:inherit;transition:.2s}.item-link em{font-style:normal;color:var(--blue);opacity:0;transform:translateX(-6px);transition:.2s}.item-link:hover{color:var(--blue)}.item-link:hover em{opacity:1;transform:none}
.item-hero-art{width:100%;height:400px;object-fit:cover;border-radius:22px;box-shadow:0 30px 70px rgba(7,40,100,.25)}
.benefit{margin-top:22px;padding:18px 22px;border-radius:14px;background:linear-gradient(120deg,#eef5ff,#fff);border:1px solid #d6e4fb;max-width:560px}.benefit b{display:block;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--blue);margin-bottom:6px}.benefit p{margin:0;font-size:15px;color:var(--text)}
.share{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:30px 0 20px;font-size:13px}.share a{padding:8px 16px;border:1px solid var(--line);border-radius:30px;font-weight:700;color:var(--navy);transition:.2s}.share a:hover{background:var(--blue);color:#fff;border-color:var(--blue)}.author{display:flex;gap:16px;align-items:center;padding:20px;border:1px solid var(--line);border-radius:16px;background:#f8fbff;margin-bottom:24px}.author i{font-style:normal;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#075bff,#0a2a8a);color:#fff;display:grid;place-items:center;font-weight:800;flex:none}.author b{display:block;color:var(--navy)}.author span{font-size:13px;color:var(--body)}
.sib-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.sib{display:flex;gap:12px;align-items:center;padding:14px;border:1px solid var(--line);border-radius:14px;background:#fff;transition:.25s}.sib:hover{border-color:#b8d0f7;transform:translateY(-3px);box-shadow:0 12px 30px #0a2a6012}.sib{justify-content:space-between}.sib em{font-style:normal;color:var(--blue)}.sib img{width:54px;height:54px;border-radius:12px;object-fit:cover;flex:none}.sib span{font-size:13px;font-weight:700;line-height:1.35;color:var(--navy)}
@media(max-width:900px){.sib-grid{grid-template-columns:1fr 1fr!important}}@media(max-width:560px){.sib-grid{grid-template-columns:1fr!important}}
"""
import rich as _R
RICH_CSS = _R.CSS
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
<style>{BASE_CSS}{EXTRA_CSS}{RICH_CSS}</style>{ld}</head><body>
{nav(active)}<main>{body}</main>{FOOTER}{JS}<script src="/site/assets/forms.js" defer></script></body></html>'''

def crumbs(*parts):
    out = ['<a href="/">Home</a>']
    for p in parts: out.append(f'<a href="{p[1]}">{esc(p[0])}</a>' if p[1] else esc(p[0]))
    return '<div class="crumbs">' + "<span>›</span>".join(out) + "</div>"

def enquiry(topic, page, eyebrow="BOOK A CONSULTATION", heading=None, text=None):
    heading = heading or f"Enquire about {topic}"
    text = text or "Tell us a little about your business and what you need. Your message comes straight to our team and we will reply with honest advice."
    return f'''<section class="section enquiry" id="enquiry"><div class="container"><div class="enq-card"><div class="enq-copy"><span class="eyebrow">{esc(eyebrow)}</span><h2>{esc(heading)}</h2><p>{esc(text)}</p>
<ul><li>Your enquiry goes straight to our team</li><li>No obligation, just a conversation</li><li>You will get a reply by email</li></ul></div>
<form class="enq-form" id="enquiryForm" novalidate><input type="hidden" name="page" value="{esc(page)}"><input type="hidden" name="service" value="{esc(topic)}">
<div class="row"><div><label for="eqName">Your name *</label><input id="eqName" name="name" required minlength="2" maxlength="80" autocomplete="name"></div><div><label for="eqEmail">Email *</label><input id="eqEmail" name="email" type="email" required maxlength="160" autocomplete="email"></div></div>
<div><label for="eqPhone">Phone (optional)</label><input id="eqPhone" name="phone" type="tel" maxlength="30" autocomplete="tel"></div>
<div><label for="eqMsg">What would you like help with?</label><textarea id="eqMsg" name="message" maxlength="2000" placeholder="A few lines about your business and what you want to achieve"></textarea></div>
<button class="btn" type="submit">Send enquiry ↗</button><p class="enq-note">We use your details only to reply to this enquiry.</p><div data-form-status role="status"></div></form></div></div></section>
<a class="float-enq" href="#enquiry">Enquire now ↗</a>'''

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

def product_demo(p):
    if p["slug"] == "astra-store":
        import data_store as ST
        cards = "".join(f'<a class="sib" href="/digital-store/{r["slug"]}"><img src="{IM.local(IM.assign(("store", r["slug"]), r["name"] + " " + r["plain"]))}" alt="" loading="lazy" width="54" height="54"><span>{esc(r["name"])}</span></a>' for r in ST.RES[:6])
        return f'''<section class="section" id="demo"><div class="container"><div class="section-head"><span class="eyebrow">Live now</span><h2>Try it today in the Digital Store</h2><p>Astra Store grows out of our Digital Store. You can already download real templates, checklists and planners there, for free.</p></div><div class="sib-grid" style="grid-template-columns:repeat(3,1fr)">{cards}</div><p style="margin-top:22px"><a class="btn" href="/digital-store#browse">Open the Digital Store ↗</a></p></div></section>'''
    sub = {"leadreach": "Add a lead, move it through the stages and watch overdue follow-ups get flagged.", "astra-booking": "Book appointment slots and preview the reminder message a customer would receive."}[p["slug"]]
    return f'''<section class="section" id="demo"><div class="container"><div class="section-head"><span class="eyebrow">Interactive demo</span><h2>Try the idea yourself</h2><p>{sub} This is a simple demonstration of the direction, not the finished product.</p></div><div class="tool-wrap" data-demo="{p["slug"]}"><noscript>The demo needs JavaScript.</noscript></div></div></section>'''

from urllib.parse import quote
def ALL_ARTICLES():
    import data_articles as NA
    return list(DM.ARTICLES) + list(NA.NEW)
CATKEY = {"Artificial Intelligence": "ai", "Digital Marketing": "marketing", "Web & Software": "development", "Automation": "automation", "Business & Growth": "business", "Technology & Innovation": "technology"}
def card_src(a):
    slug, title, cat, mins, img0, paras = a
    return f"https://images.unsplash.com/{img0}?auto=format&fit=crop&w=1000&q=85" if img0 else IM.local(IM.assign(("article", slug), f"{title} {cat}"))
def insight_cards():
    out = []
    for slug, title, cat, mins, img0, paras in ALL_ARTICLES():
        src = card_src((slug, title, cat, mins, img0, paras))
        s = re.split(r"(?<=[.!?]) ", paras[0])[0]
        out.append(f'''   <article class="article-card reveal" data-category="{CATKEY[cat]}" data-name="{esc(title.lower())}">
    <a class="card-cover" href="/insights/{slug}" aria-label="{esc(title)}"></a>
    <div class="article-card-image"><img src="{src}" alt="{esc(title)}" loading="lazy" width="600" height="375"></div>
    <div class="article-content"><span class="article-category">{esc(cat)}</span><h3>{esc(title)}</h3><p>{esc(s)}</p>
     <div class="article-footer"><span class="article-date">{mins} min read</span><a class="article-read" href="/insights/{slug}">Read article ↗</a></div></div>
   </article>''')
    return "\n".join(out)

def item_card(i):
    import data_items as _ITM
    what, benefit = [t.strip() for t in _ITM.ITEMS[i].split("|")]
    return (f'<details class="item-det" id="{slugify(i)}"><summary>{esc(i)}</summary>'
            f'<p><b>In simple words:</b> {esc(what)}</p><p><b>What it does for you:</b> {esc(benefit)}</p>'
            f'<a class="item-ask" href="#enquiry">Ask about this ↗</a></details>')


def generate(out: Path):
    services = json.loads((HERE / "services.json").read_text(encoding="utf-8"))
    assert len(services) == len(DS.S), "services.json and data_services.py are out of step"
    urls = []
    alloc = IM.Alloc()
    by_slug = {}
    for sv, x in zip(DS.S, services):
        sv = dict(sv); sv.update(title=x["title"], label=x["label"], intro=x["intro"], image=x["image"], alt=x["alt"], groups=x["groups"]); by_slug[sv["slug"]] = sv
    for sv in by_slug.values(): alloc.use(re.search(r'photo-[\w-]+', sv['image']).group(0))
    for p in DM.PRODUCTS: alloc.use('photo-' + p['img'].replace('photo-', ''))
    for sv in by_slug.values():
        route = f'/solutions/{sv["slug"]}'; urls.append(route)
        x = DX.X[sv["slug"]]
        groups = "".join(f'<div class="chip-group">{"<div class=group-title><h3>"+esc(g["title"])+"</h3><i></i></div>" if g["title"] else ""}<div class="check-cols">{"".join(item_card(i) for i in g["items"])}</div></div>' for g in sv["groups"])
        do = {"Discover": "You share your goals and context.", "Strategize": "You review and approve the plan.", "Build": "You give feedback along the way.", "Improve": "You tell us what to adjust next."}
        steps = "".join(f'<div class="path-card"><div class="path-number">0{i}</div><h3>{n}</h3><p>{esc(t)}</p><div class="step-do">You: {do[n]}</div></div>' for i, (n, t) in enumerate(DS.STEPS, 1))
        rel = "".join(f'<a class="rel-card" href="/solutions/{r}"><h3>{esc(by_slug[r]["title"])}</h3><p>{esc(by_slug[r]["plain"])}</p><span>Learn more →</span></a>' for r in sv["related"])
        pairs = "".join(f'<div class="pair"><div class="p"><small>The problem</small>{esc(a)}</div><div class="s"><small>How we help</small>{esc(b)}</div></div>' for a, b in x["problems"])
        hero_pid = re.search(r"photo-[\w-]+", sv["image"]).group(0)
        why_img = IM.local(alloc.pick(IM.SERVICE_WHY[sv["slug"]], {hero_pid}))
        dd = DD.D[sv["slug"]]
        appr = "".join(f'<div class="detail-item"><i>{i}</i><div><h3>{esc(a)}</h3><p>{esc(b)}</p></div></div>' for i, (a, b) in enumerate(dd["approach"], 1))
        mist = "".join(f"<li>{esc(m)}</li>" for m in dd["mistakes"])
        glance = [("Best for", sv["for_you"][0].rstrip(".")), ("What we do", sv["plain"].split(",")[0].rstrip(".")), ("How we work", "Four clear steps, shared at every stage"), ("Next step", "A conversation about your business")]
        gl = "".join(f"<div><b>{a}</b><span>{esc(b)}</span></div>" for a, b in glance)
        recv = "".join(f"<div><b>0{i}</b><p>{esc(t)}</p></div>" for i, t in enumerate(sv["get"], 1))
        faqs = sv["faq"] + [f for f in DX.EXTRA_FAQ if f[0] not in [q for q, _ in sv["faq"]]][: max(0, 5 - len(sv["faq"]))]
        body = f'''<section class="hero hero-plain"><div class="container"><div class="hero-grid"><div class="hero-copy">{crumbs(("Solutions","/solutions"),(sv["title"],""))}
<span class="eyebrow">{esc(sv["label"])}</span><h1 style="font-size:clamp(38px,5vw,60px)">{esc(sv["title"])}</h1><p>{esc(sv["intro"])}</p>
<div class="simple-box"><b>In simple words</b><p>{esc(sv["plain"])}</p></div>
<div class="hero-actions"><a class="btn" href="#enquiry">Book a consultation ↗</a><a class="btn btn-light" href="/solutions">All solutions</a></div></div>
<div class="hero-visual"><img class="hero-image" src="{sv["image"]}" alt="{esc(sv["alt"])}"><div class="hero-image-overlay"></div></div></div></div></section>
<section class="glance"><div class="container glance-grid">{gl}</div></section>
<section class="section"><div class="container why-grid"><div><span class="eyebrow">Why it matters</span><h2>Why {esc(sv["short"])} matters for your business</h2><p>{esc(x["why"])}</p>{pairs}</div>
<img class="why-img" src="{why_img}" alt="" loading="lazy"></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">What we can do</span><h2>What this service can include</h2><p>These are the areas we can help with. We agree together which ones fit your business, so you only pay attention to what matters to you.</p></div>{groups}</div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Is this for you?</span><h2>You may need this if…</h2></div>
<div class="three">{"".join(f'<div class="category-card"><div class="category-icon">✓</div><p>{esc(t)}</p></div>' for t in sv["for_you"])}</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">In detail</span><h2>How we approach {esc(sv["short"])}</h2><p>Here is what actually happens when we work on this together.</p></div>
<div class="detail-grid"><div><div class="detail-list">{appr}</div><div class="example"><small>Illustrative example, not a real client</small><p>{esc(dd["example"])}</p></div></div>
<aside class="side-box"><h3>Mistakes we help you avoid</h3><ul>{mist}</ul></aside></div></div></section>
<section class="section path"><div class="container"><div class="section-head"><span class="eyebrow">How it works</span><h2>Four simple steps</h2><p>Every project follows the same clear path, so you always know what is happening and what we need from you.</p></div><div class="path-grid steps">{steps}</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">What you get</span><h2>What you receive</h2></div><div class="recv">{recv}</div></div></section>
{sectors(sv)}{faq(faqs)}
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Related</span><h2>You may also need</h2></div><div class="rel-grid">{rel}</div></div></section>
{enquiry(sv["title"], route)}'''
        ld = {"@context": "https://schema.org", "@type": "Service", "name": sv["title"], "description": sv["plain"], "provider": {"@type": "Organization", "name": "Astra Nexora"}}
        write(out, route, page(sv["title"], sv["plain"], body, "Solutions", route, jsonld=ld))

        # item pages are merged into the category page (expandable cards)
        import data_items as ITM
        for g in ([] if True else sv["groups"]):
            for it in g["items"]:
                islug = slugify(it); iroute = f'/solutions/{sv["slug"]}/{islug}'; urls.append(iroute)
                what, benefit = [s.strip() for s in ITM.ITEMS[it].split("|")]
                pos = [i for gg in sv["groups"] for i in gg["items"]].index(it); allit = [i for gg in sv["groups"] for i in gg["items"]]
                near = [allit[(pos + d) % len(allit)] for d in (1, 2, 3, 4) if allit[(pos + d) % len(allit)] != it][:4]
                sib = "".join(f'<a class="sib" href="/solutions/{sv["slug"]}/{slugify(n)}"><span>{esc(n)}</span><em>→</em></a>' for n in near)
                istp = "".join(f'<div class="path-card"><div class="path-number">0{i}</div><h3>{n}</h3><p>{esc(t)}</p></div>' for i, (n, t) in enumerate(DS.STEPS, 1))
                ifaq = [(f"Do I need to know technical details about {it}?", "No. We explain things in plain language and make the choices with you. You only need to know your business and your goals."),
                        (f"How do I get started with {it}?", "Send an enquiry using the form on this page. We reply by email, ask a few questions and suggest a sensible first step."),
                        ("Is there any obligation in sending an enquiry?", "No. An enquiry is just a conversation. You decide whether to go ahead after you hear our advice.")]
                ibody = f'''<section class="hero hero-plain"><div class="container"><div class="hero-grid"><div class="hero-copy">{crumbs(("Solutions","/solutions"),(sv["title"],f"/solutions/{sv['slug']}"),(it,""))}
<span class="eyebrow">{esc(sv["label"])}</span><h1 style="font-size:clamp(34px,4.6vw,56px)">{esc(it)}</h1>
<div class="simple-box"><b>In simple words</b><p>{esc(what)}</p></div>
<div class="benefit"><b>What it does for you</b><p>{esc(benefit)}</p></div>
<div class="hero-actions"><a class="btn" href="#enquiry">Book a consultation ↗</a><a class="btn btn-light" href="/solutions/{sv["slug"]}">Back to {esc(sv["short"])}</a></div></div>
<div class="hero-visual"><img class="item-hero-art" src="{sv["image"]}" alt="{esc(sv["alt"])}" width="1200" height="800"></div></div></div></section>
<section class="section path"><div class="container"><div class="section-head"><span class="eyebrow">How it works</span><h2>How we would work on {esc(it)}</h2><p>The same four clear steps for every project, so you always know what is happening.</p></div><div class="path-grid steps">{istp}</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Part of {esc(sv["title"])}</span><h2>Related in this service</h2></div><div class="sib-grid">{sib}</div></div></section>
{faq(ifaq)}{enquiry(sv["title"] + " › " + it, iroute, heading="Enquire about " + it)}'''
                write(out, iroute, page(f"{it} | {sv['title']}", what, ibody, "Solutions", iroute, jsonld={"@context": "https://schema.org", "@type": "Service", "name": it, "description": what, "provider": {"@type": "Organization", "name": "Astra Nexora"}}))

    # industries
    for ind in DM.INDUSTRIES:
        route = f'/solutions/industries/{ind["slug"]}'; urls.append(route)
        rel = "".join(f'<a class="rel-card" href="/solutions/{r}"><h3>{esc(by_slug[r]["title"])}</h3><p>{esc(by_slug[r]["plain"])}</p><span>Learn more →</span></a>' for r in ind["services"])
        img = IM.local(alloc.pick(IM.INDUSTRY_KW[ind["slug"]]))
        n = ind["name"].lower()
        steps = [("Listen","We learn about your " + n + " business, your customers and what is not working today."),("Choose","We pick the services from this page that fit your needs and budget."),("Deliver","We build and set things up, sharing progress for your feedback."),("Improve","We review what is working and adjust.")]
        st = "".join(f'<div class="detail-item"><i>{i}</i><div><h3>{a}</h3><p>{esc(b)}</p></div></div>' for i, (a, b) in enumerate(steps, 1))
        fq = [("Do you understand my sector?", f"We start by listening and learning how your {n} business works. We tell you honestly where we can help and where we cannot."),
              ("Where would we begin?", "With a conversation about your goals. Often the first step is improving how customers find and contact you."),
              ("Can you work with the tools I already use?", "In most cases yes. We review what you have and improve or connect it before suggesting anything new."),
              ("Are there rules we must follow in this sector?", "Rules differ by sector and country. We follow the guidance you give us, and recommend you confirm legal or regulatory points with a qualified professional.")]
        body = f'''<section class="hero hero-plain"><div class="container"><div class="hero-grid"><div class="hero-copy">{crumbs(("Solutions","/solutions"),("Industry Solutions","/solutions/industry-solutions"),(ind["name"],""))}
<span class="eyebrow">SOLUTIONS BY INDUSTRY</span><h1 style="font-size:clamp(38px,5vw,60px)">{esc(ind["name"])}</h1><p>{esc(ind["plain"])}</p>
<div class="hero-actions"><a class="btn" href="#enquiry">Book a consultation ↗</a><a class="btn btn-light" href="/solutions/industry-solutions">All sectors</a></div></div>
<div class="hero-visual"><img class="hero-image" src="{img}" alt="{esc(ind["name"])} solutions"><div class="hero-image-overlay"></div></div></div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">What this sector needs</span><h2>Common challenges</h2></div><div class="three">{"".join(f'<div class="category-card"><div class="category-icon">•</div><p>{esc(t)}</p></div>' for t in ind["needs"])}</div></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">How we can help</span><h2>Where we can help</h2></div><div class="list-cards">{"".join(f"<div>{esc(t)}</div>" for t in ind["help"])}</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">How it works</span><h2>A typical path</h2></div><div class="detail-list" style="max-width:820px">{st}</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Services</span><h2>Services we use for this sector</h2></div><div class="rel-grid">{rel}</div></div></section>
{faq(fq)}{enquiry(ind["name"] + " solutions", route, heading="Tell us about your " + n + " business")}'''
        write(out, route, page(ind["name"] + " Solutions", ind["plain"], body, "Solutions", route))

    # products
    for p in DM.PRODUCTS:
        route = f'/products/{p["slug"]}'; urls.append(route)
        who = {"leadreach": ["Small businesses that receive enquiries from many places","Teams that want a simple follow-up routine","Owners who want to see where customers come from"],
               "astra-booking": ["Consultants, tutors, studios and salons","Businesses that want connected, simpler daily workflows","Teams who want to reduce repeated manual work"],
               "astra-store": ["Business owners looking for ready-made templates","Freelancers and creators who want to share resources","Anyone who prefers tidy, reusable tools"]}[p["slug"]]
        import data_product_extra as PX, rich as RH
        X = PX.P[p["slug"]]
        demo_html = product_demo(p)
        feats = "".join(f'<div class="f-card"><div class="n">{i}</div><h3>{esc(t)}</h3><p>{esc(d)}</p><em>{esc(e)}</em></div>' for i, (t, d, e) in enumerate(X["features"], 1))
        how = "".join(f'<div><i>0{i}</i><h3>{esc(t)}</h3><p>{esc(d)}</p></div>' for i, (t, d) in enumerate(X["how"], 1))
        stories = "".join(f'<div class="story"><small>Illustrative example · {esc(a)}</small><h3>{esc(b)}</h3><p>{esc(c)}</p></div>' for a, b, c in X["stories"])
        road = "".join(f'<div><b>{esc(k)}</b><h3 style="font-size:17px;margin:0 0 10px">{esc(t)}</h3><ul>{"".join("<li>"+esc(x)+"</li>" for x in li)}</ul></div>' for k, t, li in X["road"])
        stats = "".join(f"<div><b>{esc(a)}</b><span>{esc(b)}</span></div>" for a, b in X["stats"])
        mk = RH.mock(*X["mock"][:1], X["mock"][1], X["mock"][2])
        body = f'''<link rel="stylesheet" href="/site/assets/tools.css"><section class="p-hero"><div class="container"><div>{crumbs(("Products","/products"),(p["name"],""))}
<span class="status-pill">{esc(p["status"])} · {esc(p["tag"])}</span><h1>{esc(p["name"])}</h1><p>{esc(p["plain"])}</p>
<div class="hero-actions"><a class="btn" href="#demo">{"Open the Digital Store ↓" if p["slug"]=="astra-store" else "Try the demo ↓"}</a><a class="btn btn-light" href="#enquiry">Share your interest ↗</a></div><div class="p-stats">{stats}</div></div>{mk}</div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">The problem</span><h2>Why {esc(p["name"])} exists</h2><p>{esc(p["problem"])}</p></div>
<div class="vs"><div class="no"><h3>Without it</h3><ul>{"".join("<li>"+esc(t)+"</li>" for t in X["no"])}</ul></div><div class="yes"><h3>With {esc(p["name"])}</h3><ul>{"".join("<li>"+esc(t)+"</li>" for t in X["yes"])}</ul></div></div></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">How it works</span><h2>Three simple steps</h2></div><div class="how3">{how}</div></div></section>
{demo_html}
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">What it can do</span><h2>Features, explained simply</h2><p>Each feature below says what it is, then gives a small example of how it would help day to day.</p></div><div class="f-grid">{feats}</div></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">In real life</span><h2>How different businesses could use it</h2><p>These are illustrative examples to help you picture it, not customer stories.</p></div><div class="story-grid">{stories}</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Who it is for</span><h2>Built with these people in mind</h2></div><div class="three">{"".join(f'<div class="category-card"><div class="category-icon">✓</div><p>{esc(w)}</p></div>' for w in who)}</div></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">Roadmap</span><h2>Where it is heading</h2><p>An honest view of the stage we are at. Plans can change as we learn.</p></div><div class="road">{road}</div><div class="note-box"><b>Please note:</b> {esc(p["note"])}</div></div></section>
{faq(X["faq"])}<script src="/site/assets/demos.js" defer></script>{enquiry(p["name"], route, "SHARE YOUR INTEREST", "Interested in " + p["name"] + "?", "Tell us what you would want from it. Your feedback helps shape what we build, and your message comes straight to our team.")}'''
        write(out, route, page(p["name"], p["plain"], body, "Products", route, UNS.format(p["img"], 1200)))

    # academy
    for a in DM.ACADEMY:
        route = f'/academy/{a["slug"]}'; urls.append(route)
        img = IM.local(alloc.pick(IM.ACADEMY_KW[a["slug"]]))
        levels = [("Beginner","Understand the basics and key terms without any prior experience."),("Skill builder","Apply the ideas to real tasks and build confidence."),("Advanced","Plan, measure and improve work independently.")]
        lv = "".join(f'<div class="detail-item"><i>{i}</i><div><h3>{x}</h3><p>{esc(y)}</p></div></div>' for i, (x, y) in enumerate(levels, 1))
        fq = [("When will courses be available?", "Nexora Academy is being developed and content will be introduced step by step. Share what you want to learn so we can prioritise."),
              ("Do I need experience?", "No. The plan includes beginner material for every learning area."),
              ("Will there be certificates?", "Not confirmed yet. We will announce details when learning content is launched.")]
        body = f'''<section class="hero hero-plain"><div class="container"><div class="hero-grid"><div class="hero-copy">{crumbs(("Nexora Academy","/academy"),(a["name"],""))}
<span class="status-pill">Learning area · Content being developed</span><h1 style="font-size:clamp(38px,5vw,60px)">{esc(a["name"])}</h1><p>{esc(a["plain"])}</p>
<div class="hero-actions"><a class="btn" href="#enquiry">Tell us what you want to learn ↗</a><a class="btn btn-light" href="/academy">All learning areas</a></div></div>
<div class="hero-visual"><img class="hero-image" src="{img}" alt="{esc(a["name"])}"><div class="hero-image-overlay"></div></div></div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Planned topics</span><h2>What this area will cover</h2></div><div class="list-cards">{"".join(f"<div>{esc(t)}</div>" for t in a["topics"])}</div></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">Learning path</span><h2>Three planned levels</h2></div><div class="detail-list" style="max-width:820px">{lv}</div><div class="note-box">Nexora Academy is being developed. Courses and guides will be introduced step by step.</div></div></section>
{faq(fq)}{enquiry(a["name"] + " learning", route, "SHAPE THE ACADEMY", "Help shape Nexora Academy", "Which skills would help you or your team most? Send us your thoughts. Your message comes straight to our team.")}'''
        write(out, route, page(a["name"] + " Learning Area", a["plain"], body, "", route))

    # articles
    import data_articles as NA, data_article_extra as AX, rich as RH
    arts = ALL_ARTICLES()
    heroes = {}
    for slug, title, cat, mins, img0, paras in arts:
        heroes[slug] = IM.local(alloc.pick(IM.ARTICLE_KW[slug])) if img0 else IM.local(IM.assign(("article", slug), f"{title} {cat}"))
    for idx, (slug, title, cat, mins, img0, paras) in enumerate(arts):
        route = f'/insights/{slug}'; urls.append(route)
        hero = heroes[slug]
        rel = [a for a in arts if a[0] != slug and a[2] == cat][:3]; rel += [a for a in arts if a[0] != slug and a not in rel][: 3 - len(rel)]
        rel = [a + (heroes[a[0]],) for a in rel]
        prev, nxt = arts[idx - 1], arts[(idx + 1) % len(arts)]
        share = f'<div class="share"><b>Share:</b><a href="https://wa.me/?text={quote(title + " " + SITE + route)}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.linkedin.com/sharing/share-offsite/?url={quote(SITE + route)}" target="_blank" rel="noopener">LinkedIn</a><a href="https://twitter.com/intent/tweet?url={quote(SITE + route)}&text={quote(title)}" target="_blank" rel="noopener">X</a></div>'
        enq = enquiry(title, route, "NEED HELP?", "Want help putting this into practice?", "Tell us about your business. Your message comes straight to our team and we will reply with practical suggestions.")
        body = RH.article_body(slug, title, cat, mins, paras, hero, rel, (prev, nxt), AX.X[slug], faq, share, enq)
        extra_faq = AX.X[slug][3]
        ld = {"@context": "https://schema.org", "@type": "Article", "headline": title, "image": f"{SITE}{hero}", "author": {"@type": "Organization", "name": "Astra Nexora"}, "publisher": {"@type": "Organization", "name": "Astra Nexora"}}
        write(out, route, page(title, paras[0][:155], body, "Insights", route, f"{SITE}{hero}", ld, "article"))
    (out / "_subpage_urls.json").write_text(json.dumps(urls), encoding="utf-8")
    return urls, by_slug
