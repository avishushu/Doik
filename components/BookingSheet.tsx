"use client";

import DesignStudio from "@/components/design/DesignStudio";
import { DEFAULT_DESIGN, Design, describeDesign } from "@/lib/design";
import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import {
  collection,
  doc,
  query,
  where,
  getDocs,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { useBookingSheet } from "@/lib/booking-sheet-context";
import { useAuthContext } from "@/lib/auth-context";
import { useTreatments, useBufferMinutes, useAvailableDays } from "@/lib/use-doik-data";
import {
  totalBlockMinutes,
  cellsForStart,
  computeAvailableStarts,
  groupSlotsByPeriod,
} from "@/lib/availability-engine";
import { IconUser, IconHeart } from "@/components/icons";
import CalendarPicker from "@/components/CalendarPicker";
import { todayIL, nowMinutesIL } from "@/lib/date-utils";

const DRAG_CLOSE_THRESHOLD = 110;

function friendlyError(err: any): string {
  const code = String(err?.code || "");
  if (code.includes("permission-denied")) {
    return "לא הצלחנו לשמור את התור. בדקי ששם וטלפון מלאים ותקינים ונסי שוב.";
  }
  if (code.includes("unavailable") || code.includes("network") || (typeof navigator !== "undefined" && !navigator.onLine)) {
    return "אין חיבור לאינטרנט כרגע. בדקי את החיבור ונסי שוב.";
  }
  return "משהו השתבש, נסי שוב או צרי קשר בוואטסאפ";
}

export default function BookingSheet() {
  const { isOpen, service, preset, ready, close } = useBookingSheet();
  const [design, setDesign] = useState<Design>(DEFAULT_DESIGN);
  const [useDesign, setUseDesign] = useState(true);
  const { user, userData, loading: authLoading } = useAuthContext();
  const router = useRouter();
  const isLoggedIn = !!user && !user.isAnonymous;
  // מחוברת בלי פרופיל מלא (למשל הרשמה שנקטעה) - ממלאת את הפרטים בעצמה, במקום שהתור ייכשל בשקט
  const hasProfile = isLoggedIn && !!userData?.name && !!userData?.phone;
  const profileLoading = isLoggedIn && authLoading;

  const { treatments, loading: treatmentsLoading, error: treatmentsError } = useTreatments();
  const { buffer } = useBufferMinutes();
  const { days: availableDays, loading: daysLoading, error: daysError } = useAvailableDays();

  const [step, setStep] = useState(0);
  const [treatmentId, setTreatmentId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [takenCells, setTakenCells] = useState<Set<string>>(new Set());
  const [checkingSlots, setCheckingSlots] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [slotNotice, setSlotNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const sheetRef = useRef<HTMLDivElement>(null);
  const dragZoneRef = useRef<HTMLDivElement>(null);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const draggingRef = useRef(false);
  const startYRef = useRef(0);

  const selectedTreatment = treatments.find((t) => t.id === treatmentId) || null;
  const selectedDay = availableDays.find((d) => d.date === selectedDate) || null;

  // הגרירה-לסגירה מוגבלת רק לאיזור הכותרת (ידית + נקודות התקדמות) -
  // לא לתוכן עצמו, כדי שגרירה על לוח השנה/רשימות לא תסגור בטעות
  useEffect(() => {
    const zone = dragZoneRef.current;
    if (!zone) return;

    function onTouchStart(e: TouchEvent) {
      startYRef.current = e.touches[0].clientY;
      draggingRef.current = true;
      setDragging(true);
    }
    function onTouchMove(e: TouchEvent) {
      if (!draggingRef.current) return;
      const deltaY = e.touches[0].clientY - startYRef.current;
      if (deltaY < 0) return;
      e.preventDefault();
      setDragY(deltaY);
    }
    function onTouchEnd() {
      if (draggingRef.current) {
        setDragY((current) => {
          if (current > DRAG_CLOSE_THRESHOLD) close();
          return 0;
        });
        setDragging(false);
        draggingRef.current = false;
      }
    }
    zone.addEventListener("touchstart", onTouchStart, { passive: true });
    zone.addEventListener("touchmove", onTouchMove, { passive: false });
    zone.addEventListener("touchend", onTouchEnd);
    return () => {
      zone.removeEventListener("touchstart", onTouchStart);
      zone.removeEventListener("touchmove", onTouchMove);
      zone.removeEventListener("touchend", onTouchEnd);
    };
  }, [close]);

  // פתיחה: טוענים את העיצוב שנבחר. אם הוא כבר גמור ויש טיפול אחד - ישר לבחירת מועד
  useEffect(() => {
    if (!isOpen) return;
    setDesign(preset ?? DEFAULT_DESIGN);
    setUseDesign(true);
  }, [isOpen, preset]);

  useEffect(() => {
    if (isOpen && ready && treatments.length === 1) {
      setTreatmentId(treatments[0].id);
      setStep(1);
    }
  }, [isOpen, ready, treatments]);

  useEffect(() => {
    if (!isOpen) {
      setStep(0);
      setTreatmentId(null);
      setSelectedDate(null);
      setSelectedTime(null);
      setTakenCells(new Set());
      setStatus("idle");
      setShowSavePrompt(false);
      setName("");
      setPhone("");
      setErrorMsg("");
      setSlotNotice("");
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
      return;
    }
    if (service && treatments.length > 0 && !treatmentId) {
      const match = treatments.find((t) => t.title === service.title);
      if (match) {
        setTreatmentId(match.id);
        setStep(1);
      }
    }
  }, [isOpen, service, treatments, treatmentId]);

  useEffect(() => {
    if (!selectedDate) {
      setTakenCells(new Set());
      return;
    }
    let cancelled = false;
    setCheckingSlots(true);
    const q = query(collection(db, "doik/app/bookedSlots"), where("date", "==", selectedDate));
    getDocs(q)
      .then((snap) => {
        if (cancelled) return;
        setTakenCells(new Set(snap.docs.map((d) => d.data().time as string)));
      })
      .catch((err) => console.error("failed to check slot availability", err))
      .finally(() => {
        if (!cancelled) setCheckingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDate, reloadKey]);

  const totalMinutes = selectedTreatment ? totalBlockMinutes(selectedTreatment.duration, buffer) : 0;

  const availableStarts = useMemo(() => {
    if (!selectedDay || !selectedTreatment) return [];
    return computeAvailableStarts(
      selectedDay.windows ?? [],
      totalMinutes,
      takenCells,
      selectedDate === todayIL() ? nowMinutesIL() : 0
    );
  }, [selectedDay, selectedTreatment, totalMinutes, takenCells, selectedDate]);

  const grouped = groupSlotsByPeriod(availableStarts);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTreatment || !selectedDate || !selectedTime) return;
    const finalName = hasProfile ? (userData?.name || "").trim() : name.trim();
    const finalPhone = hasProfile ? (userData?.phone || "").trim() : phone.trim();
    if (finalName.length < 2 || finalName.length > 100) {
      setErrorMsg("נא למלא שם מלא (לפחות 2 תווים)");
      return;
    }
    if (finalPhone.length < 7 || finalPhone.length > 20) {
      setErrorMsg("מספר הטלפון לא תקין (בין 7 ל-20 תווים)");
      return;
    }

    if (navigator.vibrate) navigator.vibrate(12);
    setErrorMsg("");
    setStatus("loading");

    try {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
      const uid = auth.currentUser!.uid;

      const cells = cellsForStart(selectedTime, totalMinutes);
      const cellRefs = cells.map((c) => doc(db, "doik/app/bookedSlots", `${selectedDate}_${c}`));
      const bookingRef = doc(collection(db, "doik/app/bookings"));

      const purgeDate = new Date(selectedDate);
      purgeDate.setDate(purgeDate.getDate() + 180);

      await runTransaction(db, async (tx) => {
        const snaps = await Promise.all(cellRefs.map((ref) => tx.get(ref)));
        if (snaps.some((s) => s.exists())) {
          throw new Error("SLOT_TAKEN");
        }
        cells.forEach((c, i) => {
          tx.set(cellRefs[i], { date: selectedDate, time: c, createdAt: serverTimestamp(), createdBy: uid });
        });
        tx.set(bookingRef, {
          treatment: useDesign ? `${selectedTreatment.title} · ${describeDesign(design)}` : selectedTreatment.title,
          date: selectedDate,
          time: selectedTime,
          name: finalName,
          phone: finalPhone,
          createdAt: serverTimestamp(),
          purgeAfter: Timestamp.fromDate(purgeDate),
          blockMinutes: totalMinutes,
          createdBy: uid,
        });
      });

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 },
        colors: ["#E4C98A", "#FBECB8", "#ffffff"],
      });
      setStatus("success");

      const timer = setTimeout(
        () => {
          if (!isLoggedIn) setShowSavePrompt(true);
          else close();
        },
        isLoggedIn ? 1500 : 1200
      );
      timersRef.current.push(timer);
    } catch (err: any) {
      console.error(err);
      if (err?.message === "SLOT_TAKEN") {
        setStatus("error");
        setErrorMsg("");
        setSlotNotice("אופס, השעה הזו נתפסה ממש עכשיו - נא לבחור שעה אחרת");
        setSelectedTime(null);
        setReloadKey((k) => k + 1);
        setStep(2);
      } else {
        setStatus("error");
        setErrorMsg(friendlyError(err));
      }
    }
  }

  function pickTime(t: string) {
    setSelectedTime(t);
    setSlotNotice("");
    setErrorMsg("");
    setStep(3);
  }

  function goRegister() {
    sessionStorage.setItem("doik_prefill", JSON.stringify({ name, phone }));
    close();
    router.push("/account");
  }

  const sheetTransform = dragging
    ? `translateY(${dragY}px)`
    : isOpen
    ? "translateY(0)"
    : "translateY(100%)";

  const stepCount = 4;

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={sheetRef}
        className={`absolute bottom-0 inset-x-0 max-w-md mx-auto bg-[#1C171A] border-t border-white/10 rounded-t-[2.5rem] h-[85vh] max-h-[85vh] flex flex-col ${
          dragging ? "" : "transition-transform duration-[400ms]"
        }`}
        style={{ transform: sheetTransform, paddingBottom: "var(--sab)" }}
      >
        <div ref={dragZoneRef} className="relative pt-4 pb-3 px-6 flex-shrink-0">
          <button
            type="button"
            onClick={close}
            aria-label="סגירה"
            className="absolute left-4 top-3 w-7 h-7 rounded-full bg-white/5 text-gray-500 flex items-center justify-center hover:bg-white/10 hover:text-white transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="w-12 h-1.5 bg-gray-600/60 rounded-full mx-auto mb-4" />
          {!showSavePrompt && status !== "success" && (
            <div className="flex gap-1.5 justify-center">
              {Array.from({ length: stepCount }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === step ? "w-6 bg-brand-rose" : i < step ? "w-1.5 bg-brand-rose/50" : "w-1.5 bg-white/10"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="px-6 flex-1 min-h-0 overflow-y-auto">
          {showSavePrompt ? (
            <div className="py-6 text-center">
              <div className="w-14 h-14 rounded-full bg-brand-rose/20 flex items-center justify-center mx-auto mb-4 text-brand-soft">
                <IconHeart className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">לשמור את הפרטים שלך?</h3>
              <p className="text-sm text-gray-400 mb-6">
                כך נזכיר לך על התור ותוכלי לראות אותו כאן בכל רגע - לוקח רק חצי דקה.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={goRegister}
                  className="w-full bg-brand-rose text-brand-ink rounded-2xl py-3.5 font-bold"
                >
                  כן, שמרי לי את הפרטים
                </button>
                <button onClick={close} className="w-full text-gray-400 text-sm py-2">
                  לא תודה, אולי בפעם אחרת
                </button>
              </div>
            </div>
          ) : status === "success" ? (
            <div className="py-10 text-center">
              <p className="text-xl font-bold text-white">✓ התור שוריין בהצלחה!</p>
            </div>
          ) : (
            <>
              {step === 0 && (
                <div className="py-2">
                  <h3 className="text-2xl font-bold text-white mb-3">איזה עיצוב בא לך?</h3>
                  {treatmentsLoading && <p className="text-gray-400 text-sm">טוענת...</p>}
                  {treatmentsError && (
                    <p className="text-sm text-red-400 mb-3">לא הצלחנו לטעון את רשימת הטיפולים. בדקי את החיבור ורענני את העמוד.</p>
                  )}
                  <DesignStudio design={design} onChange={setDesign} />
                  {treatments.length > 1 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {treatments.map((t) => (
                        <button key={t.id} type="button" onClick={() => setTreatmentId(t.id)} className={`px-4 h-11 rounded-full border text-sm ${(treatmentId ?? treatments[0].id) === t.id ? "border-brand-rose text-brand-soft" : "border-white/10 text-gray-300"}`}>
                          {t.title} · ₪{t.price}
                        </button>
                      ))}
                    </div>
                  )}
                  {[true, false].map((withDesign) => (
                    <button
                      key={String(withDesign)}
                      type="button"
                      disabled={treatments.length === 0}
                      onClick={() => {
                        setUseDesign(withDesign);
                        setTreatmentId(treatmentId ?? treatments[0].id);
                        setStep(1);
                      }}
                      className={withDesign ? "w-full h-14 mt-4 rounded-full bg-brand-rose text-brand-ink text-lg font-bold disabled:opacity-50" : "w-full h-11 mt-1 text-sm text-gray-400"}
                    >
                      {withDesign ? "להמשיך לבחירת מועד" : "נחליט על העיצוב בתור"}
                    </button>
                  ))}
                </div>
              )}

              {step === 1 && (
                <div className="py-2">
                  <button type="button" onClick={() => setStep(0)} className="text-sm text-gray-400 mb-3">
                    ← חזרה לעיצוב
                  </button>
                  <h3 className="text-2xl font-bold text-white mb-1">מתי נוח לך?</h3>
                  <p className="text-sm text-gray-400 mb-5">{selectedTreatment?.title}</p>

                  {daysLoading && <p className="text-gray-400 text-sm mb-4">טוענת ימים פנויים...</p>}
                  {daysError && (
                    <p className="text-sm text-red-400 mb-4">לא הצלחנו לטעון את הימים הפנויים. בדקי את החיבור ורענני את העמוד.</p>
                  )}
                  {!daysLoading && !daysError && availableDays.length === 0 && (
                    <p className="text-gray-400 text-sm mb-4">אין כרגע ימים פתוחים לקביעת תורים.</p>
                  )}

                  <CalendarPicker
                    availableDays={availableDays}
                    selectedDate={selectedDate}
                    onSelect={(date) => {
                      setSelectedDate(date);
                      setSelectedTime(null);
                      setSlotNotice("");
                      setStep(2);
                    }}
                  />
                </div>
              )}
              {step === 2 && (
                <div className="py-2">
                  <button type="button" onClick={() => setStep(1)} className="text-sm text-gray-400 mb-3">
                    ← שינוי תאריך
                  </button>
                  <h3 className="text-2xl font-bold text-white mb-1">באיזו שעה?</h3>
                  <p className="text-sm text-gray-400 mb-5">
                    {selectedDate} {checkingSlots && "· בודקת זמינות..."}
                  </p>
                  {slotNotice && <p className="text-sm text-red-400 mb-4">{slotNotice}</p>}

                  {!checkingSlots && availableStarts.length === 0 && (
                    <p className="text-gray-400 text-sm mb-4">אין שעות פנויות ביום הזה לטיפול הזה - נסי תאריך אחר.</p>
                  )}

                  {grouped.morning.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-2">בוקר</p>
                      <div className="grid grid-cols-4 gap-2">
                        {grouped.morning.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => pickTime(t)}
                            className="rounded-xl py-2.5 text-sm font-semibold border border-white/10 bg-white/5 hover:bg-brand-rose/20 tabular-nums transition-colors"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {grouped.afternoon.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-2">צהריים</p>
                      <div className="grid grid-cols-4 gap-2">
                        {grouped.afternoon.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => pickTime(t)}
                            className="rounded-xl py-2.5 text-sm font-semibold border border-white/10 bg-white/5 hover:bg-brand-rose/20 tabular-nums transition-colors"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {grouped.evening.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-2">ערב</p>
                      <div className="grid grid-cols-4 gap-2">
                        {grouped.evening.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => pickTime(t)}
                            className="rounded-xl py-2.5 text-sm font-semibold border border-white/10 bg-white/5 hover:bg-brand-rose/20 tabular-nums transition-colors"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="py-2">
                  <button type="button" onClick={() => setStep(2)} className="text-sm text-gray-400 mb-3">
                    ← שינוי שעה
                  </button>
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{selectedTreatment?.title}</h3>
                      <p className="text-sm text-gray-400 tabular-nums">
                        {selectedDate} · {selectedTime} · {selectedTreatment?.duration} דק׳
                      </p>
                    </div>
                    {selectedTreatment && (
                      <span className="text-xl font-bold text-brand-soft tabular-nums">₪{selectedTreatment.price}</span>
                    )}
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {profileLoading ? (
                      <p className="text-sm text-gray-400">טוענת את הפרטים שלך...</p>
                    ) : hasProfile ? (
                      <div className="bg-[#211B1E] rounded-[20px] p-4 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-rose/20 flex items-center justify-center text-brand-soft">
                          <IconUser className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm text-white font-semibold">{userData?.name}</p>
                          <p className="text-xs text-gray-400" dir="ltr">{userData?.phone}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-gray-400 mb-1 block">שם מלא</label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-brand-rose"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-400 mb-1 block">טלפון</label>
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-brand-rose tabular-nums"
                            dir="ltr"
                          />
                        </div>
                      </div>
                    )}

                    {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

                    <button
                      type="submit"
                      disabled={status === "loading" || profileLoading}
                      className="w-full rounded-2xl py-4 font-bold text-lg shadow-lg active:scale-95 transition-transform mt-2 flex items-center justify-center gap-2 disabled:opacity-60 bg-brand-rose text-brand-ink"
                    >
                      {status === "loading" ? "שומר תור..." : "אישור והבטחת התור"}
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
