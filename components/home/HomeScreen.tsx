"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuthContext } from "@/lib/auth-context";
import { useBookingSheet } from "@/lib/booking-sheet-context";
import { useTreatments } from "@/lib/use-doik-data";
import { useNextBooking } from "@/lib/use-home-status";
import { friendlyDay, todayIL } from "@/lib/date-utils";
import { WORKS } from "@/lib/works-data";
import { WorksLayers, useWorks } from "./WorksHero";
import WorkGallery from "./WorkGallery";
import NailArt from "./NailArt";

const WHATSAPP = `https://wa.me/972538245057?text=${encodeURIComponent("היי הודיה, הגעתי דרך האתר")}`;
const WAZE = `https://waze.com/ul?q=${encodeURIComponent("הר חומה, ירושלים")}&navigate=yes`;
const NAIL = { borderRadius: "50% 50% 45% 45% / 62% 62% 38% 38%" };
const GLASS = "bg-[rgba(28,20,24,.62)] backdrop-blur-xl border border-white/15";
const CARD = "bg-[color-mix(in_srgb,var(--accent)_9%,#1F191C)] transition-colors duration-700 rounded-[20px]";
const QUIET = "h-11 rounded-full bg-[#322A2E] text-[15px] font-semibold flex items-center justify-center";

const PARALLAX = `
@supports (animation-timeline: scroll()) {
  .parallax { animation: parallax linear both; animation-timeline: scroll(root block); animation-range: 0px 900px; }
  @keyframes parallax { from { transform: translate3d(0,0,0); } to { transform: translate3d(0,450px,0); } }
}`;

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
    <div className="app-shell relative text-[#F6EEE8] -mb-24">
      <style>{PARALLAX}</style>
      <div className="absolute inset-0 overflow-hidden">
        <div ref={hero} className="parallax will-change-transform">
          <WorksLayers i={i} move={move} />
        </div>
      </div>

      <header className="fixed top-0 inset-x-0 z-40 max-w-md mx-auto pointer-events-none" style={{ paddingTop: "calc(10px + var(--sat))" }}>
        <div className={`absolute inset-0 bg-[rgba(20,16,19,.8)] backdrop-blur-2xl transition-opacity ${scrolled ? "opacity-100" : "opacity-0"}`} />
        <div className="relative flex justify-between items-start px-3.5 pb-2">
          <Link href="/account" aria-label="החשבון שלי" className={`pointer-events-auto w-11 h-11 rounded-full flex items-center justify-center ${GLASS}`}>
            <span className="w-8 h-8 rounded-full bg-[var(--accent)] text-[var(--ink)] transition-colors duration-700 font-bold flex items-center justify-center">{firstName?.[0] ?? "♡"}</span>
          </Link>
          <div className="relative w-[116px] h-11">
            {WORKS.map((w, k) => (
              <img key={w.id} src={w.logo} alt={k === current ? "Hodaya nails" : ""} className="absolute top-0 inset-x-0 w-[116px] h-[94px] max-w-none transition-opacity duration-700" style={{ opacity: !scrolled && k === current ? 1 : 0 }} />
            ))}
            <img src="/works/flower.svg" alt="" className="absolute inset-x-0 -top-1 mx-auto h-14 transition-opacity" style={{ opacity: scrolled ? 1 : 0 }} />
          </div>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="וואטסאפ" className={`pointer-events-auto w-11 h-11 rounded-full flex items-center justify-center text-white ${GLASS}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-4-1z" /></svg>
          </a>
        </div>
      </header>

      <div className="relative touch-pan-y select-none" style={{ paddingTop: "128%" }} {...gestures(() => setGallery(current))}>
        <span className="absolute bottom-3 right-4 h-9 px-3.5 rounded-full bg-black/55 text-[15px] font-bold flex items-center">{work.name}</span>
        <span className="absolute bottom-3 left-4 h-9 px-3.5 rounded-full bg-black/55 text-[13px] font-semibold flex items-center">{work.count} תמונות</span>
      </div>

      <div className="relative bg-[color-mix(in_srgb,var(--accent)_6%,#141013)] transition-colors duration-700 rounded-t-[28px] px-5 pt-5 pb-28 flex flex-col gap-7 shadow-[0_-12px_32px_rgba(0,0,0,.25)]">
        <div>
          <div className="flex justify-between">
            {WORKS.map((w, k) => (
              <button key={w.id} onClick={() => show(k)} aria-label={w.name} aria-pressed={k === current} className={`w-[50px] h-[68px] p-[3px] border-2 transition-all duration-500 ${k === current ? "border-[var(--soft)] -translate-y-1.5" : "border-transparent"}`} style={NAIL}>
                <NailArt id={w.id} />
              </button>
            ))}
          </div>
          <p className="text-center text-[13px] text-[#A99DA1] mt-2">דוגמאות מהעבודות. כל צבע ועיצוב אפשרי.</p>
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
            {next ? "לקביעת תור נוסף" : "לקביעת תור"}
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

        <section className={`${CARD} p-4 flex flex-col gap-3`}>
          <div className="text-[15px]">הר חומה, ירושלים</div>
          <a href={WAZE} target="_blank" rel="noreferrer" className={QUIET}>ניווט ב-Waze</a>
          <div className="flex justify-center gap-6 text-[14px] text-[#A99DA1]">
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
