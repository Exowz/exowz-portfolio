'use client';

import { type JSX, type ReactNode, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { AssistantMessage } from '@/lib/assistant/validate';
import { KEEP_OPEN_ATTR } from './assistantLayout';
import { toExchanges } from './conversation';
import type { ChatStatus } from './useAssistant';

const INLINE_FORMAT_PATTERN = /(\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\[([^\]\n]+)]\((https?:\/\/[^)\s]+)\))/g;

/**
 * Live-typing renderer: each word fades + de-blurs in as the stream reveals it.
 * Whitespace tokens render as plain strings so wrapping/newlines are preserved,
 * and keying by index keeps already-shown words from re-animating. Once the
 * message finishes we hand back to `renderAssistantText` for full markdown.
 */
function StreamingWords({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const tokens = text.split(/(\s+)/);
  return (
    <>
      {tokens.map((token, index) =>
        /^\s+$/.test(token) || token === '' ? (
          token
        ) : (
          <motion.span
            key={index}
            className="inline-block max-w-full [overflow-wrap:anywhere]"
            initial={reduce ? false : { opacity: 0, filter: 'blur(10px)', y: 2 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {token}
          </motion.span>
        ),
      )}
    </>
  );
}

function ThinkingDots() {
  const reduce = useReducedMotion();

  return (
    <span aria-hidden className="inline-flex items-center gap-[6px] py-1">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="size-[6px] rounded-full bg-[var(--accent-text)]"
          animate={reduce ? { opacity: 0.6 } : { opacity: [0.3, 1, 0.3] }}
          transition={reduce ? undefined : { duration: 1, repeat: Infinity, delay: index * 0.15 }}
        />
      ))}
    </span>
  );
}

function renderAssistantText(text: string) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_FORMAT_PATTERN)) {
    if (match.index === undefined) continue;
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));

    if (match[2]) {
      nodes.push(<strong key={match.index} className="font-semibold">{match[2]}</strong>);
    } else if (match[3]) {
      nodes.push(<em key={match.index} className="italic">{match[3]}</em>);
    } else if (match[4] && match[5]) {
      nodes.push(
        <a
          key={match.index}
          href={match[5]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-current/30 underline-offset-4 transition-opacity hover:opacity-80"
        >
          {match[4]}
        </a>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes.length ? nodes : text;
}

export function AnswerStack({
  messages,
  status,
  greeting,
  examples,
  onExample,
}: {
  messages: AssistantMessage[];
  status: ChatStatus;
  greeting: string;
  examples: string[];
  onExample: (text: string) => void;
}): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const exchanges = toExchanges(messages);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll to the newest text whenever the messages change
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [messages, prefersReducedMotion]);

  return (
    <div
      ref={listRef}
      className="-mx-5 -mb-3 flex min-h-0 flex-1 flex-col overflow-y-auto px-5"
      style={{
        maskImage: 'linear-gradient(to bottom, transparent, #000 3rem)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 3rem)',
      }}
      role="log"
      aria-live="polite"
      aria-busy={status === 'streaming'}
    >
      <div className="mt-auto flex flex-col gap-3 pb-5">
        <AnimatePresence initial={false}>
          {messages.length === 0 && (
            <motion.div
              key="intro"
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              {...{ [KEEP_OPEN_ATTR]: '' }}
            >
              <p
                className="text-[22px] font-semibold leading-tight tracking-tight text-balance text-foreground md:text-2xl"
                {...{ [KEEP_OPEN_ATTR]: '' }}
              >
                {greeting}
              </p>
              <div className="assistant-chips -mx-5 mt-4 flex gap-2 overflow-x-auto px-5" {...{ [KEEP_OPEN_ATTR]: '' }}>
                {examples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    className="assistant-chip min-h-11 shrink-0 snap-start text-sm md:min-h-8"
                    onClick={() => onExample(example)}
                    {...{ [KEEP_OPEN_ATTR]: '' }}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {exchanges.map((exchange, index) => {
          const streamingHere = status === 'streaming' && index === exchanges.length - 1 && exchange.answer !== null;

          return (
            <motion.article
              key={exchange.index}
              className="assistant-card"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', bounce: 0, visualDuration: 0.35 }}
              {...{ [KEEP_OPEN_ATTR]: '' }}
            >
              {exchange.question !== null && (
                <h2 className="text-[17px] font-semibold leading-snug text-foreground [overflow-wrap:anywhere]" {...{ [KEEP_OPEN_ATTR]: '' }}>
                  {exchange.question}
                </h2>
              )}
              {exchange.answer !== null && (
                <div
                  className={`${exchange.question !== null ? 'mt-1.5 ' : ''}whitespace-pre-wrap text-base leading-relaxed text-foreground [overflow-wrap:anywhere]`}
                  {...{ [KEEP_OPEN_ATTR]: '' }}
                >
                  {streamingHere
                    ? exchange.answer === '' ? <ThinkingDots /> : <StreamingWords text={exchange.answer} />
                    : renderAssistantText(exchange.answer)}
                </div>
              )}
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
