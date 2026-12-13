import type { ChatStatus } from './useAssistant';

export const KEEP_OPEN_ATTR = 'data-assistant-keep-open';

export type GlowMode = 'idle' | 'busy';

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
