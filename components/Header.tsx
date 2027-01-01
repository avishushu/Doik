"use client";

import { usePathname } from "next/navigation";
import { useAuthContext } from "@/lib/auth-context";
import AppBar from "./AppBar";

export default function Header() {
  const { userData } = useAuthContext();
  const pathname = usePathname();
  // מסך הבית של הלקוחה מציג את אותו סרגל בעצמו, כדי שהלוגו יתאים לצבע התמונה
  if (pathname === "/" && userData?.role !== "admin") return null;
  return <AppBar />;
}
