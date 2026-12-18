#!/usr/bin/env python3
"""Builds the Astra Nexora corporate website into ./site.

Hand-written CSS and JS live in site/css and site/js. This script writes every
HTML page from one shared layout so the header, footer and design stay
consistent, then writes sitemap.xml and robots.txt.

    python3 build.py            # build
    python3 build.py --serve    # build, then serve on http://localhost:8080

Edit content in this file (PRODUCTS, SOLUTIONS, ...) and insights in
content/insights/*.md, then rebuild.
"""
import datetime
import html
import json
import os
import re
import shutil
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "site")

# Replace with the real domain before going live (used for canonical URLs, Open Graph and the sitemap).
SITE_URL = os.environ.get("SITE_URL", "https://www.astranexora.com/")
EMAIL = "astranexora.connect@gmail.com"
WA = "https://wa.me/918838417707"
LOCATION = "Ramanathapuram, Tamil Nadu, India"
SOCIAL = [
    ("LinkedIn", "https://www.linkedin.com/company/astra-nexora/"),
    ("Instagram", "https://www.instagram.com/astranexora2025/"),
    ("Facebook", "https://www.facebook.com/share/18aqEXcEde/"),
]
FOUNDER = {
    "name": "S. Saktheeswaran",
    "short": "Sakthi",
    "role": "Founder & Managing Director",
    "portfolio": "https://saktheeswaran.netlify.app/",
    "linkedin": "https://www.linkedin.com/in/saktheeswaran-digital-marketing-expert/",
}
LEADREACH_URL = "https://leadreach-46-202-164-123.sslip.io/"


def esc(t):
    return html.escape(str(t), quote=False)


def attr(t):
    return html.escape(str(t), quote=True)


# ------------------------------------------------------------------ icons
P = {
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "arrow-ur": '<path d="M7 17 17 7M8 7h9v9"/>',
    "chev": '<path d="m6 9 6 6 6-6"/>',
    "check": '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    "growth": '<path d="M3 17 9 11l4 4 8-8"/><path d="M15 7h6v6"/>',
    "web": '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    "auto": '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    "product": '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
    "health": '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    "cart": '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.2a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.5L22 7H6"/>',
    "factory": '<path d="M3 21V10l6 4V10l6 4V6l6 3v12z"/><path d="M7 17h2M12 17h2M17 17h1"/>',
    "edu": '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    "brief": '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    "target": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    "spark": '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    "layers": '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    "bulb": '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    "compass": '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5.5 5.5 0 0 1 3.5 6"/>',
    "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    "chat": '<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/>',
    "pin": '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    "search": '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    "info": '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    "code": '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    "plug": '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
    "book": '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    "file": '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    "grid": '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    "flow": '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M6 9v3a3 3 0 0 0 3 3h6"/>',
    "shield": '<path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    "tooth": '<path d="M7 3c-2.5 0-4 2-4 4.5 0 2 1 3.5 1.5 5.5.6 2.6.8 8 3 8 1.5 0 1.5-5 4.5-5s3 5 4.5 5c2.2 0 2.4-5.4 3-8 .5-2 1.5-3.5 1.5-5.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
    "store": '<path d="M4 9 5.5 4h13L20 9"/><path d="M4 9h16v11H4z"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M10 20v-5h4v5"/>',
    "calendar": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "star": '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    "linkedin": '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8 10.5V16M8 7.8h.01M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6v3"/>',
    "instagram": '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
    "facebook": '<path d="M14 21v-8h3l.5-3.5H14V7.8c0-1 .3-1.8 1.8-1.8h1.8V3a24 24 0 0 0-2.7-.1C12.2 2.9 10.5 4.5 10.5 7.4v2.1H7.5V13h3v8"/>',
}


def ic(name, cls=""):
    c = f' class="{cls}"' if cls else ""
    return (f'<svg{c} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
            f'stroke-linecap="round" stroke-linejoin="round">{P[name]}</svg>')


ARROW = ic("arrow")
ARROW_UR = ic("arrow-ur")


# ------------------------------------------------------------------ images
_dims = {}


def img(key, alt, sizes="(min-width: 1000px) 50vw, 100vw", p="", eager=False, cls=""):
    """Responsive WebP from site/assets/img/<key>-w800/-w1200.webp."""
    if key not in _dims:
        _dims[key] = Image.open(os.path.join(OUT, "assets", "img", f"{key}-w1200.webp")).size
    w, h = _dims[key]
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    c = f' class="{cls}"' if cls else ""
    return (f'<img{c} src="{p}assets/img/{key}-w1200.webp" srcset="{p}assets/img/{key}-w800.webp 800w, '
            f'{p}assets/img/{key}-w1200.webp 1200w" sizes="{sizes}" width="{w}" height="{h}" alt="{attr(alt)}" '
            f'decoding="async" {load}/>')


def photo(path, alt, w, h, p, cls="", eager=False):
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    c = f' class="{cls}"' if cls else ""
    return f'<img{c} src="{p}{path}" width="{w}" height="{h}" alt="{attr(alt)}" decoding="async" {load}/>'


# ------------------------------------------------------------------ content
SOLUTIONS = [
    {
        "id": "growth", "icon": "growth", "title": "Digital Growth & Marketing",
        "short": "SEO, performance marketing, digital strategy, content and online brand growth, planned around the enquiries your business needs.",
        "tags": ["SEO & local SEO", "Google & Meta ads", "Content", "Social media", "Analytics"],
        "image": "pexels-6476246", "image_alt": "Reviewing digital marketing results on a tablet",
        "lead": "Growth starts with being found by the right people. We plan search, content, social and paid media as one system and measure it on the enquiries it brings in, not on vanity numbers.",
        "includes": [
            ("Search & local SEO", "Technical, on-page and local SEO, Google Business Profile optimisation and AI-search visibility."),
            ("Performance marketing", "Google and Meta campaigns with proper conversion tracking, so every rupee can be traced to a result."),
            ("Content & social", "Content calendars, articles, creatives and short video that keep the brand consistent and useful."),
            ("Strategy & reporting", "Clear priorities, GA4 and Search Console set-up, and plain-language monthly reports."),
        ],
        "benefits": ["More qualified enquiries", "Lower cost per lead over time", "A brand customers recognise", "Decisions based on data"],
    },
    {
        "id": "web", "icon": "web", "title": "Website & Platform Development",
        "short": "Corporate websites, business websites, e-commerce and digital platforms that are fast, accessible and built to convert.",
        "tags": ["Corporate websites", "E-commerce", "Landing pages", "Web platforms"],
        "image": "pexels-36706460", "image_alt": "Developer building a website on two monitors",
        "lead": "Your website is often the first conversation a customer has with you. We design and build sites and platforms that load fast, read clearly on any screen and guide visitors to the next step.",
        "includes": [
            ("Corporate & business websites", "Structured, content-led sites with clear service pages and strong calls to action."),
            ("E-commerce", "Online stores with product pages, payments and order flows set up through trusted providers."),
            ("Platforms & portals", "Customer portals, booking systems and internal tools built around your workflow."),
            ("Performance & SEO foundations", "Core Web Vitals, structured data, accessibility and analytics from day one."),
        ],
        "benefits": ["Faster pages", "Higher conversion", "Easy to update", "Search-ready from launch"],
    },
    {
        "id": "automation", "icon": "auto", "title": "AI & Business Automation",
        "short": "Workflow automation, business process optimisation and practical AI integrations that save hours every week.",
        "tags": ["Workflow automation", "WhatsApp automation", "AI assistants", "Integrations"],
        "image": "pexels-16094042", "image_alt": "Working with an AI assistant on a laptop",
        "lead": "Most teams lose hours to copy-paste work: moving leads between tools, chasing follow-ups and building the same reports. We automate the repetitive parts and keep people in charge of the decisions.",
        "includes": [
            ("Workflow automation", "Connect forms, sheets, CRMs and email so data moves on its own, using tools like n8n and Apps Script."),
            ("WhatsApp & email automation", "Booking confirmations, reminders and campaigns on the official WhatsApp Business API."),
            ("Practical AI integrations", "AI-assisted drafting, classification and summaries placed where they genuinely save time."),
            ("Process review", "We map how work flows today and find the steps worth automating first."),
        ],
        "benefits": ["Hours saved each week", "Fewer missed leads", "Consistent follow-up", "Clear audit trail"],
    },
    {
        "id": "products", "icon": "product", "title": "Product & Technology Development",
        "short": "Digital products, SaaS concepts and technology-led solutions, from first idea to a working product.",
        "tags": ["SaaS products", "MVPs", "Dashboards", "APIs"],
        "image": "pexels-34804005", "image_alt": "Laptop showing code and a data dashboard",
        "lead": "Some problems need their own software. We help shape the idea, design the product and build a first version that real users can try, the same way we built LeadReach.",
        "includes": [
            ("Product discovery", "Define the problem, the users and the smallest version worth building."),
            ("SaaS & MVP development", "Multi-tenant apps with sign-up, plans, admin panels and the integrations they need."),
            ("Dashboards & data", "Clear views of leads, orders, campaigns or operations, on desktop and mobile."),
            ("APIs & integrations", "Connect your product to WhatsApp, Google, payment providers and other services."),
        ],
        "benefits": ["Own your software", "Ship a first version sooner", "Grow it with real feedback", "Built to scale"],
    },
]

INDUSTRIES = [
    ("health", "Healthcare", "Clinics, dental practices and labs that need patients and partners to find, trust and book them."),
    ("cart", "E-commerce & Retail", "Stores that want steady online sales, better product pages and repeat customers."),
    ("factory", "Manufacturing", "Manufacturers and suppliers reaching distributors and buyers beyond their region."),
    ("edu", "Education", "Schools, colleges and training centres building enquiries and admissions online."),
    ("brief", "Professional Services", "Consultants, firms and agencies that win clients through credibility and search."),
]

PRODUCTS = [
    {
        "slug": "leadreach", "name": "LeadReach", "mark": "L", "color": "#075BFF",
        "status": ("live", "Live"),
        "tagline": "Lead generation, lead management and customer engagement for local businesses.",
        "summary": "LeadReach finds high-rated local businesses on Google Maps, reaches them on WhatsApp and email from the client's own number, and collects every reply in one inbox.",
        "image": "leadreach-cover", "image_alt": "LeadReach landing page: new clients on autopilot",
        "facts": [("Status", "Live"), ("Built with", "Laravel, WhatsApp Cloud API, Google Maps Places API"), ("Plans", "From ₹3,499 a month")],
        "features": [
            ("search", "Smart lead finding", "Fresh, high-rated local businesses pulled from Google Maps for an industry and city, ranked by quality."),
            ("chat", "WhatsApp outreach", "Personalised template messages sent from each client's own verified WhatsApp number."),
            ("mail", "Email fallback", "Leads without WhatsApp are reached by email automatically."),
            ("layers", "One reply inbox", "Every reply in one place with delivery and read status."),
            ("flow", "Pipeline tracking", "Move each lead from New to Contacted to Converted."),
            ("shield", "Private by design", "Each client's data and keys are separated and encrypted."),
        ],
        "gallery": [("leadreach-how", "How LeadReach works and what's included."), ("leadreach-pricing", "Monthly plans with daily lead limits.")],
        "external": (LEADREACH_URL, "Visit LeadReach"),
    },
    {
        "slug": "dentalsuite", "name": "DentalSuite", "mark": "D", "color": "#08B9EF",
        "status": ("dev", "In development"),
        "tagline": "A developing set of digital tools for dental clinics and dental labs.",
        "summary": "DentalSuite brings together the tools dental businesses ask us for most: online appointment booking, WhatsApp reminders, lab case submission and patient review requests, in one place.",
        "facts": [("Status", "In development"), ("For", "Dental clinics and dental labs"), ("Availability", "Not yet available")],
        "features": [
            ("calendar", "Appointment booking", "Patients choose a treatment and time online, and the clinic confirms on WhatsApp."),
            ("chat", "Reminders & recalls", "Automatic WhatsApp reminders before visits and recall messages after treatment."),
            ("file", "Lab case portal", "Dentists send cases and scans to the lab in one format, with instant alerts."),
            ("star", "Review requests", "A simple way to ask happy patients for a Google review."),
            ("grid", "Clinic dashboard", "Bookings, cases and enquiries on one screen."),
            ("shield", "Privacy first", "Designed around careful handling of patient information."),
        ],
        "note": "DentalSuite is in development. The features above describe what we are building and may change before launch. The preview below is a concept design, not a screenshot of a released product.",
        "background": "It builds on booking and case-portal work we have delivered for dental practices and labs.",
    },
    {
        "slug": "astra-store", "name": "Astra Store", "mark": "S", "color": "#061632",
        "status": ("planned", "Planned"),
        "tagline": "A planned digital store for templates, resources and tools.",
        "summary": "Astra Store is our planned home for practical digital products: marketing templates, checklists, automation workflows and small tools that businesses can use on their own.",
        "facts": [("Status", "Planned"), ("Will offer", "Templates, checklists, workflows"), ("Purchases", "Not open yet")],
        "features": [
            ("file", "Templates", "Ready-to-edit marketing and business templates."),
            ("check", "Checklists", "Step-by-step checklists for SEO, websites and launches."),
            ("flow", "Automation workflows", "Importable workflows for common lead and follow-up tasks."),
            ("book", "Guides", "Short practical guides written from real projects."),
        ],
        "note": "Astra Store is planned and not open. Nothing can be bought or downloaded yet. You can browse the planned items and join the waitlist.",
    },
]
PRODUCT_BY = {p["slug"]: p for p in PRODUCTS}

