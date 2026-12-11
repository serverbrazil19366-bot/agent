"""Extra long-form structure for each article: section headings, an action checklist, mistakes and a mini-FAQ.
Each value: (heads, steps, mistakes, faq). heads are sliced to the number of paragraphs."""
X = {
"how-ai-is-changing-the-way-businesses-work": (
 ["What AI actually is, in plain words", "Where businesses use it today", "What it does well and what it does badly", "Why people still matter", "How to start without a big budget"],
 ["List three tasks your team repeats every week","Pick the one that is low-risk, such as drafting replies or summarising notes","Try one AI tool on it for two weeks","Have a person check every result before it reaches a customer","Keep what saved time and drop what did not"],
 ["Pasting private customer data into a public tool","Trusting AI answers without checking them","Buying many tools before knowing the problem"],
 [("Will AI replace my team?","For most small businesses it takes over repetitive tasks, not whole jobs. People still handle judgement, relationships and quality."),("Is AI expensive to try?","Many useful tools have free or low-cost plans. Start small and measure the time saved before paying for more."),("Is it safe for customer data?","Only if you check the tool's privacy terms and avoid sharing sensitive details. When in doubt, leave personal data out.")]),
"how-small-businesses-can-start-using-ai": (
 ["Start with a problem, not a tool", "Easy first uses", "Set simple rules for your team", "Measure what changed", "Grow slowly"],
 ["Write down the task that wastes the most time","Choose one tool and try it on a small, real example","Write a short rule on what may and may not be shared","Compare time taken before and after","Share what works with the rest of the team"],
 ["Starting with the most complicated process","Skipping the rules about private data","Expecting perfect results on the first try"],
 [("Which AI task is easiest to start with?","Drafting and tidying text: first drafts of emails, summaries of long notes and ideas for social posts."),("Do I need a technical person?","No. Most first steps need only a browser and clear instructions. Bring in help when you want to connect AI to your own systems."),("How do I know it is working?","Time. If a task now takes noticeably less time with the same quality, it is working.")]),
"building-a-digital-marketing-strategy-that-works": (
 ["Know who you are talking to", "Choose a few channels, not all of them", "Say one clear thing", "Plan the month", "Measure and adjust"],
 ["Describe your best customer in three sentences","Choose two channels where they already spend time","Write the one message you want them to remember","Plan a month of content and one offer","Review results every month and change one thing"],
 ["Being on every platform at once","Changing the message every week","Counting likes instead of enquiries"],
 [("How many channels should I use?","Two or three done well beat seven done badly. Add more only when the first ones run smoothly."),("How long before results show?","Paid ads can show results within days; search and content usually take months. Plan for both horizons."),("How much should I spend?","Start with an amount you can afford to lose while you learn, then increase what clearly brings enquiries.")]),
"what-makes-a-modern-business-website-effective": (
 ["It answers the visitor's question fast", "It loads quickly on a phone", "It makes the next step obvious", "It builds trust", "It is easy to keep updated"],
 ["Open your site on your phone and time how long it takes to load","Check the first screen says what you do and for whom","Make sure one clear button is visible without scrolling","Add real proof: reviews, photos, contact details","Choose who updates the site, and how often"],
 ["Hiding the phone number or contact form","Using large unoptimised images","Writing about the company instead of the customer's problem"],
 [("What is the most important page?","Usually the home page and the page for your main service. Each should say what you offer and how to contact you."),("How often should I update my website?","Review it every quarter and update whenever services, prices or contact details change."),("Do I need a blog?","Only if you will keep it up. A few useful, accurate articles beat many abandoned ones.")]),
"why-workflow-automation-matters-for-growing-teams": (
 ["The hidden cost of repeated work", "What can be automated", "Where to start", "Keep a human in the loop", "Review it regularly"],
 ["Write down each step of one repeated task","Mark steps that never need judgement","Automate one step, not the entire process","Test it with real examples for a week","Add a note to check it every month"],
 ["Automating a messy process instead of fixing it first","Forgetting to tell the team what changed","Setting it up and never checking it again"],
 [("What should I automate first?","Anything repetitive, rule-based and low-risk: reminders, copying data between tools, sending standard confirmations."),("Do I need coding skills?","Not for many common tasks. No-code tools handle simple flows; custom work is for unusual needs."),("What if the automation fails?","Add alerts, so a person is told when something does not run, and keep a manual fallback.")]),
"understanding-digital-transformation-for-businesses": (
 ["It is about people, not just software", "Start with the customer", "Fix one process at a time", "Choose tools that fit", "Keep improving"],
 ["Map how a customer finds you, enquires and pays","Circle the slowest or most error-prone step","Pick one fix you can finish in a month","Train the people who will use it","Review what changed before starting the next fix"],
 ["Buying software before understanding the process","Trying to change everything at once","Leaving staff out of the decision"],
 [("Is digital transformation only for large companies?","No. A small business moving bookings online or tracking leads in one place is doing the same thing at a smaller scale."),("How long does it take?","Small improvements can be live in weeks. Treat it as ongoing rather than a one-off project."),("What does it cost?","It depends on what you change. Starting with low-cost tools and proving the value is a sensible approach.")]),
"technology-trends-shaping-the-digital-landscape": (
 ["AI is becoming everyday software", "Automation connects more tools", "Privacy expectations are rising", "Mobile and voice keep growing", "How to stay current without chasing every trend"],
 ["Follow two or three trustworthy sources, not dozens","Test one new tool per quarter on a small task","Check how trends affect your customers, not just your industry","Write down what you tried and the result","Drop trends that do not help your customers"],
 ["Adopting a tool only because it is popular","Ignoring privacy rules when collecting data","Assuming last year's website still meets expectations"],
 [("Do I need to follow every new trend?","No. Watch for the ones that change how your customers search, buy or contact you."),("How do I judge if a new tool is worth it?","Try it on one small real task and measure time or results before committing."),("Where can I learn more?","Our Academy and Insights pages are written for non-technical readers.")]),
"seo-fundamentals-every-business-should-understand": (
 ["What SEO is", "Content that matches searches", "Technical basics", "Trust and links", "Be patient and measure"],
 ["List the ten phrases customers might search for","Give each important page one clear topic and title","Check the site is fast and works on phones","Claim your Google Business Profile","Track visits and enquiries in Search Console and Analytics"],
 ["Stuffing keywords into every sentence","Copying text from other sites","Expecting results in a few days"],
 [("How long does SEO take?","Often three to six months to see steady movement, depending on competition and starting point."),("Can I do SEO myself?","Yes, the basics are accessible. Bring in help for technical issues or competitive markets."),("Is SEO better than ads?","They do different jobs. Ads are fast and stop when you stop paying; SEO builds slowly and keeps working.")]),
"planning-a-software-product-from-idea-to-launch": (
 ["Start with one clear problem", "Describe the smallest useful version", "Build, test, learn", "Prepare to launch", "Plan for after launch"],
 ["Write the problem in one sentence","List the three features the first version must have","Show a simple prototype to five real users","Fix what confuses them before building more","Decide how you will gather feedback after launch"],
 ["Adding many features before anyone has used it","Skipping testing with real users","Having no plan for support after launch"],
 [("How much should the first version include?","Only what solves the core problem. You can always add more once people use it."),("How long does a first version take?","It varies. A focused first version can take weeks to a few months, depending on scope."),("Do I need a technical co-founder?","Not always. You do need someone who can build, whether staff or a trusted partner.")]),
"connecting-business-tools-through-integrations": (
 ["What an integration is", "Common examples", "Direct links versus connector tools", "Plan before you connect", "Keep it healthy"],
 ["List the tools you use and the data you copy between them","Check whether each tool has a built-in connection","Decide which tool is the 'source of truth'","Set up one connection and test with sample data","Add alerts so failures do not go unnoticed"],
 ["Connecting everything without a plan","Having two tools both editing the same data","Not checking after software updates"],
 [("What is an API?","A set of rules that lets one piece of software talk to another."),("Is it safe to connect my tools?","It can be, when you grant only the permissions needed and review them regularly."),("When should I get custom development?","When no ready-made connection exists or when you need rules specific to your business.")]),
"how-to-set-up-a-google-business-profile-that-brings-calls": (
 ["Claim and verify your listing", "Fill in every detail", "Photos and posts", "Reviews and questions", "Check your results"],
 ["Search your business name and claim the profile","Add exact name, address, phone, hours and categories","Upload clear photos of your place and work","Ask happy customers for honest reviews","Check calls and direction requests each month"],
 ["Different phone numbers on different sites","Choosing the wrong main category","Ignoring or deleting negative reviews instead of replying"],
 [("Is a Google Business Profile free?","Yes. Creating and managing a profile costs nothing."),("How long does verification take?","It can take minutes to a couple of weeks, depending on the method Google offers for your business."),("Can I choose which reviews appear?","No. You can reply to reviews and report ones that break Google's rules.")]),
"social-media-content-ideas-for-small-businesses": (
 ["Show your work", "Answer common questions", "Share customer stories", "Behind the scenes", "Keep a simple rhythm"],
 ["Write down the ten questions customers ask most","Turn each into a short post or video","Photograph a job or product every week","Ask permission before sharing customer stories","Schedule a month of posts in one sitting"],
 ["Only posting offers and discounts","Posting daily for a week then disappearing","Using someone else's photos without permission"],
 [("How often should I post?","Consistency matters more than volume. Two or three good posts a week you can keep up beats daily bursts."),("Which platform should I choose?","The one where your customers already spend time. Ask a few of them."),("Do I need professional photos?","Clear, well-lit phone photos are fine for most posts.")]),
"how-to-choose-a-website-developer-or-agency": (
 ["Know what you need first", "Look at past work", "Ask about process and communication", "Understand ownership and costs", "Start small if unsure"],
 ["Write a one-page brief of goals and pages","Ask to see work for similar businesses","Ask who you will talk to and how often","Confirm you own the site, domain and content","Consider starting with a small paid project"],
 ["Choosing only on the lowest price","Not asking who owns the code and content","Agreeing without a clear scope"],
 [("How much should a website cost?","It depends on size and features. Compare written proposals that list exactly what is included."),("Should I use a freelancer or an agency?","Freelancers can suit small projects; agencies offer more roles and continuity. Check references for either."),("What should be in the contract?","Scope, timeline, payment stages, ownership and what happens after launch.")]),
"whatsapp-business-for-small-businesses-a-beginners-guide": (
 ["Why businesses use WhatsApp", "Set up your profile", "Use the tools it gives you", "Respect your customers' privacy", "When to automate"],
 ["Install WhatsApp Business with a business number","Fill in your name, hours, address and catalogue","Set a greeting and an away message","Create labels and saved replies","Only message people who agreed to hear from you"],
 ["Adding customers to broadcast lists without consent","Replying slowly during opening hours","Mixing personal and business chats"],
 [("Is WhatsApp Business free?","The app is free. Charges apply to some advanced features through the WhatsApp Business Platform."),("Can I use my personal number?","It is better to use a separate business number so personal chats stay separate."),("Can I send promotions to everyone?","Only to people who opted in, and follow WhatsApp's policies.")]),
"website-speed-why-it-matters-and-how-to-improve-it": (
 ["Why speed matters", "Measure first", "Images are usually the biggest problem", "Hosting and code", "Keep it fast over time"],
 ["Test your main pages with PageSpeed Insights","Compress and resize images before upload","Remove plug-ins and scripts you do not use","Check hosting and caching","Re-test after every big change"],
 ["Uploading full-size camera photos","Installing many plug-ins for small features","Testing only on a fast office connection"],
 [("What is a good load time?","Aim for the main content appearing in about two to three seconds on a mobile connection."),("Does speed affect SEO?","It is one of many factors, and it clearly affects whether visitors stay."),("Do I need new hosting?","Sometimes. Fix images and scripts first, then check hosting if it is still slow.")]),
"email-marketing-basics-for-small-businesses": (
 ["Why email still works", "Build your list the right way", "What to send", "Subject lines and timing", "Measure and improve"],
 ["Add a clear sign-up form to your website","Send a short welcome email","Plan one useful email a month to start","Write subject lines that say what is inside","Review opens, clicks and replies"],
 ["Buying email lists","Sending without an unsubscribe link","Making every email a sales pitch"],
 [("Do I need permission to email people?","In many places, yes. Collect clear consent and always offer an easy way to unsubscribe."),("How often should I send?","Start with once or twice a month and increase if people respond."),("Which tool should I use?","Choose one that is easy for your team and fits your list size and budget.")]),
"what-is-a-crm-and-do-you-need-one": (
 ["What a CRM is", "When a spreadsheet is enough", "What to look for", "Getting it adopted", "Next steps"],
 ["List where enquiries arrive today","Write down your sales stages","Try a simple CRM or spreadsheet for a month","Agree who updates it and when","Review what you missed before and now"],
 ["Choosing complex software for a small team","Not agreeing on how records are updated","Importing messy data without cleaning it"],
 [("Is a CRM expensive?","There are free and low-cost options. Cost grows with users and features."),("What is a pipeline?","The stages a lead goes through, for example new, contacted, proposal and won."),("Can a CRM send follow-up reminders?","Yes, most do. That alone prevents many missed sales.")]),
"measuring-marketing-results-the-numbers-that-matter": (
 ["Start with your goal", "The few numbers to watch", "Where the data lives", "Reading the numbers", "Make one change at a time"],
 ["Write your goal as a number, such as 20 enquiries a month","Choose three numbers that show progress","Set up tracking for forms and calls","Look at trends monthly, not daily","Change one thing, then watch what happens"],
 ["Tracking vanity numbers like likes only","Changing many things at once","Comparing different time periods unfairly"],
 [("Which numbers matter most?","Enquiries, cost per enquiry and conversion rate are a good start for most small businesses."),("What is conversion rate?","The share of visitors who take the action you want, such as sending an enquiry."),("How often should I check?","Weekly for quick checks, monthly for decisions.")]),
"how-to-brief-a-designer-or-agency": (
 ["Say what you want to achieve", "Describe your audience", "Show what you like", "Set practical limits", "Agree on feedback"],
 ["Write the goal in one sentence","Describe who it is for","Collect three examples you like and say why","State budget, deadline and must-haves","Decide who gives final feedback"],
 ["Giving feedback from many people at once","Saying 'make it pop' without examples","Changing the goal halfway through"],
 [("How long should a brief be?","One to two pages is usually enough if it is clear."),("What if I do not know what I like?","Collect examples. Your reactions to them tell the designer a lot."),("How many revisions should I expect?","Agree this in advance, commonly two or three rounds.")]),
"brand-consistency-a-simple-guide-for-small-businesses": (
 ["What brand consistency means", "Logo and colours", "Voice and tone", "Check every touchpoint", "Write it down"],
 ["Choose one logo version and keep it clear","Pick two or three brand colours","Describe your voice in five words","List where your brand appears","Write a one-page guide and share it"],
 ["Using different logos in different places","Using many colours and fonts","Changing tone from channel to channel"],
 [("Do I need a full brand guide?","A short one-page guide is enough for most small businesses."),("How many fonts should I use?","Two is plenty: one for headings and one for body text."),("Who should keep the guide?","One person, so changes stay controlled.")]),
"wordpress-shopify-or-custom-which-website-platform-fits-you": (
 ["Start with what you need to do", "When WordPress fits", "When Shopify fits", "When custom fits", "How to decide"],
 ["List what the site must do in the first year","Check if a ready platform covers it","Estimate who will maintain it","Compare total cost, not only setup cost","Choose the simplest option that meets your needs"],
 ["Choosing custom when a platform would do","Ignoring ongoing maintenance costs","Picking a platform because a friend uses it"],
 [("Which is best for a small shop?","Shopify is a common choice because selling features are built in."),("Is WordPress free?","The software is free; hosting, themes, plug-ins and maintenance have costs."),("Can I move later?","Usually yes, but moving takes work, so choose carefully.")]),
"automation-ideas-for-clinics-and-appointment-based-businesses": (
 ["Why clinics benefit", "Reminders and confirmations", "Intake and follow-up", "Keep it human and private", "Start small"],
 ["Count how many appointments are missed each month","Set up automatic reminders","Add a simple online booking form","Send a follow-up message after visits","Check privacy rules for patient information"],
 ["Sending sensitive details in unsecured messages","Making cancellation difficult","Not testing messages before sending"],
 [("Do reminders really reduce no-shows?","Many practices find they help, though results vary."),("Is it safe for patient data?","Only if you use secure tools and follow local health privacy rules."),("Can small clinics afford this?","Often yes. Start with reminders, which are inexpensive.")]),
"how-to-get-more-customer-reviews-honestly": (
 ["Why reviews matter", "Ask at the right moment", "Make it easy", "Reply to every review", "What never to do"],
 ["Decide when customers are happiest, such as after a good result","Send a short thank-you with a direct review link","Offer a QR code in your shop or on receipts","Reply to every review within a few days","Learn from criticism and fix the cause"],
 ["Paying for or faking reviews","Offering rewards in return for positive reviews","Arguing with unhappy reviewers in public"],
 [("Is it okay to ask for reviews?","Yes, as long as you ask everyone and do not pressure or reward for positive ones."),("What if I get a bad review?","Reply politely, offer to fix it offline, and use it to improve."),("Where should I collect reviews?","Where your customers look: Google first for most local businesses.")]),
"content-marketing-for-professional-services": (
 ["Why trust is the product", "Write about real questions", "Choose a format you can keep up", "Share it", "Measure what matters"],
 ["List the questions clients ask before hiring you","Answer one each month in plain language","Add a clear next step at the end","Share it by email and on your profiles","Count enquiries, not just page views"],
 ["Using jargon clients do not understand","Publishing rarely and stopping","Giving advice that must be personalised to each case"],
 [("How long should articles be?","Long enough to answer the question properly, often 600 to 1,200 words."),("Is it advice?","Keep content general and tell readers to consult you for their situation."),("Who should write it?","Ideally the person who has the expertise, with an editor's help.")]),
"digital-product-ideas-small-businesses-can-sell": (
 ["Why digital products", "Templates and checklists", "Guides and courses", "Tools and memberships", "Test before you build"],
 ["List problems your customers ask you about","Pick one you can solve with a template or guide","Make a simple first version","Offer it to a small group and ask for feedback","Improve it, then offer it more widely"],
 ["Creating a large course before testing demand","Pricing without checking what others charge","Forgetting to protect or license your content"],
 [("What is the easiest digital product?","A checklist or template solving one specific problem."),("Do I need a shop?","Not at first; a simple payment link and download page can work."),("How do I price it?","Look at similar products and the time or money it saves your customer.")]),
"data-privacy-basics-for-small-business-websites": (
 ["Why privacy matters", "Know what you collect", "Be clear and ask permission", "Keep data safe", "Review regularly"],
 ["List what personal data your forms and tools collect","Add a clear privacy policy","Ask for consent where required","Use strong passwords and keep software updated","Delete data you no longer need"],
 ["Collecting data you do not need","Copying a privacy policy that does not match what you do","Leaving old accounts and forms active"],
 [("Do I need a privacy policy?","Most websites that collect personal data should have one. Rules vary, so check with a qualified professional."),("What counts as personal data?","Anything that identifies a person, such as name, email, phone number or IP address."),("Do I need a cookie banner?","Often, if you use non-essential cookies. Requirements depend on where your visitors are.")]),
"how-to-plan-a-month-of-marketing-in-one-afternoon": (
 ["Set one goal", "List your topics", "Pick formats and days", "Write and design in batches", "Schedule and review"],
 ["Choose one goal for the month","List 12 to 16 topics from customer questions","Assign each to a day and a channel","Write and design in batches","Schedule posts and review at month end"],
 ["Planning without a goal","Making posts that need constant last-minute changes","Never reviewing what worked"],
 [("How many posts are enough?","Choose a number you can maintain, such as three a week."),("Which tool should I use?","Any calendar or spreadsheet works. Our free 30-day content calendar is a good start."),("What if something changes?","Leave a few empty slots for news and offers.")]),
}
