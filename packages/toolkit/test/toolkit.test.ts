import { describe, expect, it } from 'vitest';
import { bionicText, createBionicController, createReaderMode, createReadingRuler } from '../src/index';

describe('@adhd-access/toolkit', () => {
  it('re-exports the public toolkit primitives', () => {
    expect(bionicText('Hello')).toBe('<strong>Hel</strong>lo');
    expect(createBionicController).toBeTypeOf('function');
    expect(createReadingRuler).toBeTypeOf('function');
    expect(createReaderMode).toBeTypeOf('function');
  });
});
