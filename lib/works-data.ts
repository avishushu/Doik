// עבודות להצגה במסך הבית. התמונות ב-public/works: bg-<id> = רקע מלא, <id>-0..n = התמונות של אותה עבודה
export type Work = { id: string; name: string; logo: string; count: number };

export const WORKS: Work[] = [
  { id: "navy", name: "כחול לילה", logo: "/works/logo-light.svg", count: 3 },
  { id: "pink", name: "ורוד חלבי", logo: "/works/logo-deeper.svg", count: 2 },
  { id: "french", name: "פרנץ׳", logo: "/works/logo-deep.svg", count: 5 },
  { id: "blue", name: "תכלת פנינה", logo: "/works/logo-deep.svg", count: 2 },
  { id: "dots", name: "נקודות", logo: "/works/logo-deep.svg", count: 3 },
  { id: "nude", name: "ניוד", logo: "/works/logo-light.svg", count: 4 },
]; 

export const shots = (w: Work) => Array.from({ length: w.count }, (_, k) => `/works/${w.id}-${k}.webp`);
