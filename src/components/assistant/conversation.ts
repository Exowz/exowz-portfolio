import type { AssistantMessage } from '@/lib/assistant/validate';

export type Exchange = {
  index: number;
  question: string | null;
  answer: string | null;
};

export function toExchanges(messages: AssistantMessage[]): Exchange[] {
  const exchanges: Exchange[] = [];

  messages.forEach((message, index) => {
    if (message.role === 'user') {
      exchanges.push({ index, question: message.content, answer: null });
      return;
    }

    const last = exchanges[exchanges.length - 1];
    if (last && last.question !== null && last.answer === null) {
      last.answer = message.content;
    } else {
      exchanges.push({ index, question: null, answer: message.content });
    }
  });

  return exchanges;
}

export function retryHistory(messages: AssistantMessage[]): AssistantMessage[] | null {
  return messages[messages.length - 1]?.role === 'user' ? messages : null;
}
