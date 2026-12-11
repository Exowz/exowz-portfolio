"use client";

import { useEffect, useState } from "react";
import StartSequence from "@/components/boot/StartSequence";
import { usePathname } from "@/i18n/routing";
import { markBootSeen, shouldPlayBoot } from "@/lib/boot";

interface BootWrapperProps {
  children: React.ReactNode;
}

type Phase = "deciding" | "content" | "boot";

/**
 * Renders the site on the server and decides about the intro on the client.
 *
 * Deep links render their content straight away (the intro never plays there).
 * The desktop root renders too, under a black cover until the decision is made;
 * a pre-paint script (BOOT_SKIP_SCRIPT) hides that cover for visitors who will
 * not see the intro, so only first visits wait on JavaScript.
 */
const BootWrapper: React.FC<BootWrapperProps> = ({ children }) => {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>(pathname === "/" ? "deciding" : "content");

  // Decided once, on first load: navigating inside the site never starts the intro.
  // biome-ignore lint/correctness/useExhaustiveDependencies: run on mount only
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(shouldPlayBoot({ pathname, prefersReducedMotion }) ? "boot" : "content");
  }, []);

  if (phase === "boot") {
    return (
      <StartSequence
        onComplete={() => {
          markBootSeen();
          setPhase("content");
        }}
      />
    );
  }

  return (
    <>
      {children}
      {phase === "deciding" && <div className="boot-cover fixed inset-0 z-[200] bg-black" aria-hidden="true" />}
    </>
  );
};

export default BootWrapper;
