export type Nail = { color: string; finish: string; decor: string; tip: string };
export type Design = { shape: string; nails: Nail[] };

export const SHAPES = [
  { id: "squoval", name: "מרובע מעוגל", d: "M13 4C18 2 32 2 37 4C44 6 46 11 46 19L45 46C44 58 36 66 25 66C14 66 6 58 5 46L4 19C4 11 6 6 13 4Z" },
  { id: "round", name: "עגול", d: "M25 2C38 2 46 12 46 27L45 46C44 58 36 66 25 66C14 66 6 58 5 46L4 27C4 12 12 2 25 2Z" },
  { id: "almond", name: "שקד", d: "M25 1C33 1 46 18 46 34L45 46C44 58 36 66 25 66C14 66 6 58 5 46L4 34C4 18 17 1 25 1Z" },
  { id: "coffin", name: "בלרינה", d: "M16 3H34C36 3 37 4 38 6L46 34L45 48C44 59 36 66 25 66C14 66 6 59 5 48L4 34L12 6C13 4 14 3 16 3Z" },
  { id: "stiletto", name: "מחודד", d: "M25 0C29 6 46 25 46 40C46 56 36 66 25 66C14 66 4 56 4 40C4 25 21 6 25 0Z" },
];

export const COLORS: [string, string][] = [
  ["#EBCFBC", "ניוד"], ["#F2DDD5", "שקוף חלבי"], ["#EFA9AF", "ורוד חלבי"], ["#E0607E", "ורוד עז"],
  ["#C81E3A", "אדום קלאסי"], ["#7C1230", "בורדו"], ["#F07A5A", "אפרסק קורל"], ["#F2C14E", "צהוב חמאה"],
  ["#8DAA91", "מרווה"], ["#2F5D46", "ירוק בקבוק"], ["#C3D6E4", "תכלת פנינה"], ["#0F3566", "כחול לילה"],
  ["#B8A6D9", "לילך"], ["#5B2A6E", "סגול שזיף"], ["#AC9390", "אפור מוקה"], ["#7A5A47", "שוקולד"],
  ["#FBF8F4", "לבן"], ["#141010", "שחור"], ["#C9A45C", "זהב"], ["#B9BEC6", "כסף"],
];

export const FINISHES = [
  ["gloss", "מבריק"], ["matte", "מט"], ["french", "פרנץ׳"], ["ombre", "אומברה"],
  ["glitter", "נצנצים"], ["cateye", "עין חתול"], ["chrome", "כרום"], ["marble", "שיש"],
];
export const DECORS = [
  ["none", "נקי"], ["dots", "נקודות"], ["dotstar", "נקודות וכוכבים"], ["stars", "כוכבים"],
  ["hearts", "לבבות"], ["flower", "פרח"], ["line", "קו זהב"], ["gems", "אבנים"],
];
export const TIPS: [string, string][] = [["#FBF8F4", "לבן"], ["#141010", "שחור"], ["#C9A45C", "זהב"], ["#EFA9AF", "ורוד"]];

const make = (color: string, finish = "gloss", decor = "none", tip = "#FBF8F4", shape = "squoval"): Design => ({
  shape,
  nails: Array.from({ length: 5 }, () => ({ color, finish, decor, tip })),
});

export const DEFAULT_DESIGN = make("#EFA9AF");

// העיצובים מהגלריה, כנקודת פתיחה ל"בא לי גם כזה"
export const WORK_DESIGNS: Record<string, Design> = {
  navy: make("#0F3566", "glitter"),
  pink: make("#EFA9AF"),
  french: make("#E9BFB2", "french"),
  blue: make("#C3D6E4", "marble"),
  dots: make("#AC9390", "french", "dotstar", "#141010"),
  nude: make("#EBCFBC"),
};

const label = (list: string[][], id: string) => list.find((x) => x[0] === id)?.[1] ?? "";

// תיאור קצר שנשמר עם התור, כדי שהודיה תדע מה להכין
export function describeDesign(d: Design) {
  const uniq = (v: string[]) => Array.from(new Set(v)).filter(Boolean);
  const parts = [
    SHAPES.find((s) => s.id === d.shape)?.name ?? "",
    uniq(d.nails.map((n) => COLORS.find((c) => c[0] === n.color)?.[1] ?? n.color)).join(", "),
    uniq(d.nails.map((n) => (n.finish === "gloss" ? "" : label(FINISHES, n.finish)))).join(", "),
    uniq(d.nails.map((n) => (n.decor === "none" ? "" : label(DECORS, n.decor)))).join(", "),
  ];
  return parts.filter(Boolean).join(" · ").slice(0, 110);
}
