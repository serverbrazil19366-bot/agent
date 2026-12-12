"""Extra trust, help and growth pages. Everything here is honest: no invented prices, clients, reviews or statistics."""
import json
import subpages as SP
import pages_extra as PE
from pages_extra import sec, numcard, card, esc

HERO = '<section class="hero hero-plain"><div class="container"><div class="hero-copy">{crumb}<span class="eyebrow">{eb}</span><h1 style="font-size:clamp(36px,5vw,58px)">{h1}</h1><p>{lead}</p>{actions}</div></div></section><style>{css}</style>'

def hero(path, label, eb, h1, lead, actions=""):
    return HERO.format(crumb=SP.crumbs((label, "")), eb=eb, h1=h1, lead=lead, actions=f'<div class="hero-actions">{actions}</div>' if actions else "", css=PE.CSS + EXTRA_CSS)

EXTRA_CSS = """.faq-i{border:1px solid #e6ecf4;border-radius:14px;margin:10px 0;background:#fff}.faq-i summary{cursor:pointer;padding:16px 20px;font-weight:700;list-style:none}.faq-i summary::-webkit-details-marker{display:none}.faq-i summary:after{content:"+";float:right;color:#075bff;font-size:20px}.faq-i[open] summary:after{content:"-"}.faq-i p{margin:0;padding:0 20px 18px;color:#526078;line-height:1.7}
.gl dt{font-weight:800;margin-top:18px;color:#0b1f4d}.gl dd{margin:4px 0 0;color:#526078;line-height:1.7}.gl-nav a{display:inline-block;margin:3px;padding:4px 10px;border-radius:20px;background:#eef4ff;font-weight:700;font-size:13px}
.chk{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid #eef2f8}.chk input{margin-top:4px;width:auto}.audit-res{position:sticky;top:90px;background:#0b1f4d;color:#fff;border-radius:18px;padding:24px}.audit-res b{font-size:44px;display:block}
.tl2{border-left:3px solid #cfe0ff;margin-left:8px;padding-left:22px}.tl2 h3{margin:22px 0 4px}.tl2 small{color:#075bff;font-weight:800;letter-spacing:1px}
.pol h2{font-size:22px;margin:28px 0 8px}.pol p,.pol li{color:#344560;line-height:1.75}.pl2{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}@media(max-width:900px){.pl2{grid-template-columns:1fr}}"""

def faq_block(items):
    return "".join(f'<details class="faq-i"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in items)

def ld_faq(items):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}

FAQ = [
 ("Who is Astra Nexora?", "Astra Nexora is a small digital team based in Ramanathapuram, Tamil Nadu, India, run by Saktheeswaran S. We build websites, automation and software, and we publish free tools, templates and guides."),
 ("Are the tools really free?", "Yes. All 32 browser tools and the 13 downloadable resources are free. You do not need an account for the tools. Some downloads ask you to sign in."),
 ("Is my data safe when I use the tools?", "The tools calculate inside your browser. What you type is not sent to our server. See the How we work page for the full explanation."),
 ("How do you earn money?", "From client projects, from a small share of paid Marketplace sales and from clearly labelled advertising. Free items stay free."),
 ("How much does a website or automation project cost?", "It depends on the size of the work, so we do not publish fixed prices. Send a short brief and we reply with a written quote. The Pricing page explains what changes the cost."),
 ("How long does a project take?", "A simple business website usually takes a few weeks and an automation can be quicker. We give a timeline in the quote, based on your actual scope."),
 ("Can I sell my own product or template here?", "Yes. Create an account, apply as a seller on the Sell page and add your listing. We read every listing before it goes live."),
 ("How do paid purchases work today?", "Online card payment is not switched on yet. You place an order, pay using the details shown, and we confirm the payment by hand. Your download unlocks after that."),
 ("Can freelancers join?", "Yes. Apply from the Become a freelancer page. Profiles are reviewed before they appear."),
 ("Do you work with clients outside Tamil Nadu?", "Yes. Most work happens online, so location does not matter. We communicate in English and Tamil."),
 ("Are Astra Booking and LeadReach available?", "They are early products in development. The pages show the planned direction. We mark clearly what is live and what is planned."),
 ("How do I report a problem or a wrong listing?", "Use the contact page. A person reads every message."),
 ("Can I delete my account and data?", "Yes. Write to us from the contact page and we delete your account and messages."),
 ("Do you give guarantees on search rankings or sales?", "No. Nobody honestly can. We promise clear work, honest reporting and no tricks."),
]

