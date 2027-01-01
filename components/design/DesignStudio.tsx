"use client";

import { useState } from "react";
import { COLORS, DECORS, Design, FINISHES, Nail, SHAPES, TIPS, describeDesign } from "@/lib/design";
import NailView from "./NailView";

const TABS = [["color", "צבע"], ["finish", "גימור"], ["decor", "קישוט"], ["shape", "צורה"]];
const SIZE = [[46, 72], [52, 88], [55, 98], [52, 90], [42, 66]];
const LIFT = [0, 14, 24, 14, 0];

export default function DesignStudio({ design, onChange }: { design: Design; onChange: (d: Design) => void }) {
  const [tab, setTab] = useState("color");
  const [sel, setSel] = useState<number | null>(null);
  const current = design.nails[sel ?? 0];

  const set = (patch: Partial<Nail>) => onChange({ ...design, nails: design.nails.map((n, k) => (sel === null || sel === k ? { ...n, ...patch } : n)) });

  const tile = (active: boolean) => `rounded-2xl border transition-colors ${active ? "border-[#E4C98A] bg-[#E4C98A]/10" : "border-white/10 bg-white/5"}`;
  const sample = (patch: Partial<Nail>, shape: string, uid: string) => (
    <span className="block w-9 h-12 mx-auto"><NailView nail={{ ...current, ...patch }} shape={shape} uid={uid} /></span>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-[radial-gradient(circle_at_50%_30%,#3a2e33,#1b1518_75%)] pt-5 pb-3">
        <div dir="ltr" className="flex justify-center items-end gap-2.5 h-[130px]">
          {design.nails.map((n, k) => (
            <button key={k} type="button" aria-label={`ציפורן ${k + 1}`} aria-pressed={sel === k} onClick={() => setSel(sel === k ? null : k)} style={{ width: SIZE[k][0], height: SIZE[k][1], marginBottom: LIFT[k] }}>
              <NailView nail={n} shape={design.shape} uid={`hand${k}`} selected={sel === k} />
            </button>
          ))}
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">{sel === null ? "משנים את כל הציפורניים. נגיעה בציפורן משנה רק אותה" : "משנים ציפורן אחת. נגיעה נוספת מחזירה לכולן"}</p>
      </div>

      <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-white/5">
        {TABS.map(([id, name]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`h-10 rounded-full text-sm font-semibold ${tab === id ? "bg-[#E4C98A] text-[#1E1406]" : "text-gray-300"}`}>{name}</button>
        ))}
      </div>

      {tab === "color" && (
        <div className="grid grid-cols-7 gap-2.5 justify-items-center">
          {COLORS.map(([hex, name]) => (
            <button key={hex} type="button" title={name} aria-label={name} onClick={() => set({ color: hex })} className={`w-10 h-10 rounded-full border-2 ${current.color === hex ? "border-white scale-110" : "border-white/10"}`} style={{ background: `radial-gradient(circle at 35% 30%, #fff6, transparent 45%), ${hex}` }} />
          ))}
          <label className="relative w-10 h-10 rounded-full overflow-hidden" style={{ background: "conic-gradient(#f55,#fc5,#5d8,#59f,#c5f,#f55)" }}>
            <input type="color" aria-label="כל צבע אחר" value={current.color} onChange={(e) => set({ color: e.target.value })} className="absolute inset-0 opacity-0 w-full h-full" />
          </label>
        </div>
      )}

      {tab === "finish" && (
        <>
          <div className="grid grid-cols-4 gap-2">
            {FINISHES.map(([id, name]) => (
              <button key={id} type="button" onClick={() => set({ finish: id })} className={`${tile(current.finish === id)} py-2 text-xs text-gray-200`}>
                {sample({ finish: id }, design.shape, `f-${id}`)}<span className="block mt-1">{name}</span>
              </button>
            ))}
          </div>
          {(current.finish === "french" || current.finish === "ombre") && (
            <div className="flex items-center justify-center gap-3 text-xs text-gray-400">
              צבע הקצה
              {TIPS.map(([hex, name]) => (
                <button key={hex} type="button" aria-label={name} onClick={() => set({ tip: hex })} className={`w-9 h-9 rounded-full border-2 ${current.tip === hex ? "border-white" : "border-white/10"}`} style={{ background: hex }} />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "decor" && (
        <div className="grid grid-cols-4 gap-2">
          {DECORS.map(([id, name]) => (
            <button key={id} type="button" onClick={() => set({ decor: id })} className={`${tile(current.decor === id)} py-2 text-xs text-gray-200 leading-tight`}>
              {sample({ decor: id }, design.shape, `d-${id}`)}<span className="block mt-1">{name}</span>
            </button>
          ))}
        </div>
      )}

      {tab === "shape" && (
        <div className="grid grid-cols-5 gap-2">
          {SHAPES.map((s) => (
            <button key={s.id} type="button" onClick={() => onChange({ ...design, shape: s.id })} className={`${tile(design.shape === s.id)} py-2 text-[11px] text-gray-200 leading-tight`}>
              {sample({}, s.id, `s-${s.id}`)}<span className="block mt-1">{s.name}</span>
            </button>
          ))}
        </div>
      )}

      <p className="text-center text-sm text-brand-soft">{describeDesign(design)}</p>
    </div>
  );
}
