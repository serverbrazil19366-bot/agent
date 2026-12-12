"""Richer layouts for Insights articles, Products and Marketplace tool pages."""
import re
from html import escape as esc
from urllib.parse import quote

CSS = """
/* ---------- article ---------- */
.rp{position:fixed;left:0;top:0;height:3px;width:0;background:linear-gradient(90deg,#075bff,#08b9ef);z-index:10000;transition:width .08s linear}
.a-hero{position:relative;color:#fff;background:#061632;overflow:hidden}
.a-hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.42}
.a-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#061632aa,#061632f2)}
.a-hero .container{position:relative;z-index:2;padding:72px 24px 64px;max-width:980px}
.a-hero .crumbs,.a-hero .crumbs a{color:#bcd3ff}.a-hero .crumbs span{opacity:.5}
.a-chip{display:inline-block;background:#ffffff1c;border:1px solid #ffffff40;padding:7px 14px;border-radius:30px;font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:18px}
.a-hero h1{color:#fff;font-size:clamp(32px,4.8vw,56px);line-height:1.1;margin:0 0 22px}
.a-meta{display:flex;gap:18px;flex-wrap:wrap;align-items:center;font-size:13px;font-weight:600;color:#cfe0ff}
.a-meta .av{width:34px;height:34px;border-radius:50%;background:var(--blue);display:grid;place-items:center;font-size:12px;font-weight:800;color:#fff}
.a-wrap{display:grid;grid-template-columns:230px minmax(0,720px);gap:56px;justify-content:center;padding:54px 24px 30px;max-width:1100px;margin:auto}
.a-toc{position:sticky;top:96px;align-self:start;font-size:13px}
.a-toc b{display:block;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--blue);margin-bottom:14px}
.a-toc a{display:block;padding:9px 0 9px 14px;border-left:2px solid var(--line);color:var(--body);font-weight:600;line-height:1.4;transition:.2s}
.a-toc a:hover,.a-toc a.on{color:var(--blue);border-left-color:var(--blue)}
.a-body .lead{font-size:20px;line-height:1.75;color:var(--text);font-weight:500;margin:0 0 28px}
.a-body .take{margin:0 0 40px}
.a-body h2{font-size:clamp(24px,3vw,32px);line-height:1.2;margin:46px 0 16px;display:flex;gap:14px;align-items:baseline;scroll-margin-top:96px}
.a-body h2 i{font-style:normal;font-family:'Space Grotesk';font-size:15px;color:#fff;background:linear-gradient(135deg,#075bff,#08b9ef);min-width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex:none;transform:translateY(-3px)}
.a-body p{font-size:17px;line-height:1.9;color:#34445f;margin:0 0 20px}
.a-quote{margin:34px 0;padding:26px 30px;border-radius:18px;background:linear-gradient(120deg,#061632,#0b2c6b);color:#fff;font-family:'Space Grotesk';font-size:22px;line-height:1.5;position:relative}
.a-quote:before{content:"“";position:absolute;top:-8px;left:18px;font-size:80px;color:#08b9ef;line-height:1}
.a-quote span{display:block;margin-top:10px;font-family:'DM Sans';font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#8fb6ff;font-weight:700}
.a-steps{margin:42px 0;padding:30px;border-radius:20px;background:#f5f9ff;border:1px solid #dbe6fb}
.a-steps h3{font-size:22px;margin:0 0 6px}.a-steps>p{font-size:14px;margin:0 0 18px}
.a-steps ol{list-style:none;counter-reset:s;margin:0;padding:0;display:grid;gap:10px}
.a-steps li{counter-increment:s;display:grid;grid-template-columns:36px 1fr;gap:14px;align-items:start;background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 16px;font-size:15px;line-height:1.6;color:var(--text);cursor:pointer;transition:.2s}
.a-steps li:before{content:counter(s);width:36px;height:36px;border-radius:50%;background:#e8f0ff;color:var(--blue);display:grid;place-items:center;font-weight:800;font-family:'Space Grotesk'}
.a-steps li.done{opacity:.55;text-decoration:line-through}.a-steps li.done:before{content:"✓";background:#18b26b;color:#fff}
.a-warn{margin:34px 0;padding:24px 28px;border-radius:18px;background:#fff7f3;border:1px solid #f4d9cc}
.a-warn h3{font-size:18px;margin:0 0 12px;color:#8a3a2a}.a-warn ul{margin:0;padding:0;list-style:none;display:grid;gap:9px}
.a-warn li{padding-left:28px;position:relative;font-size:15px;color:#6b3a2b;line-height:1.6}.a-warn li:before{content:"!";position:absolute;left:0;top:2px;width:19px;height:19px;border-radius:50%;background:#e8643c;color:#fff;font-size:12px;font-weight:800;display:grid;place-items:center}
.a-after{max-width:720px;margin:0 auto;padding:0 24px}
.a-nav{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:34px 0 0}
.a-nav a{display:block;padding:20px 22px;border:1px solid var(--line);border-radius:16px;background:#fff;transition:.25s}.a-nav a:hover{border-color:#b8d0ff;transform:translateY(-3px);box-shadow:0 14px 34px #0a2a6012}
.a-nav small{display:block;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--blue);font-weight:800;margin-bottom:6px}.a-nav span{font-weight:700;color:var(--navy);font-size:15px;line-height:1.4}.a-nav .nx{text-align:right}
.ar-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.ar{display:block;background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;transition:.3s}.ar:hover{transform:translateY(-6px);box-shadow:0 22px 50px #0a2a6018;border-color:#b8d0ff}
.ar img{width:100%;height:170px;object-fit:cover;display:block}.ar div{padding:18px 20px 22px}.ar small{font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:var(--blue)}.ar h3{font-size:17px;line-height:1.35;margin:8px 0 10px}.ar span{font-size:12px;color:var(--body);font-weight:600}
@media(max-width:900px){.a-wrap{grid-template-columns:1fr;gap:0}.a-toc{display:none}.ar-grid{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.ar-grid,.a-nav{grid-template-columns:1fr}.a-hero .container{padding:54px 20px 46px}.a-body .lead{font-size:18px}.a-nav .nx{text-align:left}}
/* ---------- product ---------- */
.p-hero{background:linear-gradient(135deg,#061632,#0b2c6b 60%,#0a4fb8);color:#fff;padding:64px 0 70px;position:relative;overflow:hidden}
.p-hero:before{content:"";position:absolute;width:520px;height:520px;right:-120px;top:-160px;border-radius:50%;background:radial-gradient(circle,#08b9ef55,transparent 70%)}
.p-hero .container{position:relative;display:grid;grid-template-columns:1.05fr .95fr;gap:48px;align-items:center}
.p-hero .crumbs,.p-hero .crumbs a{color:#bcd3ff}.p-hero h1{color:#fff;font-size:clamp(40px,5.4vw,66px);margin:6px 0 14px}.p-hero p{color:#cfe0ff;font-size:18px;line-height:1.7;margin:0 0 26px;max-width:540px}
.p-hero .status-pill{background:#ffffff1c;color:#fff;border:1px solid #ffffff40}
.p-hero .btn-light{background:#ffffff14;color:#fff;border-color:#ffffff50}
.p-stats{display:flex;gap:30px;margin-top:30px;flex-wrap:wrap}.p-stats div b{display:block;font-family:'Space Grotesk';font-size:26px;color:#fff}.p-stats div span{font-size:12px;color:#9fc0f5;letter-spacing:.5px}
.mock{background:#fff;border-radius:18px;box-shadow:0 40px 90px #00000055;overflow:hidden;color:var(--text);transform:perspective(1200px) rotateY(-6deg) rotateX(2deg)}
.mock-bar{display:flex;gap:7px;align-items:center;padding:12px 16px;background:#f1f5fb;border-bottom:1px solid var(--line)}.mock-bar i{width:10px;height:10px;border-radius:50%;background:#d3dcea}.mock-bar b{margin-left:10px;font-size:12px;color:var(--body);font-weight:700}
.mock-body{padding:16px;display:grid;gap:10px}.mock-row{display:flex;align-items:center;gap:12px;padding:11px 13px;border:1px solid var(--line);border-radius:11px;font-size:13px}
.mock-row .dot{width:9px;height:9px;border-radius:50%;background:#18b26b;flex:none}.mock-row .dot.o{background:#f5a623}.mock-row .dot.b{background:var(--blue)}.mock-row span{margin-left:auto;font-size:11px;font-weight:800;color:var(--blue);background:#edf4ff;padding:4px 10px;border-radius:20px;white-space:nowrap}
.mock-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.mock-kpis div{background:#f5f9ff;border-radius:11px;padding:12px;text-align:center}.mock-kpis b{display:block;font-family:'Space Grotesk';font-size:20px;color:var(--navy)}.mock-kpis small{font-size:10px;color:var(--body);letter-spacing:.5px}
.f-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.f-card{padding:28px;border:1px solid var(--line);border-radius:20px;background:#fff;transition:.3s;position:relative;overflow:hidden}.f-card:hover{transform:translateY(-6px);box-shadow:0 24px 54px #0a2a6016;border-color:#b8d0ff}
.f-card .n{width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,#075bff,#08b9ef);color:#fff;display:grid;place-items:center;font-family:'Space Grotesk';font-weight:700;margin-bottom:16px}
.f-card h3{font-size:19px;margin:0 0 8px}.f-card p{font-size:14.5px;line-height:1.7;margin:0}
.f-card em{display:block;margin-top:14px;padding-top:12px;border-top:1px dashed #cfdcf3;font-style:normal;font-size:13px;color:var(--blue);font-weight:600;line-height:1.55}
.vs{display:grid;grid-template-columns:1fr 1fr;gap:0;border-radius:20px;overflow:hidden;border:1px solid var(--line)}
.vs>div{padding:30px}.vs h3{font-size:18px;margin:0 0 16px}.vs ul{margin:0;padding:0;list-style:none;display:grid;gap:12px}.vs li{padding-left:28px;position:relative;font-size:15px;line-height:1.6}
.vs .no{background:#fff7f3}.vs .no li{color:#6b3a2b}.vs .no li:before{content:"✕";position:absolute;left:0;color:#e8643c;font-weight:800}
.vs .yes{background:#f0f8ff}.vs .yes li{color:#17406b}.vs .yes li:before{content:"✓";position:absolute;left:0;color:#18b26b;font-weight:800}
.story-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.story{padding:28px;border-radius:20px;background:#fff;border:1px solid var(--line)}.story small{display:block;font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:var(--blue);font-weight:800;margin-bottom:10px}.story h3{font-size:18px;margin:0 0 10px}.story p{font-size:14.5px;line-height:1.75;margin:0}
.road{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;position:relative}.road>div{padding:26px;border-radius:20px;border:1px solid var(--line);background:#fff;position:relative}.road>div:first-child{border-color:#a9c6ff;background:linear-gradient(160deg,#eef5ff,#fff)}
.road b{display:inline-block;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:800;padding:6px 12px;border-radius:30px;background:#e8f0ff;color:var(--blue);margin-bottom:14px}.road ul{margin:0;padding-left:18px}.road li{font-size:14.5px;line-height:1.7;margin:6px 0;color:#34445f}
.how3{display:grid;grid-template-columns:repeat(3,1fr);gap:0;counter-reset:h}.how3>div{padding:8px 26px;border-left:2px solid var(--line);position:relative}.how3>div:first-child{border:0;padding-left:0}.how3 i{font-style:normal;font-family:'Space Grotesk';font-size:44px;font-weight:700;color:#d7e5ff;display:block;line-height:1}.how3 h3{font-size:19px;margin:6px 0 8px}.how3 p{font-size:14.5px;line-height:1.7;margin:0}
@media(max-width:900px){.p-hero .container{grid-template-columns:1fr}.mock{transform:none}.f-grid,.story-grid,.road{grid-template-columns:1fr 1fr}.vs{grid-template-columns:1fr}.how3{grid-template-columns:1fr}.how3>div{border-left:0;border-top:2px solid var(--line);padding:18px 0}.how3>div:first-child{border-top:0}}
@media(max-width:600px){.f-grid,.story-grid,.road{grid-template-columns:1fr}}
/* ---------- marketplace / tool extras ---------- */
.sib img+span{margin-right:auto}
.m-hero2{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.m-step{padding:26px;border:1px solid var(--line);border-radius:18px;background:#fff;position:relative}.m-step b{font-family:'Space Grotesk';font-size:34px;color:#cfe0ff;display:block;line-height:1}.m-step h3{font-size:17px;margin:10px 0 6px}.m-step p{font-size:14px;line-height:1.65;margin:0}
.m-why{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.m-why div{padding:26px;border-radius:18px;background:linear-gradient(160deg,#f3f8ff,#fff);border:1px solid #dbe6fb}.m-why h3{font-size:18px;margin:0 0 8px}.m-why p{font-size:14.5px;line-height:1.7;margin:0}
.eg{margin:0;padding:24px 28px;border-radius:18px;background:#f3f8ff;border:1px dashed #9db9ee}.eg small{display:block;font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:var(--blue);font-weight:800;margin-bottom:8px}.eg p{margin:0;font-size:15.5px;line-height:1.8;color:#25364f}
.tips{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.tips div{padding:22px;border:1px solid var(--line);border-radius:16px;background:#fff;font-size:14.5px;line-height:1.7}.tips b{display:block;color:var(--blue);font-size:12px;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:6px}
.privacy-strip{display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:18px 22px;border-radius:14px;background:#effaf4;border:1px solid #bfe8d2;color:#1d5a3c;font-size:14px;font-weight:600}
@media(max-width:900px){.m-hero2,.m-why,.tips{grid-template-columns:1fr 1fr}}@media(max-width:600px){.m-hero2,.m-why,.tips{grid-template-columns:1fr}}
"""

