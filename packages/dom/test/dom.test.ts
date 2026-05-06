// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest';
import { createBionicController } from '../src/index';

describe('@adhd-access/dom', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('converts page text and restores the original DOM text', () => {
    document.body.innerHTML = '<main><p>Hello <a href="#">World</a>.</p></main>';
    const original = document.body.innerHTML;

    const controller = createBionicController(document.body);
    controller.enable();

    expect(controller.enabled).toBe(true);
    expect(document.querySelectorAll('.adhd-access-bionic')).toHaveLength(2);

    controller.disable();
    expect(controller.enabled).toBe(false);
    expect(document.body.innerHTML).toBe(original);
  });

  it('skips unsafe and non-reading nodes', () => {
    document.body.innerHTML = '<main><p>Hello</p><pre>Code sample</pre><script>var x = "World";</script></main>';

    const controller = createBionicController(document.body);
    controller.enable();

    expect(document.querySelector('pre')?.querySelector('.adhd-access-bionic')).toBeNull();
    expect(document.querySelector('script')?.textContent).toBe('var x = "World";');
  });

  it('can refresh dynamic content while enabled', () => {
    document.body.innerHTML = '<main><p>Hello</p></main>';
    const controller = createBionicController(document.body);

    controller.enable();
    document.querySelector('main')?.append(' World');
    controller.refresh();

    expect(document.body.textContent).toBe('Hello World');
    expect(document.querySelectorAll('.adhd-access-bionic')).toHaveLength(2);
  });
});
