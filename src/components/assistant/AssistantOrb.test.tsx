import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { AssistantOrb } from './AssistantOrb';

it('is decorative and carries its size and state', () => {
  const html = renderToStaticMarkup(<AssistantOrb size="sm" busy />);
  expect(html).toContain('aria-hidden="true"');
  expect(html).toContain('data-size="sm"');
  expect(html).toContain('data-busy=""');
  expect(renderToStaticMarkup(<AssistantOrb />)).not.toContain('data-busy');
});
