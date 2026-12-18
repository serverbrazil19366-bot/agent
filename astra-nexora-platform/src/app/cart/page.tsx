import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { removeFromCart, checkoutCart } from "../actions/cart";

export const metadata = { title: "Your cart", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Cart({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams; const u = await requireUser("/cart");
  const rows = await db.cartItem.findMany({ where: { userId: u.id }, include: { product: { include: { images: true, seller: { select: { storeName: true } } } } } });
  const items = rows.filter((r) => r.product.status === "PUBLISHED" && r.product.priceMinor > 0);
  const total = items.reduce((s, r) => s + r.product.priceMinor, 0);
  return (<section className="section"><div className="wrap cartpg"><h1>Your cart</h1><Flash ok={sp.ok} error={sp.error} />
    {items.length === 0 ? <div className="cart-empty"><h3>Your cart is empty</h3><p className="muted">Browse the Marketplace and Digital Store to add something.</p><Link className="btn" href="/browse?section=store">Browse the Digital Store</Link></div> :
    <div className="cart-grid">
      <div className="cart-list">{items.map((r) => (<article className="cart-row" key={r.productId}>
        {r.product.images[0] ? <img src={`/api/media/${r.product.images[0].storageKey}`} alt="" /> : <div className="cart-ph">{r.product.title.slice(0, 1)}</div>}
        <div className="cart-info"><Link href={`/p/${r.product.slug}`}><strong>{r.product.title}</strong></Link>
          <span className="muted">by {r.product.seller.storeName}{r.product.categoryName ? ` · ${r.product.categoryName}` : ""}</span>
          <form action={removeFromCart}><input type="hidden" name="productId" value={r.productId} /><button className="cart-remove" type="submit">Remove</button></form></div>
        <div className="cart-price">Rs {r.product.priceMinor / 100}</div></article>))}
        <p><Link href="/browse?section=store">← Keep browsing</Link></p></div>
      <aside className="cart-sum"><h3>Order summary</h3>
        <div className="cart-line"><span>{items.length} item{items.length > 1 ? "s" : ""}</span><span>Rs {total / 100}</span></div>
        <div className="cart-line cart-total"><span>Total</span><span>Rs {total / 100}</span></div>
        <form action={checkoutCart}><button className="btn" type="submit" style={{ width: "100%" }}>Place order &amp; pay</button></form>
        <p className="muted" style={{ fontSize: 13 }}>Pay on the next page by UPI, card or net banking. Your download unlocks as soon as the payment is confirmed.</p></aside>
    </div>}
  </div></section>);
}
