"""Extra sections for About, Developers, Digital Store and the Advertise page."""
from html import escape as esc
import images as IM

CSS = """
.trust-strip{background:#fff;border-bottom:1px solid #e6ecf4}
.trust-grid{display:grid;grid-template-columns:repeat(3,1fr)!important;gap:0}
.trust-item{padding:30px 28px!important;display:grid!important;grid-template-columns:48px 1fr;column-gap:16px;align-items:center;text-align:left!important;transition:background .3s}
.trust-item:hover{background:#f5f9ff}
.trust-item:before{content:counter(t);counter-increment:t;grid-row:span 2;width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#075bff,#08b9ef);color:#fff;display:grid;place-items:center;font-family:'Space Grotesk';font-weight:700;font-size:18px}
.trust-grid{counter-reset:t}
.trust-item strong{font-size:19px!important;display:block;margin:0!important}.trust-item span{font-size:14px!important;color:#526078;line-height:1.5}
@media(max-width:800px){.trust-grid{grid-template-columns:1fr!important}}
.xs{padding:72px 0}.xs.alt{background:#f5f8fd}.xs .container{max-width:1200px;margin:auto;padding:0 24px}
.xs .xh{max-width:720px;margin:0 0 34px}.xs .xh h2,.xc h3,.xcta h2,.kit h2,.enq-copy h2{font-family:'Space Grotesk',sans-serif;letter-spacing:-.5px}
.xs .xh h2{font-size:clamp(28px,3.6vw,42px);line-height:1.15;margin:10px 0 12px;color:#061632}.xs .xh p{font-size:16px;line-height:1.75;color:#526078;margin:0}
.xs .xe{font-size:11px;letter-spacing:2.4px;text-transform:uppercase;font-weight:800;color:#075bff}
.xg3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.xg4{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}.xg2{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.xc{background:#fff;border:1px solid #e6ecf4;border-radius:20px;overflow:hidden;transition:.3s}.xc:hover{transform:translateY(-6px);box-shadow:0 24px 54px #0a2a6016;border-color:#b8d0ff}
.xc img{width:100%;height:170px;object-fit:cover;display:block}.xc .b{padding:22px 24px 26px}.xc h3{font-size:18px;margin:0 0 8px;color:#061632}.xc p{font-size:14.5px;line-height:1.7;color:#526078;margin:0}
.xc.plain .b{padding:26px}.xc .n{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#075bff,#08b9ef);color:#fff;display:grid;place-items:center;font-family:'Space Grotesk';font-weight:700;margin-bottom:16px}
.xc a.more{display:inline-block;margin-top:14px;font-size:13px;font-weight:800;color:#075bff}
.xcta{position:relative;overflow:hidden;border-radius:28px;background:linear-gradient(120deg,#061632,#0b2c6b 55%,#0a55d6);color:#fff;padding:64px 56px;display:grid;grid-template-columns:1.2fr .8fr;gap:40px;align-items:center}
.xcta:before{content:"";position:absolute;right:-120px;top:-160px;width:480px;height:480px;border-radius:50%;background:radial-gradient(circle,#08b9ef66,transparent 70%)}
.xcta>*{position:relative}.xcta h2{color:#fff;font-size:clamp(30px,4vw,48px);line-height:1.1;margin:12px 0 16px}.xcta p{color:#cfe0ff;font-size:17px;line-height:1.75;margin:0 0 26px}
.xcta .xe{color:#8ce8ff}.xcta .row{display:flex;gap:12px;flex-wrap:wrap}.xcta .btn{background:#fff;color:#075bff}.xcta .btn.ghost{background:transparent;color:#fff;border:1px solid #ffffff66}
.xcta ul{list-style:none;margin:0;padding:0;display:grid;gap:14px}.xcta li{padding:16px 18px 16px 46px;border-radius:14px;background:#ffffff12;border:1px solid #ffffff26;position:relative;font-size:14.5px;line-height:1.5;color:#e6f0ff}
.xcta li:before{content:"✓";position:absolute;left:16px;top:15px;width:20px;height:20px;border-radius:50%;background:#18b26b;color:#fff;font-size:12px;display:grid;place-items:center;font-weight:800}
.kit{display:grid;grid-template-columns:1.1fr .9fr;gap:36px;align-items:center;padding:40px;border-radius:26px;background:linear-gradient(135deg,#eef5ff,#fff);border:1px solid #d6e4fb}
.kit h2{font-size:clamp(26px,3vw,36px);margin:10px 0 12px;color:#061632}.kit p{font-size:16px;line-height:1.75;color:#526078;margin:0 0 20px}
.kit ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:10px}.kit li{background:#fff;border:1px solid #e6ecf4;border-radius:12px;padding:12px 14px;font-size:13.5px;font-weight:600;color:#25364f}
.kit li:before{content:"↓ ";color:#075bff;font-weight:800}
.pl{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}.pl .xc{padding:0}
.rules{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.rules div{padding:18px 20px;border-radius:14px;background:#fff;border:1px solid #e6ecf4;font-size:14.5px;line-height:1.65;color:#25364f}.rules b{color:#075bff}
.enq-card{display:grid;grid-template-columns:.9fr 1.1fr;gap:44px;padding:44px;border:1px solid #dbe6fb;border-radius:24px;background:linear-gradient(120deg,#fff,#f0f6ff);box-shadow:0 20px 60px rgba(16,49,100,.08)}
.enq-copy h2{margin:12px 0 14px}.enq-copy p{font-size:15px}.enq-copy ul{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:11px}.enq-copy li{font-size:14px;color:#101d35;font-weight:600;padding-left:26px;position:relative}.enq-copy li:before{content:"✓";position:absolute;left:0;color:#18b26b;font-weight:800}
.enq-form{display:grid;gap:14px}.enq-form .row{display:grid;grid-template-columns:1fr 1fr;gap:14px}.enq-form label{font-size:12px;font-weight:800;color:#061632;display:block;margin-bottom:6px}
.enq-form input,.enq-form textarea,.enq-form select{width:100%;padding:13px 15px;border:1px solid #cfdcf3;border-radius:11px;font:inherit;font-size:14px;background:#fff;color:#101d35}
.enq-form .btn{width:100%;padding:16px}.enq-note{font-size:12px;color:#526078;margin:0}
@media(max-width:900px){.xg3,.xg4,.pl{grid-template-columns:1fr 1fr}.xcta,.kit,.enq-card{grid-template-columns:1fr;padding:32px 24px}.enq-form .row{grid-template-columns:1fr}}
@media(max-width:600px){.xg3,.xg4,.xg2,.pl,.rules,.kit ul{grid-template-columns:1fr}}
"""

