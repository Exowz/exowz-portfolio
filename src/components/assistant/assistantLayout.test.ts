import { describe, expect, it } from 'vitest';
import { GLOW_RUSH_MS, GLOW_SPEED, assistantLayoutId, composerAction, glowMode, glowOpacity, isEmptySpace, keyboardInset, shouldCloseOnClick } from './assistantLayout';
import type { ChatStatus } from './useAssistant';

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

describe('glowMode', () => {
  it('is busy while streaming', () => {
    expect(glowMode('streaming')).toBe('busy');
  });

  it.each<ChatStatus>(['idle', 'error', 'rate_limited', 'unavailable'])('is idle for %s', (status) => {
    expect(glowMode(status)).toBe('idle');
  });
});

describe('composerAction', () => {
  it('shows nothing for an empty or blank draft when idle', () => {
    expect(composerAction('', 'idle')).toBe('none');
    expect(composerAction('   ', 'idle')).toBe('none');
  });
  it('offers send for text when not streaming', () => {
    expect(composerAction('hi', 'idle')).toBe('send');
    expect(composerAction('hi', 'error')).toBe('send');
  });
  it('offers stop while streaming, whatever the draft', () => {
    expect(composerAction('', 'streaming')).toBe('stop');
    expect(composerAction('hi', 'streaming')).toBe('stop');
  });
});

describe('glow numbers', () => {
  it('is calmer when idle than when busy', () => {
    expect(glowOpacity('idle')).toBe(0.8);
    expect(glowOpacity('busy')).toBe(1);
  });

  it('rushes faster than it settles, and settles faster than idle', () => {
    expect(GLOW_SPEED).toEqual({ idle: 30, busy: 110, rush: 240 });
    expect(GLOW_RUSH_MS).toBe(600);
  });
});

describe('keyboardInset', () => {
  it('returns zero without a visual viewport', () => {
    expect(keyboardInset(844, null)).toBe(0);
  });

  it('returns zero when the viewport fills the layout', () => {
    expect(keyboardInset(844, { height: 844, offsetTop: 0 })).toBe(0);
  });

  it('tracks a short phone keyboard', () => {
    expect(keyboardInset(667, { height: 407, offsetTop: 0 })).toBe(260);
  });

  it('accounts for the viewport offset', () => {
    expect(keyboardInset(844, { height: 500, offsetTop: 40 })).toBe(304);
  });

  it('never returns a negative inset', () => {
    expect(keyboardInset(844, { height: 900, offsetTop: 0 })).toBe(0);
  });
});

describe('assistantLayoutId', () => {
  it('names the desktop bar layout', () => {
    expect(assistantLayoutId('desktop')).toBe('assistant-bar-desktop');
  });
});
