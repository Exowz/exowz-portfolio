'use client';

import { useTranslations } from 'next-intl';
import type { CvFacet } from '@/data/projects';

export const FACETS: CvFacet[] = ['data-eng', 'ml', 'ai-rag', 'finance', 'web', 'sovereignty'];

export function FacetFilter({ active, onChange }: { active: CvFacet | null; onChange: (f: CvFacet | null) => void }) {
  const t = useTranslations('cv.facets');

  const item = (key: string, value: CvFacet | null, label: string) => {
    const on = active === value;
    return (
      <button
        key={key}
        type="button"
        onClick={() => onChange(value)}
        aria-pressed={on}
        className="inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium transition-colors md:min-h-0 md:px-3 md:py-1.5 md:text-xs"
        style={{
          color: on ? 'white' : 'var(--text-secondary)',
          background: on ? 'var(--accent-solid)' : 'color-mix(in srgb, var(--foreground) 4%, transparent)',
          border: `1px solid ${on ? 'transparent' : 'var(--border)'}`,
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      {item('all', null, t('all'))}
      {FACETS.map((f) => item(f, f, t(f)))}
    </div>
  );
}