def sec(eyebrow, h2, sub, inner, alt=False, id_=""):
    return f'<section class="xs{" alt" if alt else ""}"{" id="+chr(34)+id_+chr(34) if id_ else ""}><div class="container"><div class="xh"><span class="xe">{esc(eyebrow)}</span><h2>{esc(h2)}</h2>{"<p>"+esc(sub)+"</p>" if sub else ""}</div>{inner}</div></section>'

def card(img, h, p, link=None):
    im = f'<img src="{IM.local(img)}" alt="" loading="lazy" width="400" height="170">' if img else ""
    more = f'<a class="more" href="{link[1]}">{esc(link[0])} →</a>' if link else ""
    return f'<div class="xc{"" if img else " plain"}">{im}<div class="b"><h3>{esc(h)}</h3><p>{esc(p)}</p>{more}</div></div>'

def numcard(i, h, p): return f'<div class="xc plain"><div class="b"><div class="n">{i}</div><h3>{esc(h)}</h3><p>{esc(p)}</p></div></div>'

def about_extra():
    vals = [("photo-1522071820081-009f0129c71c","Plain language first","We explain things so that someone who is not technical can decide with confidence. If we cannot explain it simply, we have not understood it yet."),
            ("photo-1552664730-d307ca884978","Honest about the stage","If something is a concept, we say concept. If we have not done something yet, we do not claim it. You always know what is real today."),
            ("photo-1521737711867-e3b97375f902","Built to be used","Free tools, templates and guides come first. Useful beats impressive: if you cannot use it on Monday morning, we keep working."),
            ("photo-1486406146926-c627a92ad1ab","Your data stays yours","We collect only what we need to reply to you. Free tools run inside your browser so what you type is not uploaded.")]
    v = "".join(numcard(i, b, c) for i, (a, b, c) in enumerate(vals, 1))
    cta = '''<section class="xs"><div class="container"><div class="xcta"><div><span class="xe">Let's create what's next</span><h2>Have a goal? Let's work out the first step together.</h2><p>Tell us about your business in a few lines. A real person reads it and replies with honest, practical suggestions. No pressure and no jargon.</p><div class="row"><a class="btn" href="/contact">Let's Talk ↗</a><a class="btn ghost" href="/marketplace">Try the free tools</a></div></div>
<ul><li>Your message goes straight to our team</li><li>We reply by email with a clear next step</li><li>Free tools and templates you can use today</li></ul></div></div></section>'''
    return sec("What we stand for", "Four promises we try to keep", "These are the habits behind how we work, in simple words.", f'<div class="xg4">{v}</div>') + cta

