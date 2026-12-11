"""Copy upgrades. Old text is matched by its normalised visible text, so the zip design and markup stay as they were.
Rules: no invented numbers, clients, testimonials or certifications."""
import re, html as H

SEO = {
 "home": ("Astra Nexora | Digital Marketing, Web Development & AI Automation",
          "Astra Nexora is a founder-led digital growth and technology company: SEO, websites, paid campaigns, AI workflow automation and custom software for businesses in India and worldwide."),
 "solutions": ("Digital Marketing, Web Development & Automation Services | Astra Nexora",
          "16 service areas under one roof: SEO, paid ads, social media, content, branding, websites, e-commerce, CRM, AI automation and custom software. Talk to Astra Nexora."),
 "products": ("Software Products & Business Tools | Astra Nexora",
          "Astra Nexora builds practical software for growth teams and local businesses. LeadReach is live; DentalSuite and Astra Store are on the roadmap with their status shown openly."),
 "marketplace": ("Digital Product Marketplace for Creators & Sellers | Astra Nexora",
          "The Astra Nexora Marketplace is a planned curated space for software, tools and digital resources. Read how listings will work and register your interest."),
 "store": ("Digital Store: Templates, Resources & Business Tools | Astra Nexora",
          "Preview the Astra Nexora Digital Store: templates, marketing assets and productivity resources. Checkout is not open yet; enquire to be told at launch."),
 "developers": ("Developers & Technology Partners | Astra Nexora",
          "Developers, designers and automation specialists can register interest in working with Astra Nexora on client projects and product builds."),
 "insights": ("Insights on SEO, AI Automation & Digital Growth | Astra Nexora",
          "Practical articles on SEO, websites, marketing, automation and software from the Astra Nexora team."),
 "about": ("About Astra Nexora | Founder-led Digital Growth & Technology Company",
          "Astra Nexora was founded by S. Saktheeswaran in Ramanathapuram, Tamil Nadu. We combine SEO, web development, paid campaigns and workflow automation for clients in India and abroad."),
 "contact": ("Contact Astra Nexora | Start Your Project",
          "Tell us about your website, SEO, marketing or automation project. Reach Astra Nexora by WhatsApp or email and get a clear next step."),
}

