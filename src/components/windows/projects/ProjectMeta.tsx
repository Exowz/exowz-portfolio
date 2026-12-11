import type { CSSProperties } from 'react';

/** Monogram tile behind a project's initials, shared by the card and the detail page. */
export const ICON_GRADIENT =
  'linear-gradient(135deg, var(--accent-solid), color-mix(in srgb, var(--accent-solid) 70%, #0b2545))';

/**
 * Technology tags are labels, not actions, so they stay neutral: Glacier Blue
 * is kept for what you can act on (links, buttons, the selected filter, focus).
 */
export const tagStyle: CSSProperties = {
  background: 'color-mix(in srgb, var(--foreground) 5%, transparent)',
  border: '1px solid var(--card-border)',
  color: 'var(--text-secondary)',
};

interface FacetLabelProps {
  facets: string[];
  className?: string;
  style?: CSSProperties;
}

/**
 * Facets joined by a middle dot. Each facet is one inline block, so lines break
 * between facets ("AI / RAG · Data"), never inside one, without nowrap: a facet
 * longer than the line still wraps inside its own block.
 */
export function FacetLabel({ facets, className, style }: FacetLabelProps) {
  return (
    <p className={className} style={style}>
      {facets.map((facet, index) => (
        <span key={facet}>
          <span className="inline-block">
            {facet}
            {index < facets.length - 1 && <span aria-hidden>{' ·'}</span>}
          </span>{' '}
        </span>
      ))}
    </p>
  );
}