STORE_ITEMS = [
    {
        "slug": "local-seo-starter-kit", "name": "Local SEO Starter Kit", "cat": "seo", "cat_label": "SEO", "icon": "pin",
        "summary": "Everything a local business needs to set up and maintain its Google presence.",
        "contents": ["Google Business Profile set-up checklist", "Local keyword and service-area planner", "Review request message templates", "Monthly local SEO maintenance checklist"],
        "for": "Clinics, shops, restaurants and service businesses that want to be found nearby.",
    },
    {
        "slug": "whatsapp-campaign-templates", "name": "WhatsApp Campaign Template Pack", "cat": "automation", "cat_label": "WhatsApp", "icon": "chat",
        "summary": "Message template drafts written to suit WhatsApp Business API approval guidelines.",
        "contents": ["Offer and announcement templates", "Appointment and reminder templates", "Follow-up and re-engagement templates", "Notes on variables and opt-out wording"],
        "for": "Businesses starting campaigns on the official WhatsApp Business API.",
    },
    {
        "slug": "website-launch-checklist", "name": "Website Launch Checklist", "cat": "web", "cat_label": "Websites", "icon": "web",
        "summary": "A pre-launch and post-launch checklist covering speed, SEO, tracking and content.",
        "contents": ["Technical SEO and indexing checks", "Speed and Core Web Vitals checks", "Analytics and conversion tracking set-up", "Content, accessibility and legal page checks"],
        "for": "Teams launching or relaunching a business website.",
    },
]

MARKET = [
    ("tools", "Tools", "LeadReach", "Lead generation SaaS: Google Maps leads, WhatsApp and email outreach, one reply inbox.", ("live", "Live"), "products/leadreach/", "View product", "product"),
    ("tools", "Tools", "DentalSuite", "Booking, reminders, lab cases and reviews for dental businesses.", ("dev", "In development"), "products/dentalsuite/", "View product", "tooth"),
    ("guides", "Guides", "Local SEO guide", "How to show up when people nearby search for what you sell.", ("article", "Free article"), "insights/local-seo-guide/", "Read the guide", "book"),
    ("guides", "Guides", "Website audit checklist", "A practical checklist to find what's holding a website back.", ("article", "Free article"), "insights/website-audit-checklist/", "Read the guide", "check"),
    ("guides", "Guides", "WhatsApp Business API guide", "Send personalised campaigns on the official API without a monthly fee.", ("article", "Free article"), "insights/whatsapp-business-api-india/", "Read the guide", "chat"),
    ("templates", "Templates", "Local SEO Starter Kit", "Checklists and templates for a strong local Google presence.", ("planned", "Planned"), "store/local-seo-starter-kit/", "View details", "pin"),
    ("templates", "Templates", "WhatsApp Campaign Template Pack", "Template drafts for offers, reminders and follow-ups.", ("planned", "Planned"), "store/whatsapp-campaign-templates/", "View details", "file"),
    ("workflows", "Workflows", "Lead follow-up workflow", "An automation that routes new leads and schedules follow-ups.", ("planned", "Planned"), "contact/?topic=automation", "Ask about it", "flow"),
    ("workflows", "Workflows", "Appointment reminder workflow", "Automatic WhatsApp reminders before appointments.", ("planned", "Planned"), "contact/?topic=automation", "Ask about it", "calendar"),
]

INTERESTS = [
    ("growth", "Digital growth & marketing"), ("web", "Website or platform development"), ("automation", "AI & business automation"),
    ("product", "Product or SaaS development"), ("leadreach", "LeadReach"), ("dentalsuite", "DentalSuite"),
    ("store", "Astra Store waitlist"), ("developers", "Developer early access"), ("partnership", "Partnership"), ("other", "Something else"),
]


# ------------------------------------------------------------------ insights (markdown)
def md_inline(text, p):
    text = esc(text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?!\w)", r"<em>\1</em>", text)
    slugs = set(n[:-3] for n in os.listdir(os.path.join(ROOT, "content", "insights")))

    def link(m):
        label, href = m.group(1), m.group(2)
        if href.startswith("http"):
            return f'<a href="{href}" rel="noopener" target="_blank">{label}</a>'
        name = href.split("/")[-1].replace(".html", "")
        if name in slugs:
            return f'<a href="{p}insights/{name}/">{label}</a>'
        return label
    return re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)