# (old visible text, new inner html)
TEXT = {
 "home": [
  ("Building What's Next.", "Digital growth,<br>engineered to <em>scale.</em>"),
  ("We bring digital strategy, creative thinking and emerging technology together to help businesses build, grow and move forward.",
   "Astra Nexora is a founder-led studio for SEO, websites, paid campaigns and AI workflow automation. We help businesses get found, win more enquiries and run with less manual work."),
  ("More than digital. A new way forward.", "One team for<br><em>growth and technology.</em>"),
  ("We see every digital challenge as an opportunity to think differently, create intelligently and build something meaningful.",
   "Most businesses juggle an agency for marketing, a freelancer for the website and a tool for everything else. We bring those pieces together so they work as one system."),
  ("Technology should move business forward.", "Strategy first. Then the build."),
  ("Astra Nexora brings strategy, creativity and technology together. Our focus is on building strong digital foundations and exploring better ways for businesses to connect, communicate and grow.",
   "We start with what the business needs to achieve, then pick the right mix of search, content, design, development and automation. Everything is measured, so you can see what is working."),
  ("Connected solutions. Meaningful impact.", "What we do,<br><em>end to end.</em>"),
  ("From building your digital presence to creating smarter workflows, explore the capabilities that help move your business forward.",
   "From the first Google search to the follow-up message after an enquiry, we cover each step of how customers find and choose you."),
  ("Build visibility, connect with the right audience and create meaningful growth through strategic digital marketing.",
   "Technical, local and international SEO, Google and Meta ads, and conversion work that turns visits into enquiries."),
  ("Create responsive websites and digital experiences that communicate your brand and support your business goals.",
   "Fast, mobile-first websites and online stores built for search, clear messaging and easy updates."),
  ("Explore intelligent workflows that reduce repetitive work, connect processes and improve operational efficiency.",
   "Lead capture, booking, reporting and follow-up workflows (including n8n) that remove repetitive manual work."),
  ("Shape ideas into useful digital products, software experiences and technology-led solutions.",
   "Custom software and product builds, from a first working version to a system your team can rely on."),
  ("Designed for today. Ready for tomorrow.", "Built for today.<br><em>Ready to grow.</em>"),
  ("We believe the next era belongs to businesses that combine clear thinking with purposeful technology. Our vision is to explore possibilities across digital, software and automation.",
   "Our aim is to become a trusted global brand for digital growth and technology, one client result at a time. We work with businesses across India and are set up to serve clients worldwide."),
  ("Ideas into digital products.", "Software <em>we are building.</em>"),
  ("We are exploring digital product experiences designed to solve practical challenges and create new possibilities.",
   "Beyond client work, we build our own tools. LeadReach is live. Others are on the roadmap and clearly labelled."),
  ("Good ideas need the right direction.", "A clear process,<br><em>no guesswork.</em>"),
  ("Every meaningful digital outcome starts with understanding the challenge. We focus on clarity, purposeful creativity and thoughtful execution.",
   "You get a plain plan, a defined scope and regular updates. We explain what we are doing and why."),
  ("Start with the real business challenge.", "Learn your business, audience and goal."),
  ("Explore thoughtful ways to solve it.", "Plan the right mix of channels and tools."),
  ("Turn the right ideas into action.", "Launch, measure and keep improving."),
  ("Explore what's next.", "Insights <em>from the work.</em>"),
  ("Perspectives on digital growth, emerging technology and the changing world of business.",
   "Practical notes on SEO, websites, automation and software."),
  ("Let's build what's next.", "Ready to grow<br><em>your business online?</em>"),
  ("Tell us what you are working towards. Let's explore how digital thinking and technology can help move it forward.",
   "Tell us what you want to achieve. We will reply with a clear next step, not a sales script."),
 ],
 "solutions": [
  ("Digital ideas. Real possibilities.", "Digital ideas.<br><span>Real results.</span>"),
  ("From digital growth to custom technology, we create thoughtful solutions that help businesses work smarter, connect better and move forward.",
   "SEO, advertising, websites, automation and software from one team. Choose a single service or a connected plan."),
  ("One partner. Multiple possibilities.", "One partner.<br><span>Every digital need.</span>"),
  ("Every business has different goals. We bring together marketing, design and technology to build solutions around what your business actually needs.",
   "Every business has different goals. We combine marketing, design and technology around what yours actually needs, so you are not managing five vendors."),
  ("Explore our complete range of digital, creative and technology services.",
   "Sixteen service areas, from search visibility to custom software. Open any one to see what is included."),
 ],
 "about": [
  ("Bringing Ideas to Life Through Digital Innovation.", 'Helping Businesses Grow Through <span class="gradient">Digital Innovation.</span>'),
  ("We bring strategy, creativity and technology together to help businesses build stronger digital experiences, simplify operations and create meaningful opportunities for growth.",
   "Astra Nexora is a founder-led digital growth and technology company based in Ramanathapuram, Tamil Nadu. We help businesses get found online, convert more enquiries and automate repetitive work."),
  ("A founder-led digital and technology company connecting business goals with practical digital capabilities.",
   "A founder-led company where the person who plans your project is the person who builds it."),
  ("A Digital Partner for a Changing Business World.", "One Digital Partner for Growth and Technology."),
  ("Astra Nexora is a digital and technology company built around one simple idea: businesses should be able to bring their digital needs together through a connected approach.",
   "Astra Nexora is built on one idea: a business should not need a separate vendor for SEO, its website, its ads and its automation. We connect them so they support each other."),
  ("From digital marketing and brand development to websites, software solutions and automation, we focus on bringing the right capabilities together around real business requirements.",
   "Our work covers digital marketing, brand development, websites, software and workflow automation. We choose the mix that fits the requirement, and nothing more."),
  ("Purpose Behind Every Digital Move.", "What Guides Our Work."),
 ],
 "products": [
  ("Technology That Moves Business Forward.", 'Software That Helps <span class="gradient">Businesses Grow.</span>'),
  ("Discover digital products and technology concepts designed to simplify workflows, strengthen customer relationships and create smarter ways to work.",
   "Practical software for growth teams and local businesses. LeadReach is live today. Other products are on the roadmap and each one shows its real status."),
  ("Some products are concepts in development, while others are part of our future roadmap. We clearly communicate each product's current status.",
   "LeadReach is live. DentalSuite is in development and Astra Store is planned. Every product is labelled with its real status so you know what you can use today."),
 ],
 "contact": [],
}

