'use client';

import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import LanguageButtonMobile from './language-button-mobile';
import { IconCheck } from '@tabler/icons-react';
import { type Locale, languages } from './language-types';

export default function LanguageMenuMobile() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Ensure current language exists in languages object
  const currentLang: Locale = languages[locale as Locale] ? (locale as Locale) : 'en-GB';

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const toggleActive = () => {
    setIsActive(!isActive);
  };

  const switchLocale = (newLocale: string) => {
    setIsActive(false);
    router.replace(pathname, { locale: newLocale });
  };

  // Close menu on route change
  useEffect(() => {
    setIsActive(false);
  }, [pathname]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) && isActive) {
        setIsActive(false);
      }
    };

    if (isActive) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isActive]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isActive) {
        setIsActive(false);
      }
    };

    if (isActive) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isActive]);

  if (!isMounted) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Button */}
      <LanguageButtonMobile
        isActive={isActive}
        toggleMenu={toggleActive}
        currentLocale={currentLang}
      />

      {/* Simple dropdown menu */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute left-0 top-14 max-h-[min(70vh,32rem)] w-64 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-black/8 bg-background/95 shadow-[0_8px_32px_rgba(0,0,0,0.15)] backdrop-blur-[20px] dark:border-white/12 dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
          >
            {Object.entries(languages).map(([key, language]) => {
              const isActive = currentLang === key;
              return (
                <button type="button"
                  key={key}
                  onClick={() => switchLocale(language.locale)}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 transition-colors ${
                    isActive
                      ? 'bg-accent/10 text-accent-text dark:bg-accent/15'
                      : 'text-foreground hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <span className="text-lg">{language.flag}</span>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-semibold">{language.name}</div>
                    <div className="text-xs opacity-70">{language.region}</div>
                  </div>
                  {isActive && (
                    <IconCheck className="h-4 w-4 text-accent-text" />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