def slugify(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")


def md_to_html(body, p):
    out, toc, faqs = [], [], []
    first = True
    for block in re.split(r"\n\s*\n", body.strip()):
        lines = [l.rstrip() for l in block.strip().split("\n")]
        f = lines[0]
        m_img = re.match(r'!\[([^\]]*)\]\(([\w-]+)(?:\s+"([^"]*)")?\)$', f)
        if f.startswith("### "):
            t = re.sub(r"^\d+\.\s+", "", f[4:])
            out.append(f"<h3>{md_inline(t, p)}</h3>")
        elif f.startswith("## "):
            hid = slugify(f[3:])
            if f[3:].lower().startswith(("faq", "frequently")):
                out.append(f'<h2 id="{hid}">{md_inline(f[3:], p)}</h2>')
            else:
                toc.append((hid, f[3:]))
                out.append(f'<h2 id="{hid}">{md_inline(f[3:], p)}</h2>')
        elif m_img:
            alt, key, cap = m_img.groups()
            if os.path.exists(os.path.join(OUT, "assets", "img", f"{key}-w1200.webp")):
                cap_html = f"<figcaption>{md_inline(cap, p)}</figcaption>" if cap else ""
                out.append(f'<figure>{img(key, alt, "(min-width: 1000px) 720px, 100vw", p)}{cap_html}</figure>')
        elif f.startswith("Q: "):
            q = None
            for l in lines:
                if l.startswith("Q: "):
                    q = l[3:]
                elif l.startswith("A: ") and q:
                    faqs.append((q, l[3:]))
                    q = None
        elif all(re.match(r"[-*] ", l) for l in lines):
            out.append("<ul>" + "".join(f"<li>{md_inline(l[2:], p)}</li>" for l in lines) + "</ul>")
        elif all(re.match(r"\d+\. ", l) for l in lines):
            out.append("<ol>" + "".join(f"<li>{md_inline(l.split('. ', 1)[1], p)}</li>" for l in lines) + "</ol>")
        elif all(l.startswith(">") for l in lines):
            out.append('<aside class="pnote"><p>' + md_inline(" ".join(l.lstrip("> ") for l in lines), p) + "</p></aside>")
        else:
            cls = ' class="lead-p"' if first else ""
            first = False
            out.append(f"<p{cls}>" + md_inline(" ".join(lines), p) + "</p>")
    return "\n".join(out), toc, faqs


def load_posts(p):
    posts = []
    d = os.path.join(ROOT, "content", "insights")
    for name in sorted(os.listdir(d)):
        raw = open(os.path.join(d, name), encoding="utf-8").read()
        _, head_block, body = raw.split("---", 2)
        meta = {}
        for line in head_block.strip().split("\n"):
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
        meta["slug"] = name[:-3]
        meta["title_plain"] = re.sub(r"</?em>", "", meta["title"])
        meta["takeaways"] = [x.strip() for x in meta.get("takeaways", "").split("|") if x.strip()]
        meta["minutes"] = max(1, round(len(re.findall(r"\w+", body)) / 200))
        meta["body"] = body
        posts.append(meta)
    order = ["local-seo-guide", "whatsapp-business-api-india", "ai-search-optimization", "digital-marketing-for-dentists", "website-audit-checklist", "seo-vs-google-ads"]
    posts.sort(key=lambda x: order.index(x["slug"]) if x["slug"] in order else 99)
    return posts


# ------------------------------------------------------------------ layout
NAV = [("home", "Home", ""), ("solutions", "Solutions", "solutions/"), ("products", "Products", "products/"),
       ("marketplace", "Marketplace", "marketplace/"), ("insights", "Insights", "insights/")]
COMPANY = [("about", "About Us", "about/", "compass", "Who we are, our story and founder"),
           ("developers", "Developers", "developers/", "code", "Planned APIs and integrations"),
           ("store", "Digital Store", "store/", "store", "Planned templates and resources"),
           ("contact", "Contact", "contact/", "chat", "Start a conversation")]


def brand(p, footer=False):
    home = p or "./"
    if footer:
        return (f'<a class="brand brand-foot" href="{home}" aria-label="Astra Nexora home">'
                f'<img src="{p}assets/brand/an-logo-white.webp" width="640" height="400" alt="Astra Nexora, the next era in digital marketing"/></a>')
    return (f'<a class="brand" href="{home}" aria-label="Astra Nexora home">'
            f'<img src="{p}assets/brand/an-mark.webp" width="360" height="289" alt=""/>'
            f'<span class="brand-word"><b>ASTRA NE<i>X</i>ORA</b><small>The Next Era in Digital Marketing</small></span></a>')


def header(active, p):
    def cur(k):
        return ' aria-current="page"' if k == active else ""
    links = "".join(f'<a href="{p}{href}"{cur(k)}>{lbl}</a>' if href else f'<a href="{p or "./"}"{cur(k)}>{lbl}</a>' for k, lbl, href in NAV)
    company_active = active in [c[0] for c in COMPANY]
    drop = "".join(f'<a href="{p}{href}"{cur(k)}><span class="di">{ic(i)}</span><span><b>{lbl}</b><small>{d}</small></span></a>'
                   for k, lbl, href, i, d in COMPANY)
    mlinks = "".join(f'<a href="{p}{href}"{cur(k)}>{lbl}{ARROW}</a>' if href else f'<a href="{p or "./"}"{cur(k)}>{lbl}{ARROW}</a>' for k, lbl, href in NAV)
    mcomp = "".join(f'<a href="{p}{href}"{cur(k)}>{lbl}{ARROW}</a>' for k, lbl, href, _, _ in COMPANY)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<div class="wrap hdr">
{brand(p)}
<nav class="nav" aria-label="Main">
{links}
<div class="nav-drop{" active" if company_active else ""}"><button type="button" aria-expanded="false" aria-haspopup="true">Company {ic("chev")}</button><div class="drop">{drop}</div></div>
</nav>
<div class="hdr-cta">
<a class="btn btn-primary btn-sm" href="{p}contact/">Let's talk {ARROW}</a>
<button class="menu-btn" type="button" aria-controls="mnav" aria-expanded="false" aria-label="Open menu"><span></span><span></span><span></span></button>
</div>
</div>
</header>
<nav class="mnav" id="mnav" aria-label="Mobile">
{mlinks}
<div class="mgroup">Company</div>
{mcomp}
<a class="btn btn-primary" href="{p}contact/">Start a conversation</a>
</nav>'''


def footer(p):
    social = "".join(f'<a href="{u}" rel="noopener" target="_blank" aria-label="Astra Nexora on {n}">{ic(n.lower())}</a>' for n, u in SOCIAL)
    sol = "".join(f'<li><a href="{p}solutions/#{s["id"]}">{s["title"]}</a></li>' for s in SOLUTIONS)
    prod = "".join(f'<li><a href="{p}products/{x["slug"]}/">{x["name"]}</a></li>' for x in PRODUCTS) + f'<li><a href="{p}marketplace/">Marketplace</a></li>'
    return f'''<footer class="footer">
<div class="wrap">
<div class="foot-grid">
<div class="foot-brand">
{brand(p, footer=True)}
<p>Astra Nexora is a digital and technology company from Ramanathapuram, Tamil Nadu, helping businesses grow through digital marketing, websites, automation and software.</p>
<div class="socials">{social}</div>
</div>
<div class="foot-col"><h3>Company</h3><ul>
<li><a href="{p}about/">About Us</a></li><li><a href="{p}insights/">Insights</a></li><li><a href="{p}developers/">Developers</a></li><li><a href="{p}store/">Digital Store</a></li><li><a href="{p}contact/">Contact</a></li></ul></div>
<div class="foot-col"><h3>Solutions</h3><ul>{sol}</ul></div>
<div class="foot-col"><h3>Products</h3><ul>{prod}</ul></div>
<div class="foot-col"><h3>Contact</h3><ul>
<li><a href="mailto:{EMAIL}">{EMAIL}</a></li><li><a href="{WA}" rel="noopener" target="_blank">WhatsApp</a></li><li>{LOCATION.replace(", India", "")}</li><li><a href="{p}contact/">Contact form</a></li></ul></div>
</div>
<div class="foot-mega" aria-hidden="true">ASTRA NEXORA</div>
<div class="foot-bottom">
<span>© <span data-year>{datetime.date.today().year}</span> Astra Nexora. All rights reserved.</span>
<nav aria-label="Legal"><a href="{p}privacy/">Privacy Policy</a><a href="{p}terms/">Terms &amp; Conditions</a></nav>
</div>
</div>
</footer>'''


def cta_band(p, title="Let's build what's next.", text="Have a business idea, project or opportunity? Let's start a conversation."):
    return f'''<section class="sec tight" aria-labelledby="cta-title">
<div class="wrap">
<div class="cta" data-reveal>
<div class="cta-in">
<div><span class="eyebrow" style="color:var(--cyan)">Get in touch</span><h2 id="cta-title">{title}</h2><p>{text}</p></div>
<div class="actions"><a class="btn btn-light btn-lg" href="{WA}" rel="noopener" target="_blank">Start a Conversation {ARROW}</a><a class="btn btn-outline-light" href="{p}contact/">Contact Us</a></div>
</div>
</div>
</div>
</section>'''


def page(path, active, title, desc, body, schema=None, og_type="website"):
    depth = path.count("/")
    p = "../" * depth
    url = SITE_URL + path
    full_title = title if "Astra Nexora" in title else f"{title} | Astra Nexora"
    ld = ""
    if schema:
        ld = f'<script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@graph": schema}, ensure_ascii=False)}</script>\n'
    doc = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>{esc(full_title)}</title>
<meta name="description" content="{attr(desc)}"/>
<link rel="canonical" href="{url}"/>
<meta name="theme-color" content="#061632"/>
<meta property="og:type" content="{og_type}"/>
<meta property="og:site_name" content="Astra Nexora"/>
<meta property="og:title" content="{attr(full_title)}"/>
<meta property="og:description" content="{attr(desc)}"/>
<meta property="og:url" content="{url}"/>
<meta property="og:image" content="{SITE_URL}assets/og-image.jpg"/>
<meta name="twitter:card" content="summary_large_image"/>
<link rel="icon" href="{p}assets/brand/favicon-32.png" sizes="32x32" type="image/png"/>
<link rel="icon" href="{p}assets/brand/favicon-192.png" sizes="192x192" type="image/png"/>
<link rel="apple-touch-icon" href="{p}assets/brand/favicon-180.png"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"/>
<link rel="stylesheet" href="{p}css/style.css"/>
{ld}</head>
<body data-page="{active}">
{header(active, p)}
<main id="main">
{body(p)}
</main>
{footer(p)}
<script src="{p}js/main.js" defer></script>
</body>
</html>
'''
    target = os.path.join(OUT, path, "index.html") if path else os.path.join(OUT, "index.html")
    os.makedirs(os.path.dirname(target), exist_ok=True)
    with open(target, "w", encoding="utf-8") as f:
        f.write(doc)
    return path


def phero(p, crumbs, eyebrow, h1, lead, extra=""):
    cr = '<a href="{}">Home</a>'.format(p or "./") + "".join(
        f'<span aria-hidden="true">/</span>' + (f'<a href="{p}{h}">{esc(n)}</a>' if h else f'<span aria-current="page">{esc(n)}</span>') for n, h in crumbs)
    return f'''<section class="phero">
<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb">{cr}</nav>
<div class="phero-grid">
<div><span class="eyebrow">{eyebrow}</span><h1>{h1}</h1><p class="lead">{lead}</p></div>
<div>{extra}</div>
</div>
</div>
</section>'''


def crumb_schema(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i, "name": n, "item": SITE_URL + u} for i, (n, u) in enumerate(items, 1)]}


ORG = {
    "@type": "Organization", "@id": SITE_URL + "#org", "name": "Astra Nexora", "alternateName": "AstraNexora",
    "slogan": "The Next Era in Digital Marketing", "url": SITE_URL, "logo": SITE_URL + "assets/brand/favicon-512.png",
    "email": EMAIL, "foundingDate": "2025",
    "address": {"@type": "PostalAddress", "addressLocality": "Ramanathapuram", "addressRegion": "Tamil Nadu", "addressCountry": "IN"},
    "founder": {"@type": "Person", "name": FOUNDER["name"], "url": FOUNDER["portfolio"], "sameAs": [FOUNDER["linkedin"]]},
    "sameAs": [u for _, u in SOCIAL],
}


# ------------------------------------------------------------------ shared blocks
def product_visual(prod, p, big=False):
    s_cls, s_lbl = prod["status"]
    status = f'<span class="status {s_cls}"><i></i>{s_lbl}</span>'
    if prod.get("image"):
        sizes = "(min-width: 1000px) 640px, 100vw" if big else "(min-width: 1000px) 400px, 100vw"
        return status + img(prod["image"], prod["image_alt"], sizes, p)
    if prod["slug"] == "dentalsuite":
        rows = "".join("<div><i></i><em></em><strong></strong></div>" for _ in range(4))
        inner = f'''<div class="mock-top"><span class="dot" style="background:{prod["color"]}"></span><b>DentalSuite</b><span></span></div>
<div class="mock-row"><div></div><div></div><div></div></div>
<div class="mock-list">{rows}</div>'''
    else:
        inner = f'''<div class="mock-top"><span class="dot" style="background:{prod["color"]}"></span><b>Astra Store</b><span></span></div>
<div class="mock-shop"><div></div><div></div><div></div></div>'''
    return f'{status}<div class="mock" aria-hidden="true">{inner}</div><span class="concept-tag">Concept preview</span>'


def product_card(prod, p):
    return f'''<article class="prod" data-reveal>
<div class="prod-vis">{product_visual(prod, p)}</div>
<div class="prod-body">
<div class="prod-name"><span class="pm" style="background:{prod["color"]}">{prod["mark"]}</span><h3>{prod["name"]}</h3></div>
<p>{esc(prod["tagline"])}</p>
<a class="link" href="{p}products/{prod["slug"]}/">Product details {ARROW}</a>
</div>
</article>'''


def post_card(post, p, feature=False):
    cls = " feature" if feature else ""
    sizes = "(min-width: 1000px) 640px, 100vw" if feature else "(min-width: 1000px) 380px, 100vw"
    return f'''<article class="post{cls}" data-item data-cat="{slugify(post["category"])}" data-text="{attr((post["title_plain"] + " " + post["description"] + " " + post["category"]).lower())}" data-reveal>
<a class="post-img" href="{p}insights/{post["slug"]}/" tabindex="-1" aria-hidden="true">{img(post["image"], post.get("image_alt", ""), sizes, p)}</a>
<div class="post-body">
<div class="post-meta"><span class="cat">{esc(post["category"])}</span><span>{post["minutes"]} min read</span></div>
<h3><a href="{p}insights/{post["slug"]}/">{esc(post["title_plain"])}</a></h3>
<p>{esc(post["description"])}</p>
<a class="link" href="{p}insights/{post["slug"]}/" aria-label="Read more: {attr(post["title_plain"])}">Read more {ARROW}</a>
</div>
</article>'''


HERO_CHART = ('<svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">'
              '<defs><linearGradient id="hc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#075BFF" stop-opacity=".28"/>'
              '<stop offset="1" stop-color="#075BFF" stop-opacity="0"/></linearGradient></defs>'
              '<path d="M0 98 C30 92 45 70 75 74 S120 50 150 56 S200 28 230 34 S275 12 300 8 L300 120 L0 120Z" fill="url(#hc)"/>'
              '<path pathLength="1" d="M0 98 C30 92 45 70 75 74 S120 50 150 56 S200 28 230 34 S275 12 300 8" fill="none" stroke="#075BFF" stroke-width="2.5"/>'
              '<path d="M0 108 C40 104 70 96 110 96 S180 84 220 80 S270 70 300 66" fill="none" stroke="#08B9EF" stroke-width="2" stroke-dasharray="5 5"/>'
              '</svg>')

HERO_ART = f'''<div class="art" aria-hidden="true">
<div class="art-orb"></div>
<svg class="art-rings" viewBox="0 0 600 560" fill="none">
<defs><linearGradient id="starGrad" x1="0" x2="1"><stop offset="0" stop-color="#08B9EF" stop-opacity="0"/><stop offset="1" stop-color="#075BFF"/></linearGradient></defs>
<ellipse class="r1" cx="380" cy="230" rx="250" ry="92" transform="rotate(-18 380 230)" stroke-width="1.2"/>
<ellipse class="r2" cx="380" cy="230" rx="300" ry="130" transform="rotate(-18 380 230)" stroke-width="1.2"/>
<path class="star" d="M40 120 Q 260 40 520 70 L 522 74 Q 270 52 44 128 Z"/>
<circle cx="522" cy="72" r="5" fill="#075BFF"/>
</svg>
<div class="laptop">
<div class="lp-screen"><div class="ui">
<div class="ui-side"><span class="lg"></span><i class="on"></i><i></i><i></i><i></i><i></i></div>
<div class="ui-main"><div class="ui-top"><b>Growth overview</b><span></span></div>
<div class="ui-kpis"><div><em></em><strong></strong></div><div><em></em><strong></strong></div><div><em></em><strong></strong></div></div>
<div class="ui-chart">{HERO_CHART}</div></div>
</div></div>
<div class="lp-base"></div>
</div>
<div class="float f1"><span class="fi">{ic("growth")}</span><span><b>Digital growth</b>Search, content &amp; ads</span></div>
<div class="float f2"><span class="fi">{ic("auto")}</span><span><b>Automation</b>Workflows that run themselves</span></div>
<div class="float f3"><span class="fi">{ic("product")}</span><span><b>Products</b>SaaS built in-house</span></div>
</div>'''