TEXT["marketplace"] = [
  ("Discover Ideas. Explore Possibilities.", 'Software &amp; Tools,<br><span class="gradient">Curated for Business.</span>'),
  ("Explore digital products, software, business tools and innovative solutions created by independent developers, founders and businesses. One marketplace for discovering useful digital ideas.",
   "A planned, reviewed marketplace for software, business tools and digital resources from independent developers and founders. Every listing will be checked by our team before it goes public."),
  ("Share your product details, images, features, category and relevant links.", "Send your product name, description, screenshots, category and links."),
  ("Founders, independent developers, startups and established businesses can submit eligible digital products for review.",
   "Founders, independent developers, startups and established businesses can submit products for review. Submission does not guarantee a listing."),
]
TEXT["store"] = [
  ("Useful Resources. Smarter Work.", 'Practical Templates,<br><span class="gradient">Ready to Use.</span>'),
  ("Discover practical digital resources, templates, creative assets and productivity tools designed to help you work smarter, create faster and grow with confidence.",
   "Planners, checklists, content calendars and SEO resources for small businesses and marketers. A preview of what is coming: checkout and downloads are not open yet."),
  ("From Discovery to Download.", "How the store will work."),
  ("Review product details and complete the purchase through the available checkout system.",
   "Review product details. Checkout is not open yet. Enquire and we will tell you when it launches."),
  ("Access your purchased digital files through the download delivery system.", "Files will be delivered through a protected download link once checkout opens."),
  ("After a successful purchase, customers can access the relevant downloadable files through the configured delivery system.",
   "Purchases and downloads are not available yet. When checkout opens, files will be delivered through a protected download link."),
]
TEXT["developers"] = [
  ("Build Together. Grow Together.", 'Work on Real Projects,<br><span class="gradient">Not Just a Profile.</span>'),
  ("A space for developers, designers and technology professionals to connect, showcase their capabilities and explore meaningful collaboration opportunities.",
   "Astra Nexora is building a network of developers, designers and automation specialists to work with on client and product projects. Register your interest and we will review your details."),
  ("Your submitted information can be reviewed before profile activation or further communication.",
   "We review every submission. Registering interest does not guarantee projects or a public profile."),
]
TEXT["insights"] = [
  ("Ideas That Move Businesses Forward.", 'Practical Notes on <span class="gradient">SEO, Web &amp; Automation.</span>'),
  ("Explore perspectives, practical guides and ideas across technology, artificial intelligence, digital marketing, business growth and innovation.",
   "Plain-language guides on search, websites, marketing, AI and workflow automation, written from hands-on client work."),
]
TEXT["contact"] = [
  ("Let's Build Something Great Together.", 'Tell Us What You Want<br>to <span class="gradient">Achieve.</span>'),
  ("Have a business challenge, a new idea or a project in mind? Tell us what you're looking to achieve. Let's explore how technology and creativity can move your business forward.",
   "Planning a website, SEO, ads or automation? Share the goal and we will reply with a clear next step. WhatsApp is the fastest way to reach us."),
]

def _norm(t):
    t = re.sub(r"<br\s*/?>", " ", t)
    t = re.sub(r"<[^>]+>", "", t)
    return re.sub(r"\s+", " ", H.unescape(t)).strip()

_TAGS = "h1|h2|h3|h4|p|span|a|button|li|strong|small|summary"
_RX = re.compile(r"(<(%s)\b[^>]*>)(.*?)(</\2>)" % _TAGS, re.S)

def apply_text(key, body):
    pairs = dict((_norm(o), n) for o, n in TEXT.get(key, []))
    used = set()
    def rep(m):
        n = _norm(m.group(3))
        if n in pairs:
            used.add(n)
            return m.group(1) + pairs[n] + m.group(4)
        return m.group(0)
    out = _RX.sub(rep, body)
    # headings are split across spans; try a second pass over block-level wrappers
    missing = [o for o, _ in TEXT.get(key, []) if _norm(o) not in used]
    return out, missing
