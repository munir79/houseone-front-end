"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

const SLIDE_MS = 260;

// ভেতরের ফর্ম সেভের পরে সরে গিয়ে বন্ধ করতে — useDrawerClose()
const DrawerCloseContext = createContext(null);
export const useDrawerClose = () => useContext(DrawerCloseContext);

// পাশ থেকে ভেসে আসা প্যানেল — ডান থেকে ঢোকে, পেছনে পাতা ঝাপসা; ফোনে পুরো পর্দা
// Esc, পেছনে চাপা বা ✕ — বন্ধ হওয়ার সময়ও সরে যায়, তারপর onClose
const Drawer = ({ title, subtitle, onClose, children, size = "lg" }) => {
  const titleId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);
  // পেছনের পাতা আবার আঁকলে নতুন onClose আসে — তাতে drawer আবার শুরু (focus সরে যাওয়া) যেন না হয়
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const close = useCallback(() => {
    setIsOpen(false);
    setTimeout(() => onCloseRef.current(), SLIDE_MS);
  }, []);

  useEffect(() => {
    // পরের frame এ খোলা — তবেই সরে আসা দেখা যায়
    const frame = requestAnimationFrame(() => setIsOpen(true));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEscape = (event) => event.key === "Escape" && close();
    document.addEventListener("keydown", handleEscape);
    panelRef.current?.focus();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [close]);

  return (
    <div className="fixed inset-0 z-50">
      <div className={cn("absolute inset-0 bg-foreground/45 backdrop-blur-[2px] transition-opacity duration-300", isOpen ? "opacity-100" : "opacity-0")} onClick={close} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-drawer
        className={cn(
          "absolute inset-y-0 right-0 flex w-full flex-col bg-canvas shadow-2xl outline-none transition-transform ease-out",
          size === "lg" ? "sm:max-w-2xl" : "sm:max-w-lg",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
        style={{ transitionDuration: `${SLIDE_MS}ms` }}
      >
        {/* উপরে গাঢ় সবুজ — portal এর রঙে; নিচে হালকা পটভূমিতে সাদা কার্ড */}
        <header className="relative isolate flex items-center justify-between gap-3 overflow-hidden bg-linear-to-br from-sidebar via-sidebar to-sidebar-end px-4 py-4 sm:px-6">
          <div className="absolute -top-16 -right-10 -z-10 h-40 w-40 rounded-full bg-sidebar-accent/15 blur-2xl" aria-hidden="true" />
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-lg font-bold text-sidebar-foreground">
              {title}
            </h2>
            {subtitle && <p className="truncate text-sm text-sidebar-foreground/70">{subtitle}</p>}
          </div>
          <button type="button" onClick={close} aria-label="Close" data-drawer-close className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sidebar-foreground/20 text-sidebar-foreground transition-colors hover:bg-sidebar-foreground/10">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          <DrawerCloseContext.Provider value={close}>{children}</DrawerCloseContext.Provider>
        </div>
      </div>
    </div>
  );
};

export default Drawer;