GLOSS = {
 "A/B test":"Showing two versions of a page or ad to different people to see which works better.", "Analytics":"Tools that show how many people visit your site and what they do there.", "API":"A way for two software tools to talk to each other and share data automatically.", "Automation":"Setting up a task so that it happens by itself, for example sending a reminder after a booking.",
 "Backlink":"A link from another website to yours. Good links from trusted sites help search ranking.", "Bounce rate":"The share of visitors who leave after seeing only one page.", "Brand guidelines":"A short document that says which logo, colours and fonts a business uses.", "Call to action (CTA)":"A button or line that tells the visitor what to do next, such as Call now.",
 "Chatbot":"A program on a website or WhatsApp that answers common questions automatically.", "CMS":"Content management system. Software like WordPress that lets you edit a website without coding.", "Conversion":"When a visitor does what you want, such as buying, calling or filling a form.", "Conversion rate":"The percentage of visitors who convert.",
 "CPC":"Cost per click. What you pay each time someone clicks your ad.", "CRM":"Customer relationship management. A system to keep track of leads and customers.", "CTR":"Click-through rate. The share of people who saw your ad or listing and clicked it.", "Domain name":"Your website address, for example astranexora.com.",
 "E-commerce":"Selling products online.", "EMI":"Equated monthly instalment. A fixed monthly loan payment.", "Funnel":"The steps a person takes from first seeing you to becoming a customer.", "GA4":"Google Analytics 4, Google's current free analytics tool.",
 "GSTIN":"A 15-character Goods and Services Tax identification number given to registered businesses in India.", "Hosting":"The service that keeps your website files online so people can open them.", "HTML":"The basic language web pages are written in.", "Keyword":"A word or phrase people type into a search engine.",
 "KPI":"Key performance indicator. A number you track to know if you are on target.", "Landing page":"A page made for one purpose, such as getting enquiries from an ad.", "Lead":"A person who has shown interest in your product or service.", "Lead magnet":"A free resource given in exchange for contact details.",
 "Local SEO":"Improving how you appear in searches near you, such as dentist near me.", "Meta description":"The short summary shown under a page title in search results.", "No-code":"Building tools or automations with visual blocks instead of writing code.", "On-page SEO":"Improving the content and structure of a page so search engines understand it.",
 "Organic traffic":"Visitors who find you through unpaid search results.", "Retargeting":"Showing ads to people who already visited your site.", "ROI":"Return on investment. How much you earned compared with what you spent.", "Responsive design":"A website layout that adjusts to phones, tablets and computers.",
 "SaaS":"Software as a service. Software you use online and pay for monthly.", "SEO":"Search engine optimisation. Making your site easier to find on Google.", "SSL":"The security layer that gives a site the padlock and https.", "UI / UX":"User interface and user experience. How a product looks and how easy it is to use.",
 "UPI":"Unified Payments Interface. India's instant mobile payment system.", "UTM tag":"A label added to a link so analytics can tell where a visitor came from.", "Webhook":"A message one tool sends automatically to another when something happens.", "Workflow":"A series of steps that a task follows from start to finish.",
}

