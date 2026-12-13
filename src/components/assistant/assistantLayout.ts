import type { ChatStatus } from './useAssistant';

export const KEEP_OPEN_ATTR = 'data-assistant-keep-open';

export type GlowMode = 'idle' | 'busy';
export type ComposerAction = 'none' | 'send' | 'stop';

export function composerAction(draft: string, status: ChatStatus): ComposerAction {
  if (status === 'streaming') return 'stop';
  return draft.trim() ? 'send' : 'none';
}

export const GLOW_SPEED = { idle: 30, busy: 110, rush: 240 } as const;
export const GLOW_RUSH_MS = 600;

export function glowOpacity(mode: GlowMode): number {
  return mode === 'busy' ? 1 : 0.8;
}

export function glowMode(status: ChatStatus): GlowMode {
  return status === 'streaming' ? 'busy' : 'idle';
}

export function keyboardInset(layoutHeight: number, viewport: { height: number; offsetTop: number } | null): number {
  return viewport === null ? 0 : Math.max(0, Math.round(layoutHeight - viewport.height - viewport.offsetTop));
}

export function assistantLayoutId(variant: 'desktop' | 'mobile'): string {
  return `assistant-bar-${variant}`;
}

export type ClosestTarget = { closest(selector: string): unknown } | null;

export function isEmptySpace(target: ClosestTarget): boolean {
  return target !== null && target.closest(`[${KEEP_OPEN_ATTR}]`) === null;
}

export function shouldCloseOnClick(downTarget: ClosestTarget, clickTarget: ClosestTarget): boolean {
  return isEmptySpace(downTarget) && isEmptySpace(clickTarget);
}