# ------------------------------------------------------------------ shared blocks
MARQUEE = ["SEO & Local SEO", "Google & Meta Ads", "WhatsApp Business API", "Websites & Platforms", "Workflow Automation",
           "AI Integrations", "SaaS Products", "Analytics & Reporting", "Content & Social Media", "Lead Generation"]

PROCESS = [
    ("search", "Discover", "We learn your business, your customers and your goals, and review what you already have online."),
    ("target", "Plan", "A clear scope: what to do first, what can wait, and how we will measure it."),
    ("layers", "Build", "Websites, campaigns, automations or software, delivered in stages you can review."),
    ("growth", "Grow", "Plain-language reporting, then we improve what works and keep building."),
]

TECH = [
    ("growth", "Marketing & search", ["Google Search Console", "Google Analytics 4", "Google Ads", "Meta Ads", "Google Business Profile"]),
    ("code", "Build", ["HTML, CSS & JavaScript", "Laravel & PHP", "REST APIs", "Responsive, accessible front-ends"]),
    ("auto", "Automate", ["n8n workflows", "Google Apps Script", "WhatsApp Cloud API", "Google Maps Places API"]),
]

FAQS = [
    ("Where is Astra Nexora based?", "We are based in Ramanathapuram, Tamil Nadu, and work with businesses across India, mostly remotely over WhatsApp, email and calls."),
    ("Can I hire you for just one service?", "Yes. Digital marketing, websites, automation and product development each work on their own, and they also fit together as one plan when you need that."),
    ("Is LeadReach available now?", "Yes. LeadReach is live, with monthly plans listed on its product page. You can open it and try it from the LeadReach page."),
    ("Are DentalSuite and Astra Store available?", "Not yet. DentalSuite is in development and Astra Store is planned. Their pages say so clearly, and nothing can be bought or downloaded until they launch."),
    ("Do you guarantee search rankings?", "No one honestly can. We plan and measure the work that improves visibility, and we report on enquiries and leads, not on promises."),
    ("How do we get started?", "Send a message through the contact page or WhatsApp. We usually reply within one working day, ask a few questions about your goals and suggest a sensible first step."),
]


SOL_FAQS = [
    ("What do I get from digital growth work?", "A plan built around enquiries: search and local SEO, content, ads where they make sense, and tracking that shows which work produced which lead."),
    ("Do you build websites on a platform or from scratch?", "We choose per project. Content-led business sites are often hand-built for speed and search; stores and portals may use trusted platforms or custom code."),
    ("What can be automated?", "Repetitive steps between tools: new-lead alerts, follow-up messages, booking reminders, report building and data entry. We start with the one that saves the most time."),
    ("Can you build software, not just websites?", "Yes. LeadReach is a SaaS product we designed and built ourselves, and we use the same approach for client ideas, starting with the smallest useful first version."),
    ("Do I have to buy everything together?", "No. Each solution stands alone. Many clients begin with one and add others once the first one is working."),
]


def marquee_block():
    items = "".join(f"<li>{ic('spark')}{esc(t)}</li>" for t in MARQUEE)
    return f'<div class="marquee" aria-label="What we work on"><ul class="mq-track">{items}{items}</ul></div>'


def process_block(p):
    steps = "".join(
        f'<li class="step" data-reveal style="--d:{i * 110}ms"><span class="step-n">{ic(icn)}</span><h3>{t}</h3><p>{d}</p></li>'
        for i, (icn, t, d) in enumerate(PROCESS))
    return f'''<section class="sec" aria-labelledby="proc-title">
<div class="wrap">
<div class="sec-head split"><div><span class="eyebrow">How we work</span><h2 id="proc-title">A simple process, in the open.</h2></div><p class="lead">Four steps, the same on a small website or a software product. You always know what is happening and what comes next.</p></div>
<ol class="process" data-line>{steps}</ol>
</div>
</section>'''


def tech_block():
    cols = ""
    for icn, title, items in TECH:
        chips = "".join(f"<li>{esc(x)}</li>" for x in items)
        cols += f'<div class="tcol" data-reveal data-spot><span class="ti">{ic(icn)}</span><h3>{title}</h3><ul class="chips-static">{chips}</ul></div>'
    return f'''<section class="sec soft" aria-labelledby="tech-title">
<div class="wrap">
<div class="sec-head split"><div><span class="eyebrow">Tools &amp; platforms</span><h2 id="tech-title">What we work with every day.</h2></div><p class="lead">The platforms behind our client projects and our own products. We pick tools for the job, not the other way round.</p></div>
<div class="tgrid">{cols}</div>
</div>
</section>'''


def faq_block(items=None, title="Questions we hear often.", eyebrow="FAQ"):
    items = items or FAQS
    qa = "".join(f'<details class="qa" data-reveal><summary>{esc(q)}<span class="qa-i">{ic("chev")}</span></summary><div class="qa-a"><p>{esc(a)}</p></div></details>' for q, a in items)
    return f'''<section class="sec" aria-labelledby="faq-title">
<div class="wrap faq-wrap">
<div class="faq-intro" data-reveal><span class="eyebrow">{eyebrow}</span><h2 id="faq-title">{title}</h2><p class="lead">Straight answers. If yours is not here, send us a message.</p><a class="btn btn-ghost" href="CONTACT_HREF">Ask us directly {ARROW}</a></div>
<div class="faqs">{qa}</div>
</div>
</section>'''


def faq_schema(items=None):
    items = items or FAQS
    return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}


def spotlight(p):
    lr = PRODUCT_BY["leadreach"]
    shots = [("leadreach-cover", "Overview", "LeadReach landing page: new clients on autopilot"),
             ("leadreach-how", "How it works", "How LeadReach works and what is included"),
             ("leadreach-pricing", "Plans", "LeadReach monthly plans with daily lead limits")]
    tabs = "".join(f'<button type="button" role="tab" id="lt{i}" aria-controls="lp{i}" aria-selected="{"true" if i == 0 else "false"}" tabindex="{0 if i == 0 else -1}">{lbl}</button>' for i, (_, lbl, _) in enumerate(shots))
    panes = "".join(f'<div class="shot" role="tabpanel" id="lp{i}" aria-labelledby="lt{i}"{"" if i == 0 else " hidden"}>{img(k, alt, "(min-width: 1000px) 640px, 100vw", p)}</div>' for i, (k, _, alt) in enumerate(shots))
    feats = "".join(f'<li>{ic("check")}<span><b>{t}</b> {esc(d.split(".")[0])}.</span></li>' for _, t, d in lr["features"][:4])
    return f'''<section class="spot" aria-labelledby="spot-title">
<div class="wrap spot-grid">
<div class="spot-copy" data-reveal>
<span class="eyebrow" style="color:var(--cyan)">Product spotlight</span>
<h2 id="spot-title">LeadReach finds the clients, you close them.</h2>
<p class="lead">{esc(lr["summary"])}</p>
<ul class="spot-feats">{feats}</ul>
<div class="actions"><a class="btn btn-light" href="{lr["external"][0]}" rel="noopener" target="_blank">{lr["external"][1]} {ARROW_UR}</a><a class="btn btn-outline-light" href="{p}products/leadreach/">Product details</a></div>
</div>
<div class="spot-shots" data-reveal>
<div class="browser"><div class="b-bar"><i></i><i></i><i></i><span class="status live"><i></i>Live</span></div>
<div class="tabs" role="tablist" aria-label="LeadReach screens">{tabs}</div>
<div class="b-body">{panes}</div></div>
</div>
</div>
</section>'''


IND_IMG = {
    "Healthcare": ("pexels-4270093", "Dental patient and clinician reviewing a plan on a tablet"),
    "E-commerce & Retail": ("pexels-4467737", "Browsing an online store on a phone with a laptop open"),
    "Manufacturing": ("pexels-12969403", "Laptop showing a business analytics dashboard"),
    "Education": ("pexels-39205089", "Trainer presenting at a whiteboard to a small group"),
    "Professional Services": ("pexels-39190577", "Team reviewing a presentation screen in a meeting"),
}


# ------------------------------------------------------------------ pages
STATEMENT = ("We help businesses get found, get organised and get ahead. "
             "Digital marketing and websites today, our own software for what comes next.")
HL = {"found,", "organised", "ahead.", "software"}

BIG_ROWS = [
    ["Digital growth", "Websites", "Automation", "SaaS products"],
    ["Local SEO", "WhatsApp API", "AI integrations", "Lead generation"],
]


