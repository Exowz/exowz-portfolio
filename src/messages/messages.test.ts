import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname);

function strings(value: unknown, path: string, out: Array<[string, string]>) {
  if (typeof value === 'string') out.push([path, value]);
  else if (Array.isArray(value)) {
    for (const [i, item] of value.entries()) strings(item, `${path}.${i}`, out);
  }
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) strings(item, path ? `${path}.${key}` : key, out);
  }
  return out;
}

function localeStrings(locale: string) {
  const dir = join(root, locale);
  return readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .flatMap((file) => strings(JSON.parse(readFileSync(join(dir, file), 'utf8')), file.replace('.json', ''), []));
}

// Simplified-Chinese forms whose Japanese spelling differs (開 not 开, 設 not 设,
// 閉 not 闭...). They crept into the Japanese UI once, including the SEO title.
const SIMPLIFIED_ONLY =
  '开现语设构历书热间结见闭绍动约视们这说时个为发项页档览载选择码联链网计认识证让话读实应该经验务业质库类资讯软线电脑显图进运营销编辑导键盘标气东车长门问题关单总样对规则节'.split('');

describe('Japanese messages', () => {
  it('use Japanese kanji forms, not simplified Chinese ones', () => {
    for (const [path, text] of localeStrings('ja')) {
      const found = [...text].filter((c) => SIMPLIFIED_ONLY.includes(c));
      expect(found, `ja ${path}: ${text.slice(0, 60)}`).toEqual([]);
    }
  });
});

describe('Chinese messages', () => {
  it('contain no Japanese kana', () => {
    for (const [path, text] of localeStrings('zh')) {
      expect(/[぀-ヿ]/.test(text), `zh ${path}: ${text.slice(0, 60)}`).toBe(false);
    }
  });
});

describe('assistant follow-up prompts', () => {
  it('provides a non-empty three-period prompt in every locale', () => {
    for (const locale of ['en-GB', 'fr', 'es', 'pt', 'de', 'it', 'zh', 'ja', 'ru', 'ko', 'hi', 'ar']) {
      const assistant = JSON.parse(readFileSync(join(root, locale, 'assistant.json'), 'utf8'));
      expect(typeof assistant.followUp, `${locale} followUp`).toBe('string');
      expect(assistant.followUp.trim().length, `${locale} followUp`).toBeGreaterThan(3);
      expect(assistant.followUp.endsWith('...'), `${locale} followUp`).toBe(true);
    }
  });
});

describe('assistant controls', () => {
  it('provides non-empty stop and retry labels in every locale', () => {
    for (const locale of ['en-GB', 'fr', 'es', 'pt', 'de', 'it', 'zh', 'ja', 'ru', 'ko', 'hi', 'ar']) {
      const assistant = JSON.parse(readFileSync(join(root, locale, 'assistant.json'), 'utf8'));
      for (const key of ['stop', 'retry']) {
        expect(typeof assistant[key], `${locale} ${key}`).toBe('string');
        expect(assistant[key].trim().length, `${locale} ${key}`).toBeGreaterThan(0);
      }
    }
  });
});
