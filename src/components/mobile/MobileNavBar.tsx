'use client';

import { IconChevronLeft } from '@tabler/icons-react';
import { useTranslations } from 'next-intl';

interface MobileNavBarProps {
  title: string;
  /** A page inside an app (a project): a back button labelled with the parent. */
  back?: { label: string; onBack: () => void };
  /** The top level of an app: a Close button that dismisses the sheet. */
  onClose?: () => void;
}

/**
 * iOS-style nav bar for an app sheet. The top level of an app is a sheet, so it
 * gets the grabber (in the sheet) plus a Close button; a page pushed inside an
 * app gets "‹ Parent" instead, so each screen offers one way out that says
 * where it goes. Both controls have 44px hit areas.
 */
export function MobileNavBar({ title, back, onClose }: MobileNavBarProps) {
  const t = useTranslations('common');

  return (
    <div
      className="grid min-h-11 grid-cols-[1fr_auto_1fr] items-center border-b px-1"
      style={{ borderColor: 'var(--window-border)' }}
    >
      <div className="flex min-w-0 justify-start">
        {back && (
          <button
            type="button"
            onClick={back.onBack}
            className="flex h-11 min-w-11 max-w-full items-center gap-0.5 rounded-full pr-2 text-base active:opacity-60"
            style={{ color: 'var(--accent-text)' }}
          >
            <IconChevronLeft className="h-6 w-6 shrink-0" aria-hidden />
            <span className="truncate">{back.label}</span>
          </button>
        )}
      </div>
      <span
        className="max-w-[50vw] truncate px-2 text-center text-base font-semibold"
        style={{ color: 'var(--foreground)' }}
      >
        {title}
      </span>
      <div className="flex min-w-0 justify-end">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-base font-semibold active:opacity-60"
            style={{ color: 'var(--accent-text)' }}
          >
            {t('close')}
          </button>
        )}
      </div>
    </div>
  );
}
