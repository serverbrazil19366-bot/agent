"""Marketplace tool pages, Digital Store resource pages and the real downloadable files."""
import re, json, shutil
from pathlib import Path
import subpages as SP, images as IM, data_market as MK, data_store as ST
esc, page, crumbs, enquiry, faq, cta, write, slugify = SP.esc, SP.page, SP.crumbs, SP.enquiry, SP.faq, SP.cta, SP.write, SP.slugify
HERE = Path(__file__).parent

CAT_KEY = {"design": "creative"}

TOOL_HINT = {"qr-code-generator": "mobile application interface digital product", "utm-link-builder": "digital advertising campaign analytics", "seo-snippet-preview": "seo website audit search",
 "invoice-generator": "business documents planning notebook", "ad-roi-calculator": "analytics dashboard business analytics", "word-counter": "content marketing creative content production",
 "password-generator": "technology hardware digital systems software", "whatsapp-link-generator": "customer engagement customer support", "gst-calculator": "business planning documents workspace",
 "colour-contrast-checker": "creative design work ui ux design", "ai-prompt-builder": "artificial intelligence business automation", "appointment-reminder-builder": "business planning calendar",
 "json-formatter": "software development code", "emi-calculator": "finance calculator loan documents", "business-name-ideas": "startup brainstorming creative team", "proposal-generator": "business meeting proposal handshake"}
STORE_HINT = {"content-calendar-30-day": "social media planning", "lead-tracker-sheet": "crm data management lead management dashboard", "expense-tracker": "business planner documents",
 "invoice-template-sheet": "business documents notebook planning materials", "campaign-report-sheet": "analytics dashboard digital marketing", "okr-goal-planner": "business planning strategy",
 "seo-checklist-small-business": "seo website audit search", "website-launch-checklist": "web development website", "social-media-posting-guide": "social media marketing instagram",
 "brand-guidelines-starter": "graphic design brand identity", "client-onboarding-questionnaire": "business professionals meeting partnership", "business-proposal-template": "business professionals discussing partnership",
 "email-templates-pack": "customer engagement support communication"}
from data_tools_more2 import HINTS as _H2
TOOL_HINT.update(_H2)
_PH = {}
def _fill():
    if _PH: return
    used = set()
    for t in MK.TOOLS: p = IM.assign(("tool", t["slug"]), TOOL_HINT[t["slug"]], used); used.add(p); _PH[("tool", t["slug"])] = p
    used = set()
    for r in ST.RES: p = IM.assign(("store", r["slug"]), STORE_HINT[r["slug"]], used); used.add(p); _PH[("store", r["slug"])] = p
def tool_img(t): _fill(); return IM.local(_PH[("tool", t["slug"])])
def store_img(r): _fill(); return IM.local(_PH[("store", r["slug"])])

