'use client';

import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { IconSparkles, IconX } from '@tabler/icons-react';
import { useTranslations } from 'next-intl';
import { useHistoryOverlay } from '@/components/hooks/useHistoryOverlay';
import { AnswerStack } from './AnswerStack';
import { AssistantGlow } from './AssistantGlow';
import { glowMode, KEEP_OPEN_ATTR, shouldCloseOnClick } from './assistantLayout';
import { useAssistant, type ChatStatus } from './useAssistant';

interface AssistantChatProps {
  open: boolean;
  onClose: () => void;
  variant: 'desktop' | 'mobile';
}

function statusMessage(status: ChatStatus, t: ReturnType<typeof useTranslations<'assistant'>>) {
  if (status === 'rate_limited') return t('errorRateLimited');
  if (status === 'unavailable') return t('unavailable');
  if (status === 'error') return t('errorGeneric');
  return null;
}

export function AssistantChat({ open, onClose, variant }: AssistantChatProps) {
  const t = useTranslations('assistant');
  const prefersReducedMotion = useReducedMotion();
  const { messages, status, send, abort, reset } = useAssistant();
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const downTargetRef = useRef<Element | null>(null);
  const examples = t.raw('examples') as string[];
  const error = statusMessage(status, t);

  // Rotating placeholder (reuse the pill's phrases).
  const prompts = useMemo(() => {
    const raw = t.raw('pillPrompts');
    return Array.isArray(raw) && raw.every((p) => typeof p === 'string') ? (raw as string[]) : [t('inputPlaceholder')];
  }, [t]);
  const [promptIndex, setPromptIndex] = useState(0);
  useEffect(() => {
    if (!open || prefersReducedMotion || prompts.length <= 1) return;
    const id = window.setInterval(() => setPromptIndex((i) => (i + 1) % prompts.length), 2800);
    return () => window.clearInterval(id);
  }, [open, prefersReducedMotion, prompts.length]);

  const close = useCallback(() => {
    abort();
    onClose();
  }, [abort, onClose]);

  useHistoryOverlay(open, close);

  useEffect(() => {
    if (!open) return;
    setPromptIndex(0);
    window.setTimeout(() => inputRef.current?.focus(), 120);
  }, [open]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || status === 'streaming') return;
    setDraft('');
    void send(content);
  };

  const hasMessages = messages.length > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.3, ease: 'easeOut' }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center px-6"
          style={{
            background: 'color-mix(in srgb, var(--background) 38%, transparent)',
            backdropFilter: 'blur(30px) saturate(150%)',
            WebkitBackdropFilter: 'blur(30px) saturate(150%)',
          }}
          onPointerDown={(event) => {
            downTargetRef.current = event.target as Element;
          }}
          onClick={(event) => {
            if (shouldCloseOnClick(downTargetRef.current, event.target as Element)) close();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={t('title')}
        >
          <AssistantGlow mode={glowMode(status)} />
          {/* faint a11y close — Escape/Back/click-veil also close */}
          <button
            type="button"
            onClick={close}
            {...{ [KEEP_OPEN_ATTR]: '' }}
            aria-label={t('close')}
            className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full opacity-40 transition-opacity hover:opacity-90"
            style={{ color: 'var(--foreground)' }}
          >
            <IconX className="h-5 w-5" />
          </button>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex w-full max-w-[36rem] flex-col"
            style={{ paddingBottom: variant === 'mobile' ? 'env(safe-area-inset-bottom)' : undefined }}
          >
            <div className="flex max-h-[46vh] min-h-0 flex-col">
              <AnswerStack messages={messages} status={status} greeting={t('greeting')} examples={examples} onExample={(text) => void send(text)} />
            </div>

            {/* borderless input — the centerpiece */}
            <form {...{ [KEEP_OPEN_ATTR]: '' }} onSubmit={submit} className="mt-5 flex items-center gap-3">
              <IconSparkles className="h-5 w-5 shrink-0" style={{ color: 'var(--accent-text)' }} />
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={prefersReducedMotion ? prompts[0] : prompts[promptIndex]}
                disabled={status === 'streaming'}
                className="h-9 min-w-0 flex-1 border-0 bg-transparent text-lg outline-none placeholder:opacity-50 disabled:opacity-60"
                style={{ color: 'var(--foreground)' }}
              />
            </form>

            {error && (
              <p {...{ [KEEP_OPEN_ATTR]: '' }} className="mt-4 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                {error}
              </p>
            )}

            {hasMessages && (
              <button
                type="button"
                onClick={reset}
                {...{ [KEEP_OPEN_ATTR]: '' }}
                className="mt-4 self-center text-xs opacity-50 transition-opacity hover:opacity-90"
                style={{ color: 'var(--foreground)' }}
              >
                {t('clear')}
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
