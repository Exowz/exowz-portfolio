'use client';

import { IconWorld } from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import type { LanguageButtonProps } from './language-types';

export default function LanguageButtonMobile({ isActive, toggleMenu }: LanguageButtonProps) {
  const [mounted, setMounted] = useState(false);
  const t = useTranslations('settings');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-12 h-12 rounded-2xl bg-white/5 backdrop-blur-md animate-pulse" />
    );
  }

  return (
    <button type="button"
      onClick={toggleMenu}
      className="glass-control relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl active:scale-95"
      aria-expanded={isActive}
      aria-label={t('language')}
    >
      {/* Glow effect when active */}
      {isActive && (
        <div
          className="absolute inset-0 rounded-2xl blur-lg scale-150 opacity-100 transition-opacity duration-300"
          style={{ background: 'var(--accent-glow)', pointerEvents: 'none' }}
        />
      )}

      {/* Globe icon only */}
      <IconWorld
        size={20}
        className={'text-foreground'}
      />
    </button>
  );
}
