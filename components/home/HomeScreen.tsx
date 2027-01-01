"use client";

import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { useAuthContext } from "@/lib/auth-context";
import { useBookingSheet } from "@/lib/booking-sheet-context";
import { useTreatments } from "@/lib/use-doik-data";
import { useNextBooking } from "@/lib/use-home-status";
import { friendlyDay, todayIL } from "@/lib/date-utils";
import { WORKS } from "@/lib/works-data";
import { WorksLayers, useWorks } from "./WorksHero";
import WorkGallery from "./WorkGallery";
import NailArt from "./NailArt";
import AppBar from "@/components/AppBar";

const WHATSAPP = `https://wa.me/972538245057?text=${encodeURIComponent("היי הודיה, הגעתי דרך האתר")}`;
const WAZE = `https://waze.com/ul?q=${encodeURIComponent("הר חומה, ירושלים")}&navigate=yes`;
const CARD = "bg-[color-mix(in_srgb,var(--accent)_9%,#1F191C)] transition-colors duration-700 rounded-[20px]";
const QUIET = "h-11 rounded-full bg-[#322A2E] text-[15px] font-semibold flex items-center justify-center";

const PARALLAX = `
@supports (animation-timeline: scroll()) {
  .parallax { animation: parallax linear both; animation-timeline: scroll(root block); animation-range: 0px 900px; }
  @keyframes parallax { from { transform: translate3d(0,0,0); } to { transform: translate3d(0,450px,0); } }
}`;

