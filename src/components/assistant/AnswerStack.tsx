'use client';

import { type JSX, type ReactNode, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { AssistantMessage } from '@/lib/assistant/validate';
import { KEEP_OPEN_ATTR } from './assistantLayout';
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
            className="inline-block"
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
        <p className="assistant-card text-[15px] leading-relaxed" {...{ [KEEP_OPEN_ATTR]: '' }}>
          {greeting}
        </p>
        {messages.length === 0 && (
          <div className="flex flex-wrap justify-end gap-2">
            {examples.map((example) => (
              <button
                key={example}
                type="button"
                className="assistant-chip min-h-11 md:min-h-8 text-sm"
                onClick={() => onExample(example)}
                {...{ [KEEP_OPEN_ATTR]: '' }}
              >
                {example}
              </button>
            ))}
          </div>
        )}
        {messages.map((message, index) => {
          const isUser = message.role === 'user';
          const streamingHere = status === 'streaming' && index === messages.length - 1 && !isUser;
          return isUser ? (
            <p key={`${message.role}-${index}`} className="self-end text-end text-sm font-medium text-foreground" {...{ [KEEP_OPEN_ATTR]: '' }}>
              {message.content}
            </p>
          ) : (
            <p key={`${message.role}-${index}`} className="assistant-card whitespace-pre-wrap text-[15px] leading-relaxed" {...{ [KEEP_OPEN_ATTR]: '' }}>
              {streamingHere ? <StreamingWords text={message.content} /> : renderAssistantText(message.content)}
              {streamingHere && (
                <motion.span
                  aria-hidden
                  animate={prefersReducedMotion ? undefined : { opacity: [1, 0.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="ms-0.5 inline-block"
                >
                  ▍
                </motion.span>
              )}
            </p>
          );
        })}
      </div>
    </div>
  );
}
