// @vitest-environment jsdom

// The sentence under "Yok olanlar" when nothing changes. It said "… için bu gün
// ders yok" for a class too, and a class that is away does not lack lessons: its
// lessons are not held (audit 4, finding 5).

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { State } from '../../leaf/model/types';
import { makeWorld } from '../../pure/worlds';
import { LangProvider } from '../common/T';
import { ToastProvider } from '../common/Toasts';
import { DayDialog } from './DayDialog';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}

class NoopResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= NoopResizeObserver as unknown as typeof ResizeObserver;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.setItem('ders-programi-dil', 'tr');
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function draw(
  state: State,
  person: string,
  change: (apply: (d: State) => State) => void = () => undefined,
) {
  act(() =>
    root.render(
      <LangProvider>
        <ToastProvider>
          <DayDialog
            state={state}
            change={change}
            date="2026-11-17"
            setDate={() => undefined}
            person={person}
            onClose={() => undefined}
          />
        </ToastProvider>
      </LangProvider>,
    ),
  );
}

function world(): State {
  const d = makeWorld({
    days: 5,
    hours: 4,
    teachers: [{ id: 'oMC', short: 'MÇ' }],
    classes: [{ id: 's510', name: '510', roomId: null }],
    lessons: [],
    placements: {},
  });
  return { ...d, dated: { ...d.dated, absent: [] } };
}

describe('DayDialog boş cümlesi', () => {
  it('yok olan SINIF için dersleri yapılmayacağını söylüyor, "ders yok" demiyor', () => {
    const d = world();
    draw(
      {
        ...d,
        dated: { ...d.dated, absent: [{ id: 's510', from: '2026-11-17', to: '2026-11-17' }] },
      },
      's510',
    );
    const text = document.body.textContent ?? '';
    expect(text).toContain('510 sınıfı bu gün yok; o günün dersleri yapılmayacak.');
    expect(text).not.toContain('ders yok');
  });

  it('yok olan ÖĞRETMEN için dersi olmadığını söylüyor', () => {
    const d = world();
    draw(
      {
        ...d,
        dated: { ...d.dated, absent: [{ id: 'oMC', from: '2026-11-17', to: '2026-11-17' }] },
      },
      'oMC',
    );
    expect(document.body.textContent ?? '').toContain(
      `${d.teachers[0]!.name} için bu gün ders yok, değişecek ders yok.`,
    );
  });
});

// Audit 4, finding 16: Chrome fires once per typed digit of the year, and an
// end before the first day was clamped to it, so typing "2026" into "Son gün"
// cut the absence to one day and dropped the later days' covers.
describe('DayDialog Son gün', () => {
  it('ilk günden önceki bir Son gün yazılmıyor (yazılmakta olan yıl dahil)', () => {
    const d = world();
    const writes: State[] = [];
    const state: State = {
      ...d,
      dated: { ...d.dated, absent: [{ id: 'oMC', from: '2026-11-17', to: '2026-11-20' }] },
    };
    draw(state, 'oMC', (apply) => void writes.push(apply(state)));
    const box = document.querySelector<HTMLInputElement>('[data-away="oMC"]')!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    for (const typed of ['0002-11-20', '2026-11-16']) {
      act(() => {
        setValue.call(box, typed);
        box.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }
    expect(writes).toEqual([]);
    act(() => {
      setValue.call(box, '2026-11-19');
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(writes.map((x) => x.dated.absent[0]!.to)).toEqual(['2026-11-19']);
  });
});
