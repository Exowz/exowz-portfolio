'use client';

import { useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useIsMobile } from '@/components/hooks/useIsMobile';
import { parseActiveRoute } from '@/components/windows/activeRoute';
import { getProjectBySlug } from '@/data/projects';
import { shouldDismissDownward, shouldGoBackRightward } from './gestures';
import { consumeCameFromFolder } from './folderNavigation';
import { StatusBar } from './StatusBar';
import { ControlCenter } from './ControlCenter';
import { MobileNavBar } from './MobileNavBar';
import { ProjectsWindow } from '@/components/windows/ProjectsWindow';
import { AboutWindow } from '@/components/windows/AboutWindow';
import { ContactWindow } from '@/components/windows/ContactWindow';
import { PrinciplesWindow } from '@/components/windows/PrinciplesWindow';
import { ColophonWindow } from '@/components/windows/ColophonWindow';
import { SettingsWindow } from '@/components/windows/SettingsWindow';
import { CvWindow } from '@/components/windows/cv/CvWindow';

const ProjectDetailWindow = dynamic(() => import('@/components/windows/ProjectDetailWindow'), {
  ssr: false,
});

// Sheets slide up from the bottom and dismiss back down the same path. Critically
// damped (no bounce); a drag release hands its velocity to the exit spring, so
// there is no seam between the finger and the animation.
const SHEET_SPRING = { type: 'spring', bounce: 0, visualDuration: 0.35 } as const;
const SHEET_FADE = { duration: 0.2, ease: 'easeOut' } as const;

/**
 * Mobile-only full-screen iOS app sheet for route-backed apps.
 * Renders nothing on home, unknown routes, and confirmed desktop widths.
 */
export function MobileAppSheet() {
  const pathname = usePathname();
  const router = useRouter();
  const dragControls = useDragControls();
  const isMobile = useIsMobile();
  const tProjectsPage = useTranslations('pages.projects');
  const tAboutPage = useTranslations('pages.about');
  const tContactPage = useTranslations('pages.contact');
  const tPrinciples = useTranslations('principles');
  const tColophon = useTranslations('colophon');
  const tSettings = useTranslations('settings');
  const tCv = useTranslations('cv');
  const tProjects = useTranslations('projects');
  const [controlOpen, setControlOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  if (isMobile !== true) return null;

  const { id, isDetail, slug } = parseActiveRoute(pathname);

  // The Settings app already exposes everything Control Center does, so its status
  // bar stays non-interactive; every other app gets a tappable Control Center.
  const isSettings = id === 'settings';

  let title = '';
  let content: ReactNode = null;
  let onBack = () => router.push('/');

  if (id === 'about') {
    title = tAboutPage('title');
    content = <AboutWindow />;
  } else if (id === 'contact') {
    title = tContactPage('title');
    content = <ContactWindow />;
  } else if (id === 'principles') {
    title = tPrinciples('title');
    content = <PrinciplesWindow />;
  } else if (id === 'colophon') {
    title = tColophon('title');
    content = <ColophonWindow />;
  } else if (id === 'settings') {
    title = tSettings('title');
    content = <SettingsWindow />;
  } else if (id === 'cv') {
    title = tCv('title');
    content = <CvWindow />;
  } else if (isDetail && slug) {
    const project = getProjectBySlug(slug);
    title = project ? tProjects(`${project.key}.title`) : tProjectsPage('title');
    content = <ProjectDetailWindow slug={slug} hideBackLink />;
    onBack = () => {
      if (consumeCameFromFolder(slug)) router.back();
      else router.push('/projects');
    };
  } else {
    title = tProjectsPage('title');
    content = <ProjectsWindow />;
  }

  const startSheetDrag = (event: ReactPointerEvent) => {
    // The nav bar drags the sheet too (a bigger target than the grabber), but
    // its buttons keep their taps.
    if ((event.target as HTMLElement).closest('button')) return;
    dragControls.start(event);
  };

  // AnimatePresence stays mounted when no app is open, so closing plays the exit.
  return (
    <AnimatePresence>
      {id !== null && (
        <motion.div
          key="app-sheet"
          initial={reduceMotion ? { opacity: 0 } : { y: '100%' }}
          animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { y: '100%' }}
          transition={reduceMotion ? SHEET_FADE : SHEET_SPRING}
          drag={reduceMotion ? false : 'y'}
          dragControls={dragControls}
          dragListener={false}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.6 }}
          onDragEnd={(_, info) => {
            if (shouldDismissDownward(info.offset.y, info.velocity.y)) onBack();
          }}
          className="fixed inset-0 z-[60] flex flex-col bg-background md:hidden"
        >
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 0.6 }}
            onDragEnd={(_, info) => {
              if (shouldGoBackRightward(info.offset.x, info.velocity.x)) onBack();
            }}
            className="absolute inset-y-0 left-0 z-10 w-5 touch-none"
            aria-hidden="true"
          />
          <StatusBar
            onOpenControlCenter={isSettings ? undefined : () => setControlOpen(true)}
            controlCenterOpen={controlOpen}
          />
          <div className="shrink-0 touch-none" onPointerDown={startSheetDrag}>
            <div className="flex cursor-grab justify-center py-2">
              <div
                className="h-1 w-9 rounded-full"
                style={{ background: 'color-mix(in srgb, var(--foreground) 25%, transparent)' }}
                aria-hidden="true"
              />
            </div>
            {isDetail ? (
              <MobileNavBar title={title} back={{ label: tProjectsPage('title'), onBack }} />
            ) : (
              <MobileNavBar title={title} onClose={onBack} />
            )}
          </div>
          <div className="flex-1 overflow-y-auto">{content}</div>
          {!isSettings && <ControlCenter open={controlOpen} onClose={() => setControlOpen(false)} />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
