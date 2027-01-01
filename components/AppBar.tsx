"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBookingSheet } from "@/lib/booking-sheet-context";
import { useAuthContext } from "@/lib/auth-context";

const customerNavItems = [
  { href: "/", label: "בית" },
  { href: "/services", label: "כל הטיפולים" },
  { href: "/gallery", label: "גלריה" },
  { href: "/about", label: "אודות" },
  { href: "/account", label: "החשבון שלי" },
];

const adminNavItems = [
  { href: "/admin", label: "לוח בקרה" },
  { href: "/admin/treatments", label: "טיפולים" },
  { href: "/admin/availability", label: "זמינות" },
  { href: "/admin/settings", label: "הגדרות" },
  { href: "/account", label: "החשבון שלי" },
];

const EASE = "transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)]";

// סרגל עליון אחד לכל האפליקציה: פתוח בראש העמוד, ומתכווץ לקפסולה בתחילת הגלילה
export default function AppBar({ logo = "/works/logo-light.svg" }: { logo?: string }) {
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { open } = useBookingSheet();
  const { userData } = useAuthContext();
  const pathname = usePathname();
  const isAdmin = userData?.role === "admin";
  const initial = userData?.name?.[0] ?? "♡";

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const round = `shrink-0 rounded-full flex items-center justify-center text-white border ${EASE} ${
    compact ? "w-10 h-10 bg-white/10 border-transparent" : "w-11 h-11 bg-[rgba(28,20,24,.62)] backdrop-blur-xl border-white/15"
  }`;

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 max-w-md mx-auto pointer-events-none" style={{ paddingTop: "calc(8px + var(--sat))" }}>
        <div
          className={`relative flex items-center justify-between pointer-events-auto border rounded-full ${EASE} ${
            compact
              ? "mx-4 h-14 px-2 bg-[rgba(32,25,29,.72)] backdrop-blur-2xl backdrop-saturate-150 border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,.14),0_14px_34px_rgba(0,0,0,.4)]"
              : "mx-1 h-14 px-2.5 border-transparent pointer-events-none"
          }`}
        >
          <Link href="/account" aria-label="החשבון שלי" className={`pointer-events-auto ${round}`}>
            <span className="w-8 h-8 rounded-full bg-brand-rose text-brand-ink text-sm font-bold flex items-center justify-center">{initial}</span>
          </Link>

          <Link href="/" aria-label="Hodaya nails" className={`absolute left-1/2 -translate-x-1/2 pointer-events-auto ${EASE} ${compact ? "top-1 w-12 h-12" : "top-0 w-[112px] h-[90px]"}`}>
            <img src={logo} alt="" className={`absolute inset-0 w-full h-full ${EASE} ${compact ? "opacity-0 scale-50" : "opacity-100"}`} />
            <img src="/works/flower.svg" alt="" className={`absolute inset-0 w-full h-full ${EASE} ${compact ? "opacity-100" : "opacity-0 scale-150"}`} />
          </Link>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {!isAdmin && (
              <button
                onClick={() => open()}
                tabIndex={compact ? 0 : -1}
                className={`h-10 overflow-hidden whitespace-nowrap rounded-full bg-brand-rose text-brand-ink text-[13px] font-bold ${EASE} ${compact ? "w-[84px] opacity-100" : "w-0 opacity-0"}`}
              >
                קביעת תור
              </button>
            )}
            <a href="https://instagram.com/hodaya_nails9" target="_blank" rel="noreferrer" aria-label="האינסטגרם של הודיה" tabIndex={compact ? -1 : 0} className={`${round} overflow-hidden ${compact ? "!w-0 !border-0 opacity-0" : ""}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r=".6" fill="currentColor" /></svg>
            </a>
            <button onClick={() => setMenuOpen(true)} aria-label="פתח תפריט" className={round}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M5 8h14M5 16h9" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {menuOpen &&
        createPortal(
          <div className="fixed inset-0 z-[70] bg-[#141013]/95 backdrop-blur-2xl flex flex-col items-center justify-center gap-7">
            <button
              onClick={() => setMenuOpen(false)}
              aria-label="סגור תפריט"
              className="absolute left-4 w-11 h-11 rounded-full bg-white/10 text-white text-2xl"
              style={{ top: "calc(16px + var(--sat))" }}
            >
              ×
            </button>
            {(isAdmin ? adminNavItems : customerNavItems).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`text-2xl font-bold transition-colors ${pathname === item.href ? "text-brand-soft" : "text-white"}`}
              >
                {item.label}
              </Link>
            ))}
            {!isAdmin && (
              <button
                onClick={() => {
                  setMenuOpen(false);
                  open();
                }}
                className="mt-3 bg-brand-rose text-brand-ink px-10 h-14 rounded-full text-lg font-bold"
              >
                קביעת תור
              </button>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
