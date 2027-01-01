import { Nail, SHAPES } from "@/lib/design";

const star = (x: number, y: number, r = 4.5) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
const heart = (x: number, y: number) => `M${x} ${y + 4}C${x - 9} ${y - 2} ${x - 3} ${y - 8} ${x} ${y - 3}C${x + 3} ${y - 8} ${x + 9} ${y - 2} ${x} ${y + 4}Z`;
const SPARKS = Array.from({ length: 110 }, (_, k) => [4 + ((k * 17.3) % 42), 3 + ((k * 29.7) % 62), 0.25 + ((k * 7) % 5) / 9]);

export default function NailView({ nail, shape, uid, selected = false }: { nail: Nail; shape: string; uid: string; selected?: boolean }) {
  const d = (SHAPES.find((s) => s.id === shape) ?? SHAPES[0]).d;
  const { color, finish, decor, tip } = nail;
  const dark = ["#141010", "#0F3566", "#7C1230", "#2F5D46", "#5B2A6E", "#7A5A47"].includes(color);
  const ink = dark ? "#FBF8F4" : "#17110F";
  return (
    <svg viewBox="-3 -3 56 73" className="w-full h-full overflow-visible" aria-hidden="true" style={{ filter: "drop-shadow(0 4px 4px rgba(0,0,0,.45))" }}>
      <defs>
        <clipPath id={`c-${uid}`}><path d={d} /></clipPath>
        <linearGradient id={`side-${uid}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".38" /><stop offset=".25" stopColor="#000" stopOpacity="0" />
          <stop offset=".72" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".42" />
        </linearGradient>
        <linearGradient id={`om-${uid}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={tip} /><stop offset=".65" stopColor={tip} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`cr-${uid}`} x1="0" x2="1" y1="0" y2=".6">
          <stop offset=".1" stopColor="#fff" stopOpacity="0" /><stop offset=".3" stopColor="#fff" stopOpacity=".85" />
          <stop offset=".45" stopColor="#000" stopOpacity=".25" /><stop offset=".65" stopColor="#fff" stopOpacity=".7" />
          <stop offset=".85" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`b-${uid}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2" /></filter>
      </defs>
      <g clipPath={`url(#c-${uid})`}>
        <rect width="50" height="68" fill={color} style={{ transition: "fill .45s" }} />
        {finish === "french" && <path d="M0 0H50V20C40 10 10 10 0 20Z" fill={tip} />}
        {finish === "ombre" && <rect width="50" height="68" fill={`url(#om-${uid})`} />}
        {finish === "chrome" && <rect width="50" height="68" fill={`url(#cr-${uid})`} />}
        {finish === "cateye" && <path d="M-4 56C14 46 34 28 54 10" fill="none" stroke="#fff" strokeWidth="10" opacity=".55" filter={`url(#b-${uid})`} />}
        {finish === "marble" && (
          <g fill="none" stroke="#fff" filter={`url(#b-${uid})`}>
            <path d="M2 50C16 44 12 30 28 26S42 14 50 6" strokeWidth="3.5" opacity=".8" />
            <path d="M6 66C20 56 34 56 48 40" strokeWidth="2" opacity=".55" />
          </g>
        )}
        {finish === "glitter" && SPARKS.map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill={k % 3 ? "#CFE7FF" : "#fff"} opacity=".8" />)}
        {(decor === "dots" || decor === "dotstar") &&
          [21, 31, 41, 51].map((y, row) =>
            [15.5, 25, 34.5].map((x, col) =>
              decor === "dotstar" && (row + col) % 2 === 1 ? <path key={`${x}-${y}`} d={star(x, y)} fill={ink} /> : <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill={ink} />
            )
          )}
        {decor === "stars" && [[18, 24, 7], [33, 40, 5], [19, 50, 3.5]].map(([x, y, r]) => <path key={y} d={star(x, y, r)} fill={dark ? "#FBF8F4" : "#C9A45C"} />)}
        {decor === "hearts" && [[25, 28], [17, 46], [33, 50]].map(([x, y]) => <path key={y} d={heart(x, y)} fill={color === "#C81E3A" ? "#FBF8F4" : "#C81E3A"} />)}
        {decor === "flower" && (
          <g transform="translate(29 44)">
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-6" rx="3.6" ry="6" transform={`rotate(${a})`} fill="#fff" opacity=".95" />)}
            <circle r="2.6" fill="#C9A45C" />
          </g>
        )}
        {decor === "line" && <path d="M2 48C18 44 30 30 48 18" fill="none" stroke="#E4C98A" strokeWidth="2.2" />}
        {decor === "gems" && [[25, 54, 4], [17, 52, 2.6], [33, 52, 2.6]].map(([x, y, r]) => (
          <g key={x}><circle cx={x} cy={y} r={r} fill="#DDEBFA" stroke="#8EA4BD" strokeWidth=".7" /><circle cx={x - r / 3} cy={y - r / 3} r={r / 3} fill="#fff" /></g>
        ))}
        <rect width="50" height="68" fill={`url(#side-${uid})`} />
        {finish !== "matte" && (
          <>
            <path d="M13 18C10 27 10 39 12 49" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".55" filter={`url(#b-${uid})`} />
            <path d="M14 20C12.500 26 12 32 12.500 37" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity=".9" />
          </>
        )}
      </g>
      {selected && <path d={d} fill="none" stroke="#E4C98A" strokeWidth="1.8" transform="translate(-2.500 -2.500) scale(1.100 1.075)" />}
    </svg>
  );
}