AUDIT = {
 "Basics": ["The site opens with https (padlock) and no warnings", "It looks good and works on a mobile phone", "The phone number or WhatsApp button is visible without scrolling", "Visitors can tell what you do within five seconds", "Every page has one clear next step"],
 "Search": ["Each page has its own title and short description", "You have a Google Business Profile with correct address and hours", "Your site appears when you search your business name", "Pages have clear headings and useful text, not only images", "A sitemap is submitted to Google Search Console"],
 "Speed": ["The home page loads in under three seconds on mobile", "Images are compressed and not larger than needed", "There are no pop-ups that cover the page on first visit", "Fonts and scripts are not loaded from many different places"],
 "Trust": ["Real photos of your team, shop or work are used", "There are genuine customer reviews or testimonials", "Address, email and phone are shown clearly", "Privacy policy and terms pages exist", "The site has been updated in the last six months"],
 "Growth": ["You track visits with Analytics or a similar tool", "A contact or booking form works and you receive the messages", "You reply to enquiries within a day", "You have at least one lead magnet, such as a free checklist"],
}

AUDIT_JS = """<script>(function(){var b=[].slice.call(document.querySelectorAll('.chk input')),o=document.getElementById('au-score'),m=document.getElementById('au-msg'),l=document.getElementById('au-list');function f(){var n=b.filter(function(x){return x.checked}).length,t=b.length,p=Math.round(n/t*100);o.textContent=p+'%';m.textContent=p>=85?'Strong. Keep it fresh and keep measuring.':p>=60?'Good base. Fix the unticked items below, starting at the top.':p>=35?'Several gaps. Work through the unticked items in order.':'A lot of easy wins here. Start with the Basics group.';var miss=b.filter(function(x){return !x.checked}).slice(0,5).map(function(x){return '<li>'+x.parentNode.textContent.trim()+'</li>'}).join('');l.innerHTML=miss?'<p style="margin:14px 0 6px;font-weight:700">Fix these first</p><ul style="padding-left:18px;margin:0">'+miss+'</ul>':''}b.forEach(function(x){x.addEventListener('change',f)});f()})()</script>"""