PROGRESS_JS = """<script>
(function(){var bar=document.querySelector('.rp');if(!bar)return;
var heads=[].slice.call(document.querySelectorAll('.a-body h2[id]')),links=[].slice.call(document.querySelectorAll('.a-toc a'));
function on(){var d=document.documentElement,max=d.scrollHeight-innerHeight;bar.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%';
var cur=0;heads.forEach(function(h,i){if(h.getBoundingClientRect().top<140)cur=i});links.forEach(function(a,i){a.classList.toggle('on',i===cur)})}
addEventListener('scroll',on,{passive:true});on();
document.querySelectorAll('.a-steps li').forEach(function(li){li.addEventListener('click',function(){li.classList.toggle('done')})});})();
</script>"""


def article_body(slug, title, cat, mins, paras, hero, rel, nav, extra, faq_fn, share, enquiry_html, today="2026"):
    heads, steps, mistakes, faqs = extra
    heads = list(heads)[:len(paras)]
    first_sentences = [re.split(r"(?<=[.!?]) ", p)[0] for p in paras]
    toc = "".join(f'<a href="#s{i}">{esc(h)}</a>' for i, h in enumerate(heads, 1))
    take = "".join(f"<li>{esc(t)}</li>" for t in first_sentences[:4])
    secs = []
    for i, (h, p) in enumerate(zip(heads, paras), 1):
        if i == 1:
            secs.append(f'<h2 id="s{i}"><i>{i}</i>{esc(h)}</h2><p class="lead">{esc(p)}</p>')
        else:
            secs.append(f'<h2 id="s{i}"><i>{i}</i>{esc(h)}</h2><p>{esc(p)}</p>')
        if i == 2:
            q = first_sentences[1] if len(first_sentences) > 1 else first_sentences[0]
            secs.append(f'<blockquote class="a-quote">{esc(q)}<span>Worth remembering</span></blockquote>')
        if i == 3 and len(paras) > 3:
            secs.append(steps_html(steps))
    if len(paras) <= 3: secs.append(steps_html(steps))
    sec_html = "".join(secs)
    warn = "".join(f"<li>{esc(m)}</li>" for m in mistakes)
    relh = "".join(f'<a class="ar" href="/insights/{a[0]}"><img src="{a[6]}" alt="" loading="lazy" width="400" height="170"><div><small>{esc(a[2])}</small><h3>{esc(a[1])}</h3><span>{a[3]} min read</span></div></a>' for a in rel)
    prev, nxt = nav
    navh = f'<div class="a-nav"><a href="/insights/{prev[0]}"><small>← Previous</small><span>{esc(prev[1])}</span></a><a class="nx" href="/insights/{nxt[0]}"><small>Next →</small><span>{esc(nxt[1])}</span></a></div>'
    return f'''<div class="rp"></div>
<section class="a-hero"><img src="{hero}" alt="" width="1400" height="700" fetchpriority="high"><div class="container"><div class="crumbs"><a href="/">Home</a><span>›</span><a href="/insights">Insights</a><span>›</span>{esc(cat)}</div>
<span class="a-chip">{esc(cat)}</span><h1>{esc(title)}</h1><div class="a-meta"><div class="av">AN</div><span>Astra Nexora Editorial Team</span><span>· {mins} min read</span><span>· Practical guide</span></div></div></section>
<div class="a-wrap"><aside class="a-toc"><b>In this article</b>{toc}</aside>
<article class="a-body"><div class="take"><b>Key takeaways</b><ul>{take}</ul></div>{sec_html}
<div class="a-warn"><h3>Common mistakes to avoid</h3><ul>{warn}</ul></div>
<p style="font-size:14px;color:var(--body)">This article is general information for learning purposes and is not professional, legal or financial advice.</p></article></div>
<div class="a-after">{share}<div class="author"><i>AN</i><div><b>Astra Nexora Editorial Team</b><span>Practical, plain-language guides on digital growth, websites, automation and AI.</span></div></div>{navh}</div>
{faq_fn(faqs)}
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">Keep reading</span><h2>More from Insights</h2></div><div class="ar-grid">{relh}</div></div></section>
{enquiry_html}{PROGRESS_JS}'''