# ---------------------------------------------------------------- downloadable files
def build_files(dl: Path):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.worksheet.datavalidation import DataValidation
    from openpyxl.formatting.rule import FormulaRule
    dl.mkdir(parents=True, exist_ok=True)
    HEAD = PatternFill("solid", fgColor="0B2A6B"); HF = Font(bold=True, color="FFFFFF"); thin = Side(style="thin", color="D5DEEE"); BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
    def style(ws, row, widths):
        for c in ws[row]: c.fill = HEAD; c.font = HF; c.alignment = Alignment(wrap_text=True, vertical="center")
        for i, w in enumerate(widths, 1): ws.column_dimensions[chr(64 + i)].width = w
        ws.freeze_panes = ws.cell(row=row + 1, column=1)
    def borders(ws, r1, r2, c2):
        for r in ws.iter_rows(min_row=r1, max_row=r2, max_col=c2):
            for c in r: c.border = BORDER
    def dd(ws, rng, items):
        v = DataValidation(type="list", formula1='"' + ",".join(items) + '"', allow_blank=True); ws.add_data_validation(v); v.add(rng)

    # 1 content calendar
    wb = Workbook(); ws = wb.active; ws.title = "Calendar"
    ws.append(["Day", "Date", "Platform", "Content type", "Topic / hook", "Caption draft", "Hashtags", "Visual needed", "Status", "Link"]); style(ws, 1, [6, 12, 14, 16, 30, 46, 24, 22, 14, 24])
    for i in range(1, 31): ws.append([i])
    borders(ws, 1, 31, 10); dd(ws, "C2:C31", ["Instagram", "Facebook", "LinkedIn", "YouTube", "X", "WhatsApp Status", "Blog"]); dd(ws, "D2:D31", ["Tip", "Behind the scenes", "Customer story", "Offer", "Question", "Reel / video", "Carousel", "Announcement"]); dd(ws, "I2:I31", ["Idea", "Drafted", "Designed", "Scheduled", "Posted"])
    ws.conditional_formatting.add("I2:I31", FormulaRule(formula=['$I2="Posted"'], fill=PatternFill("solid", bgColor="D5F5E3")))
    ideas = wb.create_sheet("30 post ideas"); ideas.append(["#", "Idea", "Good for"]); style(ideas, 1, [5, 70, 24])
    IDEAS = [("Introduce yourself and why you started","Trust"),("Answer the question customers ask most","Education"),("Show how your product or service is made or delivered","Behind the scenes"),("Share a quick tip people can use today","Education"),("A customer’s question and your answer","Engagement"),("Before and after (with permission)","Proof"),("Meet the team: one person each week","Trust"),("Common myth in your industry, and the truth","Education"),("A day in the life at your business","Behind the scenes"),("Announce a new service or offer","Offer"),("Three mistakes to avoid when choosing [your service]","Education"),("A checklist people can save","Education"),("Share a customer review (with permission)","Proof"),("Poll: ask your audience to choose","Engagement"),("Explain one word or term you use at work","Education"),("Show your workspace or shop","Trust"),("A simple how-to in 3 steps","Education"),("Seasonal or festival greeting","Community"),("Share a lesson you learned this year","Trust"),("Compare two options and when to pick each","Education"),("Highlight a local partner or neighbour","Community"),("Frequently asked questions in one carousel","Education"),("Behind a recent project or job","Proof"),("Tools you use and why","Education"),("A short story about a problem you solved","Proof"),("Reminder: how to book or contact you","Conversion"),("Free resource or download you offer","Conversion"),("Weekly recap: what you did or learned","Trust"),("Ask for a review or referral, politely","Conversion"),("Thank your customers and share what is next","Community")]
    for i, (a, b) in enumerate(IDEAS, 1): ideas.append([i, a, b])
    wb.save(dl / "content-calendar-30-day.xlsx")

    # 2 lead tracker
    wb = Workbook(); ws = wb.active; ws.title = "Leads"
    ws.append(["Date added", "Name", "Phone", "Email", "Source", "Service interest", "Stage", "Next follow-up", "Value", "Notes"]); style(ws, 1, [12, 22, 15, 26, 14, 24, 14, 14, 12, 40])
    borders(ws, 1, 301, 10); dd(ws, "E2:E301", ["Website", "WhatsApp", "Phone call", "Instagram", "Facebook", "Referral", "Google", "Walk-in", "Other"]); dd(ws, "G2:G301", ["New", "Contacted", "Meeting booked", "Proposal sent", "Won", "Lost"])
    ws.conditional_formatting.add("H2:H301", FormulaRule(formula=['AND($H2<>"",$H2<TODAY(),$G2<>"Won",$G2<>"Lost")'], fill=PatternFill("solid", bgColor="F8D7DA")))
    for r in range(2, 302): ws.cell(r, 1).number_format = "dd-mmm-yy"; ws.cell(r, 8).number_format = "dd-mmm-yy"
    s = wb.create_sheet("Summary"); s.append(["Stage", "Number of leads", "Total value"]); style(s, 1, [20, 18, 18])
    for i, st in enumerate(["New", "Contacted", "Meeting booked", "Proposal sent", "Won", "Lost"], 2): s.append([st, f'=COUNTIF(Leads!G:G,A{i})', f'=SUMIF(Leads!G:G,A{i},Leads!I:I)'])
    s.append(["All leads", "=SUM(B2:B7)", "=SUM(C2:C7)"]); s["A8"].font = Font(bold=True)
    s.append([]); s.append(["Win rate", '=IFERROR(B6/(B6+B7),0)']); s["B10"].number_format = "0%"
    wb.save(dl / "lead-tracker-sheet.xlsx")

    # 3 expense tracker
    wb = Workbook(); ws = wb.active; ws.title = "Expenses"
    ws.append(["Date", "Category", "Description", "Amount", "Paid by"]); style(ws, 1, [12, 22, 40, 14, 16]); borders(ws, 1, 301, 5)
    CATS = ["Rent & utilities", "Salaries", "Marketing & ads", "Software & subscriptions", "Travel", "Supplies", "Professional fees", "Equipment", "Taxes & fees", "Other"]
    dd(ws, "B2:B301", CATS); dd(ws, "E2:E301", ["Cash", "Card", "Bank transfer", "UPI", "Other"])
    for r in range(2, 302): ws.cell(r, 1).number_format = "dd-mmm-yy"; ws.cell(r, 4).number_format = "#,##0.00"
    s = wb.create_sheet("Summary"); s.append(["Category", "Total"]); style(s, 1, [28, 16])
    for i, c in enumerate(CATS, 2): s.append([c, f"=SUMIF(Expenses!B:B,A{i},Expenses!D:D)"]); s.cell(i, 2).number_format = "#,##0.00"
    s.append(["Total", f"=SUM(B2:B{len(CATS) + 1})"]); s.cell(len(CATS) + 2, 1).font = Font(bold=True); s.cell(len(CATS) + 2, 2).number_format = "#,##0.00"
    wb.save(dl / "expense-tracker.xlsx")

    # 4 invoice
    wb = Workbook(); ws = wb.active; ws.title = "Invoice"; ws.sheet_view.showGridLines = False
    for col, w in zip("ABCDE", [44, 12, 16, 18, 4]): ws.column_dimensions[col].width = w
    ws["A1"] = "INVOICE"; ws["A1"].font = Font(bold=True, size=24, color="0B2A6B")
    ws["A3"] = "From: [Your business name]"; ws["A4"] = "[Address, phone, email, GST/tax number]"; ws["C3"] = "Invoice no:"; ws["D3"] = "INV-001"; ws["C4"] = "Date:"; ws["D4"] = "[date]"
    ws["A6"] = "Bill to: [Client name]"; ws["A7"] = "[Client address]"
    ws.append([]); ws.append([]); hdr = 9
    for i, h in enumerate(["Description", "Qty", "Rate", "Amount"], 1):
        c = ws.cell(hdr, i, h); c.fill = HEAD; c.font = HF
    for r in range(hdr + 1, hdr + 9):
        ws.cell(r, 4, f'=IF(B{r}="","",B{r}*C{r})'); ws.cell(r, 3).number_format = "#,##0.00"; ws.cell(r, 4).number_format = "#,##0.00"
        for c in range(1, 5): ws.cell(r, c).border = BORDER
    ws["C19"] = "Subtotal"; ws["D19"] = "=SUM(D10:D17)"; ws["C20"] = "Tax %"; ws["D20"] = 18; ws["C21"] = "Tax"; ws["D21"] = "=D19*D20/100"; ws["C22"] = "Total"; ws["D22"] = "=D19+D21"
    for c in ("D19", "D21", "D22"): ws[c].number_format = "#,##0.00"
    ws["C22"].font = Font(bold=True); ws["D22"].font = Font(bold=True, size=13); ws["D20"].fill = PatternFill("solid", fgColor="FFF4CC")
    ws["A19"] = "Payment details / notes:"; ws["A20"] = "[Bank name, account, UPI ID or payment link]"; ws["A21"] = "Payment due within [7] days."
    wb.save(dl / "invoice-template-sheet.xlsx")

    # 5 campaign report
    wb = Workbook(); ws = wb.active; ws.title = "Report"
    ws.append(["Campaign", "Platform", "Spend", "Impressions", "Clicks", "Leads", "Customers", "Revenue", "CTR", "CPC", "Cost / lead", "Cost / customer", "ROAS", "What we learned"]); style(ws, 1, [26, 14, 12, 13, 10, 10, 11, 13, 9, 10, 12, 15, 9, 44])
    for r in range(2, 22):
        ws.cell(r, 9, f'=IF(D{r}>0,E{r}/D{r},"")').number_format = "0.00%"; ws.cell(r, 10, f'=IF(E{r}>0,C{r}/E{r},"")'); ws.cell(r, 11, f'=IF(F{r}>0,C{r}/F{r},"")'); ws.cell(r, 12, f'=IF(G{r}>0,C{r}/G{r},"")'); ws.cell(r, 13, f'=IF(C{r}>0,H{r}/C{r},"")').number_format = '0.00"×"'
        for c in (3, 8, 10, 11, 12): ws.cell(r, c).number_format = "#,##0.00"
    borders(ws, 1, 22, 14); ws.cell(22, 1, "TOTAL").font = Font(bold=True)
    for c in "CDEFGH": ws[f"{c}22"] = f"=SUM({c}2:{c}21)"
    ws["I22"] = '=IF(D22>0,E22/D22,"")'; ws["I22"].number_format = "0.00%"; ws["M22"] = '=IF(C22>0,H22/C22,"")'; ws["M22"].number_format = '0.00"×"'
    dd(ws, "B2:B21", ["Google Ads", "Meta (Facebook/Instagram)", "YouTube", "LinkedIn", "Email", "SEO", "Other"])
    wb.save(dl / "campaign-report-sheet.xlsx")

    # 6 OKR
    wb = Workbook(); ws = wb.active; ws.title = "OKR"
    ws.append(["Objective", "Key result (measurable)", "Owner", "Start", "Target", "Current", "Progress", "Status"]); style(ws, 1, [34, 44, 14, 10, 10, 10, 11, 12])
    ws.append(["Example: Get more enquiries from our website", "Increase monthly website enquiries from 20 to 40", "Priya", 20, 40, 28, '=IFERROR((F2-D2)/(E2-D2),0)', "On track"])
    ws.append(["", "Publish 12 helpful blog posts", "Ravi", 0, 12, 5, '=IFERROR((F3-D3)/(E3-D3),0)', "At risk"])
    for r in range(4, 22): ws.cell(r, 7, f'=IFERROR((F{r}-D{r})/(E{r}-D{r}),"")')
    for r in range(2, 22): ws.cell(r, 7).number_format = "0%"
    borders(ws, 1, 21, 8); dd(ws, "H2:H21", ["On track", "At risk", "Behind", "Done"])
    ws.conditional_formatting.add("H2:H21", FormulaRule(formula=['$H2="Done"'], fill=PatternFill("solid", bgColor="D5F5E3")))
    ws.conditional_formatting.add("H2:H21", FormulaRule(formula=['$H2="At risk"'], fill=PatternFill("solid", bgColor="FFF4CC")))
    wb.save(dl / "okr-goal-planner.xlsx")

    # PDFs
    pdf(dl / "seo-checklist-small-business.pdf", ST.SEO[0], "Tick each item as you check your website. Fix the unchecked ones one at a time.", ST.SEO[1])
    pdf(dl / "website-launch-checklist.pdf", ST.LAUNCH[0], "Work through this list before and after your website goes live.", ST.LAUNCH[1])
    pdf(dl / "social-media-posting-guide.pdf", ST.SOCIAL[0], "A short, practical guide for small businesses that run their own social media.", ST.SOCIAL[1], boxes=False)
    pdf(dl / "brand-guidelines-starter.pdf", ST.BRAND[0], "Fill this in with your team, then share it with anyone who designs or writes for you.", ST.BRAND[1], boxes=False)
    pdf(dl / "client-onboarding-questionnaire.pdf", ST.ONBOARD[0], "Send this to new clients or use it as a script on your first call.", ST.ONBOARD[1], boxes=False, lines=True)

    # DOCX
    from docx import Document
    from docx.shared import Pt, RGBColor
    d = Document(); d.styles["Normal"].font.name = "Calibri"; d.styles["Normal"].font.size = Pt(11)
    d.add_heading("Business Proposal", 0); d.add_paragraph("Prepared for: [Client name]\nPrepared by: [Your business name]\nDate: [date]")
    for h, body in [("1. Summary", "[Two or three sentences: what the client needs and what you propose to do.]"), ("2. Our understanding of your needs", "[Describe the client’s situation, goals and challenges in their own words.]"),
                    ("3. Scope of work", "[List what is included, step by step. Say clearly what is not included.]"), ("4. Deliverables", "• [Deliverable one]\n• [Deliverable two]\n• [Deliverable three]"),
                    ("5. Timeline", "[Week 1: ... Week 2: ... Final delivery: ...]"), ("6. Investment", "[Cost breakdown, payment schedule and what is covered. Add tax details if applicable.]"),
                    ("7. About us", "[A short paragraph about your business and relevant experience. Only include examples you can verify.]"), ("8. Terms", "[Payment terms, revision limits, ownership of work, confidentiality and how either side can end the agreement. Have your own advisor check legal wording.]"),
                    ("9. Acceptance", "Client name: ____________   Signature: ____________   Date: ________")]:
        d.add_heading(h, 1); d.add_paragraph(body)
    d.save(dl / "business-proposal-template.docx")
    d = Document(); d.styles["Normal"].font.name = "Calibri"; d.styles["Normal"].font.size = Pt(11); d.add_heading("10 Business Email Templates", 0)
    d.add_paragraph("Replace anything in [brackets]. Read each email once before sending and adjust the tone to suit the person.")
    EM = [("1. Replying to a new enquiry", "Subject: Thank you for your enquiry\n\nHi [Name],\n\nThank you for contacting [Business]. I would be happy to help with [their request].\n\nTo give you a useful answer, could you tell me [one or two questions]? If it is easier, we can talk on [phone/WhatsApp]. I am free [times].\n\nBest regards,\n[Your name]"),
          ("2. Follow-up (no reply yet)", "Subject: Following up on [topic]\n\nHi [Name],\n\nI wanted to check whether you had a chance to look at my earlier message about [topic]. If now is not the right time, no problem at all. Just let me know and I will check back later.\n\nBest regards,\n[Your name]"),
          ("3. Sending a quote", "Subject: Your quote for [project]\n\nHi [Name],\n\nThank you for the conversation. Attached is the quote for [project]. It covers [short summary] and is valid until [date].\n\nIf you would like any changes, tell me and I will update it. Happy to talk through any part of it.\n\nBest regards,\n[Your name]"),
          ("4. Confirming a booking", "Subject: Your booking is confirmed\n\nHi [Name],\n\nThis is to confirm [service] on [date] at [time], at [place/online link]. Please let me know if anything changes.\n\nSee you then,\n[Your name]"),
          ("5. After a meeting", "Subject: Summary of our meeting\n\nHi [Name],\n\nThank you for your time today. As discussed: [point 1], [point 2]. Next steps: I will [action] by [date]; you will [action] by [date].\n\nBest regards,\n[Your name]"),
          ("6. Payment reminder (friendly)", "Subject: Reminder: invoice [number]\n\nHi [Name],\n\nA gentle reminder that invoice [number] for [amount] was due on [date]. The invoice is attached again for your convenience. If you have already paid, thank you, and please ignore this note.\n\nBest regards,\n[Your name]"),
          ("7. Asking for a review", "Subject: Could you share your feedback?\n\nHi [Name],\n\nThank you for choosing [Business]. If you were happy with our service, would you mind leaving a short review here: [link]? It helps other people find us and takes about a minute.\n\nThank you,\n[Your name]"),
          ("8. Saying thank you", "Subject: Thank you\n\nHi [Name],\n\nThank you for your business. It was a pleasure working with you. If you need anything in future, I am here to help.\n\nWarm regards,\n[Your name]"),
          ("9. Declining politely", "Subject: Re: [request]\n\nHi [Name],\n\nThank you for thinking of us. Unfortunately, [reason, briefly], so we are not the right fit for this one. [Optional: suggest an alternative.] I wish you the best with the project.\n\nBest regards,\n[Your name]"),
          ("10. Re-engaging a past customer", "Subject: It has been a while\n\nHi [Name],\n\nIt has been some time since we worked together on [project]. I wanted to say hello and see how things are going. If [new idea or offer] would be useful, I would be glad to talk.\n\nBest wishes,\n[Your name]")]
    for h, b in EM: d.add_heading(h, 2); d.add_paragraph(b)
    d.save(dl / "email-templates-pack.docx")