def home(posts):
    def body(p):
        words = STATEMENT.split(" ")
        stmt = "".join(f'<span class="sw{" hl" if w in HL else ""}">{esc(w)}</span> ' for w in words)
        svc = ""
        for k, sol in enumerate(SOLUTIONS, 1):
            im = f'{p}assets/img/{sol["image"]}-w800.webp'
            svc += (f'<li><a class="svc" href="{p}solutions/#{sol["id"]}" data-peek="{im}" data-cursor="View">'
                    f'<span class="svc-n">0{k}</span><h3>{sol["title"]}</h3><p>{sol["short"]}</p>'
                    f'<span class="svc-go">{ARROW}</span>'
                    f'<img class="svc-img" src="{im}" width="800" height="533" alt="{attr(sol["image_alt"])}" loading="lazy" decoding="async"/></a></li>')
        rail = ""
        for i, t, d in INDUSTRIES:
            k, alt = IND_IMG[t]
            rail += (f'<article class="rcard">{img(k, alt, "320px", p)}<div class="rcard-in"><span class="ii">{ic(i)}</span>'
                     f'<h3>{t}</h3><p>{d}</p></div></article>')
        mq = ""
        for r, row in enumerate(BIG_ROWS):
            items = "".join(f'<li class="{"fill" if j % 2 else "line"}">{esc(x)}</li>' for j, x in enumerate(row))
            mq += f'<div class="bigmq r{r}" aria-hidden="true"><ul class="bigmq-track">{items}{items}{items}</ul></div>'
        prods = "".join(product_card(x, p) for x in PRODUCTS)
        why = [("target", "Strategic thinking", "Every project starts with your business goals and the few things that will move them."),
               ("spark", "Creative execution", "Clean design and clear writing that make a business look as good as it is."),
               ("auto", "Technology-led solutions", "Automation and software where they genuinely save time or open new revenue."),
               ("brief", "Practical business understanding", "Advice grounded in how small and growing businesses actually operate."),
               ("compass", "Long-term growth mindset", "Foundations that keep paying off: search visibility, data and systems you own.")]
        whys = "".join(f'<li data-reveal data-spot style="--d:{i * 70}ms"><span class="wn">{ic(icn)}</span><h3>{t}</h3><p>{d}</p></li>' for i, (icn, t, d) in enumerate(why))
        cards = "".join(post_card(x, p) for x in posts[:3])
        faq = faq_block().replace("CONTACT_HREF", p + "contact/")
        return f'''<section class="hero2" aria-labelledby="hero-title">
<canvas class="globe" aria-hidden="true"></canvas>
<div class="hero2-fade" aria-hidden="true"></div>
<div class="wrap hero2-in">
<span class="hero-tag rise" style="--d:.05s"><b>Astra Nexora</b>Digital &amp; technology company</span>
<h1 id="hero-title" class="mega"><span class="ln"><span>Building</span></span><span class="ln"><span class="grad-text">What's Next.</span></span></h1>
<p class="lead rise" style="--d:.45s">We combine digital thinking, creative strategy and emerging technology to help businesses move forward.</p>
<div class="actions rise" style="--d:.55s"><a class="btn btn-primary btn-lg" href="{p}solutions/">Explore Solutions {ARROW}</a><a class="btn btn-ghost btn-lg" href="{p}about/">Discover Astra Nexora</a></div>
</div>
<div class="wrap hero2-foot rise" style="--d:.8s"><span class="loc">{ic("pin")}Based in Ramanathapuram · Working across India</span><a class="scroll-cue" href="#story" aria-label="Scroll down"><i></i>Scroll</a></div>
</section>

<section class="story" id="story" aria-label="What Astra Nexora does">
<div class="wrap"><p class="story-text" data-scrub>{stmt}</p></div>
</section>

<section class="sec tight" aria-labelledby="sol-title">
<div class="wrap">
<div class="idx"><span>Services</span><h2 id="sol-title" class="sr-only">What we do</h2></div>
<ul class="svc-list">{svc}</ul>
</div>
</section>

<section class="sec soft rail-sec" aria-labelledby="ind-title">
<div class="wrap sec-head split"><div><span class="eyebrow">Industries &amp; expertise</span><h2 id="ind-title">Where we focus our work.</h2></div>
<div class="rail-ctl"><button type="button" data-rail="-1" aria-label="Previous">{ARROW}</button><button type="button" data-rail="1" aria-label="Next">{ARROW}</button></div></div>
<div class="rail" tabindex="0" aria-label="Industries we serve">{rail}</div>
</section>

<section class="bigmq-wrap" aria-hidden="true">{mq}</section>

{spotlight(p)}

{process_block(p)}

<section class="sec" aria-labelledby="prod-title">
<div class="wrap">
<div class="sec-head split"><div><span class="eyebrow">Featured products</span><h2 id="prod-title">Products we build and run.</h2></div><p class="lead">One product is live, one is in development and one is planned. Each card shows exactly where it stands.</p></div>
<div class="prod-grid">{prods}</div>
<p style="margin-top:28px"><a class="link" href="{p}products/">See all products {ARROW}</a></p>
</div>
</section>

{tech_block()}

<section class="sec" aria-labelledby="about-title">
<div class="wrap split">
<div class="photo-stack" data-reveal>
<div class="p-main">{img("pexels-7598011", "Brand strategy planning on a clipboard", "(min-width: 900px) 560px, 100vw", p)}</div>
<div class="p-card"><b>Astra + Nexora</b><span>A shooting star for the next era.</span></div>
</div>
<div data-reveal>
<span class="eyebrow">About Astra Nexora</span>
<h2 id="about-title">Ideas today. Possibilities tomorrow.</h2>
<p class="lead" style="margin-top:16px">Astra Nexora is a digital and technology company founded in 2025 in Ramanathapuram, Tamil Nadu. We help businesses grow through digital marketing today, and we are building the software and platforms that will power the next stage.</p>
<div class="meaning"><div><b>Astra</b><span>A shooting star: fast, bright and forward-moving.</span></div><div><b>Nexora</b><span>The next era: what comes after today's way of working.</span></div></div>
<div class="vm">
<div><b>Vision</b><p>To become a trusted digital and technology partner for businesses ready for what comes next.</p></div>
<div><b>Mission</b><p>To combine strategy, creativity and technology into work that brings measurable, lasting growth.</p></div>
</div>
<div class="founder">{photo("assets/img/s-saktheeswaran-founder-astra-nexora-w480.webp", "S. Saktheeswaran, founder of Astra Nexora", 480, 600, p)}<div><b>{FOUNDER["name"]}</b><span>{FOUNDER["role"]}</span><a class="link" href="{p}about/#founder">Meet the founder {ARROW}</a></div></div>
<p style="margin-top:24px"><a class="btn btn-ghost" href="{p}about/">Our story {ARROW}</a></p>
</div>
</div>
</section>

<section class="sec soft" aria-labelledby="why-title">
<div class="wrap">
<div class="sec-head"><span class="eyebrow">Why Astra Nexora</span><h2 id="why-title">How we think about your growth.</h2></div>
<ul class="why">{whys}</ul>
</div>
</section>

{faq}

<section class="sec soft" aria-labelledby="ins-title">
<div class="wrap">
<div class="sec-head split"><div><span class="eyebrow">Insights &amp; resources</span><h2 id="ins-title">Practical guides from real work.</h2></div><p class="lead">Straightforward articles on search, websites, WhatsApp and automation for growing businesses.</p></div>
<div class="posts">{cards}</div>
<p style="margin-top:28px"><a class="link" href="{p}insights/">All insights {ARROW}</a></p>
</div>
</section>

{cta_band(p)}'''
    schema = [ORG, {"@type": "WebSite", "@id": SITE_URL + "#website", "name": "Astra Nexora", "url": SITE_URL, "publisher": {"@id": SITE_URL + "#org"}}, faq_schema()]
    return page("", "home", "Astra Nexora | Digital & Technology Company",
                "Astra Nexora combines digital marketing, websites, automation and emerging technology to help businesses move forward. Building what's next.",
                body, schema)


def about():
    def body(p):
        values = [("target", "Clarity", "Plain language, clear priorities and honest reporting."),
                  ("bulb", "Curiosity", "We keep learning, testing and improving what works."),
                  ("shield", "Integrity", "No inflated claims, no fake numbers, no shortcuts that hurt you later."),
                  ("layers", "Craft", "Work we are proud to put our name on, down to the details."),
                  ("users", "Partnership", "We work as an extension of your team, not a distant vendor.")]
        vals = "".join(f'<div class="card" data-reveal><span class="ci">{ic(i)}</span><h3>{t}</h3><p>{d}</p></div>' for i, t, d in values)
        timeline = [("2022", "Started in digital marketing, building skills in SEO and web development."),
                    ("2024", "Expanded into branding and content strategy for growing businesses."),
                    ("2025", "Founded Astra Nexora in Ramanathapuram, Tamil Nadu."),
                    ("Today", "Delivering marketing, websites and automation, and building products such as LeadReach.")]
        tl = "".join(f'<li><h3>{y}</h3><p>{t}</p></li>' for y, t in timeline)
        return f'''{phero(p, [("About Us", None)], "About us", "A digital company with a technology future.", "Astra Nexora helps businesses grow through digital marketing, websites and automation, and is building the software and platforms for what comes next.")}

<section class="sec" aria-labelledby="ov-title">
<div class="wrap split">
<div data-reveal>
<span class="eyebrow">Company overview</span>
<h2 id="ov-title">Who we are.</h2>
<p class="lead" style="margin-top:16px">Astra Nexora is a digital and technology company founded in 2025 in Ramanathapuram, Tamil Nadu, working with businesses across India.</p>
<p>Today our work is digital growth: search and local SEO, performance marketing, content, websites and the automation that connects them. We also build our own software. LeadReach, our lead generation product, is live, and DentalSuite is in development.</p>
<p>Our long-term ambition is to grow into a broader technology company with software products, SaaS, automation and digital platforms. We are building toward that step by step, and we only call something available when it is.</p>
</div>
<div class="photo-stack" data-reveal>
<div class="p-main">{img("pexels-34804005", "Laptop showing code and a data dashboard", "(min-width: 900px) 560px, 100vw", p)}</div>
<div class="p-card"><b>Founded 2025</b><span>Ramanathapuram, Tamil Nadu</span></div>
</div>
</div>
</section>

<section class="sec soft" aria-labelledby="mean-title">
<div class="wrap">
<div class="sec-head center"><span class="eyebrow">Brand meaning</span><h2 id="mean-title">Astra Nexora: a shooting star for the next era.</h2><p class="lead">The name says what we want to be for the businesses we work with.</p></div>
<div class="grid-2">
<div class="card" data-reveal><span class="ci">{ic("star")}</span><h3>Astra: the shooting star</h3><p>Speed, direction and a little brilliance. A shooting star moves forward with purpose and is noticed. That is what we want for our clients' brands.</p></div>
<div class="card" data-reveal><span class="ci">{ic("compass")}</span><h3>Nexora: the next era</h3><p>The way businesses find customers and run their work is changing fast. We help them step into that next era with confidence instead of catching up later.</p></div>
</div>
</div>
</section>

<section class="sec" aria-labelledby="story-title">
<div class="wrap split">
<div data-reveal>
<span class="eyebrow">Our story</span>
<h2 id="story-title">From digital marketing to digital products.</h2>
<p class="lead" style="margin-top:16px">Astra Nexora grew out of hands-on digital marketing work: websites, SEO and campaigns for clinics, labs and local brands.</p>
<p>Along the way the same problems kept coming up: leads that slipped through the cracks, follow-ups that depended on memory, and tools that cost a lot without fitting the business. So we started building our own systems to solve them, and some of those systems are becoming products.</p>
<div class="vm">
<div><b>Vision</b><p>To become a trusted digital and technology partner for businesses ready for what comes next.</p></div>
<div><b>Mission</b><p>To combine strategy, creativity and technology into work that brings measurable, lasting growth.</p></div>
</div>
</div>
<div data-reveal><ol class="steps" style="grid-template-columns:1fr 1fr">{tl}</ol></div>
</div>
</section>

<section class="sec soft" aria-labelledby="val-title">
<div class="wrap">
<div class="sec-head"><span class="eyebrow">Values</span><h2 id="val-title">What we hold ourselves to.</h2></div>
<div class="grid-3">{vals}</div>
</div>
</section>

<section class="sec" id="founder" aria-labelledby="founder-title">
<div class="wrap split">
<div class="photo-stack" data-reveal>
<div class="p-main">{photo("assets/img/s-saktheeswaran-founder-astra-nexora-w720.webp", "S. Saktheeswaran, founder and Managing Director of Astra Nexora", 720, 900, p)}</div>
<div class="p-card"><b>{FOUNDER["name"]}</b><span>{FOUNDER["role"]}</span></div>
</div>
<div data-reveal>
<span class="eyebrow">Founder</span>
<h2 id="founder-title">{FOUNDER["name"]} ({FOUNDER["short"]})</h2>
<p class="lead" style="margin-top:16px">{FOUNDER["name"]} is the founder and Managing Director of Astra Nexora. He is from Ramanathapuram and works across SEO, websites, marketing automation and software.</p>
<p>He started in digital marketing in 2022, built websites, SEO and automation for clinics, dental labs and local brands, and founded Astra Nexora in 2025. He leads strategy and delivery himself, and designed and built LeadReach, the company's lead generation product.</p>
<ul class="ticks" style="margin:22px 0 28px">
<li>{ic("check")}<span>Digital marketing, SEO and local SEO</span></li>
<li>{ic("check")}<span>Website and platform development</span></li>
<li>{ic("check")}<span>Marketing automation and WhatsApp Business API</span></li>
<li>{ic("check")}<span>SaaS product design and development</span></li>
</ul>
<div class="actions"><a class="btn btn-primary" href="{FOUNDER["linkedin"]}" rel="noopener" target="_blank">LinkedIn {ARROW_UR}</a><a class="btn btn-ghost" href="{FOUNDER["portfolio"]}" rel="noopener" target="_blank">Founder portfolio {ARROW_UR}</a></div>
</div>
</div>
</section>

<section class="sec soft" aria-labelledby="id-title">
<div class="wrap">
<div class="sec-head split"><div><span class="eyebrow">Our identity</span><h2 id="id-title">A shooting star over a rising A.</h2></div><p class="lead">The mark pairs a strong, upright A with a bright arc crossing it: direction, momentum and the next era. Navy for trust, electric blue and cyan for energy.</p></div>
<div class="logo-pair" data-reveal>
<figure class="lp-light"><img src="{p}assets/brand/an-logo.webp" width="640" height="402" alt="Astra Nexora logo on a light background" loading="lazy"/></figure>
<figure class="lp-dark"><img src="{p}assets/brand/an-logo-white.webp" width="640" height="400" alt="Astra Nexora logo in white on a dark background" loading="lazy"/></figure>
</div>
<ul class="swatches" aria-label="Brand colours"><li><i style="background:#061632"></i>Navy<small>#061632</small></li><li><i style="background:#075BFF"></i>Electric blue<small>#075BFF</small></li><li><i style="background:#08B9EF"></i>Cyan<small>#08B9EF</small></li><li><i style="background:#F5F8FD;border:1px solid #E6ECF4"></i>Soft white<small>#F5F8FD</small></li></ul>
</div>
</section>

{cta_band(p, "Work with Astra Nexora.", "Tell us where your business wants to go next, and we'll show you how we would get there.")}'''
    schema = [ORG, crumb_schema([("Home", ""), ("About Us", "about/")]), {"@type": "AboutPage", "name": "About Astra Nexora", "url": SITE_URL + "about/"}]
    return page("about/", "about", "About Us",
                "About Astra Nexora: a digital and technology company from Ramanathapuram, founded in 2025 by S. Saktheeswaran. Our story, vision, mission and values.",
                body, schema)


