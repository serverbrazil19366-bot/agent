import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { removeFromCart, checkoutCart } from "../actions/cart";

export const metadata = { title: "Your cart", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Cart({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams; const u = await requireUser("/cart");
  const rows = await db.cartItem.findMany({ where: { userId: u.id }, include: { product: true } });
  const items = rows.filter((r) => r.product.status === "PUBLISHED" && r.product.priceMinor > 0);
  const total = items.reduce((s, r) => s + r.product.priceMinor, 0);
  return (<section className="section"><div className="wrap" style={{ maxWidth: 760 }}><h1>Your cart</h1><Flash ok={sp.ok} error={sp.error} />
    {items.length === 0 && <p>Your cart is empty. <Link href="/browse">Browse listings</Link></p>}
    {items.map((r) => (<div className="card" key={r.productId} style={{ marginBottom: 12 }}>
      <p><Link href={`/p/${r.product.slug}`}><strong>{r.product.title}</strong></Link> · Rs {r.product.priceMinor / 100}</p>
      <form action={removeFromCart}><input type="hidden" name="productId" value={r.productId} /><button className="btn ghost" type="submit">Remove</button></form></div>))}
    {items.length > 0 && <><p style={{ fontSize: 20 }}><strong>Total: Rs {total / 100}</strong></p>
      <form action={checkoutCart}><button className="btn" type="submit">Place order</button></form>
      <p className="muted">You pay on the next page, online by UPI, card or net banking. Downloads unlock as soon as payment is confirmed.</p>
      <p><Link href="/browse">Keep browsing</Link></p></>}
  </div></section>);
}
