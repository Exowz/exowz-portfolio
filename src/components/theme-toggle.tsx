'use client';

import { motion } from 'motion/react';
import { IconSun, IconMoon } from '@tabler/icons-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

export function ThemeToggle() {
  // resolvedTheme, not theme: with the "system" default, theme is "system"
  // and would show the wrong icon (and toggle to the theme already showing).
  const { resolvedTheme, setTheme } = useTheme();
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

  const isDark = resolvedTheme === 'dark';

  return (
    <motion.button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="glass-control relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl p-0"
      aria-label={isDark ? t('switchToLight') : t('switchToDark')}
    >
      {isDark ? <IconMoon size={20} /> : <IconSun size={20} />}
    </motion.button>
  );
}
