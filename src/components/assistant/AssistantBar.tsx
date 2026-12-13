/** biome-ignore-all lint/a11y/noAutofocus: opening the dialog intentionally focuses its input */
'use client';

import type { JSX, Ref } from 'react';
import { motion } from 'motion/react';
import { AssistantOrb } from './AssistantOrb';
import { KEEP_OPEN_ATTR } from './assistantLayout';

export function AssistantBar({
  layoutId,
  morph = true,
  busy,
  value,
  onChange,
  onSubmit,
  placeholder,
  ref,
}: {
  layoutId: string;
  morph?: boolean;
  busy: boolean;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  ref?: Ref<HTMLInputElement>;
}): JSX.Element {
  return (
    <motion.form
      layoutId={morph ? layoutId : undefined}
      className="assistant-bar flex h-12 items-center gap-3 px-4 md:h-11"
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
    </motion.form>
  );
}
