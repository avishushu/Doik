"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Work, shots } from "@/lib/works-data";

export default function WorkGallery({ work, onClose, onBook }: { work: Work; onClose: () => void; onBook: () => void }) {
  const [k, setK] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const images = shots(work);

  // נועלים את הדף שמאחורי הגלריה
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);

  const go = (j: number) => {
    track.current?.children[j]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    setK(j);
  };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={work.name} className="fixed inset-x-0 top-0 h-[100dvh] z-[60] bg-[#141013] text-white overflow-hidden overscroll-contain touch-pan-x">
      <div className="max-w-md mx-auto h-full flex flex-col gap-4 py-4" style={{ paddingTop: "calc(16px + var(--sat))", paddingBottom: "calc(20px + var(--sab))" }}>
        <div className="flex justify-between items-start px-4">
          <div>
            <div className="text-xl font-bold">{work.name}</div>
            <div className="text-xs text-gray-400">{k + 1} מתוך {images.length}</div>
          </div>
          <button onClick={onClose} aria-label="סגירה" className="w-11 h-11 rounded-full bg-white/15 text-2xl">×</button>
        </div>

        <div
          ref={track}
          dir="ltr"
          onScroll={(e) => setK(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex-1 min-h-0 flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none]"
        >
          {images.map((src) => (
            <div key={src} className="w-full h-full shrink-0 snap-center flex items-center justify-center px-4">
              <img src={src} alt={work.name} className="max-w-full max-h-full rounded-3xl" />
            </div>
          ))}
        </div>

        <div dir="ltr" className="flex justify-center gap-2">
          {images.map((src, j) => (
            <button key={src} onClick={() => go(j)} aria-label={`תמונה ${j + 1}`} className={`w-12 h-14 p-0.5 rounded-xl border-2 ${j === k ? "border-white" : "border-transparent"}`}>
              <img src={src} alt="" className="w-full h-full object-cover rounded-lg" />
            </button>
          ))}
        </div>

        <button onClick={onBook} className="mx-6 h-14 rounded-full text-lg font-bold" style={{ background: work.accent, color: work.ink }}>
          לקבוע תור בסגנון הזה
        </button>
      </div>
    </div>,
    document.body
  );
}
