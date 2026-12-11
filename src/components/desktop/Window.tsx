'use client';

import type React from 'react';
import { type ReactNode, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react';
import { IconX, IconMinus, IconMaximize } from '@tabler/icons-react';
import { useTranslations } from 'next-intl';
import { useWindowManager } from './WindowManager';

type WindowProps = {
  id: 'projects' | 'about' | 'contact' | 'principles' | 'colophon' | 'settings' | 'cv';
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Window({ id, title, icon, children, className = '' }: WindowProps) {
  const { openWindow, closeWindow } = useWindowManager();
  const tCommon = useTranslations('common');
  const reduceMotion = useReducedMotion();
  const isOpen = openWindow === id;
  const [windowSpacing, setWindowSpacing] = useState({ top: '80px', bottom: '100px', left: '1rem', right: '1rem' });

  // Update spacing based on screen size
  useEffect(() => {
    const updateSpacing = () => {
      const width = window.innerWidth;
      if (width >= 1024) { // lg breakpoint
        setWindowSpacing({ top: '80px', bottom: '100px', left: '4rem', right: '4rem' });
      } else if (width >= 768) { // md breakpoint
        setWindowSpacing({ top: '80px', bottom: '100px', left: '2rem', right: '2rem' });
      } else {
        setWindowSpacing({ top: '80px', bottom: '100px', left: '1rem', right: '1rem' });
      }
    };

    updateSpacing();
    window.addEventListener('resize', updateSpacing);
    return () => window.removeEventListener('resize', updateSpacing);
  }, []);

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    closeWindow();
  };

  const handleMinimize = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Minimize just closes for now
    closeWindow();
  };

  const handleMaximize = (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Could implement fullscreen toggle
  };

  if (!isOpen) return null;

  return (
    <motion.div
      // Reduced motion: a plain cross-fade, no scale or travel. Exits run faster
      // than entries so switching windows (AnimatePresence "wait") never makes
      // people wait on the old window.
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      exit={
        reduceMotion
          ? { opacity: 0, transition: { duration: 0.15 } }
          : { opacity: 0, scale: 0.97, y: 10, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }
      }
      transition={{
        duration: reduceMotion ? 0.2 : 0.3,
        ease: [0.16, 1, 0.3, 1] // Custom easing for smooth feel
      }}
      className={`fixed z-[45] flex flex-col rounded-2xl overflow-hidden ${className}`}
      style={{
        background: 'var(--window-bg)',
        border: '1px solid var(--window-border)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        boxShadow: 'var(--window-shadow)',
        // Proper spacing: top for header, bottom for dock, sides for margins (responsive)
        ...windowSpacing,
      }}
      onClick={(e) => e.stopPropagation()} // Prevent backdrop click when clicking window
    >
      {/* Title Bar */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{
          background: 'var(--window-titlebar-bg)',
          borderColor: 'var(--window-border)',
        }}
      >
        {/* Mobile: single clear, always-visible close (touch-friendly) */}
        <button type="button"
          onClick={handleClose}
          className="flex md:hidden w-7 h-7 rounded-full items-center justify-center transition-transform hover:scale-110 active:scale-95"
          style={{ background: 'var(--window-close-btn)' }}
          aria-label={tCommon('close')}
        >
          <IconX className="w-4 h-4" style={{ color: 'var(--window-btn-icon)' }} />
        </button>

        {/* Traffic Lights (macOS style) — desktop only */}
        <div className="hidden md:flex items-center gap-2">
          <button type="button"
            onClick={handleClose}
            className="group relative w-3 h-3 rounded-full transition-all duration-300 flex items-center justify-center hover:scale-110 before:absolute before:-inset-1 before:content-['']"
            style={{
              background: 'var(--window-close-btn)',
            }}
            aria-label={tCommon('close')}
          >
            <IconX
              className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: 'var(--window-btn-icon)' }}
            />
          </button>
          <button type="button"
            onClick={handleMinimize}
            className="group relative w-3 h-3 rounded-full transition-all duration-300 flex items-center justify-center hover:scale-110 before:absolute before:-inset-1 before:content-['']"
            style={{
              background: 'var(--window-minimize-btn)',
            }}
            aria-label={tCommon('minimize')}
          >
            <IconMinus
              className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: 'var(--window-btn-icon)' }}
            />
          </button>
          <button type="button"
            onClick={handleMaximize}
            className="group relative w-3 h-3 rounded-full transition-all duration-300 flex items-center justify-center hover:scale-110 before:absolute before:-inset-1 before:content-['']"
            style={{
              background: 'var(--window-maximize-btn)',
            }}
            aria-label={tCommon('maximize')}
          >
            <IconMaximize
              className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: 'var(--window-btn-icon)' }}
            />
          </button>
        </div>

        {/* Title */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
          <div
            className="w-4 h-4"
            style={{ color: 'var(--text-secondary)' }}
            aria-hidden
          >
            {icon}
          </div>
          <span
            className="text-sm font-medium"
            style={{ color: 'var(--foreground)' }}
          >
            {title}
          </span>
        </div>

        {/* Right spacer for symmetry */}
        <div className="w-[52px]" />
      </div>

      {/* Content Area */}
      <div
        className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar"
        style={{
          background: 'var(--window-body-bg)',
        }}
      >
        {children}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: var(--accent-text);
          border-radius: 4px;
          opacity: 0.5;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--accent-text);
          opacity: 0.8;
        }
      `}</style>
    </motion.div>
  );
}
