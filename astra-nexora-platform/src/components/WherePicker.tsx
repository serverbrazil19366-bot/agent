"use client";
import { useState } from "react";
import { STATES, TN_DISTRICTS } from "@/lib/places";

/** State + district chooser. Writes one value, "District, State", into a hidden input called `name`.
 *  Tamil Nadu has a district list; other states take a typed city. */
export default function WherePicker({ name, initial = "", anyLabel = "Anywhere in India", required = false }: { name: string; initial?: string; anyLabel?: string; required?: boolean }) {
  const parts = initial.split(",").map((s) => s.trim()).filter(Boolean);
  const st0 = STATES.find((s) => parts.includes(s)) || "";
  const [state, setState] = useState(st0);
  const [dist, setDist] = useState(st0 === "Tamil Nadu" ? (TN_DISTRICTS.find((d) => parts.includes(d)) || "") : (parts.find((p) => p !== st0) || ""));
  const value = [dist, state].filter(Boolean).join(", ");
  return (<span className="wherepick">
    <input type="hidden" name={name} value={value} />
    <select aria-label="State" value={state} required={required} onChange={(e) => { setState(e.target.value); setDist(""); }}>
      <option value="">{anyLabel}</option>{STATES.map((s) => <option key={s}>{s}</option>)}
    </select>
    {state === "Tamil Nadu" ? <select aria-label="District" value={dist} required={required} onChange={(e) => setDist(e.target.value)}><option value="">All districts</option>{TN_DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select>
      : state ? <input aria-label="City" value={dist} onChange={(e) => setDist(e.target.value)} placeholder="City (optional)" maxLength={60} /> : null}
  </span>);
}