def steps_html(steps):
    li = "".join(f"<li>{esc(s)}</li>" for s in steps)
    return f'<div class="a-steps"><h3>Your action checklist</h3><p>Tap a step to tick it off as you go.</p><ol>{li}</ol></div>'


def mock(name, rows, kpis):
    r = "".join(f'<div class="mock-row"><i class="dot {c}"></i>{esc(t)}<span>{esc(s)}</span></div>' for t, s, c in rows)
    k = "".join(f"<div><b>{esc(a)}</b><small>{esc(b)}</small></div>" for a, b in kpis)
    return f'<div class="mock"><div class="mock-bar"><i></i><i></i><i></i><b>{esc(name)} · concept preview</b></div><div class="mock-body"><div class="mock-kpis">{k}</div>{r}</div></div>'


# ---------- overview page extras ----------
FAQ_JS = """<script>document.querySelectorAll('.xfaq .faq-question').forEach(function(q){q.addEventListener('click',function(){q.closest('.faq-item').classList.toggle('open')})});</script>"""

def _faq(items):
    rows = "".join(f'<div class="faq-item"><button class="faq-question" type="button">{esc(q)}<span>+</span></button><div class="faq-answer"><p>{esc(a)}</p></div></div>' for q, a in items)
    return f'<div class="xfaq faq-list">{rows}</div>'

