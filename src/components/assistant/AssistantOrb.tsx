import type { JSX } from 'react';

export function AssistantOrb({ size = 'md', busy = false }: { size?: 'sm' | 'md'; busy?: boolean }): JSX.Element {
  return <span aria-hidden="true" className="assistant-orb" data-size={size} data-busy={busy ? '' : undefined} />;
}