def solutions():
    def body(p):
        blocks = ""
        for k, s in enumerate(SOLUTIONS, 1):
            inc = "".join(f'<div class="card"><h3>{t}</h3><p>{d}</p></div>' for t, d in s["includes"])
            ben = "".join(f"<li>{b}</li>" for b in s["benefits"])
            blocks += f'''<article class="sol-block" id="{s["id"]}">
<div class="media" data-reveal>{img(s["image"], s["image_alt"], "(min-width: 900px) 560px, 100vw", p)}</div>
<div data-reveal>
<span class="num">Solution 0{k}</span>
<h2>{s["title"]}</h2>
<p class="lead">{s["lead"]}</p>
<div class="grid-2">{inc}</div>
<ul class="benefit" aria-label="Benefits">{ben}</ul>
<div class="actions"><a class="btn btn-primary" href="{p}contact/?topic={s["id"] if s["id"] != "products" else "product"}">Discuss this solution {ARROW}</a></div>
</div>
</article>'''
        jump = "".join(f'<a class="chip" style="display:inline-flex;align-items:center" href="#{s["id"]}">{s["title"]}</a>' for s in SOLUTIONS)
        return f'''{phero(p, [("Solutions", None)], "Solutions", "Solutions for every stage of growth.", "Four connected areas of work: digital growth, websites and platforms, automation and AI, and product development. Use one, or combine them into one plan.", f'<nav class="chips" aria-label="Jump to a solution">{jump}</nav>')}
<div class="wrap">{blocks}</div>
{process_block(p)}
{faq_block(SOL_FAQS, "Before you choose a solution.", "Solutions FAQ").replace("CONTACT_HREF", p + "contact/")}
{cta_band(p, "Not sure which solution fits?", "Describe your goal and we'll recommend where to start, with no obligation.")}'''
    schema = [crumb_schema([("Home", ""), ("Solutions", "solutions/")]), faq_schema(SOL_FAQS)] + [
        {"@type": "Service", "name": s["title"], "description": s["short"], "provider": {"@id": SITE_URL + "#org"}, "url": SITE_URL + "solutions/#" + s["id"]} for s in SOLUTIONS]
    return page("solutions/", "solutions", "Solutions",
                "Digital growth and marketing, website and platform development, AI and business automation, and product development from Astra Nexora.",
                body, schema)


def products():
    def body(p):
        cards = "".join(product_card(x, p) for x in PRODUCTS)
        legend = ('<div class="chips" aria-label="Status legend" style="gap:10px">'
                  '<span class="status live"><i></i>Live: available to use</span>'
                  '<span class="status dev"><i></i>In development: being built</span>'
                  '<span class="status planned"><i></i>Planned: not started or not open</span></div>')
        return f'''{phero(p, [("Products", None)], "Products", "Software we build, run and plan.", "Our products grow out of problems we see in client work. Each one shows its real status, so you always know what you can use today.", legend)}
<section class="sec"><div class="wrap"><div class="prod-grid">{cards}</div></div></section>
{spotlight(p)}
<section class="sec soft" aria-labelledby="custom-title">
<div class="wrap split">
<div data-reveal><span class="eyebrow">Custom products</span><h2 id="custom-title">Need a product of your own?</h2><p class="lead" style="margin-top:16px">We design and build software around how a business works: lead tools, booking and case portals, dashboards and full SaaS products.</p>
<div class="actions" style="margin-top:24px"><a class="btn btn-primary" href="{p}solutions/#products">Product development {ARROW}</a><a class="btn btn-ghost" href="{p}contact/?topic=product">Discuss an idea</a></div></div>
<div class="photo-stack" data-reveal><div class="p-main">{img("pexels-36706460", "Developer building a web application on two monitors", "(min-width: 900px) 560px, 100vw", p)}</div></div>
</div>
</section>
{cta_band(p)}'''
    return page("products/", "products", "Products",
                "LeadReach (live), DentalSuite (in development) and Astra Store (planned): software products from Astra Nexora, with their real status.",
                body, [crumb_schema([("Home", ""), ("Products", "products/")])])


def product_page(prod):
    def body(p):
        s_cls, s_lbl = prod["status"]
        facts = "".join(f"<div><small>{k}</small><b>{v}</b></div>" for k, v in prod["facts"])
        feats = "".join(f'<div class="card" data-reveal><span class="ci">{ic(i)}</span><h3>{t}</h3><p>{d}</p></div>' for i, t, d in prod["features"])
        note = f'<div class="notice" style="margin-top:28px">{ic("info")}<p>{esc(prod["note"])}</p></div>' if prod.get("note") else ""
        bg = f'<p>{esc(prod["background"])}</p>' if prod.get("background") else ""
        if prod.get("external"):
            u, l = prod["external"]
            acts = f'<a class="btn btn-primary" href="{u}" rel="noopener" target="_blank">{l} {ARROW_UR}</a><a class="btn btn-ghost" href="{p}contact/?topic={prod["slug"]}">Talk to us</a>'
        elif prod["slug"] == "astra-store":
            acts = f'<a class="btn btn-primary" href="{p}store/">Browse planned items {ARROW}</a><a class="btn btn-ghost" href="{p}contact/?topic=store">Join the waitlist</a>'
        else:
            acts = f'<a class="btn btn-primary" href="{p}contact/?topic={prod["slug"]}">Register interest {ARROW}</a><a class="btn btn-ghost" href="{p}products/">All products</a>'
        gal = ""
        if prod.get("gallery"):
            figs = "".join(f'<figure data-reveal>{img(k, c, "(min-width: 760px) 580px, 100vw", p)}<figcaption>{c}</figcaption></figure>' for k, c in prod["gallery"])
            gal = f'<section class="sec soft" aria-labelledby="g-title"><div class="wrap"><div class="sec-head"><span class="eyebrow">Screenshots</span><h2 id="g-title">Inside {prod["name"]}.</h2></div><div class="gallery">{figs}</div></div></section>'
        others = "".join(product_card(x, p) for x in PRODUCTS if x is not prod)
        return f'''<section class="phero">
<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="{p}">Home</a><span aria-hidden="true">/</span><a href="{p}products/">Products</a><span aria-hidden="true">/</span><span aria-current="page">{prod["name"]}</span></nav>
<div class="pd-hero">
<div>
<span class="status {s_cls}"><i></i>{s_lbl}</span>
<h1 style="margin-top:18px">{prod["name"]}</h1>
<p class="lead">{esc(prod["summary"])}</p>
{bg}
<div class="actions" style="margin-top:26px">{acts}</div>
<div class="facts">{facts}</div>
</div>
<div class="pd-shot">{product_visual(prod, p, big=True)}</div>
</div>
{note}
</div>
</section>
<section class="sec" aria-labelledby="f-title"><div class="wrap"><div class="sec-head"><span class="eyebrow">{"Features" if s_cls == "live" else "Planned features"}</span><h2 id="f-title">{"What " + prod["name"] + " does." if s_cls == "live" else "What we are building."}</h2></div><div class="grid-3">{feats}</div></div></section>
{gal}
<section class="sec" aria-labelledby="o-title"><div class="wrap"><div class="sec-head"><span class="eyebrow">More products</span><h2 id="o-title">Other products.</h2></div><div class="grid-2">{others}</div></div></section>
{cta_band(p)}'''
    schema = [crumb_schema([("Home", ""), ("Products", "products/"), (prod["name"], f'products/{prod["slug"]}/')])]
    if prod["status"][0] == "live":
        schema.append({"@type": "SoftwareApplication", "name": prod["name"], "applicationCategory": "BusinessApplication", "operatingSystem": "Web",
                       "description": prod["summary"], "url": SITE_URL + f'products/{prod["slug"]}/', "publisher": {"@id": SITE_URL + "#org"}})
    return page(f'products/{prod["slug"]}/', "products", f'{prod["name"]}: {prod["tagline"].rstrip(".")}', prod["summary"], body, schema)


def marketplace():
    def body(p):
        cats = [("all", "All"), ("tools", "Tools"), ("guides", "Guides"), ("templates", "Templates"), ("workflows", "Workflows")]
        chips = "".join(f'<button class="chip" type="button" data-filter="{k}" aria-pressed="{"true" if k == "all" else "false"}">{n}</button>' for k, n in cats)
        items = ""
        for cat, cat_lbl, name, desc, (s_cls, s_lbl), href, cta, icn in MARKET:
            items += f'''<article class="item" data-item data-cat="{cat}" data-text="{attr((name + " " + desc + " " + cat_lbl).lower())}">
<div class="item-top"><span class="ii">{ic(icn)}</span><span class="type">{cat_lbl}</span><span class="status {s_cls}"><i></i>{s_lbl}</span></div>
<div class="item-body"><h3>{name}</h3><p>{desc}</p><div class="item-foot"><span>{"Available now" if s_cls in ("live", "article") else "Not available yet"}</span><a class="link" href="{p}{href}">{cta} {ARROW}</a></div></div>
</article>'''
        return f'''{phero(p, [("Marketplace", None)], "Marketplace", "Tools and resources for growing businesses.", "A curated catalog of our software, free guides and planned templates and workflows. Every item shows whether you can use it today.")}
<section class="sec" data-filter-list>
<div class="wrap">
<div class="notice" style="margin-bottom:30px">{ic("info")}<p>The marketplace has no checkout. Live products open their own pages, guides are free to read, and planned items are not available yet. You can register interest from any planned item.</p></div>
<div class="toolbar"><div class="chips" role="group" aria-label="Filter by category">{chips}</div><label class="search"><span class="sr-only">Search the marketplace</span>{ic("search")}<input type="search" placeholder="Search tools and resources" data-search/></label></div>
<p class="small" aria-live="polite" data-count style="margin:-12px 0 20px"></p>
<div class="cat-grid">{items}</div>
<div class="empty" role="status"><h3>No matches</h3><p>Try a different word or choose another category.</p></div>
</div>
</section>
{cta_band(p, "Looking for something specific?", "Tell us the tool or resource your business needs. It may already be on our roadmap.")}'''
    return page("marketplace/", "marketplace", "Marketplace",
                "A curated catalog of Astra Nexora software, free guides and planned templates and workflows for growing businesses.",
                body, [crumb_schema([("Home", ""), ("Marketplace", "marketplace/")])])