def _sec(eyebrow, h2, sub, inner, cls=""):
    return f'<section class="section {cls}"><div class="container"><div class="section-head"><span class="eyebrow">{esc(eyebrow)}</span><h2>{esc(h2)}</h2>{"<p>"+esc(sub)+"</p>" if sub else ""}</div>{inner}</div></section>'


def community(sec):
    empty = '<div class="cl-empty"><h3>Be the first to list here</h3><p>This space is for products, tools and resources from independent creators. Every seller and listing is reviewed by our team before it goes live, so visitors can trust what they find.</p><div class="row"><a class="btn" href="/sell">Apply to sell ↗</a><a class="btn btn-light" href="/register">Create a free account</a></div></div>'
    return _sec("From the community", "Listings from independent creators", "Approved by our team before they appear.", f'<div data-community="{sec}">{empty}</div>')

def marketplace_extra():
    steps = [("Choose a tool","Browse by category or search. Every tool says in one line what it does."),("Read how it helps","Each page explains when to use it, with a worked example."),("Use it instantly","It runs in your browser. No sign-up, no install, nothing to pay."),("Ask for more","Want it branded or built into your site? Send an enquiry from any tool page.")]
    s = "".join(f'<div class="m-step"><b>0{i}</b><h3>{esc(a)}</h3><p>{esc(b)}</p></div>' for i, (a, b) in enumerate(steps, 1))
    why = [("Free and honest","Our tools are free to use. We explain what each does and what it cannot do."),("Private by design","Your text, numbers and files are processed inside your browser and are not uploaded."),("Made for real jobs","Each tool solves a task small businesses actually have: invoices, tracking links, QR codes, reminders.")]
    w = "".join(f"<div><h3>{esc(a)}</h3><p>{esc(b)}</p></div>" for a, b in why)
    faq = [("Do I need an account?","No. Open a tool and use it."),("Are the tools really free?","Yes. They are free to use. We may offer paid custom versions for your business if you ask."),("Is my data uploaded anywhere?","No. Everything runs on your device. Closing the page clears it."),("Can I list my own tool or product here?","The marketplace will accept third-party listings after a review process. Use the contact form to register your interest."),("What if the tool I need is missing?","Tell us. Many of these tools started as requests.")]
    return (community("marketplace") + _sec("How it works", "From problem to answer in four steps", "", f'<div class="m-hero2">{s}</div>') +
            _sec("Why use these tools", "Simple, private and free", "", f'<div class="m-why">{w}</div>', "featured") +
            _sec("Questions", "Marketplace questions answered", "", _faq(faq)) + FAQ_JS)

