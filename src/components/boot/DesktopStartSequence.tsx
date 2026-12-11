"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import PressStart from "@/components/boot/PressStart";
import BiosScreen from "@/components/boot/BootSequence";
import CountUp from "@/components/boot/CountUp";

// Lazy-load TegakiText so the Tegaki runtime + parisienne font bundle (~260KB)
// stay out of the initial JS and load during the boot instead.
const TegakiText = dynamic(() => import("@/components/boot/TegakiText"), { ssr: false });

// The count-up animates for 3 s; hold on 100 briefly, then go to the greeting.
const COUNTUP_MS = 4000;

interface DesktopStartSequenceProps {
  onComplete: () => void;
}

const DesktopStartSequence: React.FC<DesktopStartSequenceProps> = ({ onComplete }) => {
  const [step, setStep] = useState<"start" | "boot" | "countup" | "varatext">("start");
  const [showGreeting, setShowGreeting] = useState(false);
  const t = useTranslations("boot");

  // Esc skips the intro from any step, like tapping does on mobile.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onComplete();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onComplete]);

  useEffect(() => {
    if (step === "countup") {
      const timeout = setTimeout(() => setStep("varatext"), COUNTUP_MS);
      return () => clearTimeout(timeout);
    }
  }, [step]);

  useEffect(() => {
    if (step === "varatext") {
      const fadeInTimeout = setTimeout(() => setShowGreeting(true), 500);
      return () => clearTimeout(fadeInTimeout);
    }
  }, [step]);

  return (
    <div className="relative">
      {step === "start" && <PressStart onStart={() => setStep("boot")} />}
      {step === "boot" && <BiosScreen onComplete={() => setStep("countup")} />}
      {step === "countup" && <CountUp to={100} duration={3} />}
      {step === "varatext" && (
        <>
          {!showGreeting && <div className="fixed inset-0 bg-black transition-opacity duration-500"></div>}
          <div className={`transition-opacity duration-1000 ${showGreeting ? "opacity-100" : "opacity-0"}`}>
            <TegakiText mode="loop" onComplete={onComplete} />
          </div>
        </>
      )}

      <button
        type="button"
        onClick={onComplete}
        className="fixed right-6 bottom-6 z-[110] flex items-center gap-2 rounded-full border border-stone-700 bg-black/60 px-4 py-2 font-mono text-xs tracking-wide text-stone-400 transition-colors hover:border-stone-500 hover:text-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-300"
      >
        {t("skipIntro")}
        <kbd className="rounded border border-stone-700 px-1.5 py-0.5 text-[11px] text-stone-400">Esc</kbd>
      </button>
    </div>
  );
};

export default DesktopStartSequence;