def store():
    def body(p):
        cats = [("all", "All"), ("seo", "SEO"), ("automation", "WhatsApp"), ("web", "Websites")]
        chips = "".join(f'<button class="chip" type="button" data-filter="{k}" aria-pressed="{"true" if k == "all" else "false"}">{n}</button>' for k, n in cats)
        items = "".join(f'''<article class="item" data-item data-cat="{x["cat"]}" data-text="{attr((x["name"] + " " + x["summary"]).lower())}">
<div class="item-top"><span class="ii">{ic(x["icon"])}</span><span class="type">{x["cat_label"]}</span><span class="status planned"><i></i>Coming soon</span></div>
<div class="item-body"><h3>{x["name"]}</h3><p>{x["summary"]}</p><div class="item-foot"><span>Price: <b>to be announced</b></span><a class="link" href="{p}store/{x["slug"]}/">View details {ARROW}</a></div></div>
</article>''' for x in STORE_ITEMS)
        return f'''{phero(p, [("Digital Store", None)], "Digital Store", "Digital products, coming soon.", "Astra Store will offer practical templates, checklists and workflows. These are the first items we are preparing.")}
<section class="sec" data-filter-list>
<div class="wrap">
<div class="notice" style="margin-bottom:30px">{ic("info")}<p><strong>The store is not open yet.</strong> Payments and downloads are not available, and prices have not been set. Join the waitlist on any item and we will tell you when it launches.</p></div>
<div class="toolbar"><div class="chips" role="group" aria-label="Filter by category">{chips}</div><label class="search"><span class="sr-only">Search the store</span>{ic("search")}<input type="search" placeholder="Search planned items" data-search/></label></div>
<p class="small" aria-live="polite" data-count style="margin:-12px 0 20px"></p>
<div class="cat-grid">{items}</div>
<div class="empty" role="status"><h3>No matches</h3><p>Try a different word or category.</p></div>
</div>
</section>
{cta_band(p, "Want early access?", "Join the waitlist and we'll let you know when Astra Store opens.")}'''
    return page("store/", "store", "Digital Store",
                "Astra Store is coming soon: planned templates, checklists and workflows for SEO, WhatsApp campaigns and websites. Join the waitlist.",
                body, [crumb_schema([("Home", ""), ("Digital Store", "store/")])])


def store_item(x):
    def body(p):
        contents = "".join(f"<li>{ic('check')}<span>{c}</span></li>" for c in x["contents"])
        others = "".join(f'''<article class="item"><div class="item-top"><span class="ii">{ic(o["icon"])}</span><span class="type">{o["cat_label"]}</span><span class="status planned"><i></i>Coming soon</span></div>
<div class="item-body"><h3>{o["name"]}</h3><p>{o["summary"]}</p><div class="item-foot"><span>Price: <b>to be announced</b></span><a class="link" href="{p}store/{o["slug"]}/">View details {ARROW}</a></div></div></article>''' for o in STORE_ITEMS if o is not x)
        return f'''<section class="phero">
<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="{p}">Home</a><span aria-hidden="true">/</span><a href="{p}store/">Digital Store</a><span aria-hidden="true">/</span><span aria-current="page">{x["name"]}</span></nav>
<div class="pd-hero">
<div>
<span class="status planned"><i></i>Coming soon</span>
<h1 style="margin-top:18px">{x["name"]}</h1>
<p class="lead">{x["summary"]}</p>
<div class="facts"><div><small>Status</small><b>Coming soon</b></div><div><small>Price</small><b>To be announced</b></div><div><small>Format</small><b>Digital download</b></div></div>
<div class="actions" style="margin-top:26px"><a class="btn btn-primary" href="{p}contact/?topic=store&amp;item={attr(x["name"])}">Join the waitlist {ARROW}</a><a class="btn btn-ghost" href="{p}store/">Back to store</a></div>
</div>
<div class="pd-shot"><span class="status planned" style="position:absolute;left:14px;top:14px;z-index:2"><i></i>Coming soon</span><div class="mock" aria-hidden="true"><div class="mock-top"><span class="dot" style="background:#075BFF"></span><b>{x["name"]}</b><span></span></div><div class="mock-list"><div><i></i><em></em><strong></strong></div><div><i></i><em></em><strong></strong></div><div><i></i><em></em><strong></strong></div><div><i></i><em></em><strong></strong></div></div></div><span class="concept-tag">Concept preview</span></div>
</div>
<div class="notice" style="margin-top:28px">{ic("info")}<p>This item is not available yet. You cannot buy or download it, and the contents below may change before launch.</p></div>
</div>
</section>
<section class="sec"><div class="wrap split" style="align-items:start">
<div><span class="eyebrow">Planned contents</span><h2>What it will include.</h2><ul class="ticks" style="margin-top:24px">{contents}</ul></div>
<div class="card"><span class="ci">{ic("users")}</span><h3>Who it's for</h3><p>{x["for"]}</p></div>
</div></section>
<section class="sec soft"><div class="wrap"><div class="sec-head"><span class="eyebrow">Also planned</span><h2>More from Astra Store.</h2></div><div class="grid-2">{others}</div></div></section>'''
    return page(f'store/{x["slug"]}/', "store", f'{x["name"]} (coming soon)', f'{x["summary"]} Coming soon to Astra Store. Join the waitlist.',
                body, [crumb_schema([("Home", ""), ("Digital Store", "store/"), (x["name"], f'store/{x["slug"]}/')])])


def developers():
    def body(p):
        planned = [("code", "LeadReach API", "Programmatic access to leads, outreach status and replies, so LeadReach can connect to your CRM."),
                   ("plug", "Webhooks", "Event notifications for new leads, replies and status changes, sent to your own endpoints."),
                   ("book", "Documentation", "Guides, references and examples for every public API and integration."),
                   ("shield", "Authentication", "Scoped API keys per account, with the same data separation LeadReach uses today.")]
        pl = "".join(f'<div class="card" data-reveal><span class="ci">{ic(i)}</span><h3>{t} <span class="status planned" style="margin-left:6px;vertical-align:middle"><i></i>Planned</span></h3><p>{d}</p></div>' for i, t, d in planned)
        today = ["WhatsApp Cloud API (official Meta API)", "Google Maps Places API", "Google Sheets, Gmail and Apps Script", "n8n workflow automation", "Laravel and PHP applications", "REST APIs and webhooks"]
        td = "".join(f"<li>{ic('check')}<span>{t}</span></li>" for t in today)
        code = ('<span class="c"># Illustrative example of the planned LeadReach API. Not a live endpoint.</span>\n'
                '<span class="k">GET</span> <span class="s">/v1/leads?status=replied</span>\n'
                'Authorization: Bearer &lt;your-api-key&gt;\n\n'
                '<span class="c"># Planned response shape</span>\n'
                '{\n  <span class="s">"data"</span>: [\n    { <span class="s">"id"</span>: <span class="s">"lead_…"</span>, <span class="s">"business"</span>: <span class="s">"…"</span>, <span class="s">"channel"</span>: <span class="s">"whatsapp"</span>, <span class="s">"status"</span>: <span class="s">"replied"</span> }\n  ]\n}')
        return f'''{phero(p, [("Company", "about/"), ("Developers", None)], "Developers", "APIs and integrations, coming next.", "We are planning public APIs and integrations for our products. Here is what we build with today and what is on the roadmap.")}
<section class="sec">
<div class="wrap">
<div class="notice" style="margin-bottom:36px">{ic("info")}<p><strong>Nothing on this page is live yet.</strong> There are no public APIs, keys or documentation today. Everything marked Planned is on our roadmap and may change.</p></div>
<div class="sec-head"><span class="eyebrow">Roadmap</span><h2>Planned developer features.</h2></div>
<div class="grid-2">{pl}</div>
</div>
</section>
<section class="sec soft">
<div class="wrap split" style="align-items:start">
<div data-reveal><span class="eyebrow">What we build with today</span><h2>Integrations we already work with.</h2><p class="lead" style="margin-top:16px">These are the platforms and APIs behind our client projects and products right now.</p><ul class="ticks" style="margin-top:22px">{td}</ul></div>
<div class="code-wrap" data-reveal><span class="status planned"><i></i>Illustrative</span><pre class="code"><code>{code}</code></pre></div>
</div>
</section>
{cta_band(p, "Want early access?", "Tell us what you would build with our APIs. Early feedback shapes what we release first.")}'''
    return page("developers/", "developers", "Developers",
                "Planned APIs, webhooks and documentation for Astra Nexora products, and the integrations we build with today.",
                body, [crumb_schema([("Home", ""), ("Developers", "developers/")])])


def insights(posts):
    def body(p):
        cats = sorted({x["category"] for x in posts})
        chips = '<button class="chip" type="button" data-filter="all" aria-pressed="true">All</button>' + "".join(
            f'<button class="chip" type="button" data-filter="{slugify(c)}" aria-pressed="false">{c}</button>' for c in cats)
        cards = post_card(posts[0], p, feature=True) + "".join(post_card(x, p) for x in posts[1:])
        return f'''{phero(p, [("Insights", None)], "Insights", "Insights for growing businesses.", "Practical, plain-language articles on search, websites, WhatsApp, automation and digital growth.")}
<section class="sec" data-filter-list>
<div class="wrap">
<div class="toolbar"><div class="chips" role="group" aria-label="Filter by category">{chips}</div><label class="search"><span class="sr-only">Search insights</span>{ic("search")}<input type="search" placeholder="Search articles" data-search/></label></div>
<p class="small" aria-live="polite" data-count style="margin:-12px 0 20px"></p>
<div class="posts">{cards}</div>
<div class="empty" role="status"><h3>No articles found</h3><p>Try another search term or category.</p></div>
</div>
</section>
{cta_band(p, "Want this applied to your business?", "We can review your website and digital presence and tell you what to fix first.")}'''
    return page("insights/", "insights", "Insights",
                "Practical articles on SEO, websites, WhatsApp marketing, AI search and automation for growing businesses, from Astra Nexora.",
                body, [crumb_schema([("Home", ""), ("Insights", "insights/")])])


def article(post, posts):
    def body(p):
        html_body, toc, faqs = md_to_html(post["body"], p)
        toc_html = "".join(f'<a href="#{h}">{esc(t)}</a>' for h, t in toc)
        tk = "".join(f"<li>{ic('check')}<span>{esc(t)}</span></li>" for t in post["takeaways"])
        tk_html = f'<div class="takeaways"><b>Key takeaways</b><ul class="ticks">{tk}</ul></div>' if tk else ""
        fq = "".join(f'<details><summary>{esc(q)}</summary><div class="fa"><p>{md_inline(a, p)}</p></div></details>' for q, a in faqs)
        fq_html = f'<h2 id="faq">Frequently asked questions</h2><div class="faq">{fq}</div>' if faqs else ""
        rel = [x for x in posts if x is not post][:3]
        rel_html = "".join(post_card(x, p) for x in rel)
        return f'''<section class="art-hero">
<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="{p}">Home</a><span aria-hidden="true">/</span><a href="{p}insights/">Insights</a><span aria-hidden="true">/</span><span aria-current="page">{esc(post["category"])}</span></nav>
<div class="post-meta"><span class="cat">{esc(post["category"])}</span><span>{post["minutes"]} min read</span></div>
<h1>{esc(post["title_plain"])}</h1>
<p class="lead">{esc(post["description"])}</p>
<div class="art-cover">{img(post["image"], post.get("image_alt", ""), "(min-width: 1200px) 1160px, 100vw", p, eager=True)}</div>
</div>
</section>
<div class="wrap art-layout">
<aside class="toc" aria-label="On this page"><b>On this page</b>{toc_html}</aside>
<article class="prose">
{tk_html}
{html_body}
{fq_html}
<div class="cta" style="margin-top:48px;padding:36px"><div class="cta-in"><div><h2 style="font-size:1.6rem">Need help with this?</h2><p>Talk to Astra Nexora about putting it into practice for your business.</p></div><div class="actions"><a class="btn btn-light" href="{p}contact/">Contact us {ARROW}</a></div></div></div>
</article>
</div>
<section class="sec soft" aria-labelledby="rel-title"><div class="wrap"><div class="sec-head"><span class="eyebrow">Keep reading</span><h2 id="rel-title">More insights.</h2></div><div class="posts">{rel_html}</div></div></section>'''
    _, _, faqs = md_to_html(post["body"], "")
    schema = [crumb_schema([("Home", ""), ("Insights", "insights/"), (post["title_plain"], f'insights/{post["slug"]}/')]),
              {"@type": "Article", "headline": post["title_plain"], "description": post["description"], "author": {"@type": "Organization", "name": "Astra Nexora"},
               "publisher": {"@id": SITE_URL + "#org"}, "image": SITE_URL + f'assets/img/{post["image"]}-w1200.webp', "mainEntityOfPage": SITE_URL + f'insights/{post["slug"]}/'}]
    if faqs:
        schema.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", md_inline(a, ""))}} for q, a in faqs]})
    return page(f'insights/{post["slug"]}/', "insights", post.get("seo_title", post["title_plain"]), post["description"], body, schema, og_type="article")


