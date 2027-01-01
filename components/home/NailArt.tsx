// ציור ריאליסטי של הציפורן בכל עיצוב, במקום תמונה מוקטנת
const SHAPE = "M13 4C18 2 32 2 37 4C43.500 6 46 11 46 19L45.500 42C45 55 36 63 25 63C14 63 5 55 4.500 42L4 19C4 11 6.500 6 13 4Z";

const BASE: Record<string, string[]> = {
  navy: ["#1D5FA6", "#0A2856", "#020716"],
  pink: ["#F9CDD1", "#EDA4AB", "#C9737E"],
  french: ["#F4D7CC", "#E5B5A6", "#C58F81"],
  blue: ["#EAF3F9", "#BFD3E3", "#8EA8BD"],
  dots: ["#CDB3AC", "#A78D89", "#76605F"],
  nude: ["#F7E5D7", "#E7C7B1", "#C49C85"],
};

const star = (x: number, y: number) => `M${x} ${y - 4.6}Q${x} ${y} ${x + 4.2} ${y}Q${x} ${y} ${x} ${y + 4.6}Q${x} ${y} ${x - 4.2} ${y}Q${x} ${y} ${x} ${y - 4.6}Z`;

// נצנצים במיקום קבוע
const GLITTER = Array.from({ length: 130 }, (_, k) => [3 + ((k * 17.3) % 44), 4 + ((k * 29.7) % 60), 0.25 + ((k * 7) % 5) / 10]);

export default function NailArt({ id, selected = false }: { id: string; selected?: boolean }) {
  const [a, b, c] = BASE[id] ?? BASE.nude;
  return (
    <svg viewBox="-3 -2 56 90" className="w-full h-full overflow-visible" aria-hidden="true" style={{ filter: "drop-shadow(0 3px 3px rgba(0,0,0,.45))" }}>
      <defs>
        <radialGradient id={`base-${id}`} cx="40%" cy="36%" r="72%">
          <stop offset="0" stopColor={a} />
          <stop offset=".58" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </radialGradient>
        <linearGradient id={`side-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".34" />
          <stop offset=".22" stopColor="#000" stopOpacity="0" />
          <stop offset=".76" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".38" />
        </linearGradient>
        <filter id={`soft-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.1" />
        </filter>
        <clipPath id={`clip-${id}`}>
          <path d={SHAPE} />
        </clipPath>
      </defs>
      {/* מקל דוגמית כמו במניפת הצבעים בסלון */}
      <path d="M19 62H31L28.500 73C28 75 22 75 21.500 73Z" fill="#fff" opacity=".16" stroke="#fff" strokeOpacity=".28" strokeWidth=".7" />
      <circle cx="25" cy="79" r="5" fill="none" stroke="#D9B766" strokeWidth="1.800" />
      <g clipPath={`url(#clip-${id})`}>
        <rect width="50" height="68" fill={`url(#base-${id})`} />
        {id === "french" && <path d="M0 0H50V20C40 10 10 10 0 20Z" fill="#FCF9F5" />}
        {id === "navy" && (
          <>
            <path d="M-2 54C14 44 34 28 52 12" fill="none" stroke="#7FC4F5" strokeWidth="9" opacity=".34" filter={`url(#soft-${id})`} />
            {GLITTER.map(([x, y, r], k) => (
              <circle key={k} cx={x} cy={y} r={r} fill={k % 3 ? "#8FD0FF" : "#E8F6FF"} opacity=".75" />
            ))}
          </>
        )}
        {id === "blue" && (
          <g fill="none" stroke="#fff" filter={`url(#soft-${id})`}>
            <path d="M2 50C16 44 12 30 28 26S42 14 50 6" strokeWidth="4" opacity=".75" />
            <path d="M6 66C20 56 34 56 48 40" strokeWidth="2.500" opacity=".55" />
            <path d="M0 24C10 26 18 18 22 6" strokeWidth="1.800" opacity=".6" />
          </g>
        )}
        {id === "dots" && (
          <g fill="#140E0D">
            <path d="M0 0H50V13C38 6 12 6 0 13Z" />
            {[19, 29, 39, 49].map((y, row) =>
              [15.5, 26, 36.5].map((x, col) =>
                (row + col) % 2 === 1 ? <path key={`${x}-${y}`} d={star(x, y)} /> : <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />
              )
            )}
          </g>
        )}
        <rect width="50" height="68" fill={`url(#side-${id})`} />
        <path d={SHAPE} fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="2.500" filter={`url(#soft-${id})`} />
        <path d="M13 13C9 22 8.500 37 11 50" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6" filter={`url(#soft-${id})`} />
        <path d="M14.500 15C12 22 11.500 30 12 36" fill="none" stroke="#fff" strokeWidth="1.300" strokeLinecap="round" opacity=".95" />
        <ellipse cx="34" cy="11" rx="4.500" ry="2" transform="rotate(28 34 11)" fill="#fff" opacity=".65" filter={`url(#soft-${id})`} />
        <path d="M12 53C17 60.500 33 60.500 38 53" fill="none" stroke="#fff" strokeWidth="1.200" strokeLinecap="round" opacity=".45" />
      </g>
      <path d={SHAPE} fill="none" stroke="var(--soft)" strokeWidth="1.800" opacity={selected ? 1 : 0} transform="translate(-2.500 -2.400) scale(1.100 1.074)" style={{ transition: "opacity .4s" }} />
    </svg>
  );
}