const CONTACTS = [
  { label: "אינסטגרם", href: "https://instagram.com/hodaya_nails9", icon: "M8 3h8a5 5 0 015 5v8a5 5 0 01-5 5H8a5 5 0 01-5-5V8a5 5 0 015-5zM12 8a4 4 0 100 8 4 4 0 000-8zM17 6.8h.01" },
  { label: "וואטסאפ", href: WHATSAPP, icon: "M3.5 20.5l1.4-4.6A8.5 8.5 0 1112 20.500a8.500 8.500 0 01-4-1zM9 8.500c-.5 3 2.5 6.500 6 7l1-1.800-2.300-1-1 1c-1.500-.6-2.400-1.600-3-3l1-1-1-2.300z" },
  { label: "התקשרי", href: "tel:+972538245057", icon: "M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2z" },
  { label: "Waze", href: WAZE, icon: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z" },
];

function countdown(minutes: number) {
  if (minutes < 60) return "בקרוב";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "בעוד שעה" : `בעוד ${hours} שעות`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "מחר" : `בעוד ${days} ימים`;
}

export default function HomeScreen() {
  const { userData } = useAuthContext();
  const { open, isOpen } = useBookingSheet();
  const { treatments, loading, error } = useTreatments();
  const { next, minutes } = useNextBooking();
  const [gallery, setGallery] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const hero = useRef<HTMLDivElement>(null);
  const { i, move, current, show, gestures } = useWorks(gallery !== null || isOpen || scrolled);
  const work = WORKS[current];
  const firstName = userData?.name?.split(" ")[0];

  // ערכת הצבעים של המסך לפי העבודה המוצגת. נשמרת על הדף כולו כדי שגם התפריט התחתון יקבל אותה
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty("--accent", work.accent);
    root.setProperty("--ink", work.ink);
    root.setProperty("--soft", work.soft);
    const rgb = (hex: string) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)).join(" ");
    root.setProperty("--accent-rgb", rgb(work.accent));
    root.setProperty("--ink-rgb", rgb(work.ink));
    root.setProperty("--soft-rgb", rgb(work.soft));
    return () => ["accent", "ink", "soft"].forEach((v) => [`--${v}`, `--${v}-rgb`].forEach((p) => root.removeProperty(p)));
  }, [work]);

  // התמונה נגללת לאט יותר מהדף. כשהדפדפן תומך - ה-CSS עושה זאת בלי עיכוב, אחרת JavaScript
  useEffect(() => {
    const css = CSS.supports("animation-timeline", "scroll()");
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      if (!css && hero.current) hero.current.style.transform = `translate3d(0, ${y * 0.5}px, 0)`;
      setScrolled(y > 300);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative mx-auto max-w-[560px] text-[#F6EEE8] -mb-24" style={{ "--stage": "min(100vw, 560px, calc((100svh - 250px) * 0.78))" } as React.CSSProperties}>
      <style>{PARALLAX}</style>
      <div className="absolute inset-0 overflow-hidden">
        <div ref={hero} className="parallax will-change-transform">
          <WorksLayers i={i} move={move} />
        </div>
      </div>

      <AppBar logo={work.logo} />

      <div className="relative touch-pan-y select-none" style={{ height: "calc(var(--stage) * 1.285)" }} {...gestures(() => setGallery(current))}>
        <span className="absolute bottom-4 right-4 flex items-center gap-2 text-white text-[17px] font-semibold [text-shadow:0_1px_8px_rgba(0,0,0,.8)] pointer-events-none">
          <span className="w-1 h-5 rounded-full bg-[#E4C98A]" />{work.name}
        </span>
        <span className="absolute bottom-3 left-4 h-10 px-4 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[13px] font-semibold flex items-center gap-2 pointer-events-none">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="8" y="8" width="13" height="13" rx="3" /><path d="M16 4H6a3 3 0 00-3 3v10" /></svg>
          לכל {work.count} התמונות
        </span>
      </div>

      <div className="relative bg-[color-mix(in_srgb,var(--accent)_6%,#141013)] transition-colors duration-700 rounded-t-[28px] px-5 pt-5 pb-28 flex flex-col gap-7 shadow-[0_-12px_32px_rgba(0,0,0,.25)]">
        <div>
          <div className="flex justify-between">
            {WORKS.map((w, k) => (
              <button key={w.id} onClick={() => show(k)} aria-label={w.name} aria-pressed={k === current} className={`w-[50px] h-[72px] transition-transform duration-500 ${k === current ? "-translate-y-1.5" : ""}`}>
                <NailArt id={w.id} selected={k === current} />
              </button>
            ))}
          </div>
          <p className="text-center text-[13px] text-[#A99DA1] mt-2">גלריית העבודות שלי, דוגמאות לעיצובים שלקוחות הזמינו</p>
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-sans font-bold">{firstName ? `היי, ${firstName}` : "היי"}</h2>
          {next && minutes !== null && (
            <div className={`${CARD} p-4 flex flex-col gap-3.5`}>
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-xl font-sans font-bold">{friendlyDay(next.date, todayIL())} · {next.time}</div>
                  <div className="text-[15px] text-[#A99DA1]">{next.treatment}</div>
                </div>
                <span className="text-[13px] font-semibold text-[var(--soft)] transition-colors duration-700">{countdown(minutes)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a href={WAZE} target="_blank" rel="noreferrer" className={QUIET}>ניווט</a>
                <Link href="/my-bookings" className={QUIET}>שינוי או ביטול</Link>
              </div>
            </div>
          )}
          <button onClick={() => open()} className="h-14 rounded-full bg-[var(--accent)] text-[var(--ink)] transition-colors duration-700 text-[17px] font-bold">
            בא לי גם כזה
          </button>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex justify-between items-baseline">
            <h2 className="text-xl font-sans font-bold">טיפולים</h2>
            <Link href="/services" className="text-[15px] text-[var(--soft)] transition-colors duration-700">לכולם</Link>
          </div>
          <div className={`${CARD} px-4 py-1 divide-y divide-[#342C30]`}>
            {loading && <p className="py-5 text-[15px] text-[#A99DA1]">טוען טיפולים...</p>}
            {error && <p className="py-5 text-[15px] text-[#A99DA1]">לא הצלחנו לטעון את הטיפולים, נסי לרענן</p>}
            {!loading && !error && treatments.length === 0 && <p className="py-5 text-[15px] text-[#A99DA1]">הטיפולים יתעדכנו בקרוב</p>}
            {treatments.slice(0, 4).map((t) => (
              <button key={t.id} onClick={() => open({ title: t.title, price: String(t.price), duration: String(t.duration) })} className="w-full min-h-16 flex justify-between items-center text-right">
                <span>
                  <span className="block text-[17px] font-semibold">{t.title}</span>
                  <span className="text-[13px] text-[#A99DA1]">{t.duration} דק׳ · ₪{t.price}</span>
                </span>
                <span className="text-[15px] font-semibold text-[var(--soft)] transition-colors duration-700">קביעה</span>
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col items-center gap-4">
          <div className="grid grid-cols-4 gap-2 w-full">
            {CONTACTS.map((c) => (
              <a key={c.label} href={c.href} target={c.href.startsWith("tel") ? undefined : "_blank"} rel="noreferrer" className="flex flex-col items-center gap-2 text-[13px]">
                <span className={`${CARD} w-14 h-14 flex items-center justify-center text-[var(--soft)]`}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={c.icon} /></svg>
                </span>
                {c.label}
              </a>
            ))}
          </div>
          <div className="text-[14px] text-[#A99DA1]">הר חומה, ירושלים</div>
          <div className="flex gap-6 text-[14px] text-[#A99DA1]">
            <Link href="/gallery">גלריה</Link>
            <Link href="/about">אודות</Link>
          </div>
        </section>
      </div>

      {gallery !== null && (
        <WorkGallery work={WORKS[gallery]} onClose={() => setGallery(null)} onBook={() => { setGallery(null); open(); }} />
      )}
    </div>
  );
}
