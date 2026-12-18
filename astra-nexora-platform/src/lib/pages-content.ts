export type Service = { title: string; desc: string; intro: string; bullets: string[]; process: string[]; category: string; faq: [string, string][] };

export const SERVICES: Record<string, Service> = {
  "web-development": {
    title: "Web Development", category: "Website development",
    desc: "Fast, mobile-first business websites and online stores built for search and easy updates.",
    intro: "We build business websites, landing pages and online stores that load fast, read clearly on a phone and are set up for search from day one.",
    bullets: ["Business websites and landing pages", "WordPress and custom builds", "Online store setup and product pages", "Speed, accessibility and technical SEO basics", "Analytics and conversion tracking set up", "Handover so your team can edit content"],
    process: ["Share your goal, pages and examples you like", "We send scope, timeline and cost in writing", "Design and build with review points", "Test, launch and hand over"],
    faq: [["How long does a website take?", "It depends on pages and features. The proposal includes a timeline before you commit."], ["Can I edit the site myself?", "Yes. We build it so common edits do not need a developer."]],
  },
  "digital-marketing": {
    title: "Digital Marketing", category: "Digital marketing",
    desc: "SEO, local search, Google and Meta ads and reporting that shows what is working.",
    intro: "Technical, on-page and local SEO, paid campaigns and conversion work, reported in plain language with real numbers.",
    bullets: ["Technical, on-page and local SEO", "Google Business Profile optimisation", "Google and Meta ads setup and management", "Content and keyword planning", "GA4 and Search Console reporting", "Conversion improvements on your site"],
    process: ["Audit of your current visibility", "Plan with priorities and expected effort", "Execution with monthly reporting", "Review and adjust"],
    faq: [["Can you guarantee first-page rankings?", "No. Nobody can honestly guarantee rankings. We commit to the work, the reporting and measurable progress."], ["Is ad spend included?", "No. Ad spend is paid directly to the ad platform."]],
  },
  "automation": {
    title: "AI & Workflow Automation", category: "Automation and CRM",
    desc: "Lead capture, booking, notifications and reporting workflows that remove manual work.",
    intro: "We connect your forms, messages, calendars and sheets so repetitive work happens by itself, using tools such as n8n.",
    bullets: ["Lead capture to CRM or sheet", "Booking and reminder workflows", "WhatsApp and email notifications", "Automated reports", "AI-assisted drafting with human review", "Integrations between the tools you already use"],
    process: ["Map the process you do by hand today", "Design the workflow and failure handling", "Build and test with real examples", "Monitor and refine"],
    faq: [["Do I need new software?", "Often no. We connect what you already use."], ["Is my data safe?", "We use access controls and keep credentials out of the workflow files."]],
  },
  "portfolio-websites": {
    title: "Portfolio Websites", category: "Website development",
    desc: "A professional personal or business portfolio site, set up and managed for you.",
    intro: "A clean portfolio site for freelancers, creators and small businesses, with your own domain and basic search setup.",
    bullets: ["Professional design on your brand colours", "Your own domain connected", "Project and service sections", "Contact buttons (WhatsApp, email)", "Basic SEO and analytics", "Optional ongoing updates"],
    process: ["Send your details and work samples", "We prepare a draft for approval", "Domain and hosting connected", "Launch and handover"],
    faq: [["Who owns the domain?", "You do. We register or connect it in your name where possible."], ["Can I change it later?", "Yes. Updates can be done by us or handed to you."]],
  },
  "hosting-domain": {
    title: "Hosting & Domain", category: "Other",
    desc: "Domain registration help, website hosting setup and renewal tracking handled for you.",
    intro: "We help you pick and connect a domain, host your site reliably and keep track of renewals so nothing expires by surprise.",
    bullets: ["Domain search and connection", "Hosting setup and SSL", "Email setup guidance", "Backups and basic monitoring", "Renewal tracking and reminders", "Migration from an old host"],
    process: ["Tell us what you have today", "We recommend a setup and give a cost", "Configure and test", "Track renewals for you"],
    faq: [["Do you sell hosting yourselves?", "Setup and management are offered as a service. Provider costs are shown in your proposal."]],
  },
};

export const POLICIES: Record<string, { title: string; sections: [string, string][] }> = {
  "refund-policy": { title: "Refund Policy", sections: [
    ["Status", "This is a working draft and has not been reviewed by a lawyer. It will be replaced by the final policy before online payments open."],
    ["Digital products", "Paid checkout is not open yet. Final rules on refunds for digital downloads will be published before sales begin."],
    ["Services and projects", "Refunds for services depend on the written proposal agreed for each project. Scope, milestones and any refundable portion are stated in that proposal."],
    ["Contact", "For any billing question write to astranexora.connect@gmail.com."]] },
  "seller-policy": { title: "Seller Policy", sections: [
    ["Status", "Draft pending legal review. Applying to sell means you agree to follow the final version when published."],
    ["Eligibility", "You must own or have the right to distribute everything you list. Listings must be accurate and must not be misleading, unlawful or infringing."],
    ["Review", "Every seller and listing is reviewed before it goes public. We may reject, unpublish or remove listings that break these rules."],
    ["Payments", "Paid checkout, commission and payout terms are not live yet and will be published before they apply."]] },
  "freelancer-policy": { title: "Freelancer Policy", sections: [
    ["Status", "Draft pending legal review."],
    ["Profiles", "Profiles are reviewed before they appear in the directory. Information must be truthful, including skills, experience and portfolio links."],
    ["Projects", "Projects are assigned by Astra Nexora after review. Accepting an offer means you agree to the scope, timeline and updates described."],
    ["Conduct", "Communicate through the platform, meet agreed deadlines, respect client confidentiality and do not solicit clients to bypass the platform."],
    ["Payments and commission", "Payment terms and any commission will be shown in the project offer. Online payouts are not live yet."]] },
};
