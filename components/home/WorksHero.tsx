"use client";

import { PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { WORKS } from "@/lib/works-data";

type Move = { n: number | null; p: number; dir: number; anim: boolean };
const IDLE: Move = { n: null, p: 0, dir: 1, anim: false };
const MS = 700;

export function useWorks(paused: boolean) {
  const [i, setI] = useState(0);
  const [move, setMove] = useState<Move>(IDLE);
  const busy = useRef(false);
  const startX = useRef<number | null>(null);
  const timers = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const finish = (target: number | null) =>
    later(() => {
      if (target !== null) setI(target);
      setMove(IDLE);
      busy.current = false;
    }, MS + 20);

  const show = useCallback(
    (k: number) => {
      if (busy.current || k === i) return;
      busy.current = true;
      const dir = k > i || (i === WORKS.length - 1 && k === 0) ? 1 : -1;
      setMove({ n: k, p: 0, dir, anim: false });
      later(() => {
        setMove({ n: k, p: 1, dir, anim: true });
        finish(k);
      }, 40);
    },
    [i]
  );

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => {
      if (startX.current === null) show((i + 1) % WORKS.length);
    }, 5500);
    return () => clearInterval(t);
  }, [i, paused, show]);

  const gestures = (onTap: () => void) => ({
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      if (busy.current) return;
      startX.current = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      if (startX.current === null) return;
      const d = e.clientX - startX.current;
      if (Math.abs(d) < 8 && move.n === null) return;
      const dir = d > 0 ? 1 : -1;
      const n = (i + (d > 0 ? 1 : WORKS.length - 1)) % WORKS.length;
      setMove({ n, p: Math.min(1, Math.abs(d) / 240), dir, anim: false });
    },
    onPointerUp: () => {
      if (startX.current === null) return;
      startX.current = null;
      if (move.n === null) return onTap();
      const ok = move.p > 0.3;
      busy.current = true;
      setMove({ ...move, p: ok ? 1 : 0, anim: true });
      finish(ok ? move.n : null);
    },
    // הדפדפן לקח את המגע לגלילה - מבטלים בלי לפתוח גלריה
    onPointerCancel: () => {
      if (startX.current === null) return;
      startX.current = null;
      setMove(IDLE);
    },
  });

  const current = move.n !== null && move.p > 0.5 ? move.n : i;
  return { i, move, current, show, gestures };
}

export function WorksLayers({ i, move }: { i: number; move: Move }) {
  const { n, p, dir, anim } = move;
  const ease = `${MS}ms cubic-bezier(.4,0,.2,1)`;
  const mask = "linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)";
  return (
    <div className="relative w-full overflow-hidden isolate" style={{ height: "calc(var(--stage) * 2.164)" }}>
      <img
        src={`/works/bg-${WORKS[n !== null && p > 0.5 ? n : i].id}.webp`}
        alt=""
        className="absolute inset-0 w-full h-full"
        style={{ filter: "blur(40px)", transform: "scale(1.25)", objectFit: "cover" }}
      />
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2" style={{ width: "var(--stage)", maskImage: "linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)", WebkitMaskImage: "linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)" }}>
      {WORKS.map((w, k) => {
        const incoming = k === n;
        const active = k === i;
        const moving = n !== null && (incoming || active);
        const x = !moving ? 0 : incoming ? -dir * (1 - p) * 49 : dir * p * 49;
        return (
          <img
            key={w.id}
            src={`/works/bg-${w.id}.webp`}
            alt={w.name}
            draggable={false}
            className="absolute inset-0 w-full h-full motion-reduce:!blur-none motion-reduce:!transform-none"
            style={{
              zIndex: incoming ? 2 : active ? 1 : 0,
              opacity: incoming ? p : active ? (n !== null ? 1 - p : 1) : 0,
              filter: moving ? `blur(${(incoming ? 1 - p : p) * 8}px)` : "none",
              transform: `translateX(${x}%)`,
              WebkitMaskImage: moving ? mask : "none",
              maskImage: moving ? mask : "none",
              transition: moving && anim ? `opacity ${ease}, filter ${ease}, transform ${ease}` : "none",
            }}
          />
        );
      })}
      </div>
    </div>
  );
}
