"use client";

import { useState } from "react";
import Footer from "@/components/Footer";
import DesignStudio from "@/components/design/DesignStudio";
import { useBookingSheet } from "@/lib/booking-sheet-context";
import { DEFAULT_DESIGN } from "@/lib/design";

export default function DesignPage() {
  const [design, setDesign] = useState(DEFAULT_DESIGN);
  const { open } = useBookingSheet();

  return (
    <div className="app-shell px-4" style={{ paddingTop: "calc(104px + var(--sat))" }}>
      <h1 className="text-2xl font-bold text-white mb-3 px-1">עיצוב אישי</h1>
      <DesignStudio design={design} onChange={setDesign} />
      <button onClick={() => open(undefined, design, true)} className="w-full h-14 mt-5 rounded-full bg-brand-rose text-brand-ink text-lg font-bold">
        לקבוע תור עם העיצוב הזה
      </button>
      <Footer />
    </div>
  );
}
