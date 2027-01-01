"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import type { Design } from "./design";

type ServiceInfo = { title: string; price: string; duration: string };

type BookingSheetContextType = {
  isOpen: boolean;
  service: ServiceInfo | null;
  preset: Design | null;
  ready: boolean;
  open: (service?: ServiceInfo, design?: Design, ready?: boolean) => void;
  close: () => void;
};

const BookingSheetContext = createContext<BookingSheetContextType | null>(null);

export function BookingSheetProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [service, setService] = useState<ServiceInfo | null>(null);

  const [preset, setPreset] = useState<Design | null>(null);
  const [ready, setReady] = useState(false);

  const open = (s?: ServiceInfo, design?: Design, isReady = false) => {
    setService(s ?? null);
    setPreset(design ?? null);
    setReady(isReady);
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);

  return (
    <BookingSheetContext.Provider value={{ isOpen, service, preset, ready, open, close }}>
      {children}
    </BookingSheetContext.Provider>
  );
}

export function useBookingSheet() {
  const ctx = useContext(BookingSheetContext);
  if (!ctx) throw new Error("useBookingSheet must be used within BookingSheetProvider");
  return ctx;
}
