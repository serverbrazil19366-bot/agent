import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { addToCart } from "../../actions/cart";
import { placeOrder } from "../../actions/orders";

async function get(slug: string) {
  return db.product.findFirst({ where: { slug, status: "PUBLISHED" }, include: { images: true, files: true, seller: { select: { storeName: true, status: true } } } });
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await get((await params).slug);
  return p ? { title: p.title, description: p.summary } : { title: "Listing" };
}
export default async function Product({ params }: { params: Promise<{ slug: string }> }) {
  const p = await get((await params).slug); if (!p) notFound();
  const u = await getUser();
  return (<section className="section"><div className="wrap">
    <p className="muted"><Link href={`/browse?section=${p.section}`}>Back to listings</Link></p>
    <h1>{p.title}</h1><p className="lead">{p.summary}</p>
    <p><span className="tag">{p.categoryName}</span> by {p.seller.storeName} {p.seller.status === "APPROVED" && <span className="tag live">Reviewed seller</span>}</p>
    {p.images[0] && <img src={`/api/media/${p.images[0].storageKey}`} alt={p.title} style={{ maxWidth: 640, width: "100%", borderRadius: 14 }} />}
    <p className="price" style={{ fontSize: 28 }}><b>{p.priceMinor === 0 ? "Free" : `Rs ${p.priceMinor / 100}`}</b></p>
    <p style={{ whiteSpace: "pre-wrap" }}>{p.description}</p>
    <div className="row">
      {p.link && <a className="btn" href={p.link} target="_blank" rel="noopener nofollow">Visit product</a>}
      {p.files[0] && p.priceMinor === 0 && (u ? <a className="btn" href={`/api/download/${p.files[0].id}`}>Download free ({Math.ceil(p.files[0].sizeBytes / 1024)} KB)</a> : <Link className="btn" href={`/login?next=/p/${p.slug}`}>Sign in to download</Link>)}
      {p.priceMinor > 0 && (u ? <form action={placeOrder}><input type="hidden" name="productId" value={p.id} /><button className="btn" type="submit">Buy for Rs {p.priceMinor / 100}</button></form> : <Link className="btn" href={`/login?next=/p/${p.slug}`}>Sign in to buy, Rs {p.priceMinor / 100}</Link>)}
      {p.priceMinor > 0 && u && <form action={addToCart}><input type="hidden" name="productId" value={p.id} /><button className="btn ghost" type="submit">Add to cart</button></form>}
    </div></div></section>);
}
