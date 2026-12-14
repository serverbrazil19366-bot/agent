export const TERMS_VERSION = "2026-12-v2";
export const COMPANY = "Astra Nexora";
export const COMPANY_PLACE = "Ramanathapuram, Tamil Nadu, India";

export type Audience = "client" | "freelancer" | "seller" | "buyer";
export type Section = { h: string; p: string[] };

/** Terms are split by who is reading them, so people only ever see the rules that apply to them. Draft: have a lawyer review before launch. */
export const AUDIENCES: Record<Audience, { title: string; blurb: string; sections: Section[] }> = {
  client: { title: "Terms for clients who hire a freelancer", blurb: "For people who hire a freelancer or submit a project.", sections: [
    { h: "1. How hiring works", p: [
      "Astra Nexora connects clients with independent freelancers. The freelancer is not our employee. You pay Astra Nexora, not the freelancer. We hold the payment, the freelancer does the work, and the money is released only after you confirm the work.",
      "You pay the freelancer's listed price plus our service fee. The fee is shown before you pay." ] },
    { h: "2. What you agree to", p: [
      "Give a clear, honest brief and the files or access the freelancer needs.",
      "Review delivered work promptly. If it matches the brief, press Confirm. If not, press Request changes and explain what is missing. Your Confirm releases the payment.",
      "Requests for changes must stay within the original brief. New work is a new order.",
      "Do not pay or deal with the freelancer outside the platform for work found through Astra Nexora." ] },
    { h: "3. Payment, refunds and disputes", p: [
      "If the freelancer does not accept the paid job, or declines it, you are refunded in full.",
      "If the freelancer does not deliver by the agreed time and no new date is agreed, you are refunded in full.",
      "If you and the freelancer disagree, Astra Nexora reviews the brief, the delivery and the messages and decides: release to the freelancer, partial release, or refund. Our decision is final within the platform.",
      "Once you confirm the work, the payment is released and cannot be refunded by us. Payment gateway charges are not refundable unless the provider returns them." ] },
    { h: "4. Ownership and confidentiality", p: [
      "When the freelancer has been paid in full, the rights in the delivered work pass to you, except third-party material and the freelancer's own pre-existing tools.",
      "Keep the freelancer's information confidential. The freelancer may show the finished work in their portfolio only if you allow it." ] },
    { h: "5. Records and general", p: [
      "When you sign we record your typed name, the date and time, your IP address and the version of these terms, and keep a PDF copy. We also keep the brief and messages on the order to resolve disputes.",
      "Astra Nexora is a platform and does not guarantee a result beyond what is described here. Liability is limited to the amount paid for the order concerned.",
      "Governed by the laws of India. Courts in Tamil Nadu have jurisdiction. An order is governed by the version of the terms you signed." ] },
  ] },
  freelancer: { title: "Terms for freelancers", blurb: "For people who offer services on Astra Nexora.", sections: [
    { h: "1. How it works", p: [
      "You list your services with your own prices. Clients pay Astra Nexora your price plus our fee on top. You keep 100% of your price. Joining and listing are free.",
      "You are an independent professional, not an employee of Astra Nexora. You are responsible for your own taxes." ] },
    { h: "2. What you agree to", p: [
      "Give true information about yourself, your skills and your past work. Do not use another person's work or identity.",
      "Accept a job only if you can deliver it. Do the work yourself, to the agreed scope and time, and keep the client's information confidential.",
      "Deliver original work you have the right to deliver. Copied, stolen or unlicensed material is not allowed.",
      "Your WhatsApp number must be real and yours. It stays private. We use it to verify you and to alert you about jobs." ] },
    { h: "3. Getting paid", p: [
      "When a client pays, the money is held by Astra Nexora. Client contact details are shared with you after you accept the job.",
      "After you deliver and the client confirms, your full listed price is paid to you by UPI or bank transfer arranged by our team.",
      "If the client asks for changes, you revise within the original scope. If you disagree, Astra Nexora reviews and decides: release, partial release or refund to the client.",
      "If a client is refunded because you did not accept, did not deliver, or the work did not match the brief, you are not paid for that job." ] },
    { h: "4. Staying on the platform", p: [
      "Do not take clients off the platform to avoid our fee, and do not share your contact details in your profile text to do so. Doing this can lead to suspension and loss of unpaid earnings." ] },
    { h: "5. Ownership and records", p: [
      "When you have been paid in full, the rights in the delivered work pass to the client, except your own pre-existing tools and third-party material.",
      "When you sign we record your typed name, date and time, IP address and the version of these terms, and keep a PDF copy.",
      "We may refuse, pause or remove a profile that breaks these terms. Liability is limited to the amount paid for the order concerned. Governed by the laws of India. Courts in Tamil Nadu have jurisdiction." ] },
  ] },
  seller: { title: "Terms for product sellers", blurb: "For people who sell tools, templates or downloads on Astra Nexora.", sections: [
    { h: "1. What you may sell", p: [
      "Only products you made or are licensed to sell. Malware, stolen content, adult, hateful or illegal material is not allowed and will be removed.",
      "Every product is reviewed before it goes live. We may ask for changes or refuse a listing." ] },
    { h: "2. Fees and payment", p: [
      "We keep a commission on each sale, shown in your seller dashboard. You receive the rest.",
      "Earnings become payable after a short hold period after each sale (shown in your dashboard). Payouts are made by UPI or bank transfer arranged by our team.",
      "If a buyer is refunded, the matching amount is taken from your earnings." ] },
    { h: "3. Your promises", p: [
      "Describe your product honestly. Support buyers who report real problems.",
      "You own the rights to what you list and it does not infringe anyone else's rights. You are responsible for your own taxes.",
      "Do not use the platform to take buyers away to avoid fees." ] },
    { h: "4. Records and general", p: [
      "When you sign we record your typed name, date and time, IP address and the version of these terms, and keep a PDF copy.",
      "We may suspend a seller who breaks these terms. Liability is limited to the amount paid for the order concerned. Governed by the laws of India. Courts in Tamil Nadu have jurisdiction." ] },
  ] },
  buyer: { title: "Terms for people who buy products", blurb: "For people who buy tools, templates or downloads.", sections: [
    { h: "1. What you get", p: [
      "Digital products unlock for download or use once your payment is confirmed.",
      "Products are for your own or your business's use unless the listing says otherwise. Reselling or sharing the files is not allowed." ] },
    { h: "2. Refunds", p: [
      "Digital products are delivered instantly, so we do not refund after the file has been downloaded unless the product is broken, materially different from its description, or not delivered.",
      "Ask for a refund from your Orders page within 7 days of payment, with your order number and what went wrong. Our team reviews it and replies within two working days." ] },
    { h: "3. General", p: [
      "Sellers are independent. Astra Nexora reviews listings but cannot guarantee every product suits every need.",
      "Liability is limited to the amount you paid for the product concerned. Governed by the laws of India. Courts in Tamil Nadu have jurisdiction." ] },
  ] },
};
