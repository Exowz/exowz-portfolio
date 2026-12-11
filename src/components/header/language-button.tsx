'use client';

import { motion, AnimatePresence } from 'motion/react';
import { IconWorld } from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import type { LanguageButtonProps } from './language-types';

export default function LanguageButton({ isActive, toggleMenu, currentLocale }: LanguageButtonProps) {
  const [mounted, setMounted] = useState(false);
  const tCommon = useTranslations('common');
  const tSettings = useTranslations('settings');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-12 md:w-[100px] h-12 rounded-2xl bg-white/5 backdrop-blur-md animate-pulse" />
    );
  }

  const displayLocale = currentLocale.split('-')[0].toUpperCase();

  return (
    <motion.button
      type="button"
      onClick={toggleMenu}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="glass-control relative flex h-12 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-2xl p-0 md:w-[100px]"
      aria-expanded={isActive}
      aria-label={isActive ? undefined : `${tSettings('language')}: ${displayLocale}`}
    >
      {/* Glow effect */}
      {isActive && (
        <div
          className="absolute inset-0 rounded-2xl blur-lg scale-150 opacity-100 transition-opacity duration-700"
          style={{ background: 'var(--accent-glow)', pointerEvents: 'none' }}
        />
      )}

      {/* Content with AnimatePresence */}
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {!isActive ? (
            <motion.div
              key="closed"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-0 flex items-center justify-center gap-2"
            >
              <IconWorld
                size={18}
                className={'text-foreground'}
              />
              <span
                className={`hidden md:inline text-base font-medium uppercase tracking-wide ${
                  'text-foreground'
                }`}
              >
                {displayLocale}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <span
                className={`text-base font-medium tracking-wide ${
                  'text-foreground'
                }`}
              >
                {tCommon('close')}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.button>
  );
}
