'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import Language from './Language';
import { useClock } from '@/components/hooks/useClock';
import { SettingsMenu } from './SettingsMenu';

export function Header() {
  const locale = useLocale();
  const time = useClock(locale);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="hidden md:block">
      {/* Language Switcher - Fixed Position */}
      <Language />

      <header className="fixed top-0 left-0 right-0 z-50 pt-4 px-4 pointer-events-none">
        <div className="w-full flex items-center justify-between">
          {/* Spacer for left side to maintain center alignment */}
          <div className="flex-shrink-0 w-[100px]"></div>

          {/* Live Clock - Absolute Center with Glassmorphism */}
          <div className="absolute left-1/2 -translate-x-1/2 pointer-events-auto">
          <div className="glass-control flex h-12 w-[140px] items-center justify-center rounded-2xl">
            <time
              className={`text-base font-mono font-medium tracking-wider ${
                'text-foreground'
              }`}
            >
              {time}
            </time>
          </div>
        </div>

        {/* Settings Menu - Far Right */}
        <div className="flex-shrink-0 pointer-events-auto">
          <SettingsMenu />
        </div>
      </div>
    </header>
    </div>
  );
}
