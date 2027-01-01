"use client";

import { useState } from "react";
import Footer from "@/components/Footer";
import NailArt from "@/components/home/NailArt";
import WorkGallery from "@/components/home/WorkGallery";
import { useBookingSheet } from "@/lib/booking-sheet-context";
import { WORK_DESIGNS } from "@/lib/design";
import { WORKS, shots } from "@/lib/works-data";

type Photo = { src: string; work: number; index: number };

// כל התמונות, מעורבבות בין העבודות כדי שהקיר יהיה מגוון
const ALL: Photo[] = Array.from({ length: Math.max(...WORKS.map((w) => w.count)) }, (_, index) =>
  WORKS.flatMap((w, work) => (index < w.count ? [{ src: shots(w)[index], work, index }] : []))
).flat();

export default function GalleryPage() {
  const [filter, setFilter] = useState<number | null>(null);
  const [selected, setSelected] = useState<Photo | null>(null);
  const { open } = useBookingSheet();
  const photos = filter === null ? ALL : ALL.filter((p) => p.work === filter);

  const chip = (active: boolean) =>
    `shrink-0 h-12 px-4 rounded-full border text-sm font-semibold flex items-center gap-2 transition-colors ${
      active ? "border-[#E4C98A] bg-[#E4C98A]/15 text-white" : "border-white/10 bg-white/5 text-gray-300"
    }`;

  return (
    <div className="app-shell px-3" style={{ paddingTop: "calc(104px + var(--sat))" }}>
      <h1 className="text-3xl font-bold text-white px-1">הגלריה שלי</h1>
      <p className="text-sm text-gray-400 mb-4 px-1">עיצובים שלקוחות הזמינו. נגיעה בתמונה מגדילה אותה</p>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-3">
        <button onClick={() => setFilter(null)} aria-pressed={filter === null} className={chip(filter === null)}>הכול</button>
        {WORKS.map((w, k) => (
          <button key={w.id} onClick={() => setFilter(k)} aria-pressed={filter === k} className={chip(filter === k)}>
            <span className="w-5 h-8"><NailArt id={w.id} /></span>
            {w.name}
          </button>
        ))}
      </div>

      <div key={filter ?? "all"} className="columns-2 gap-2.5 animate-[fadeIn_.4s_ease]">
        {photos.map((p, k) => (
          <button key={p.src} onClick={() => setSelected(p)} className="relative block w-full mb-2.5 break-inside-avoid rounded-[22px] overflow-hidden active:scale-[.98] transition-transform">
            {/* גבהים מתחלפים יוצרים קיר מדורג */}
            <img src={p.src} alt={WORKS[p.work].name} loading="lazy" className={`w-full object-cover ${k % 3 === 0 ? "aspect-[3/4]" : "aspect-square"}`} />
            <span className="absolute bottom-2 right-2 px-2.5 h-7 rounded-full bg-black/55 backdrop-blur-md text-white text-xs font-semibold flex items-center">
              {WORKS[p.work].name}
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <WorkGallery
          work={WORKS[selected.work]}
          start={selected.index}
          onClose={() => setSelected(null)}
          onBook={() => {
            const id = WORKS[selected.work].id;
            setSelected(null);
            open(undefined, WORK_DESIGNS[id]);
          }}
        />
      )}
      <Footer />
    </div>
  );
}