def pdf(path, title, intro, sections, boxes=True, lines=False):
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib import colors
    from reportlab.lib.units import mm
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
    from reportlab.platypus.flowables import Flowable
    NAVY, BLUE = colors.HexColor("#0b1f4d"), colors.HexColor("#075bff")
    h1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=22, leading=26, textColor=NAVY, spaceAfter=6)
    p = ParagraphStyle("p", fontName="Helvetica", fontSize=10.5, leading=15, textColor=colors.HexColor("#34445f"))
    h2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=13, leading=17, textColor=BLUE, spaceBefore=14, spaceAfter=6)
    class Box(Flowable):
        def __init__(s): super().__init__(); s.width = s.height = 11
        def draw(s): s.canv.setStrokeColor(BLUE); s.canv.setLineWidth(1.1); s.canv.roundRect(0, 1, 10, 10, 2, stroke=1, fill=0)
    def foot(c, d):
        c.saveState(); c.setFont("Helvetica", 8); c.setFillColor(colors.HexColor("#75829c")); c.drawString(18 * mm, 10 * mm, "Astra Nexora · astranexora.com · Free to use and share with credit"); c.drawRightString(A4[0] - 18 * mm, 10 * mm, f"Page {d.page}"); c.restoreState()
    story = [Paragraph(title, h1), Paragraph(intro, p), Spacer(1, 4)]
    for head, items in sections:
        rows = []
        for it in items:
            lead = Box() if boxes else Paragraph("•", p)
            rows.append([lead, Paragraph(it.replace("__", "_").replace("______", "______"), p)])
            if lines: rows.append(["", Paragraph("<font color='#9fb2d6'>" + "_" * 78 + "</font>", p)])
        t = Table(rows, colWidths=[8 * mm, 160 * mm]); t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
        story += [KeepTogether([Paragraph(head, h2), t])]
    SimpleDocTemplate(str(path), pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=18 * mm, bottomMargin=18 * mm, title=title, author="Astra Nexora").build(story, onFirstPage=foot, onLaterPages=foot)

