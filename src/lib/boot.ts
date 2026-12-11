/**
 * When the boot intro plays.
 *
 * The intro greets people who open the site itself. Anyone who follows a link
 * to a project, the CV or another page goes straight to it, and people who ask
 * for reduced motion skip it too. "Replay intro" always plays it, from the
 * desktop, because that is an explicit request.
 */

const SEEN_KEY = 'hasSeenBoot';
const REPLAY_KEY = 'replayBoot';
// Set once the tab is inside the site, so a remount of the locale layout
// (switching language, for example) never starts the intro mid-visit.
const IN_SITE_KEY = 'bootDecided';

interface BootContext {
  /** Locale-free pathname, as returned by next-intl's usePathname. */
  pathname: string;
  prefersReducedMotion: boolean;
}

function decide({ pathname, prefersReducedMotion }: BootContext): boolean {
  if (sessionStorage.getItem(REPLAY_KEY) === 'true') {
    sessionStorage.removeItem(REPLAY_KEY);
    return true;
  }
  if (sessionStorage.getItem(IN_SITE_KEY) === 'true') return false;
  if (pathname !== '/') return false;
  if (prefersReducedMotion) return false;
  return localStorage.getItem(SEEN_KEY) !== 'true';
}

// Decided once per page load, so remounts and Strict Mode's double effects agree.
let decision: boolean | undefined;

export function shouldPlayBoot(context: BootContext): boolean {
  if (decision === undefined) {
    decision = decide(context);
    sessionStorage.setItem(IN_SITE_KEY, 'true');
  }
  return decision;
}

export function markBootSeen(): void {
  localStorage.setItem(SEEN_KEY, 'true');
  decision = false;
}

/** Plays the intro again, then lands on the desktop of the current locale. */
export function replayIntro(): void {
  localStorage.removeItem(SEEN_KEY);
  sessionStorage.setItem(REPLAY_KEY, 'true');
  window.location.assign(`/${document.documentElement.lang}`);
}
