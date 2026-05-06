import { describe, expect, it } from 'vitest';
import { bionicText, bionicWord, segmentWord, toBionicSegments } from '../src/index';

describe('@adhd-access/core', () => {
  it('bolds the first half of each word and rounds up', () => {
    expect(bionicWord('Hello')).toBe('<strong>Hel</strong>lo');
    expect(bionicText('Hello World')).toBe('<strong>Hel</strong>lo <strong>Wor</strong>ld');
  });

  it('preserves whitespace and punctuation', () => {
    expect(bionicText('Hello,   world!')).toBe('<strong>Hel</strong>lo,   <strong>wor</strong>ld!');
  });

  it('escapes html while transforming words', () => {
    expect(bionicText('<script>')).toBe('&lt;<strong>scr</strong>ipt&gt;');
  });

  it('supports classed span output', () => {
    expect(bionicWord('read', { tagName: 'span', className: 'fix' })).toBe('<span class="fix">re</span>ad');
  });

  it('exposes segments for DOM renderers', () => {
    expect(segmentWord('abc')).toEqual([
      { text: 'ab', fixated: true },
      { text: 'c', fixated: false }
    ]);

    expect(toBionicSegments('Go!')[0]).toEqual({ text: 'G', fixated: true });
  });
});