# ---------------------------------------------------------------- pages
import data_tool_extra as TX
def tool_pages(out: Path):
    urls = []; assets = out / "assets"
    for t in MK.TOOLS:
        route = f'/marketplace/{t["slug"]}'; urls.append(route)
        rel = [x for x in MK.TOOLS if x["slug"] != t["slug"] and x["cat"] == t["cat"]][:3]
        rel += [x for x in MK.TOOLS if x["slug"] != t["slug"] and x not in rel][: 3 - len(rel)]
        relh = "".join(f'<a class="sib" href="/marketplace/{x["slug"]}"><img src="{tool_img(x)}" alt="" loading="lazy" width="54" height="54"><span>{esc(x["name"])}</span></a>' for x in rel)
        uses = "".join(f'<div class="category-card"><div class="category-icon">✓</div><p>{esc(u)}</p></div>' for u in t["uses"])
        steps = "".join(f'<div class="path-card"><div class="path-number">0{i}</div><h3>Step {i}</h3><p>{esc(s)}</p></div>' for i, s in enumerate(t["steps"], 1))
        qr = '<script src="/site/assets/qrcode.js" defer></script>' if t["slug"] == "qr-code-generator" else ""
        body = f'''<link rel="stylesheet" href="/site/assets/tools.css">
<section class="hero hero-plain"><div class="container"><div class="hero-grid"><div class="hero-copy">{crumbs(("Marketplace","/marketplace"),(t["name"],""))}
<span class="eyebrow">{esc(t["tag"]).upper()} · BY ASTRA NEXORA</span><h1 style="font-size:clamp(34px,4.6vw,56px)">{esc(t["name"])}</h1><p>{esc(t["plain"])}</p>
<div class="tool-meta"><span>✓ Free</span><span>✓ No sign-up</span><span>✓ Runs in your browser</span><span>✓ Nothing is uploaded</span></div>
<div class="hero-actions"><a class="btn" href="#try">Try it now ↓</a><a class="btn btn-light" href="#enquiry">Ask for a custom version</a></div></div>
<div class="hero-visual"><img class="item-hero-art" src="{tool_img(t)}" alt="{esc(t["name"])}" width="1200" height="750"></div></div></div></section>
<section class="section" id="try"><div class="container"><div class="section-head"><span class="eyebrow">Live tool</span><h2>Use {esc(t["name"])}</h2><p>It works right here on this page. Your information stays on your device.</p></div>
<div class="tool-wrap" data-tool="{t["slug"]}"><noscript>This tool needs JavaScript. Please enable it in your browser.</noscript></div></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">In plain words</span><h2>What is this, and why use it?</h2></div><p style="font-size:17px;line-height:1.85;max-width:820px;color:#34445f">{esc(TX.T[t["slug"]][0])}</p><div class="eg" style="margin-top:22px"><small>Worked example</small><p>{esc(TX.T[t["slug"]][1])}</p></div><div class="privacy-strip" style="margin-top:20px">🔒 Private by design: everything happens inside your browser. We do not receive what you type.</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Tips</span><h2>Get better results</h2></div><div class="tips">{"".join(f"<div><b>Tip {i}</b>{esc(x)}</div>" for i, x in enumerate(TX.T[t["slug"]][2], 1))}</div></div></section>
<section class="section featured"><div class="container"><div class="section-head"><span class="eyebrow">What it helps with</span><h2>When is this useful?</h2></div><div class="three">{uses}</div></div></section>
<section class="section path"><div class="container"><div class="section-head"><span class="eyebrow">How to use it</span><h2>Four quick steps</h2></div><div class="path-grid steps">{steps}</div></div></section>
{faq(t["faq"])}
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">More tools</span><h2>You may also like</h2></div><div class="sib-grid" style="grid-template-columns:repeat(3,1fr)">{relh}</div><p style="margin-top:22px"><a class="btn btn-light" href="/marketplace#browse">Browse all marketplace tools</a></p></div></section>
{enquiry(t["name"], route, eyebrow="NEED MORE?", heading="Want a custom version of this?", text="We can build this into your website, brand it with your logo, or connect it to your other tools. Tell us what you need and we will reply with honest advice.")}
{qr}<script src="/site/assets/tools.js" defer></script>'''
        write(out, route, page(t["name"], t["plain"], body, "Marketplace", route, jsonld={"@context": "https://schema.org", "@type": "SoftwareApplication", "name": t["name"], "applicationCategory": "BusinessApplication", "operatingSystem": "Any (web browser)", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "INR"}, "description": t["plain"]}))
    shutil.copyfile(HERE / "tools.js", assets / "tools.js"); shutil.copyfile(HERE / "tools.css", assets / "tools.css"); shutil.copyfile(HERE / "demos.js", assets / "demos.js"); shutil.copyfile(HERE / "vendor" / "qrcode.js", assets / "qrcode.js")
    return urls

