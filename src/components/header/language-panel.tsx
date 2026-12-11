'use client';

import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import { IconCheck } from '@tabler/icons-react';
import { perspective } from './language-animations';
import type { Locale, LanguageOption } from './language-types';

interface LanguagePanelProps {
  languages: Record<string, LanguageOption>;
  currentLang: string;
  onLanguageClick: () => void;
}

export default function LanguagePanel({ languages, currentLang, onLanguageClick }: LanguagePanelProps) {
  const t = useTranslations('settings');
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (newLocale: Locale) => {
    // Close menu first
    onLanguageClick();

    // Then switch locale using router
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <div className="relative flex h-full w-full flex-col px-5 pb-5 pt-16">
      {/* Background elements - theme aware */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/6 right-1/6 h-24 w-24 animate-pulse rounded-full bg-accent/10 blur-xl dark:bg-accent/6" />
        <div
          className="absolute bottom-1/4 left-1/4 h-20 w-20 animate-pulse rounded-full bg-(--cool-gray-dark)/8 blur-lg dark:bg-(--cool-gray-dark)/4"
          style={{ animationDelay: '700ms' }}
        />
        <div
          className="absolute top-2/3 right-1/3 h-28 w-28 animate-pulse rounded-full bg-linear-to-r from-accent/5 to-(--cool-gray-dark)/3 blur-2xl dark:from-accent/3 dark:to-(--cool-gray-dark)/2"
          style={{ animationDelay: '300ms' }}
        />
      </div>

      {/* Language Selection Header */}
      <div className="relative z-10 mb-4 text-center">
        <h3 className={`text-sm font-semibold opacity-80 ${'text-foreground'}`}>
          {t('chooseLanguage')}
        </h3>
      </div>

      {/* Main Language List */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-1 py-1 [scrollbar-width:thin]">
        {Object.entries(languages).map(([locale, language], i) => {
          const isActive = locale === currentLang;

          return (
            <div key={`lang_${i}`} className="group relative overflow-visible" style={{ perspective: '1200px' }}>
              {/* Accent line - theme aware */}
              <div
                className="absolute -left-6 top-1/2 h-0 w-0.5 -translate-y-1/2 transform rounded-full bg-linear-to-b from-accent to-(--cool-gray-dark) opacity-0 transition-all duration-500 group-hover:h-10 group-hover:opacity-50"
              />

              <motion.div
                custom={i}
                variants={perspective}
                initial="initial"
                animate="enter"
                exit="exit"
                style={{
                  transformStyle: 'preserve-3d',
                }}
              >
                <button type="button"
                  onClick={() => switchLocale(language.locale)}
                  className={`
                    grid grid-cols-[36px_minmax(0,1fr)_24px] items-center gap-3
                    min-h-16 w-full rounded-xl border px-4 py-3 text-left backdrop-blur-md
                    font-medium transition-all duration-500 hover:scale-[1.01]
                    [text-shadow:0_1px_3px_rgba(0,0,0,0.1)] dark:[text-shadow:0_2px_8px_rgba(0,0,0,0.4)]
                    ${isActive
                      ? 'text-accent-text bg-accent/10 border-accent/25 dark:bg-accent/15 dark:border-accent/30'
                      : 'text-foreground hover:text-accent-text border-transparent hover:border-accent/15 hover:bg-accent/8 dark:hover:border-accent/20 dark:hover:bg-accent/10'
                    }
                  `}
                >
                  {/* Flag Column - Fixed Width */}
                  <div className="flex items-center justify-center">
                    <span className="text-xl">{language.flag}</span>
                  </div>

                  {/* Text Column - Flexible */}
                  <div className="flex min-w-0 flex-col justify-center overflow-visible">
                    <div className="break-words text-[15px] font-semibold leading-[1.35]" dir="auto">
                      {language.name}
                    </div>
                    <div className="break-words text-xs leading-[1.35] opacity-70" dir="auto">
                      {language.region}
                    </div>
                  </div>

                  {/* Check Icon Column - Fixed Width */}
                  <div className="flex justify-center items-center">
                    {isActive && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.2, delay: 0.1 }}
                      >
                        <IconCheck className="h-4 w-4 text-accent-text" />
                      </motion.div>
                    )}
                  </div>
                </button>
              </motion.div>

              {/* Right accent line */}
              <div
                className="absolute -right-6 top-1/2 h-0 w-0.5 -translate-y-1/2 transform rounded-full bg-linear-to-t from-accent to-(--cool-gray-dark) opacity-0 transition-all delay-100 duration-500 group-hover:h-10 group-hover:opacity-50"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