def developers_extra():
    how = [("Show what you do","Share your skills and a few links to real work. A short profile is enough to start."),("Be found by the right people","Businesses and teams looking for specific skills can reach out through us."),("Work on real projects","When a project fits your skills, we introduce you and agree expectations in writing."),("Grow together","Share ideas, swap tips and help shape tools like LeadReach and Astra Booking.")]
    h = "".join(numcard(i, a, b) for i, (a, b) in enumerate(how, 1))
    rules = [("Honest profiles","Only list skills and projects you can talk about. Quality matters more than quantity."),("Respect for clients","Clear communication, realistic timelines and no surprises."),("Fair terms","Terms are agreed before work starts. Joining the network does not guarantee paid work."),("Privacy","Your details are used to reply to you and match you with opportunities, not sold.")]
    r = "".join(f"<div><b>{esc(a)}.</b> {esc(b)}</div>" for a, b in rules)
    return sec("How it works", "From your profile to real projects", "A simple path, with no hidden steps.", f'<div class="xg4">{h}</div>') + sec("Community rules", "What we ask of every member", "", f'<div class="rules">{r}</div>', alt=True)

def store_more():
    kit = '<section class="xs"><div class="container"><div class="kit"><div><span class="xe">Best value: free</span><h2>Download the whole Starter Kit in one click</h2><p>All 13 resources in a single zip file: planners, trackers, checklists and templates. Perfect if you are setting up a new business or tidying an old one.</p><a class="btn" href="/site/downloads/astra-nexora-starter-kit.zip" download>Download Starter Kit (ZIP) ↓</a></div><ul><li>Content calendar</li><li>Lead tracker</li><li>Invoice template</li><li>Expense tracker</li><li>SEO checklist</li><li>Launch checklist</li><li>Proposal template</li><li>Email templates</li><li>Brand guidelines</li><li>OKR planner</li></ul></div></div></section>'
    who = [("photo-1556761175-4b46a572b786","Small business owners","Get organised without buying software: trackers, invoices and checklists you can start using today."),("photo-1522202176988-66273c2fd55f","Freelancers and consultants","Look professional from the first call with proposals, onboarding forms and reports ready to send."),("photo-1517842645767-c639042777db","Marketing teams","Plan content, track campaigns and report results with sheets built for real routines."),("photo-1523240795612-9a054b0db644","Students and beginners","Learn by using real templates. Every resource explains what it is and how to use it.")]
    w = "".join(card(a, b, c) for a, b, c in who)
    why = [("Made by hand, tested by use","Every file is built and checked step by step, with formulas, drop-downs and instructions that work."),("No sign-up, no spam","Download directly. We do not ask for your email to give you a file."),("Editable and brandable","Open in Excel, Google Sheets, Word or any PDF reader and make it yours."),("New resources every month","Tell us what is missing and we build it. Requests shape the store.")]
    y = "".join(numcard(i, a, b) for i, (a, b) in enumerate(why, 1))
    req = f'''<section class="xs"><div class="container"><div class="enq-card"><div class="enq-copy"><span class="xe">Missing something?</span><h2>Request a resource</h2><p>Tell us which template, sheet or guide would save you time. If it helps many people, we build it and add it for free.</p><ul><li>Goes straight to our team</li><li>We reply with timing</li><li>Credit and early access if you suggested it</li></ul></div>
<form class="enq-form" id="enquiryForm" novalidate><input type="hidden" name="page" value="/digital-store"><input type="hidden" name="service" value="Digital Store: resource request"><div class="row"><div><label for="rq1">Your name *</label><input id="rq1" name="name" required minlength="2"></div><div><label for="rq2">Email *</label><input id="rq2" name="email" type="email" required></div></div><div><label for="rq3">What do you need?</label><textarea id="rq3" name="message" rows="4" placeholder="For example: a monthly budget planner for a small clinic"></textarea></div><button class="btn" type="submit">Send request ↗</button><div data-form-status role="status"></div></form></div></div></section>'''
    return sec("Who it is for", "Made for people who get things done", "", f'<div class="xg4">{w}</div>') + kit + sec("Why you can trust it", "What makes these different", "", f'<div class="xg4">{y}</div>', alt=True) + req

