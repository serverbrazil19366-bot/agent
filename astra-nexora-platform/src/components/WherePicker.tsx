"use client";
import { useState } from "react";
import { PLACES } from "@/lib/places";

/** Type "chen" and pick "Chennai, Tamil Nadu" from the list. Free typing is still allowed. */
export default function WherePicker({ name, initial = "", placeholder = "City, district or state", required = false }: { name: string; initial?: string; anyLabel?: string; placeholder?: string; required?: boolean }) {
  const [val, setVal] = useState(initial);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const q = val.trim().toLowerCase();
  const list = q ? [...PLACES.filter((p) => p.toLowerCase().startsWith(q)), ...PLACES.filter((p) => !p.toLowerCase().startsWith(q) && p.toLowerCase().includes(q))].slice(0, 8) : [];
  const pick = (p: string) => { setVal(p); setOpen(false); };
  return (<div className="wherepick" style={{ position: "relative", display: "block" }}>
    <input name={name} value={val} required={required} maxLength={120} placeholder={placeholder} autoComplete="off" aria-label="Where" aria-autocomplete="list"
      onChange={(e) => { setVal(e.target.value); setOpen(true); setHi(0); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
      onKeyDown={(e) => {
        if (!open || !list.length) return;
        if (e.key === "ArrowDown") { e.preventDefault(); setHi((hi + 1) % list.length); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setHi((hi - 1 + list.length) % list.length); }
        else if (e.key === "Enter") { e.preventDefault(); pick(list[hi]); }
        else if (e.key === "Escape") setOpen(false);
      }} />
    {open && list.length > 0 && <ul className="wp-list" role="listbox">{list.map((p, i) => <li key={p} role="option" aria-selected={i === hi} className={i === hi ? "on" : ""} onMouseDown={(e) => { e.preventDefault(); pick(p); }}>{p}</li>)}</ul>}
  </div>);
}