def store_pages(out: Path):
    urls = []; dl = HERE.parent / "astra-nexora-platform" / "private-store"; build_files(dl)
    import json as _j; dl.joinpath("catalog.json").write_text(_j.dumps([dict(slug=x["slug"], name=x["name"], plain=x["plain"], catname=x["catname"], fmt=x["fmt"]) for x in ST.RES], indent=1), encoding="utf-8")
    for r in ST.RES:
        route = f'/digital-store/{r["slug"]}'; urls.append(route)
        f = f'{r["slug"]}.{r["fmt"]}'; size = (dl / f).stat().st_size; sz = f"{size/1024:.0f} KB" if size < 1_000_000 else f"{size/1e6:.1f} MB"
        rel = [x for x in ST.RES if x["slug"] != r["slug"] and x["cat"] == r["cat"]][:3]; rel += [x for x in ST.RES if x["slug"] != r["slug"] and x not in rel][: 3 - len(rel)]
        relh = "".join(f'<a class="sib" href="/digital-store/{x["slug"]}"><img src="{store_img(x)}" alt="" loading="lazy" width="54" height="54"><span>{esc(x["name"])}</span></a>' for x in rel)
        inside = "".join(f'<div class="get-row"><span>✓</span>{esc(i)}</div>' for i in r["inside"])
        how = "".join(f'<div class="path-card"><div class="path-number">0{i}</div><h3>Step {i}</h3><p>{esc(s)}</p></div>' for i, s in enumerate(r["how"], 1))
        fq = [("How do I get it?", f"Pay Rs {ST.PRICE} once on the next page. The download unlocks as soon as the payment is confirmed, and stays in My purchases. You need an account to buy."),
              ("Which software do I need?", {"xlsx": "Microsoft Excel, or upload it to Google Sheets (File → Import).", "pdf": "Any PDF reader, which is built into most browsers and phones.", "docx": "Microsoft Word, or open it in Google Docs."}[r["fmt"]]),
              ("Can I change it for my business?", "Yes. Edit it freely for your own use. If you would like a version designed with your branding, send us an enquiry.")]
        body = f'''<style>.get-row{{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #eef2f8;font-size:15px;color:var(--text);line-height:1.6}}.get-row span{{color:var(--blue);font-weight:800}}.dl-card{{padding:28px;border:1px solid #dbe6fb;border-radius:20px;background:#fff;box-shadow:0 20px 60px rgba(10,42,96,.1)}}.dl-card dl{{margin:0 0 20px;display:grid;grid-template-columns:auto 1fr;gap:8px 18px;font-size:14px}}.dl-card dt{{color:var(--body);font-weight:700}}.dl-card dd{{margin:0;color:var(--navy);font-weight:700}}.dl-card .btn{{width:100%;justify-content:center}}.two-col{{display:grid;grid-template-columns:1.2fr .8fr;gap:44px;align-items:start}}@media(max-width:900px){{.two-col{{grid-template-columns:1fr}}}}</style>
<section class="hero hero-plain"><div class="container"><div class="hero-grid"><div class="hero-copy">{crumbs(("Digital Store","/digital-store"),(r["name"],""))}
<span class="eyebrow">{esc(r["catname"]).upper()} · DIGITAL DOWNLOAD</span><h1 style="font-size:clamp(34px,4.6vw,56px)">{esc(r["name"])}</h1><p>{esc(r["plain"])}</p>
<div class="hero-actions"><a class="btn" href="/p/template-{r["slug"]}">Buy now · Rs {ST.PRICE} →</a><a class="btn btn-light" href="#inside">See what is inside</a></div></div>
<div class="hero-visual"><img class="item-hero-art" src="{store_img(r)}" alt="{esc(r["name"])}" width="1200" height="750"></div></div></div></section>
<section class="section" id="inside"><div class="container two-col"><div><span class="eyebrow">What is inside</span><h2 style="margin:12px 0 18px">What you get</h2>{inside}<p style="margin-top:20px;font-size:15px"><b>Who it is for:</b> {esc(r["who"])}</p></div>
<aside class="dl-card"><dl><dt>Format</dt><dd>{esc(r["kind"])}</dd><dt>File size</dt><dd>{sz}</dd><dt>Price</dt><dd>Rs {ST.PRICE}</dd><dt>Delivery</dt><dd>Instant download after payment</dd></dl><a class="btn" href="/p/template-{r["slug"]}">Buy now · Rs {ST.PRICE} →</a><p class="tl-hint" style="text-align:center">Made by Astra Nexora. Check any legal or tax details with your own advisor.</p></aside></div></section>
<section class="section path"><div class="container"><div class="section-head"><span class="eyebrow">How to use it</span><h2>Get started in four steps</h2></div><div class="path-grid steps">{how}</div></div></section>
{faq(fq)}
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">More resources</span><h2>You may also like</h2></div><div class="sib-grid" style="grid-template-columns:repeat(3,1fr)">{relh}</div><p style="margin-top:22px"><a class="btn btn-light" href="/digital-store#browse">Browse all resources</a></p></div></section>
{enquiry(r["name"], route, eyebrow="NEED A CUSTOM VERSION?", heading="Want this made for your business?", text="We can design a branded version of this resource, or build something similar for your team or customers. Tell us what you have in mind.")}'''
        write(out, route, page(r["name"], r["plain"], body, "Digital Store", route))
    return urls