def advertise_page_body(enq_fn):
    places = [("photo-1460925895917-afdab827c52f","Featured tool or resource","Your tool or template is highlighted at the top of the Marketplace or Digital Store, clearly marked as featured.","For: SaaS, template makers, creators"),
              ("photo-1499951360447-b19be8fe80f5","Sponsored guide","A helpful, honest article about your area, written with our team and labelled as sponsored.","For: agencies, software, training providers"),
              ("photo-1557838923-2985c318be48","Newsletter spotlight","A short spotlight in our newsletter to people interested in digital growth and tools.","For: businesses selling to small businesses"),
              ("photo-1551288049-bebda4e38f71","Product listing and demo","List your product, add a demo link and be found by people searching our tools and products.","For: independent developers and founders")]
    p = "".join(card(a, b, c, None).replace("</p></div></div>", f'</p><p style="margin-top:12px;font-size:12.5px;color:#075bff;font-weight:700">{esc(d)}</p></div></div>') for a, b, c, d in places)
    rules = [("Always labelled","Paid placements are marked as featured or sponsored. We never disguise ads as advice."),("Relevance first","We accept partners whose products genuinely help our readers."),("No guaranteed results","We share honest reach information. We do not promise sales."),("Reader privacy","We never share your readers' personal data with advertisers.")]
    r = "".join(f"<div><b>{esc(a)}.</b> {esc(b)}</div>" for a, b in rules)
    steps = [("Tell us your goal","Who do you want to reach and what do you want them to do?"),("We suggest a fit","We recommend a placement, explain what to expect and agree terms in writing."),("We publish and report","Your placement goes live, labelled clearly, and we share what we can measure.")]
    s = "".join(numcard(i, a, b) for i, (a, b) in enumerate(steps, 1))
    form = f'''<section class="xs alt" id="enquiry"><div class="container"><div class="enq-card"><div class="enq-copy"><span class="xe">Get in touch</span><h2>Advertise or partner with us</h2><p>Share what you offer and who you want to reach. We reply with options and honest advice about what suits you.</p><ul><li>Reply from a real person</li><li>No obligation</li><li>Clear, written terms</li></ul></div>
<form class="enq-form" id="advertiseForm" novalidate><div class="row"><div><label for="ad1">Your name *</label><input id="ad1" name="name" required minlength="2"></div><div><label for="ad2">Email *</label><input id="ad2" name="email" type="email" required></div></div><div class="row"><div><label for="ad3">Company</label><input id="ad3" name="company"></div><div><label for="ad4">Interested in</label><select id="ad4" name="placement"><option>Featured tool or resource</option><option>Sponsored guide</option><option>Newsletter spotlight</option><option>Product listing and demo</option><option>Something else</option></select></div></div><div><label for="ad5">Tell us about it *</label><textarea id="ad5" name="message" rows="4" required minlength="10"></textarea></div><button class="btn" type="submit">Send enquiry ↗</button><div data-form-status role="status"></div></form></div></div></section>'''
    return sec("Ways to work with us", "Reach people who are ready to take action", "Our readers are small business owners, founders and teams looking for practical tools. Here is how you can be part of it.", f'<div class="pl">{p}</div>') + sec("How it works", "Three simple steps", "", f'<div class="xg3">{s}</div>', alt=True) + sec("Our promises", "Advertising done honestly", "", f'<div class="rules">{r}</div>') + form
