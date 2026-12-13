export const KEEP_OPEN_ATTR = 'data-assistant-keep-open';

export type ClosestTarget = { closest(selector: string): unknown } | null;

export function isEmptySpace(target: ClosestTarget): boolean {
  return target !== null && target.closest(`[${KEEP_OPEN_ATTR}]`) === null;
}

export function shouldCloseOnClick(downTarget: ClosestTarget, clickTarget: ClosestTarget): boolean {
  return isEmptySpace(downTarget) && isEmptySpace(clickTarget);
}
