'use client';

import { useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  IconBook2,
  IconFileText,
  IconFolder,
  IconMail,
  IconMaximize,
  IconMinimize,
  IconMinus,
  IconScale,
  IconSettings,
  IconUser,
  IconX,
} from '@tabler/icons-react';
import { useRouter } from '@/i18n/routing';
import { useIsMobile } from '@/components/hooks/useIsMobile';
import { parseActiveRoute } from '@/components/windows/activeRoute';
import { getProjectBySlug } from '@/data/projects';
import { shouldDismissDownward, shouldGoBackRightward } from '@/components/mobile/gestures';
import { consumeCameFromFolder } from '@/components/mobile/folderNavigation';
import { StatusBar } from '@/components/mobile/StatusBar';
import { ControlCenter } from '@/components/mobile/ControlCenter';
import { MobileNavBar } from '@/components/mobile/MobileNavBar';
import { ProjectsWindow } from '@/components/windows/ProjectsWindow';
import ProjectDetailWindow from '@/components/windows/ProjectDetailWindow';
import { AboutWindow } from '@/components/windows/AboutWindow';
import { ContactWindow } from '@/components/windows/ContactWindow';
import { PrinciplesWindow } from '@/components/windows/PrinciplesWindow';
import { ColophonWindow } from '@/components/windows/ColophonWindow';
import { SettingsWindow } from '@/components/windows/SettingsWindow';
import { CvWindow } from '@/components/windows/cv/CvWindow';

// Phones: sheets slide up and dismiss back down the same path, on a critically
// damped spring; a drag release hands its velocity to the exit spring.
const SHEET_SPRING = { type: 'spring', bounce: 0, visualDuration: 0.35 } as const;
// md and up: windows rise in on the house curve; exits run faster than entries
// so switching windows (AnimatePresence "wait") never holds the next one back.
const WINDOW_EASE = [0.16, 1, 0.3, 1] as const;
const FADE = { duration: 0.2, ease: 'easeOut' } as const;

const WINDOW_REST = { opacity: 1, scale: 1, y: 0 };

interface AppView {
  id: string;
  title: string;
  icon: ReactNode;
  content: ReactNode;
  isDetail: boolean;
  /** Leave the app: back to the desktop or springboard. */
  onClose: () => void;
  /** Go up a level: a project page returns to Projects; elsewhere it closes. */
  onBack: () => void;
}

/** The app for the current route: title, icon, content and the way out. */
function useAppView(): AppView | null {
  const pathname = usePathname();
  const router = useRouter();
  const tProjectsPage = useTranslations('pages.projects');
  const tAbout = useTranslations('pages.about');
  const tContact = useTranslations('pages.contact');
  const tPrinciples = useTranslations('principles');
  const tColophon = useTranslations('colophon');
  const tSettings = useTranslations('settings');
  const tCv = useTranslations('cv');
  const tProjects = useTranslations('projects');

  const { id, isDetail, slug } = parseActiveRoute(pathname);
  if (id === null) return null;

  const close = () => router.push('/');
  const app = { isDetail, onClose: close, onBack: close };

  switch (id) {
    case 'about':
      return { id, title: tAbout('title'), icon: <IconUser className="h-full w-full" />, content: <AboutWindow />, ...app };
    case 'contact':
      return { id, title: tContact('title'), icon: <IconMail className="h-full w-full" />, content: <ContactWindow />, ...app };
    case 'principles':
      return { id, title: tPrinciples('title'), icon: <IconScale className="h-full w-full" />, content: <PrinciplesWindow />, ...app };
    case 'colophon':
      return { id, title: tColophon('title'), icon: <IconBook2 className="h-full w-full" />, content: <ColophonWindow />, ...app };
    case 'settings':
      return { id, title: tSettings('title'), icon: <IconSettings className="h-full w-full" />, content: <SettingsWindow />, ...app };
    case 'cv':
      return { id, title: tCv('title'), icon: <IconFileText className="h-full w-full" />, content: <CvWindow />, ...app };
    case 'projects': {
      const project = isDetail && slug ? getProjectBySlug(slug) : undefined;
      if (isDetail && slug) {
        return {
          id,
          // The title bar names the project, so it says where you are.
          title: project ? tProjects(`${project.key}.title`) : tProjectsPage('title'),
          icon: <IconFolder className="h-full w-full" />,
          content: <ProjectDetailWindow slug={slug} />,
          isDetail,
          onClose: close,
          onBack: () => {
            if (consumeCameFromFolder(slug)) router.back();
            else router.push('/projects');
          },
        };
      }
      return { id, title: tProjectsPage('title'), icon: <IconFolder className="h-full w-full" />, content: <ProjectsWindow />, ...app };
    }
  }
}

/**
 * One frame for every route app: a full-screen iOS sheet on phones, a macOS
 * window between the header and the dock from `md` up. CSS (`.app-frame` in
 * globals.css) picks the shape and each chrome set is shown at its own
 * breakpoint, so the server renders the real content before any JavaScript
 * runs, and hydration never swaps one layout for another.
 */
export function AppFrame() {
  const view = useAppView();
  // Measured here, in the persistent parent, so a window or sheet opened later
  // already knows its shape on its first render (a fresh hook would start at
  // null and begin the desktop entrance on a phone).
  const isMobile = useIsMobile();

  // initial={false}: whatever the server rendered is already on screen, so the
  // first frame appears without an entrance; later navigations animate.
  return (
    <AnimatePresence mode="wait" initial={false}>
      {view && <AppFrameSurface key={view.id} view={view} isMobile={isMobile} />}
    </AnimatePresence>
  );
}

