// @vitest-environment jsdom

// TB2's hole in the school-wide boxes too (2026-11-19). They carry `max=16`,
// but `max` only stops the arrows: a typed 40 was saved as a limit of 40 hours
// a day. What leaves a box is a whole number from 0 to 16, and the box shows it.

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { emptyState } from '../../pure/entities/defaults';
import type { State } from '../../leaf/model/types';
import Rules from './Rules';
import { LangProvider } from '../common/T';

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

/** Types `text` into the first rule's box and leaves it; the saved limit and what the box shows. */
function typed(text: string): { saved: number; shown: string } {
  let state: State = emptyState();
  act(() =>
    root.render(
      <LangProvider>
        <Rules state={state} change={(apply) => (state = apply(state))} />
      </LangProvider>,
    ),
  );
  const box = host.querySelector<HTMLInputElement>('input[type=number]')!;
  box.value = text;
  act(() => void box.dispatchEvent(new FocusEvent('focusout', { bubbles: true })));
  return { saved: state.settings.limits.maxConsecutive, shown: box.value };
}

describe('Kurallar sayı kutuları (TB2 gibi)', () => {
  it('üst sınırı aşan sayı 16’ya kırpılıyor, kutu da 16 gösteriyor', () => {
    expect(typed('40')).toEqual({ saved: 16, shown: '16' });
  });

  it('küsurat yuvarlanıyor, sınırın içindeki sayı olduğu gibi', () => {
    expect(typed('2.6')).toEqual({ saved: 3, shown: '3' });
    expect(typed('5')).toEqual({ saved: 5, shown: '5' });
    expect(typed('0')).toEqual({ saved: 0, shown: '0' });
  });

  it('eksi, boş ya da sayı olmayan 0 oluyor', () => {
    for (const text of ['-3', '', 'abc']) expect(typed(text)).toEqual({ saved: 0, shown: '0' });
  });
});
