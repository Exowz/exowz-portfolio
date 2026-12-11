'use client';

import { AnimatePresence, motion } from 'motion/react';
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconCommand,
  IconExternalLink,
  IconRefresh,
  IconSettings,
  IconAdjustmentsHorizontal,
} from '@tabler/icons-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { Link } from '@/i18n/routing';
import { DesktopMorphingMenu } from './DesktopMorphingMenu';
import { ThemeToggle } from '@/components/theme-toggle';
import { useCommandPalette } from '@/components/command/CommandPaletteProvider';
import { languageOptions } from './language-types';
import { replayIntro } from '@/lib/boot';

function SettingsButton({
  isOpen,
  toggle,
  label,
  closeLabel,
}: {
  isOpen: boolean;
  toggle: () => void;
  label: string;
  closeLabel: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={toggle}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="glass-control relative flex h-12 w-[100px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl"
      aria-label={label}
      aria-expanded={isOpen}
    >
      {isOpen && (
        <div
          className="pointer-events-none absolute inset-0 scale-150 rounded-2xl opacity-100 blur-lg transition-opacity duration-700"
          style={{ background: 'var(--accent-glow)' }}
        />
      )}
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {!isOpen ? (
            <motion.div
              key="closed"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-0 flex items-center justify-center gap-2"
            >
              <IconAdjustmentsHorizontal size={18} />
              <span className="text-sm font-medium">{label}</span>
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
              <span className="text-base font-medium tracking-wide">{closeLabel}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.button>
  );
}

export function SettingsMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations('settings');
  const tCommon = useTranslations('common');
  const commandPalette = useCommandPalette();

  const openSettings = (close: () => void) => {
    close();
    router.push('/settings');
  };

  return (
    <DesktopMorphingMenu
      align="right"
      panelWidth={360}
      panelHeight={520}
      renderButton={({ isOpen, toggle }) => (
        <SettingsButton isOpen={isOpen} toggle={toggle} label={t('title')} closeLabel={tCommon('close')} />
      )}
    >
      {({ close }) => (
        <div className="relative flex h-full flex-col overflow-hidden px-5 pb-5 pt-16">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute right-6 top-8 h-28 w-28 rounded-full bg-accent/10 blur-2xl" />
            <div className="absolute bottom-6 left-8 h-24 w-24 rounded-full bg-(--cool-gray-dark)/8 blur-xl" />
          </div>

          <div className="relative grid gap-3">
            <div className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-2xl border px-4 py-3" style={{ borderColor: 'var(--window-border)' }}>
              <div className="min-w-0">
                <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
                  {t('theme')}
                </p>
                <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {t('appearance')}
                </p>
              </div>
              <div className="scale-90">
                <ThemeToggle />
              </div>
            </div>

            <div className="rounded-2xl border px-4 py-3" style={{ borderColor: 'var(--window-border)' }}>
              <p className="mb-2 text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
                {t('language')}
              </p>
              <div className="grid grid-cols-6 gap-1.5">
                {languageOptions.map((language) => (
                  <button
                    key={language.locale}
                    type="button"
                    onClick={() => router.replace(pathname, { locale: language.locale })}
                    aria-label={language.name}
                    aria-pressed={locale === language.locale}
                    className="flex h-9 items-center justify-center rounded-xl text-base"
                    style={{
                      border: locale === language.locale ? '1px solid var(--accent-text)' : '1px solid var(--window-border)',
                      background: locale === language.locale ? 'color-mix(in srgb, var(--accent-text) 12%, transparent)' : 'transparent',
                    }}
                  >
                    {language.flag}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openSettings(close)}
              className="flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm"
              style={{ color: 'var(--foreground)', borderColor: 'var(--window-border)' }}
            >
              <span className="flex items-center gap-3">
                <IconSettings className="h-4 w-4" style={{ color: 'var(--accent-text)' }} />
                <span>{t('openSettings')}</span>
              </span>
              <IconExternalLink className="h-3.5 w-3.5 opacity-60" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={replayIntro}
                className="flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs"
                style={{ color: 'var(--foreground)', borderColor: 'var(--window-border)' }}
              >
                <IconRefresh className="h-4 w-4" />
                <span>{t('replayIntro')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  close();
                  commandPalette.open();
                }}
                className="flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs opacity-60"
                style={{ color: 'var(--foreground)', borderColor: 'var(--window-border)' }}
              >
                <IconCommand className="h-4 w-4" />
                <span>{t('commandPalette')}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Link
                href="/cv"
                onClick={() => close()}
                className="flex items-center justify-center rounded-xl border px-2 py-2 text-[11px]"
                style={{ color: 'var(--foreground)', borderColor: 'var(--window-border)' }}
              >
                <IconExternalLink className="mr-1 h-3.5 w-3.5" />
                CV
              </Link>
              <a
                href="https://github.com/exowz"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center rounded-xl border px-2 py-2 text-[11px]"
                style={{ color: 'var(--foreground)', borderColor: 'var(--window-border)' }}
              >
                <IconBrandGithub className="mr-1 h-3.5 w-3.5" />
                GitHub
              </a>
              <a
                href="https://linkedin.com/in/mke-kapoor"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center rounded-xl border px-2 py-2 text-[11px]"
                style={{ color: 'var(--foreground)', borderColor: 'var(--window-border)' }}
              >
                <IconBrandLinkedin className="mr-1 h-3.5 w-3.5" />
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      )}
    </DesktopMorphingMenu>
  );
}
