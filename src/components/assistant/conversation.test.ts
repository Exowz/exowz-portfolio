import { describe, expect, it } from 'vitest';
import { retryHistory, toExchanges } from './conversation';

const u = (content: string) => ({ role: 'user' as const, content });
const a = (content: string) => ({ role: 'assistant' as const, content });

describe('toExchanges', () => {
  it('is empty for no messages', () => expect(toExchanges([])).toEqual([]));
  it('pairs each question with the answer after it, keyed by the question index', () => {
    expect(toExchanges([u('Q1'), a('A1'), u('Q2'), a('')])).toEqual([
      { index: 0, question: 'Q1', answer: 'A1' },
      { index: 2, question: 'Q2', answer: '' },
    ]);
  });
  it('keeps a question with no answer (failed or stopped)', () => {
    expect(toExchanges([u('Q1')])).toEqual([{ index: 0, question: 'Q1', answer: null }]);
  });
  it('keeps two questions in a row as two exchanges', () => {
    expect(toExchanges([u('Q1'), u('Q2')])).toEqual([
      { index: 0, question: 'Q1', answer: null },
      { index: 1, question: 'Q2', answer: null },
    ]);
  });
  it('keeps an answer with no question', () => {
    expect(toExchanges([a('A0')])).toEqual([{ index: 0, question: null, answer: 'A0' }]);
  });
});

describe('retryHistory', () => {
  it('returns the history when it ends on an unanswered question', () => {
    expect(retryHistory([u('Q1'), a('A1'), u('Q2')])).toEqual([u('Q1'), a('A1'), u('Q2')]);
  });
  it('returns null when the last message is an answer or there are none', () => {
    expect(retryHistory([u('Q1'), a('A1')])).toBeNull();
    expect(retryHistory([])).toBeNull();
  });
});