# ---------------------------------------------------------------- cards for the listing pages
def market_cards(only=None, browse=True):
    out = []
    for t in [x for x in MK.TOOLS if not only or x["slug"] in only]:
        out.append(f'''   <article class="market-card {"browse-card " if browse else ""}reveal"{(' data-category="' + t["cat"] + '" data-name="' + esc(t["name"].lower()) + " " + esc(t["plain"].lower()) + '"') if browse else ""}>
    <a class="card-cover" href="/marketplace/{t["slug"]}" aria-label="{esc(t["name"])}"></a>
    <div class="market-image"><span class="market-badge">Free</span><img src="{tool_img(t)}" alt="{esc(t["name"])}" loading="lazy" width="600" height="375"></div>
    <div class="market-content"><span class="market-category">{esc(t["catname"])}</span><h3>{esc(t["name"])}</h3><p>{esc(t["plain"])}</p>
     <div class="market-meta"><span class="market-owner">By Astra Nexora</span><a href="/marketplace/{t["slug"]}" class="market-link">Try it ↗</a></div></div>
   </article>''')
    return "\n".join(out)

def store_cards(limit=None, filterable=True):
    out = []
    for r in (ST.RES[:limit] if limit else ST.RES):
        cat = CAT_KEY.get(r["cat"], r["cat"]); cls = "product-card resource-card reveal" if filterable else "product-card reveal"
        attrs = f' data-category="{cat}" data-name="{esc(r["name"].lower())}"' if filterable else ""
        out.append(f'''   <article class="{cls}"{attrs}>
    <a class="card-cover" href="/digital-store/{r["slug"]}" aria-label="{esc(r["name"])}"></a>
    <div class="product-image"><span class="product-badge">Rs {ST.PRICE}</span><img src="{store_img(r)}" alt="{esc(r["name"])}" loading="lazy" width="600" height="375"></div>
    <div class="product-content"><span class="product-category">{esc(r["catname"])}</span><h3>{esc(r["name"])}</h3><p>{esc(r["plain"])}</p>
     <div class="product-meta"><span class="product-price">Rs {ST.PRICE}</span><span class="product-type">{esc(r["kind"])}</span></div>
     <div class="product-actions"><a class="preview-btn" href="/digital-store/{r["slug"]}">View &amp; buy ↗</a></div></div>
   </article>''')
    return "\n".join(out)

LIST_CSS = "<style>.market-card,.product-card{position:relative}.card-cover{position:absolute;inset:0;z-index:2}.market-link,.preview-btn{position:relative;z-index:3}a.preview-btn{display:inline-block;text-decoration:none}.market-image img,.product-image img{width:100%;height:100%;object-fit:cover}</style>"
