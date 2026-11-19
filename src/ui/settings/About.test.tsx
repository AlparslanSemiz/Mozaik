// @vitest-environment jsdom

// RK14 (2026-10-09). The search log came out of storage as whatever array was
// there, and Hakkında read `last.doneMs` off the newest entry: `[null]` threw,
// and with no error boundary in `src/ui` the whole window went blank. A line
// that is not a search record is left out; the real ones still show.

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RELAX_LOG_KEY } from '../../leaf/preference';
import { searchLog } from '../../platform/search';
import { LangProvider } from '../common/T';
import { TechRows } from './About';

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
  localStorage.clear();
});

const real = {
  at: '2026-11-19T10:00:00.000Z',
  version: '2.2.0',
  route: 'file',
  workers: 2,
  cores: 2,
  firstMs: 4000,
  doneMs: 33_000,
  phase: 'done',
  found: [],
  userAgent: 'test',
};

/** Hakkında's search line, with `stored` in the log's key. */
function line(stored: string): string {
  localStorage.setItem(RELAX_LOG_KEY, stored);
  act(() =>
    root.render(
      <LangProvider>
        <TechRows />
      </LangProvider>,
    ),
  );
  return host.querySelector('td + td')?.textContent ?? '';
}

describe('arama günlüğü (RK14)', () => {
  it('bozuk satırlar düşüyor, gerçek kayıt Hakkında’da', () => {
    const junk = [null, 7, 'x', [], {}, { doneMs: '3' }, { ...real, firstMs: 'a' }];
    const text = line(JSON.stringify([real, ...junk]));
    expect(text).toContain('33');
    expect(searchLog()).toEqual([real]);
  });

  it('yalnız bozuk satır varsa "henüz aranmadı" deniyor, pencere düşmüyor', () => {
    const none = line('[]');
    expect(none).not.toBe('');
    expect(line('[null]')).toBe(none);
    expect(line('[{"doneMs":1}]')).toBe(none);
  });

  it('ilk önerisi gelmeyen arama (firstMs null) gerçek bir kayıt', () => {
    expect(line(JSON.stringify([{ ...real, firstMs: null }]))).toContain('—');
  });
});
