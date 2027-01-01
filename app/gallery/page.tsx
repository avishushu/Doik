"use client";

import { useState } from "react";
import Footer from "@/components/Footer";
import WorkGallery from "@/components/home/WorkGallery";
import { useBookingSheet } from "@/lib/booking-sheet-context";
import { WORKS } from "@/lib/works-data";

export default function GalleryPage() {
  const [selected, setSelected] = useState<number | null>(null);
  const { open } = useBookingSheet();

  return (
    <div className="app-shell px-5" style={{ paddingTop: "calc(96px + var(--sat))" }}>
      <h1 className="text-3xl font-bold text-white mb-1">העבודות שלנו</h1>
      <p className="text-sm text-gray-400 mb-6">נגיעה בעבודה פותחת את כל התמונות שלה</p>
      <div className="grid grid-cols-2 gap-3">
        {WORKS.map((w, k) => (
          <button key={w.id} onClick={() => setSelected(k)} className="relative aspect-[3/4] rounded-[20px] overflow-hidden active:scale-[.98] transition-transform">
            <img src={`/works/${w.id}-0.webp`} alt={w.name} className="w-full h-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 pt-10 pb-3 px-3 bg-gradient-to-t from-black/70 to-transparent text-right">
              <span className="block text-[15px] font-bold text-white">{w.name}</span>
              <span className="block text-xs text-gray-300">{w.count} תמונות</span>
            </span>
          </button>
        ))}
      </div>
      {selected !== null && (
        <WorkGallery work={WORKS[selected]} onClose={() => setSelected(null)} onBook={() => { setSelected(null); open(); }} />
      )}
      <Footer />
    </div>
  );
}
