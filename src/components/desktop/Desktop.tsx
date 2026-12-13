'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';
import LiquidEther from './LiquidEther';
import { DesktopWidgets } from './DesktopWidgets';
import { shouldRunLiquidSim } from '@/lib/deviceCapability';
import { parseActiveRoute } from '@/components/windows/activeRoute';
import { AssistantChat } from '@/components/assistant/AssistantChat';
import { AssistantPill } from '@/components/assistant/AssistantPill';
import { assistantLayoutId } from '@/components/assistant/assistantLayout';
import { useBootEntrance } from '@/components/boot/useBootEntrance';

export function Desktop() {
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();

  const isWindowOpen = parseActiveRoute(pathname).id !== null;

  // Theme-aware colors for LiquidEther
  const colors = resolvedTheme === 'dark'
    ? ['#1a1a1a', '#2a2a2a', '#64b5f6'] // Dark mode - darker colors
    : ['#f5f5f5', '#ffffff', '#64b5f6']; // Light mode - lighter colors

  // The wordmark makes its entrance after the intro and when a window closes,
  // but not on a server-rendered load, where it is already on screen.
  const entrance = useBootEntrance();
  const [runSim, setRunSim] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  useEffect(() => {
    setRunSim(shouldRunLiquidSim());
  }, []);

  useEffect(() => {
    if (isWindowOpen) setAssistantOpen(false);
  }, [isWindowOpen]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      {/* Background: live fluid sim on capable clients, static gradient otherwise */}
      <div className="absolute inset-0 z-0">
        {runSim ? (
          <LiquidEther
            className="absolute inset-0 z-0 pointer-events-auto"
            colors={colors}
            autoDemo={true}
            mouseForce={20}
            resolution={0.5}
            cursorSize={100}
          />
        ) : (
          // Same three stops as the fluid sim, theme-aware in CSS (.dark set pre-paint),
          // so the server render is already the right colours.
          <div className="os-wallpaper absolute inset-0 z-0" />
        )}
      </div>

      {/* Centered content - only show when no window is open */}
      <AnimatePresence initial={entrance}>
      {!isWindowOpen && (
        <div key="wordmark" className="absolute inset-0 z-10 hidden md:flex flex-col items-center justify-center pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative flex flex-col items-center"
          >
            {/* Main title */}
            <h1
              className="font-stanley text-black dark:text-white text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-bold"
              style={{
                textShadow: '0 4px 20px rgba(100, 181, 246, 0.3), 0 2px 8px rgba(0, 0, 0, 0.5)',
                filter: 'drop-shadow(0 0 30px rgba(100, 181, 246, 0.2))'
              }}
            >
              Exowz
            </h1>

            {/* Subtitle - italic, under title, NO boxes */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mt-4 text-xl tracking-wide text-text-secondary italic md:text-2xl dark:[text-shadow:0_2px_8px_rgba(0,0,0,0.3)]"
            >
              Code, Design, Create.
            </motion.p>
          </motion.div>
        </div>
      )}
      </AnimatePresence>
      {!isWindowOpen && <DesktopWidgets />}
      {!isWindowOpen && !assistantOpen && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-[55] hidden -translate-x-1/2 md:block">
          <AssistantPill onOpen={() => setAssistantOpen(true)} layoutId={assistantLayoutId('desktop')} />
        </div>
      )}
      <AssistantChat open={!isWindowOpen && assistantOpen} onClose={() => setAssistantOpen(false)} variant="desktop" />
    </div>
  );
}
