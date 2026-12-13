'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { IconX } from '@tabler/icons-react';
import { useTranslations } from 'next-intl';
import { useHistoryOverlay } from '@/components/hooks/useHistoryOverlay';
import { AnswerStack } from './AnswerStack';
import { AssistantBar } from './AssistantBar';
import { AssistantGlow } from './AssistantGlow';
import { assistantLayoutId, composerAction, glowMode, KEEP_OPEN_ATTR, shouldCloseOnClick } from './assistantLayout';
import { useAssistant, type ChatStatus } from './useAssistant';
import { useKeyboardInset } from './useKeyboardInset';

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
  const { messages, status, send, abort, reset, retry } = useAssistant();
  const keyboardInset = useKeyboardInset(open && variant === 'mobile');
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
    requestAnimationFrame(() => {
      const pill = [...document.querySelectorAll<HTMLElement>('[data-assistant-pill]')].find((el) => el.getClientRects().length > 0);
      pill?.focus();
    });
  }, [abort, onClose]);

  useHistoryOverlay(open, close);

  useEffect(() => {
    if (!open) return;
    setPromptIndex(0);
  }, [open]);

  const submit = () => {
    const content = draft.trim();
    if (!content || status === 'streaming') return;
    setDraft('');
    void send(content);
  };

  const stop = () => {
    abort();
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const clear = () => {
    reset();
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const tryAgain = () => {
    retry();
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const hasMessages = messages.length > 0;
  const placeholder = hasMessages ? t('followUp') : (prefersReducedMotion ? prompts[0] : prompts[promptIndex]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.3, ease: 'easeOut' }}
          className="assistant-veil fixed inset-0 z-[90]"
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
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="absolute inset-x-0 top-[calc(env(safe-area-inset-top)+4rem)] mx-auto flex w-full max-w-[36rem] flex-col gap-3 px-4 md:top-20 md:px-0"
            style={{ bottom: variant === 'mobile'
              ? keyboardInset > 0 ? `${keyboardInset + 12}px` : 'calc(env(safe-area-inset-bottom) + 1rem)'
              : '6rem' }}
          >
            <AnswerStack messages={messages} status={status} greeting={t('greeting')} examples={examples} onExample={(text) => void send(text)} />
            {(error || (hasMessages && status !== 'streaming')) && (
              <div className="flex min-h-11 items-center gap-3 px-1 md:min-h-8" {...{ [KEEP_OPEN_ATTR]: '' }}>
                {error && (
                  <p role="status" {...{ [KEEP_OPEN_ATTR]: '' }} className="text-center text-sm text-text-secondary">
                    {error}
                  </p>
                )}
                {status === 'error' && (
                  <button
                    type="button"
                    onClick={tryAgain}
                    {...{ [KEEP_OPEN_ATTR]: '' }}
                    className="min-h-11 px-1 text-sm font-medium underline-offset-4 hover:underline md:min-h-8"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {t('retry')}
                  </button>
                )}
                {hasMessages && status !== 'streaming' && (
                  <button
                    type="button"
                    onClick={clear}
                    {...{ [KEEP_OPEN_ATTR]: '' }}
                    className="glass-control ms-auto h-11 rounded-full px-4 text-sm md:h-8"
                  >
                    {t('clear')}
                  </button>
                )}
              </div>
            )}
            <div className="flex items-center gap-2" {...{ [KEEP_OPEN_ATTR]: '' }}>
              <AssistantBar
                ref={inputRef}
                layoutId={assistantLayoutId(variant)}
                morph={!prefersReducedMotion}
                busy={status === 'streaming'}
                action={composerAction(draft, status)}
                onStop={stop}
                sendLabel={t('send')}
                stopLabel={t('stop')}
                value={draft}
                onChange={setDraft}
                onSubmit={submit}
                placeholder={placeholder}
              />
              <button
                type="button"
                onClick={close}
                {...{ [KEEP_OPEN_ATTR]: '' }}
                aria-label={t('close')}
                className="glass-control flex h-12 w-12 shrink-0 items-center justify-center rounded-full md:h-11 md:w-11"
              >
                <IconX className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
