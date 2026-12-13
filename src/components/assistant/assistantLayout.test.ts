import { describe, expect, it } from 'vitest';
import { isEmptySpace, shouldCloseOnClick } from './assistantLayout';

const fake = (keepOpen: boolean) => ({
  closest: (_selector: string) => (keepOpen ? {} : null),
});

describe('isEmptySpace', () => {
  it('ignores a missing target', () => {
    expect(isEmptySpace(null)).toBe(false);
  });

  it('recognizes empty space', () => {
    expect(isEmptySpace(fake(false))).toBe(true);
  });

  it('keeps marked content open', () => {
    expect(isEmptySpace(fake(true))).toBe(false);
  });
});

describe('shouldCloseOnClick', () => {
  it('closes when pointerdown and click both land on empty space', () => {
    expect(shouldCloseOnClick(fake(false), fake(false))).toBe(true);
  });

  it('stays open when a selection starts in marked content', () => {
    expect(shouldCloseOnClick(fake(true), fake(false))).toBe(false);
  });

  it('stays open when the click ends in marked content', () => {
    expect(shouldCloseOnClick(fake(false), fake(true))).toBe(false);
  });
});