def products_extra():
    items = [("Concept","The idea is shared early. You can try a demo and tell us what you would want."),("In development","We are building and testing with a small group. Features may change."),("Planned","We are preparing the groundwork. Parts of it may already be useful today."),("Live","Ready to use. Nothing here is live as a paid product yet.")]
    s = "".join(f'<div class="m-step"><b>0{i}</b><h3>{esc(a)}</h3><p>{esc(b)}</p></div>' for i, (a, b) in enumerate(items, 1))
    why = [("Built from real problems","Each product starts with a task small businesses struggle with, such as missed follow-ups or empty appointment slots."),("Shaped by you","We share ideas early and let your feedback decide what gets built first."),("Honest about the stage","We tell you what is a concept, what is in development and what you can try today.")]
    w = "".join(f"<div><h3>{esc(a)}</h3><p>{esc(b)}</p></div>" for a, b in why)
    faq = [("Can I use these products today?","You can try interactive demos of LeadReach and Astra Booking, and download real resources from the Digital Store, which grows into Astra Store."),("How do I influence what you build?","Use the interest form on each product page. We read every message."),("Will prices be announced?","Yes, before anything is sold. Nothing is for sale today."),("Can you build something custom for me?","Yes. See our Solutions for software and automation work, or send an enquiry.")]
    return (_sec("How we describe our products", "Four stages, always stated clearly", "", f'<div class="m-hero2">{s}</div>') +
            _sec("Our approach", "Why we build this way", "", f'<div class="m-why">{w}</div>', "featured") +
            _sec("Questions", "Products questions answered", "", _faq(faq)) + FAQ_JS)