def pages():
    out = {}
    cta = '<a class="btn" href="/book-a-call">Book a call ↗</a><a class="btn btn-light" href="/contact">Send a message</a>'

    # Pricing
    factors = [("Scope","How many pages, features or workflows. A five-page site and a booking system are very different jobs."),("Content","Whether you supply text and photos or need them written and sourced."),("Integrations","Connecting payment, WhatsApp, CRM or Sheets adds setup and testing."),("Speed","Urgent deadlines need priority time, so they cost more."),("Support","Ongoing updates and fixes can be added as a monthly plan.")]
    models = [("Fixed project","One agreed price for a clearly defined result, such as a website or an automation. Best when you know what you need."),("Monthly plan","A set number of hours or tasks each month for marketing, content or maintenance."),("Small tasks","Short one-off jobs such as a logo fix, a landing page or a Sheets automation, quoted by the task.")]
    body = hero("/pricing","Pricing","PRICING","Fair prices, agreed in writing before we start","We do not publish made-up price lists. Every project is different, so you get a written quote based on your actual scope. Here is how it works.", cta) \
        + sec("Ways to pay","Three ways to work with us","",'<div class="pl2">'+"".join(numcard(i,a,b) for i,(a,b) in enumerate(models,1))+'</div>') \
        + sec("What changes the price","Five things that decide your quote","",'<div class="pl2">'+"".join(numcard(i,a,b) for i,(a,b) in enumerate(factors,1))+'</div>',alt=True) \
        + sec("Free","What is always free","32 browser tools, 13 downloadable templates and every guide. No card needed.",'<div class="xcta"><a class="btn" href="/marketplace">Open the free tools ↗</a> <a class="btn btn-light" href="/digital-store">Free downloads</a></div>') \
        + sec("Promises","Our pricing promises","",'<div class="rules"><div><b>Written quote first.</b> You know the price before work starts.</div><div><b>No hidden extras.</b> Anything outside the scope is quoted separately and agreed first.</div><div><b>Advance, not full payment.</b> We normally ask for part payment up front and the rest on delivery.</div><div><b>No result guarantees.</b> We cannot promise rankings or sales, and we will not pretend to.</div></div>',alt=True)
    out["/pricing"] = (SP.page("Pricing", "How Astra Nexora prices websites, automation and marketing work. Written quotes, no hidden extras.", body, "", "/pricing"))

    # FAQ
    body = hero("/faq","FAQ","HELP","Questions people ask us","Short, honest answers. If yours is not here, write to us and a person will reply.", '<a class="btn" href="/contact">Ask a question ↗</a>') + f'<section class="xs"><div class="container" style="max-width:820px">{faq_block(FAQ)}</div></section>'
    out["/faq"] = SP.page("FAQ", "Answers about Astra Nexora: pricing, free tools, selling, payments, data and how we work.", body, "", "/faq", jsonld=ld_faq(FAQ))

    # Process
    steps = [("Tell us what you need","Send a short brief or book a call. A few lines about your business and goal is enough."),("We reply with a plan and quote","You get a written scope, timeline and price. Nothing starts until you agree."),("We build in small steps","You see progress early and can change direction before it becomes expensive."),("You review and we fix","You test everything. We fix what is wrong before final payment."),("Launch and support","We help you go live, hand over what you need, and stay available for updates.")]
    body = hero("/process","How we work with clients","PROCESS","From first message to launch, step by step","No surprises. Here is what happens when you work with us.", cta) \
        + sec("The steps","Five clear steps","",'<div class="pl2">'+"".join(numcard(i,a,b) for i,(a,b) in enumerate(steps,1))+'</div>') \
        + sec("What we expect from you","To keep things moving","",'<div class="rules"><div><b>One decision maker.</b> Someone who can approve work quickly.</div><div><b>Content on time.</b> Text, logo and photos, or tell us to help.</div><div><b>Honest feedback.</b> Say what you do not like early.</div><div><b>Prompt advance.</b> Work starts when the advance arrives.</div></div>',alt=True)
    out["/process"] = SP.page("How we work with clients", "The five steps from first message to launch when you work with Astra Nexora.", body, "", "/process")

    # Book a call
    form = '''<section class="xs" id="book"><div class="container"><div class="enq-card"><div class="enq-copy"><span class="xe">Free first call</span><h2>Book a call</h2><p>Tell us what you want to talk about and when you are free. We confirm a time by email or WhatsApp.</p><ul><li>No obligation</li><li>You talk to the person who will do the work</li><li>We say honestly if we are not the right fit</li></ul></div>
<form class="enq-form" id="enquiryForm" novalidate><input type="hidden" name="page" value="/book-a-call"><div class="row"><div><label for="bk1">Your name *</label><input id="bk1" name="name" required minlength="2"></div><div><label for="bk2">Email *</label><input id="bk2" name="email" type="email" required></div></div><div class="row"><div><label for="bk3">Phone / WhatsApp</label><input id="bk3" name="phone"></div><div><label for="bk4">Topic</label><select id="bk4" name="service"><option>Website</option><option>Marketing and SEO</option><option>Automation</option><option>Software or product</option><option>Something else</option></select></div></div><div><label for="bk5">Preferred day and time</label><input id="bk5" name="when" placeholder="For example: weekdays after 5 pm IST"></div><div><label for="bk6">What would you like to discuss? *</label><textarea id="bk6" name="message" rows="4" required minlength="10"></textarea></div><button class="btn" type="submit">Request a call ↗</button><div data-form-status role="status"></div></form></div></div></section>'''
    body = hero("/book-a-call","Book a call","TALK TO US","Book a free first call","Twenty minutes to understand your idea and tell you honestly what is possible.", "") + form
    out["/book-a-call"] = SP.page("Book a call", "Request a free first call with the Astra Nexora team about your website, marketing or automation.", body, "", "/book-a-call")

    # Website audit tool
    groups = "".join(f'<h3 style="margin:26px 0 4px">{esc(g)}</h3>' + "".join(f'<label class="chk"><input type="checkbox"><span>{esc(i)}</span></label>' for i in items) for g, items in AUDIT.items())
    body = hero("/website-audit","Website health check","FREE TOOL","Check your website in five minutes","Tick what is true for your site. You get a score and the first things to fix. It runs in your browser and nothing is saved.", '<a class="btn" href="#check">Start the check ↓</a>') \
        + f'<section class="xs" id="check"><div class="container"><div style="display:grid;grid-template-columns:1.6fr 1fr;gap:34px" class="au-grid"><div>{groups}</div><div><div class="audit-res"><span>Your score</span><b id="au-score">0%</b><p id="au-msg" style="margin:0 0 6px"></p><div id="au-list"></div><a class="btn btn-light" style="margin-top:18px" href="/book-a-call">Talk to us about fixing it</a></div></div></div></div></section><style>@media(max-width:900px){{.au-grid{{grid-template-columns:1fr!important}}.audit-res{{position:static}}}}</style>' + AUDIT_JS
    out["/website-audit"] = SP.page("Website health check", "A free five-minute checklist that scores your website on basics, search, speed, trust and growth.", body, "", "/website-audit")

    # Glossary
    keys = sorted(GLOSS, key=lambda s: s.lower()); letters = sorted({k[0].upper() for k in keys})
    nav = '<p class="gl-nav">' + "".join(f'<a href="#g-{l}">{l}</a>' for l in letters) + "</p>"
    dl = "".join((f'<h2 id="g-{k[0].upper()}" style="margin-top:34px">{k[0].upper()}</h2>' if i == 0 or keys[i-1][0].upper() != k[0].upper() else "") + f"<dt>{esc(k)}</dt><dd>{esc(GLOSS[k])}</dd>" for i, k in enumerate(keys))
    body = hero("/glossary","Glossary","LEARN","Digital terms in plain words",f"{len(GLOSS)} words you will hear when you work with websites, marketing and software, explained simply.", "") + f'<section class="xs"><div class="container" style="max-width:820px">{nav}<dl class="gl">{dl}</dl></div></section>'
    out["/glossary"] = SP.page("Glossary", "Plain-English meanings of common website, marketing and software terms.", body, "", "/glossary")

    # Our work
    cards = "".join([card("photo-1551288049-bebda4e38f71","This hub","Astra Nexora itself: 340+ pages, 32 free tools, 13 downloads and a working marketplace with seller and admin tools. Built and run by our team.",("See How we work","/how-we-work")),
        card("photo-1460925895917-afdab827c52f","32 free browser tools","From a QR generator to an EMI calculator. Each tool runs in your browser and has a plain-language explanation.",("Open the tools","/marketplace")),
        card("photo-1516321318423-f06f85e504b3","Astra Booking (in development)","A planned booking system for service businesses: appointments, reminders and follow-ups. Early stage, not yet released.",("Read the plan","/products/astra-booking")),
        card("photo-1557838923-2985c318be48","LeadReach (in development)","A planned tool to find and organise business leads. Early stage, not yet released.",("Read the plan","/products/leadreach"))])
    body = hero("/our-work","Our work","WORK","What we have built so far","We would rather show a few real things than invent a long client list. Here is what exists today.", '<a class="btn" href="/contact">Start a project ↗</a>') \
        + sec("Today","Built and live","", f'<div class="xg4" style="display:grid;grid-template-columns:repeat(2,1fr);gap:20px">{cards}</div>') \
        + sec("Client projects","Coming here with permission","Client case studies will be added only with the client's written permission and with real results. Until then, we will not publish made-up ones. If you would like to be our next project, we would be glad to work with you.",'<div class="xcta"><a class="btn" href="/book-a-call">Book a call ↗</a></div>',alt=True)
    out["/our-work"] = SP.page("Our work", "What Astra Nexora has actually built: this hub, 32 free tools, and two products in development.", body, "", "/our-work")

    # What's new
    ev = [("Latest","Quick add for admins","Admins can add tools and resources quickly. An assistant drafts the text and a person reviews it before publishing."),("Latest","Order flow, purchases and sales pages","Buyers can place orders and see downloads. Sellers see their sales. Admin confirms payments by hand."),("Latest","Global search and notifications","Press the slash key anywhere to search the site. Signed-in users get a notification bell."),("Latest","Three new tools","EMI Calculator, Business Name Ideas and Quick Proposal Writer."),("Earlier","How we work page","A plain explanation of how we earn, handle data and review listings."),("Earlier","Accounts, seller and freelancer flows","Register, apply to sell, list a product, and apply as a freelancer."),("Earlier","Advertise page, Starter Kit and 27 guides","Honest advertising options, a one-click zip of every free download and in-depth guides.")]
    tl = "".join(f"<small>{esc(a.upper())}</small><h3>{esc(b)}</h3><p>{esc(c)}</p>" for a, b, c in ev)
    body = hero("/whats-new","What's new","UPDATES","What we have added lately","A running list of what changed on Astra Nexora, newest first.", "") + f'<section class="xs"><div class="container" style="max-width:780px"><div class="tl2">{tl}</div></div></section>'
    out["/whats-new"] = SP.page("What's new", "Recent updates and new features on Astra Nexora.", body, "", "/whats-new")

    # Careers
    body = hero("/careers","Careers","JOIN US","Work with us","We are a small team and we do not have fixed job openings right now. We do work with talented freelancers and are happy to hear from good people.", '<a class="btn" href="/become-a-freelancer">Join as a freelancer ↗</a><a class="btn btn-light" href="/contact">Introduce yourself</a>') \
        + sec("Who we look for","People we would like to meet","",'<div class="pl2">'+numcard(1,"Developers","Web, automation, no-code and software builders who like clear specs and finishing work.")+numcard(2,"Designers","Logo, brand and web designers who care about real photos and clear layout.")+numcard(3,"Writers and marketers","People who explain things simply and care about being accurate.")+'</div>')
    out["/careers"] = SP.page("Careers", "Join Astra Nexora as a freelancer. We have no fixed openings right now.", body, "", "/careers")

    # Newsletter
    nf = '<section class="xs"><div class="container" style="max-width:640px"><form class="enq-form" id="newsletterForm" novalidate><label for="nl1">Your email *</label><input id="nl1" name="email" type="email" required><button class="btn" type="submit" style="margin-top:12px">Subscribe ↗</button><div data-form-status role="status"></div></form><p class="muted" style="margin-top:14px">We send useful updates only. Unsubscribe any time by writing to us.</p></div></section>'
    body = hero("/newsletter","Newsletter","STAY UPDATED","New tools and guides, in your inbox","Short updates when we add something useful. No spam, no selling your email.", "") + nf
    out["/newsletter"] = SP.page("Newsletter", "Subscribe for new free tools, templates and guides from Astra Nexora.", body, "", "/newsletter")

    # Policies
    note = '<p><em>This is a plain-language draft. It will be reviewed by a legal professional before payments go live.</em></p>'
    ref = [("Free items","Free tools and downloads cost nothing and need no refund."),("Paid digital products","Because digital files cannot be returned, we generally do not refund after the download is unlocked. If a file is broken, not as described, or you were charged twice, write to us within 7 days and we will fix it or refund you."),("Services","Project terms and any refunds are written in the quote you accept. Advance payments cover work already done."),("How to ask","Use the contact page with your order number. A person reviews every request."),("Delivery","Digital files are unlocked in your account after we confirm payment. Right now this is confirmed by hand, usually within a day.")]
    body = hero("/refund-policy","Refund and delivery policy","POLICY","Refund and delivery policy","How refunds and delivery work for paid items and services.", "") + f'<section class="xs pol"><div class="container" style="max-width:780px">{note}'+"".join(f"<h2>{esc(a)}</h2><p>{esc(b)}</p>" for a, b in ref)+'</div></section>'
    out["/refund-policy"] = SP.page("Refund and delivery policy", "How refunds and delivery work for paid digital products and services.", body, "", "/refund-policy")
    ck = [("What are cookies","Small text files a website stores in your browser."),("What we use","We use only what is needed to keep you signed in. We do not run advertising cookies or sell your data."),("Analytics","If we add analytics later, we will choose a privacy-friendly tool and update this page."),("Your choice","You can delete cookies in your browser settings. If you do, you will be signed out.")]
    body = hero("/cookie-policy","Cookie policy","POLICY","Cookie policy","What cookies this site uses and why.", "") + f'<section class="xs pol"><div class="container" style="max-width:780px">{note}'+"".join(f"<h2>{esc(a)}</h2><p>{esc(b)}</p>" for a, b in ck)+'</div></section>'
    out["/cookie-policy"] = SP.page("Cookie policy", "Which cookies Astra Nexora uses and why.", body, "", "/cookie-policy")

    # Tamil page
    ta = hero("/ta","தமிழ்","தமிழில்","உங்கள் தொழிலுக்கு தேவையான டிஜிட்டல் உதவி","Astra Nexora என்பது ராமநாதபுரம், தமிழ்நாட்டில் இருந்து செயல்படும் சிறிய டிஜிட்டல் குழு. இணையதளம், மார்க்கெட்டிங், தானியங்கி வேலைகள் மற்றும் இலவச கருவிகளை வழங்குகிறோம்.", '<a class="btn" href="/book-a-call">அழைப்பு பதிவு செய்ய ↗</a><a class="btn btn-light" href="/contact">செய்தி அனுப்ப</a>') \
        + sec("நாங்கள் செய்வது","எங்கள் சேவைகள்","",'<div class="pl2">'+numcard(1,"இணையதளம்","உங்கள் தொழிலுக்கு தெளிவான, வேகமான, மொபைலில் நன்றாக தெரியும் இணையதளம்.")+numcard(2,"மார்க்கெட்டிங் மற்றும் SEO","Google-ல் உங்களை மக்கள் கண்டுபிடிக்க உதவும் வேலைகள்.")+numcard(3,"தானியங்கி வேலைகள்","WhatsApp, Sheets, ஈமெயில் போன்றவற்றை இணைத்து நேரத்தை சேமிக்கலாம்.")+'</div>') \
        + sec("இலவசம்","இலவச கருவிகள் மற்றும் வழிகாட்டிகள்","16 இலவச கருவிகள், 13 டெம்ப்ளேட்கள் மற்றும் 27 வழிகாட்டிகள் உள்ளன. கணக்கு தேவையில்லை. நீங்கள் உள்ளிடும் தகவல் எங்கள் சர்வருக்கு செல்லாது.",'<div class="xcta"><a class="btn" href="/marketplace">கருவிகளை பார்க்க ↗</a> <a class="btn btn-light" href="/digital-store">இலவச பதிவிறக்கங்கள்</a></div>',alt=True) \
        + sec("எங்கள் உறுதிமொழி","நேர்மையாக வேலை செய்கிறோம","",'<div class="rules"><div><b>முன்பே எழுத்தில் விலை.</b> வேலை தொடங்கும் முன் விலை தெரியும்.</div><div><b>பொய்யான உத்தரவாதம் இல்லை.</b> ரேங்க் அல்லது விற்பனை உறுதி என்று சொல்ல மாட்டோம்.</div><div><b>உங்கள் தகவல் பாதுகாப்பு.</b> உங்கள் தகவலை விற்க மாட்டோம்.</div></div>')
    out["/ta"] = SP.page("தமிழ்", "Astra Nexora: தமிழில் இணையதளம், மார்க்கெட்டிங் மற்றும் இலவச கருவிகள்.", ta, "", "/ta").replace('<html lang="en">', '<html lang="ta">', 1)
    return out

LINKS = [("/pricing","Pricing"),("/faq","FAQ"),("/process","How we work with clients"),("/book-a-call","Book a call"),("/website-audit","Website health check"),("/glossary","Glossary"),("/our-work","Our work"),("/whats-new","What's new"),("/careers","Careers"),("/newsletter","Newsletter"),("/refund-policy","Refund policy"),("/cookie-policy","Cookie policy"),("/ta","தமிழ்")]
