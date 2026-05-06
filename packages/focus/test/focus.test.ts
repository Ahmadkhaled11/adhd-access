// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest';
import { createReaderMode, createReadingRuler } from '../src/index';

describe('@adhd-access/focus', () => {
  beforeEach(() => {
    document.body.innerHTML = '<main><h1>Title</h1><p>Hello world.</p></main>';
  });

  it('creates and removes a reading ruler', () => {
    const ruler = createReadingRuler();

    ruler.enable();
    expect(ruler.enabled).toBe(true);
    expect(document.querySelector('[data-adhd-access-root="reading-ruler"]')).not.toBeNull();

    ruler.disable();
    expect(ruler.enabled).toBe(false);
    expect(document.querySelector('[data-adhd-access-root="reading-ruler"]')).toBeNull();
  });

  it('creates and removes reader mode', () => {
    const reader = createReaderMode({ title: 'Readable' });

    reader.enable();
    expect(reader.enabled).toBe(true);
    expect(document.querySelector('[data-adhd-access-root="reader-mode"]')?.textContent).toContain('Readable');

    reader.disable();
    expect(reader.enabled).toBe(false);
    expect(document.querySelector('[data-adhd-access-root="reader-mode"]')).toBeNull();
  });
});