def insights_start(cards):
    """cards: list of (slug,title,cat,mins,img_src)"""
    h = "".join(f'<a class="ar" href="/insights/{s}"><img src="{im}" alt="" loading="lazy" width="400" height="170"><div><small>{esc(c)}</small><h3>{esc(t)}</h3><span>{m} min read</span></div></a>' for s, t, c, m, im in cards)
    return _sec("Start here", "Three guides if you are new", "Plain-language, practical and short. Each one ends with a checklist you can use today.", f'<div class="ar-grid">{h}</div>')

def store_extra():
    steps = [("Browse","Look through resources by what you want to do: marketing, finance, operations, creative."),("Read what is inside","Every page lists what you get, who it suits and how to use it."),("Download","One click. Files open in Excel, Google Sheets, Word or any PDF reader."),("Make it yours","Edit the file, add your logo and details, and start using it.")]
    s = "".join(f'<div class="m-step"><b>0{i}</b><h3>{esc(a)}</h3><p>{esc(b)}</p></div>' for i, (a, b) in enumerate(steps, 1))
    faq = [("Are the downloads free?","Yes. Everything in the store today is free to download."),("Do I need to sign up?","No account or email address is needed."),("Can I edit and reuse them?","Yes, for your own business. Please do not resell them as your own."),("Will paid resources be added?","Possibly in future. They will be clearly marked and announced first."),("Can I request a resource?","Yes. Use the contact form and tell us what you need.")]
    return (community("store") + _sec("How it works", "Find, download, use", "", f'<div class="m-hero2">{s}</div>') +
            _sec("Questions", "Digital Store questions answered", "", _faq(faq)) + FAQ_JS)
