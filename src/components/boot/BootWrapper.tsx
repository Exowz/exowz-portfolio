"use client";

import { useEffect, useState } from "react";
import StartSequence from "@/components/boot/StartSequence";
import { usePathname } from "@/i18n/routing";
import { markBootSeen, shouldPlayBoot } from "@/lib/boot";

interface BootWrapperProps {
  children: React.ReactNode;
}

const BootWrapper: React.FC<BootWrapperProps> = ({ children }) => {
  const pathname = usePathname();
  const [bootComplete, setBootComplete] = useState<boolean | null>(null);

  // Decided once, on first load: navigating inside the site never starts the intro.
  // biome-ignore lint/correctness/useExhaustiveDependencies: run on mount only
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setBootComplete(!shouldPlayBoot({ pathname, prefersReducedMotion }));
  }, []);

  const handleBootComplete = () => {
    markBootSeen();
    setBootComplete(true);
  };

  // Show nothing while checking storage (prevents a flash of the desktop)
  if (bootComplete === null) {
    return <div className="fixed inset-0 bg-black" />;
  }

  if (!bootComplete) {
    return <StartSequence onComplete={handleBootComplete} />;
  }

  return <>{children}</>;
};

export default BootWrapper;
