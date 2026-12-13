/** biome-ignore-all lint/a11y/noAutofocus: opening the dialog intentionally focuses its input */
'use client';

import type { JSX, Ref } from 'react';
import { IconArrowUp, IconPlayerStopFilled } from '@tabler/icons-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AssistantOrb } from './AssistantOrb';
import { KEEP_OPEN_ATTR, type ComposerAction } from './assistantLayout';

export function AssistantBar({
  layoutId,
  morph = true,
  busy,
  action,
  onStop,
  sendLabel,
  stopLabel,
  value,
  onChange,
  onSubmit,
  placeholder,
  ref,
}: {
  layoutId: string;
  morph?: boolean;
  busy: boolean;
  action: ComposerAction;
  onStop: () => void;
  sendLabel: string;
  stopLabel: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  ref?: Ref<HTMLInputElement>;
}): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const hidden = { opacity: 0, scale: prefersReducedMotion ? 1 : 0.6 };

  return (
    <motion.form
      layoutId={morph ? layoutId : undefined}
      className="assistant-bar flex h-12 min-w-0 flex-1 items-center gap-3 ps-4 pe-1.5 md:h-11"
      {...{ [KEEP_OPEN_ATTR]: '' }}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <AssistantOrb busy={busy} />
      <input
        ref={ref}
        autoFocus
        enterKeyHint="send"
        aria-label={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 border-0 bg-transparent text-[17px] outline-none md:text-base"
      />
      <AnimatePresence>
        {action === 'send' && (
          <motion.button
            key="send"
            type="submit"
            aria-label={sendLabel}
            {...{ [KEEP_OPEN_ATTR]: '' }}
            initial={hidden}
            animate={{ opacity: 1, scale: 1 }}
            exit={hidden}
            transition={{ duration: 0.15 }}
            className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full md:h-8 md:w-8 after:absolute after:-inset-1.5 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ background: 'var(--accent-solid)', color: 'white', outlineColor: 'var(--accent-text)' }}
          >
            <IconArrowUp size={18} stroke={2.5} />
          </motion.button>
        )}
        {action === 'stop' && (
          <motion.button
            key="stop"
            type="button"
            onClick={onStop}
            aria-label={stopLabel}
            {...{ [KEEP_OPEN_ATTR]: '' }}
            initial={hidden}
            animate={{ opacity: 1, scale: 1 }}
            exit={hidden}
            transition={{ duration: 0.15 }}
            className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full md:h-8 md:w-8 after:absolute after:-inset-1.5 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ background: 'var(--accent-solid)', color: 'white', outlineColor: 'var(--accent-text)' }}
          >
            <IconPlayerStopFilled size={14} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.form>
  );
}
