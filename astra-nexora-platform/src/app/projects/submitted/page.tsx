import Link from "next/link";
export const metadata = { title: "Project received" };
export default async function Done({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  return (<section className="section"><div className="wrap">
    <h1>Project received</h1>
    <p>Your reference is <strong>{ref}</strong>. Keep it to track progress. We have also emailed it to you.</p>
    <Link className="btn" href={`/projects/track?ref=${encodeURIComponent(ref ?? "")}`}>Track this project</Link></div></section>);
}
