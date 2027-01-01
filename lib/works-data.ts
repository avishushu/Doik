// עבודות להצגה במסך הבית. התמונות ב-public/works: bg-<id> = רקע מלא, <id>-0..n = התמונות של אותה עבודה
export type Work = { id: string; name: string; logo: string; count: number; accent: string; ink: string; soft: string };

export const WORKS: Work[] = [
  { id: "navy", name: "כחול לילה", logo: "/works/logo-light.svg", count: 3, accent: "#2C6A97", ink: "#FFFFFF", soft: "#8CC4EC" },
  { id: "pink", name: "ורוד חלבי", logo: "/works/logo-deeper.svg", count: 2, accent: "#F0B3B7", ink: "#2A1418", soft: "#F0B3B7" },
  { id: "french", name: "פרנץ׳", logo: "/works/logo-deep.svg", count: 5, accent: "#F4DCD2", ink: "#2A1A14", soft: "#F4DCD2" },
  { id: "blue", name: "תכלת פנינה", logo: "/works/logo-deep.svg", count: 2, accent: "#C3D8E8", ink: "#10202C", soft: "#C3D8E8" },
  { id: "dots", name: "נקודות", logo: "/works/logo-deep.svg", count: 3, accent: "#D9B7A8", ink: "#22140F", soft: "#D9B7A8" },
  { id: "nude", name: "ניוד", logo: "/works/logo-light.svg", count: 4, accent: "#EBD3C1", ink: "#2A1C10", soft: "#EBD3C1" },
]; 

export const shots = (w: Work) => Array.from({ length: w.count }, (_, k) => `/works/${w.id}-${k}.webp`);