def contact():
    def body(p):
        opts = '<option value="">Choose a topic</option>' + "".join(f'<option value="{k}">{v}</option>' for k, v in INTERESTS)
        social = "".join(f'<a href="{u}" rel="noopener" target="_blank">{n}</a>' + ("" if i == len(SOCIAL) - 1 else " · ") for i, (n, u) in enumerate(SOCIAL))
        return f'''{phero(p, [("Contact", None)], "Contact", "Let's start a conversation.", "Tell us about your business, project or idea. We reply on email or WhatsApp, usually within one working day.")}
<section class="sec">
<div class="wrap split" style="align-items:start">
<form class="form" id="contact-form" novalidate aria-describedby="form-help">
<div><h2 style="font-size:1.6rem">Send us a message</h2><p class="small" id="form-help" style="margin:8px 0 0">Fields marked optional can be left empty. Everything else is required.</p></div>
<div class="form-row">
<div class="field"><label for="f-name">Your name</label><input id="f-name" name="f-name" autocomplete="name" required aria-describedby="f-name-err"/><span class="err" id="f-name-err" role="alert"></span></div>
<div class="field"><label for="f-email">Email</label><input id="f-email" name="f-email" type="email" autocomplete="email" required aria-describedby="f-email-err"/><span class="err" id="f-email-err" role="alert"></span></div>
</div>
<div class="form-row">
<div class="field"><label for="f-phone">Phone or WhatsApp <span class="opt">(optional)</span></label><input id="f-phone" name="f-phone" type="tel" autocomplete="tel" aria-describedby="f-phone-err"/><span class="err" id="f-phone-err" role="alert"></span></div>
<div class="field"><label for="f-company">Company <span class="opt">(optional)</span></label><input id="f-company" name="f-company" autocomplete="organization"/></div>
</div>
<div class="field"><label for="f-interest">What would you like to talk about?</label><select id="f-interest" name="f-interest" required aria-describedby="f-interest-err">{opts}</select><span class="err" id="f-interest-err" role="alert"></span></div>
<div class="field"><label for="f-message">Message</label><textarea id="f-message" name="f-message" required aria-describedby="f-message-err" placeholder="A few lines about your business and what you need"></textarea><span class="err" id="f-message-err" role="alert"></span></div>
<div class="field"><label class="check" for="f-consent"><input id="f-consent" name="f-consent" type="checkbox" aria-describedby="f-consent-err"/><span>I agree that Astra Nexora can use these details to reply to my enquiry, as described in the <a class="link" href="{p}privacy/">Privacy Policy</a>.</span></label><span class="err" id="f-consent-err" role="alert"></span></div>
<div id="form-status" class="form-status" tabindex="-1" role="status" aria-live="polite"></div>
<button class="btn btn-primary" type="submit">Send message {ARROW}</button>
</form>
<div class="contact-side">
<div class="contact-item"><span class="ci">{ic("mail")}</span><div><b>Email</b><a href="mailto:{EMAIL}">{EMAIL}</a></div></div>
<div class="contact-item"><span class="ci">{ic("chat")}</span><div><b>WhatsApp</b><a href="{WA}" rel="noopener" target="_blank">Chat with us on WhatsApp</a></div></div>
<div class="contact-item"><span class="ci">{ic("pin")}</span><div><b>Location</b><span>{LOCATION}. Working with businesses across India.</span></div></div>
<div class="contact-item"><span class="ci">{ic("users")}</span><div><b>Follow us</b><span>{social}</span></div></div>
<div class="notice">{ic("info")}<p>If our online form service is unavailable, the form will prepare your message for WhatsApp or email instead. It never says a message was sent unless it was.</p></div>
</div>
</div>
</section>'''
    return page("contact/", "contact", "Contact",
                "Contact Astra Nexora about digital marketing, websites, automation or product development. Email, WhatsApp or the contact form.",
                body, [crumb_schema([("Home", ""), ("Contact", "contact/")]), {"@type": "ContactPage", "name": "Contact Astra Nexora", "url": SITE_URL + "contact/"}])


LEGAL_NOTE = ('<div class="notice draft">' + ic("info") + '<p><strong>Starter template for legal review.</strong> This page is an editable draft, '
              'not legal advice, and has not been reviewed by a lawyer. Please have it checked before relying on it.</p></div>')


def privacy():
    def body(p):
        return f'''{phero(p, [("Privacy Policy", None)], "Legal", "Privacy Policy", "How Astra Nexora collects, uses and protects personal information on this website.")}
<section class="sec"><div class="wrap legal">
{LEGAL_NOTE}
<p><strong>Last updated:</strong> to be confirmed after review.</p>
<h2>1. Who we are</h2><p>Astra Nexora ("we", "us") is a digital and technology company based in {LOCATION}. You can reach us at <a class="link" href="mailto:{EMAIL}">{EMAIL}</a>.</p>
<h2>2. Information we collect</h2><ul><li>Details you give us through the contact form, email or WhatsApp, such as your name, email, phone number, company and message.</li><li>Basic technical information your browser sends when you visit, such as device type and pages viewed, if analytics are enabled.</li></ul>
<h2>3. How we use it</h2><ul><li>To reply to your enquiry and discuss a possible project.</li><li>To provide services you have asked for.</li><li>To improve this website, using aggregated analytics.</li></ul><p>We do not sell your personal information.</p>
<h2>4. Sharing</h2><p>We share information only with service providers that help us operate, such as email, hosting, form or analytics providers, and only as needed to provide their service, or where the law requires it.</p>
<h2>5. Retention</h2><p>We keep enquiry details only as long as needed for the purpose they were shared for, or as required by law.</p>
<h2>6. Your choices</h2><p>You can ask us to access, correct or delete the personal information we hold about you by emailing <a class="link" href="mailto:{EMAIL}">{EMAIL}</a>.</p>
<h2>7. Cookies</h2><p>This website does not set marketing cookies by default. If analytics or other cookies are added later, this section will be updated.</p>
<h2>8. Changes</h2><p>We may update this policy. The latest version will always be on this page.</p>
</div></section>'''
    return page("privacy/", "privacy", "Privacy Policy", "How Astra Nexora collects, uses and protects personal information shared through this website.", body,
                [crumb_schema([("Home", ""), ("Privacy Policy", "privacy/")])])


def terms():
    def body(p):
        return f'''{phero(p, [("Terms & Conditions", None)], "Legal", "Terms &amp; Conditions", "The terms that apply when you use the Astra Nexora website.")}
<section class="sec"><div class="wrap legal">
{LEGAL_NOTE}
<p><strong>Last updated:</strong> to be confirmed after review.</p>
<h2>1. About these terms</h2><p>These terms apply to your use of this website, operated by Astra Nexora, {LOCATION}. Separate written agreements apply to any services or products we provide.</p>
<h2>2. Use of the website</h2><ul><li>Use the website lawfully and do not attempt to disrupt or misuse it.</li><li>Content is provided for general information and may change without notice.</li></ul>
<h2>3. Products and availability</h2><p>Products and items on this website are labelled Live, In development, Planned or Coming soon. Only items marked Live are available. Planned items, the Digital Store and developer APIs are not available, cannot be purchased and may change or not be released.</p>
<h2>4. Intellectual property</h2><p>The Astra Nexora name, logo, text and design are owned by Astra Nexora unless stated otherwise. Third-party photos are used under their licences.</p>
<h2>5. Links to other sites</h2><p>We are not responsible for the content or practices of external websites linked from this site.</p>
<h2>6. Liability</h2><p>The website is provided "as is". To the extent permitted by law, we are not liable for losses arising from its use.</p>
<h2>7. Governing law</h2><p>These terms are intended to be governed by the laws of India. Confirm jurisdiction during legal review.</p>
<h2>8. Contact</h2><p>Questions about these terms: <a class="link" href="mailto:{EMAIL}">{EMAIL}</a>.</p>
</div></section>'''
    return page("terms/", "terms", "Terms & Conditions", "The terms that apply to using the Astra Nexora website, including product availability and intellectual property.", body,
                [crumb_schema([("Home", ""), ("Terms & Conditions", "terms/")])])


def not_found():
    """404 uses root-relative links: it is served for any missing path."""
    def body(_):
        p = "/"
        return f'''<section class="nf"><div class="wrap">
<div class="big" aria-hidden="true">404</div>
<h1>This page isn't here.</h1>
<p class="lead" style="margin:0 auto">The link may be old or mistyped. Try one of these instead.</p>
<div class="actions"><a class="btn btn-primary" href="{p}">Go to home {ARROW}</a><a class="btn btn-ghost" href="{p}solutions/">Solutions</a><a class="btn btn-ghost" href="{p}contact/">Contact</a></div>
</div></section>'''
    page("__404__/", "404", "Page not found", "This page could not be found.", body)
    src = os.path.join(OUT, "__404__", "index.html")
    doc = open(src, encoding="utf-8").read()
    doc = doc.replace('href="../', 'href="/').replace('src="../', 'src="/').replace('"../"', '"/"')
    doc = doc.replace('<link rel="canonical"', '<meta name="robots" content="noindex"/>\n<link rel="canonical"')
    open(os.path.join(OUT, "404.html"), "w", encoding="utf-8").write(doc)
    shutil.rmtree(os.path.join(OUT, "__404__"))


def og_image():
    """1200x630 social share image from the logo on brand navy."""
    from PIL import ImageDraw
    im = Image.new("RGB", (1200, 630), (6, 22, 50))
    d = ImageDraw.Draw(im)
    for r in range(420, 0, -6):
        a = int(70 * (1 - r / 420))
        d.ellipse((900 - r, 120 - r, 900 + r, 120 + r), fill=(6 + a // 6, 22 + a // 2, 50 + a * 2))
    m = Image.open(os.path.join(OUT, "assets", "brand", "an-logo-white.png")).convert("RGBA")
    m = m.resize((int(m.width * 0.95), int(m.height * 0.95)), Image.LANCZOS)
    im.paste(m, ((1200 - m.width) // 2, (630 - m.height) // 2), m)
    im.save(os.path.join(OUT, "assets", "og-image.jpg"), quality=88)


# ------------------------------------------------------------------ main
def main():
    for d in ["about", "solutions", "products", "marketplace", "store", "developers", "insights", "contact", "privacy", "terms"]:
        shutil.rmtree(os.path.join(OUT, d), ignore_errors=True)
    posts = load_posts("")
    pages = [home(posts), about(), solutions(), products()]
    pages += [product_page(x) for x in PRODUCTS]
    pages += [marketplace(), store()] + [store_item(x) for x in STORE_ITEMS]
    pages += [developers(), insights(posts)] + [article(x, posts) for x in posts]
    pages += [contact(), privacy(), terms()]
    not_found()
    og_image()
    today = datetime.date.today().isoformat()
    with open(os.path.join(OUT, "sitemap.xml"), "w") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        f.write("".join(f"  <url><loc>{SITE_URL}{u}</loc><lastmod>{today}</lastmod></url>\n" for u in pages))
        f.write("</urlset>\n")
    with open(os.path.join(OUT, "robots.txt"), "w") as f:
        f.write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}sitemap.xml\n")
    print(f"Built {len(pages)} pages + 404 into {OUT}")
    if "--serve" in sys.argv:
        import http.server
        import socketserver
        os.chdir(OUT)
        with socketserver.TCPServer(("", 8080), http.server.SimpleHTTPRequestHandler) as s:
            print("Serving on http://localhost:8080")
            s.serve_forever()


if __name__ == "__main__":
    main()
