# Deeper explanation per service: how we approach it, mistakes we help avoid, and an illustrative (not real-client) scenario.
D = {
"digital-marketing": dict(
 approach=[("Understand your customers","We learn who buys from you, what they search for, and which questions they ask before choosing."),("Choose the right channels","Search, social media, ads, email or local listings. We pick the few that suit your audience and budget."),("Create and launch","We prepare the pages, content and campaigns, and agree how success will be measured."),("Review and refine","Every month we look at what brought enquiries, stop what did not, and put effort where it works.")],
 mistakes=["Trying every channel at once and doing none well","Judging success by clicks instead of real enquiries","Starting ads before the website is ready to convert visitors"],
 example="Imagine a local service business with a good reputation but few online enquiries. We would check how it appears in search, fix its listings and website basics, then run a small, measured campaign. Each month the owner would see which activity brought calls."),
"social-media-marketing": dict(
 approach=[("Audit what exists","We review your pages, past posts and what your audience responds to."),("Plan the content","A monthly calendar mixing helpful, personal and promotional posts."),("Create and schedule","Designs, captions and scheduling prepared for your approval."),("Engage and report","We help with replies and share simple updates on what people liked.")],
 mistakes=["Only posting promotions","Posting irregularly, then disappearing","Ignoring comments and messages"],
 example="A small shop posts when it remembers. We would plan a weekly rhythm of product posts, behind-the-scenes and customer questions, design them in one consistent style, and review which types get the most responses."),
"content-marketing": dict(
 approach=[("Find the questions","We list what customers ask and search for."),("Plan topics","We map each topic to a page, article, guide or post."),("Write and edit","Clear, accurate content in your voice, edited before you see it."),("Publish and improve","We publish on a rhythm and update pieces that need to work harder.")],
 mistakes=["Writing about what we want to say instead of what customers want to know","Publishing once and never updating","Copying competitors"],
 example="A consultant keeps answering the same five questions on calls. We would turn each into a clear guide on the website, link them together, and give the consultant a link to send instead of repeating explanations."),
"graphic-design-branding": dict(
 approach=[("Discover your brand","We learn what you stand for, who you serve and how you want to be seen."),("Explore directions","We present design directions with colours, fonts and logo ideas."),("Refine and finalise","We improve the chosen direction with your feedback."),("Deliver and apply","You get files and guidance, plus designs for the materials you need.")],
 mistakes=["Choosing a look without thinking about who it is for","Using many different styles across materials","Receiving only a logo file and no guidance"],
 example="A growing business has three different logos on its invoices, website and social pages. We would settle on one identity, create a short guide, and update the key materials so everything matches."),
"video-production": dict(
 approach=[("Define the message","One clear idea: who it is for and what they should do after watching."),("Script and plan","Script, shot list and schedule agreed before filming."),("Film and edit","Filming or animation, then editing, sound and graphics."),("Prepare versions","Formats suited to your website and social platforms.")],
 mistakes=["Trying to say everything in one video","Starting without a script","Making videos too long for the platform"],
 example="A service business wants to explain how it works. We would script a short explainer, film or animate it, and prepare a longer version for the website plus short cuts for social media."),
"website-development": dict(
 approach=[("Plan the pages","We decide what visitors need to find, and map the pages and path."),("Design","We design the look using your brand, and you review it before building."),("Build and test","We build for phones and computers, add forms, and test everything."),("Launch and support","We launch, check it works in real use, and guide you on updates.")],
 mistakes=["Packing too much on the homepage","Hiding contact details","Ignoring how the site looks on phones","Launching without testing forms"],
 example="A business has an old site that does not work well on phones. We would simplify the pages, rebuild it for mobile, add a clear enquiry form, and test that every form message really reaches you."),
"e-commerce-solutions": dict(
 approach=[("Plan the store","Products, categories, delivery and payment choices."),("Design the experience","Product pages and checkout that feel simple and trustworthy."),("Set up and connect","Payments, delivery options and order notifications."),("Test and launch","Place test orders end to end before going live.")],
 mistakes=["Complicated checkout","Weak product photos and descriptions","Not testing the order process"],
 example="A maker sells by message. We would set up a store with clear product pages, simple checkout and order emails, so orders arrive in one organised place instead of chats."),
"ai-automation": dict(
 approach=[("Map the work","We list repeated tasks and pick one simple, safe candidate."),("Design the automation","We decide what triggers it, what it does and who checks the result."),("Build and test","We build it with proven tools and test with real examples."),("Hand over","You get notes, and we help you decide what to automate next.")],
 mistakes=["Automating a messy process before fixing it","Trusting AI output without checking","Starting with a complicated task"],
 example="A team copies enquiry details from emails into a spreadsheet. We would connect the website form to the spreadsheet, send an automatic acknowledgement, and notify the right person, so no enquiry waits."),
"crm-lead-management": dict(
 approach=[("Understand your sales flow","How an enquiry becomes a customer today."),("Set up the system","Lists, stages and fields that match your process."),("Bring in your data","Import contacts and connect forms."),("Train and refine","A short walkthrough, then adjustments after real use.")],
 mistakes=["A system so complex that nobody uses it","Not recording where leads came from","No clear next step for each lead"],
 example="A business keeps leads in notebooks and chats. We would build one tidy list with stages like New, Contacted and Quote sent, and a daily reminder of who needs a reply."),
"software-technology": dict(
 approach=[("Clarify the need","What problem, for whom, and what success looks like."),("Plan the first version","A small version that does the most important job."),("Build in stages","You review working parts regularly."),("Launch and maintain","Careful release, then fixes and improvements.")],
 mistakes=["Building everything at once","Skipping testing with real users","Ignoring security and backups"],
 example="A business runs on several spreadsheets. We would map the process, build a small internal tool that replaces the most painful one, and extend it later."),
"digital-products": dict(
 approach=[("Shape the idea","Who it helps and what problem it solves."),("Design the product","Structure, layout and look."),("Prepare for delivery","Final files and simple instructions."),("Present it well","A clear description and page so people understand the value.")],
 mistakes=["Making it for everyone","Overloading it with content","Poor presentation of good knowledge"],
 example="A trainer has years of notes. We would turn them into a clean, downloadable planner with a clear structure that customers can use immediately."),
"seo-analytics": dict(
 approach=[("Audit","How your pages perform in search and where they fall short."),("Fix the basics","Titles, descriptions, structure, speed and mobile experience."),("Improve content","Pages that answer what people search for."),("Report","Simple reports that explain what changed and what to do next.")],
 mistakes=["Chasing rankings instead of enquiries","Stuffing keywords unnaturally","Never checking reports"],
 example="A business has good services but pages with unclear titles. We would rewrite titles and headings around what customers search, fix speed problems, and report monthly on visits and enquiries."),
"customer-engagement": dict(
 approach=[("Map the customer path","From first enquiry to repeat purchase."),("Choose the touchpoints","Where a helpful message would make a difference."),("Set up tools and templates","Messaging, email and feedback tools."),("Review","See what customers respond to and refine.")],
 mistakes=["Contacting customers only to sell","Slow replies","Never asking for feedback"],
 example="A salon wants customers to return. We would plan friendly reminders, an easy feedback form and quick answer templates for common questions."),
"digital-transformation": dict(
 approach=[("Review today's way of working","Who does what, with which tools and paperwork."),("Prioritise","Rank changes by benefit and effort."),("Introduce step by step","One change at a time with training."),("Measure","Check time saved and errors reduced.")],
 mistakes=["Buying software before understanding the problem","Changing everything at once","Leaving the team out"],
 example="A business keeps orders on paper. We would start with one digital order form, move the records into a shared system, and expand once the team is comfortable."),
"industry-solutions": dict(
 approach=[("Learn your sector","Customers, language and constraints."),("Choose relevant services","Marketing, websites and workflows suited to the sector."),("Deliver with care","Content and systems that respect how your sector works."),("Improve","Adjust based on what your customers respond to.")],
 mistakes=["Using generic messages","Ignoring sector rules and customer expectations","Copying other industries"],
 example="A local business needs customers to find it nearby and book easily. We would improve local search visibility, build a clear service website, and set up simple appointment enquiries."),
"emerging-technology": dict(
 approach=[("Explain","What the technology does, in plain words."),("Find a small use","One low-risk idea relevant to your business."),("Test","A quick proof of concept."),("Decide","Continue, adjust or stop based on what you learned.")],
 mistakes=["Following hype","Investing before testing","Ignoring privacy and security"],
 example="A business is curious about AI assistants. We would test one small use, such as drafting answers to common questions, and review accuracy before deciding next steps."),
}