function AppFrameSurface({ view, isMobile }: { view: AppView; isMobile: boolean | null }) {
  const reduceMotion = useReducedMotion();
  const dragControls = useDragControls();
  const tCommon = useTranslations('common');
  const tProjectsPage = useTranslations('pages.projects');
  const [controlOpen, setControlOpen] = useState(false);
  const [maximized, setMaximized] = useState(false);

  // The Settings app already exposes everything Control Center does.
  const isSettings = view.id === 'settings';

  const motionProps = (() => {
    if (reduceMotion) {
      return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: FADE };
    }
    if (isMobile) {
      // Rest state names every property the desktop entrance uses, so nothing is
      // left half-animated if the layout changes while the frame is open.
      return { initial: { y: '100%' }, animate: { ...WINDOW_REST, y: 0 }, exit: { y: '100%' }, transition: SHEET_SPRING };
    }
    // Desktop, and the server render (isMobile is unknown until mount).
    return {
      initial: { opacity: 0, scale: 0.95, y: 20 },
      animate: WINDOW_REST,
      exit: { opacity: 0, scale: 0.97, y: 10, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] as const } },
      transition: { duration: 0.3, ease: WINDOW_EASE },
    };
  })();

  const startSheetDrag = (event: ReactPointerEvent) => {
    // The nav bar drags the sheet too (a bigger target than the grabber), but
    // its buttons keep their taps.
    if ((event.target as HTMLElement).closest('button')) return;
    dragControls.start(event);
  };

  const trafficLight =
    "group relative flex h-3 w-3 items-center justify-center rounded-full transition-transform duration-300 hover:scale-110 before:absolute before:-inset-1 before:content-['']";

  return (
    <motion.div
      {...motionProps}
      drag={isMobile && !reduceMotion ? 'y' : false}
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.6 }}
      onDragEnd={(_, info) => {
        if (shouldDismissDownward(info.offset.y, info.velocity.y)) view.onBack();
      }}
      className="app-frame"
      data-maximized={maximized}
    >
      {/* Phone chrome: status bar, grabber and nav bar, edge swipe back. */}
      <motion.div
        drag={isMobile ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 0.6 }}
        onDragEnd={(_, info) => {
          if (shouldGoBackRightward(info.offset.x, info.velocity.x)) view.onBack();
        }}
        className="absolute inset-y-0 left-0 z-10 w-5 touch-none md:hidden"
        aria-hidden="true"
      />
      <div className="shrink-0 md:hidden">
        <StatusBar
          onOpenControlCenter={isSettings ? undefined : () => setControlOpen(true)}
          controlCenterOpen={controlOpen}
        />
        <div className="touch-none" onPointerDown={startSheetDrag}>
          <div className="flex cursor-grab justify-center py-2">
            <div
              className="h-1 w-9 rounded-full"
              style={{ background: 'color-mix(in srgb, var(--foreground) 25%, transparent)' }}
              aria-hidden="true"
            />
          </div>
          {view.isDetail ? (
            <MobileNavBar title={view.title} back={{ label: tProjectsPage('title'), onBack: view.onBack }} />
          ) : (
            <MobileNavBar title={view.title} onClose={view.onClose} />
          )}
        </div>
      </div>

      {/* Desktop chrome: a glass title bar with traffic lights. */}
      <div
        className="relative hidden shrink-0 items-center justify-between border-b px-4 py-3 md:flex"
        style={{ background: 'var(--window-titlebar-bg)', borderColor: 'var(--window-border)' }}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={view.onClose}
            className={trafficLight}
            style={{ background: 'var(--window-close-btn)' }}
            aria-label={tCommon('close')}
          >
            <IconX className="h-2 w-2 opacity-0 transition-opacity group-hover:opacity-100" style={{ color: 'var(--window-btn-icon)' }} />
          </button>
          <button
            type="button"
            onClick={view.onClose}
            className={trafficLight}
            style={{ background: 'var(--window-minimize-btn)' }}
            aria-label={tCommon('minimize')}
          >
            <IconMinus className="h-2 w-2 opacity-0 transition-opacity group-hover:opacity-100" style={{ color: 'var(--window-btn-icon)' }} />
          </button>
          <button
            type="button"
            onClick={() => setMaximized((value) => !value)}
            className={trafficLight}
            style={{ background: 'var(--window-maximize-btn)' }}
            aria-label={tCommon('maximize')}
            aria-pressed={maximized}
          >
            {maximized ? (
              <IconMinimize className="h-2 w-2 opacity-0 transition-opacity group-hover:opacity-100" style={{ color: 'var(--window-btn-icon)' }} />
            ) : (
              <IconMaximize className="h-2 w-2 opacity-0 transition-opacity group-hover:opacity-100" style={{ color: 'var(--window-btn-icon)' }} />
            )}
          </button>
        </div>
        <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2">
          <div className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} aria-hidden>
            {view.icon}
          </div>
          <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
            {view.title}
          </span>
        </div>
        <div className="w-[52px]" />
      </div>

      <div className="app-frame-body custom-scrollbar">{view.content}</div>

      {!isSettings && <ControlCenter open={controlOpen} onClose={() => setControlOpen(false)} />}
    </motion.div>
  );
}
