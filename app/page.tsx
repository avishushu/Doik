"use client";

import HomeScreen from "@/components/home/HomeScreen";
import { useRedirectAdminHome } from "@/lib/use-admin-redirect";

export default function HomePage() {
  const isAdmin = useRedirectAdminHome();

  if (isAdmin) {
    return (
      <div className="app-shell px-6" style={{ paddingTop: "calc(96px + var(--sat))" }}>
        <p className="text-gray-400 text-sm">מעבירה ללוח הבקרה...</p>
      </div>
    );
  }

  return <HomeScreen />;
}
