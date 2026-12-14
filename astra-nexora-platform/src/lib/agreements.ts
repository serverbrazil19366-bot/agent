import "server-only";
import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";
import { db } from "./db";
import { saveFile } from "./storage";
import { sendEmail } from "./email";
import { notifyAdmins } from "./audit";
import { AUDIENCES, COMPANY, COMPANY_PLACE, TERMS_VERSION, type Audience } from "./terms";

type Extra = { label: string; value: string }[];

function buildPdf(a: { audience: Audience; signedName: string; signedAt: Date; ip: string; extra: Extra; party: string }): Promise<Buffer> {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: "A4", margin: 54, info: { Title: `${AUDIENCES[a.audience].title} (signed)`, Author: COMPANY } });
    const chunks: Buffer[] = []; doc.on("data", (c: Buffer) => chunks.push(c)); doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.fillColor("#0b1b3a").font("Helvetica-Bold").fontSize(20).text(COMPANY);
    doc.font("Helvetica").fontSize(10).fillColor("#5b6b8a").text(COMPANY_PLACE).moveDown(1);
    doc.fillColor("#0b1b3a").font("Helvetica-Bold").fontSize(15).text(AUDIENCES[a.audience].title).moveDown(0.3);
    doc.font("Helvetica").fontSize(10).fillColor("#5b6b8a").text(`Version ${TERMS_VERSION}`).moveDown(0.8);
    doc.fillColor("#0b1b3a").fontSize(10.5);
    for (const e of [{ label: "Signed by", value: `${a.signedName} (${a.party})` }, ...a.extra]) doc.font("Helvetica-Bold").text(e.label + ": ", { continued: true }).font("Helvetica").text(e.value);
    doc.moveDown(0.8);
    for (const s of AUDIENCES[a.audience].sections) {
      doc.font("Helvetica-Bold").fontSize(11.5).text(s.h).moveDown(0.2);
      for (const para of s.p) doc.font("Helvetica").fontSize(10.5).text(para, { align: "left" }).moveDown(0.3);
      doc.moveDown(0.3);
    }
    doc.moveDown(0.8);
    if (doc.y > 640) doc.addPage();
    const y = doc.y; doc.font("Helvetica-Bold").fontSize(11).text("Signature", 54, y);
    doc.font("Helvetica-Oblique").fontSize(20).fillColor("#0b1b3a").text(a.signedName, 54, y + 18);
    doc.font("Helvetica").fontSize(9).fillColor("#5b6b8a").text(`Signed electronically on ${a.signedAt.toLocaleString("en-IN")} · IP ${a.ip}`, 54, y + 50);
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#0b1b3a").text(`For ${COMPANY}`, 340, y);
    const seal = path.join(process.cwd(), "public", "img", "seal.png");
    if (fs.existsSync(seal)) doc.image(seal, 340, y + 16, { width: 80 });
    else doc.font("Helvetica").fontSize(10).text("Saktheeswaran S, Founder & CEO", 340, y + 24);
    doc.end();
  });
}

/** Records a signature, makes the PDF, keeps it, and emails a copy to the signer and a note to admin. Returns the agreement id. */
export async function signAgreement(o: { userId: string; guest?: { name: string; email: string }; audience: Audience; signedName: string; ip: string; refType?: string; refId?: string; extra?: Extra }) {
  const user = o.guest ?? (await db.user.findUnique({ where: { id: o.userId }, select: { name: true, email: true } }));
  const now = new Date();
  const pdf = await buildPdf({ audience: o.audience, signedName: o.signedName, signedAt: now, ip: o.ip, extra: o.extra ?? [], party: user?.email ?? "" });
  const pdfKey = saveFile(pdf, "pdf");
  const ag = await db.agreement.create({ data: { userId: o.userId, audience: o.audience, refType: o.refType, refId: o.refId, signedName: o.signedName, signedIp: o.ip, termsVersion: TERMS_VERSION, pdfKey } });
  if (user) await sendEmail(user.email, `Your signed ${AUDIENCES[o.audience].title.toLowerCase()}`, `Hi ${user.name.split(" ")[0]},\n\nThank you. Your signed copy is attached. Keep it for your records. You can also download it any time from your account.\n\nAstra Nexora`, [{ filename: "astra-nexora-signed-terms.pdf", content: pdf }]).catch(() => {});
  await notifyAdmins("New signed agreement", `${o.signedName} signed the ${o.audience} terms`, `/api/agreements/${ag.id}`);
  return ag.id;
}
