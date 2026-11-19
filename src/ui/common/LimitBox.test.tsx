// @vitest-environment jsdom

// TB2 (2026-10-09). The box carries `max=16`, but `max` only stops the arrows:
// a typed 40 left the box as `onSet(40)`, a day of forty hours. What leaves the
// box is a whole number from 1 to 16, or null for "use the wider number".

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import LimitBox from './LimitBox';
import { LangProvider } from './T';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}

let root: Root;
let host: HTMLElement;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

/** Types `text` into a fresh box and leaves it; what the box handed over, and what it shows. */
function typed(text: string): { set: Array<number | null>; shown: string } {
  const set: Array<number | null> = [];
  act(() =>
    root.render(
      <LangProvider>
        <LimitBox value={null} fallback={6} title="Sınır" onSet={(v) => set.push(v)} />
      </LangProvider>,
    ),
  );
  const box = host.querySelector('input')!;
  box.value = text;
  act(() => void box.dispatchEvent(new FocusEvent('focusout', { bubbles: true })));
  return { set, shown: box.value };
}

describe('LimitBox (TB2)', () => {
  it('üst sınırı aşan sayı 16’ya kırpılıyor, kutu da 16 gösteriyor', () => {
    expect(typed('40')).toEqual({ set: [16], shown: '16' });
  });

  it('küsurat yuvarlanıyor, sınırın içindeki sayı olduğu gibi', () => {
    expect(typed('2.6').set).toEqual([3]);
    expect(typed('5').set).toEqual([5]);
    expect(typed('16').set).toEqual([16]);
  });

  it('boş, sıfır, eksi ya da sayı olmayan "bir üsttekini kullan" demek', () => {
    for (const text of ['', '0', '-3', 'abc'])
      expect(typed(text)).toEqual({ set: [null], shown: '' });
  });
});
