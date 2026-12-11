import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, String(value));
    },
  };
}

// The decision is cached per page load (module state), so each test loads a fresh copy.
async function loadBoot() {
  vi.resetModules();
  return import('./boot');
}

const firstVisit = { pathname: '/', prefersReducedMotion: false };

describe('shouldPlayBoot', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
    vi.stubGlobal('sessionStorage', memoryStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('plays for a first visit to the desktop', async () => {
    const { shouldPlayBoot } = await loadBoot();
    expect(shouldPlayBoot(firstVisit)).toBe(true);
  });

  it('skips for deep links, so shared project links open straight away', async () => {
    const { shouldPlayBoot } = await loadBoot();
    expect(shouldPlayBoot({ pathname: '/projects/risk-lens', prefersReducedMotion: false })).toBe(false);
  });

  it('skips when the visitor asks for reduced motion', async () => {
    const { shouldPlayBoot } = await loadBoot();
    expect(shouldPlayBoot({ pathname: '/', prefersReducedMotion: true })).toBe(false);
  });

  it('skips once the intro has been seen', async () => {
    const { markBootSeen } = await loadBoot();
    markBootSeen();
    const { shouldPlayBoot } = await loadBoot();
    expect(shouldPlayBoot(firstVisit)).toBe(false);
  });

  it('skips on a later load in the same tab, even on the desktop', async () => {
    const first = await loadBoot();
    first.shouldPlayBoot({ pathname: '/about', prefersReducedMotion: false });
    const { shouldPlayBoot } = await loadBoot();
    expect(shouldPlayBoot(firstVisit)).toBe(false);
  });

  it('keeps one answer per page load, so remounts agree', async () => {
    const { shouldPlayBoot } = await loadBoot();
    expect(shouldPlayBoot(firstVisit)).toBe(true);
    expect(shouldPlayBoot(firstVisit)).toBe(true);
  });

  it('stops playing after the intro completes, so a remount does not restart it', async () => {
    const { shouldPlayBoot, markBootSeen } = await loadBoot();
    expect(shouldPlayBoot(firstVisit)).toBe(true);
    markBootSeen();
    expect(shouldPlayBoot(firstVisit)).toBe(false);
  });

  it('plays on replay, even with reduced motion, then lands on the desktop', async () => {
    const assign = vi.fn();
    vi.stubGlobal('window', { location: { assign } });
    vi.stubGlobal('document', { documentElement: { lang: 'fr' } });
    localStorage.setItem('hasSeenBoot', 'true');
    sessionStorage.setItem('bootDecided', 'true');

    const { replayIntro } = await loadBoot();
    replayIntro();
    expect(assign).toHaveBeenCalledWith('/fr');

    const { shouldPlayBoot } = await loadBoot();
    expect(shouldPlayBoot({ pathname: '/', prefersReducedMotion: true })).toBe(true);
  });
});
