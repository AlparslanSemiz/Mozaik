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
import { UndoIfProvider } from '../common/Undo';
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

// Review 3, finding 1 (pitfall 223): Chromium fires `input` for every typed
// segment, so "25" typed into the day was first the 2nd, and that 2nd was
// written: the absence ended early and the covers after it went, silently.
describe('DayDialog Son gün yazılırken', () => {
  function covered(): State {
    const d = makeWorld({
      days: 5,
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: [{ id: 's510', name: '510', roomId: null }],
      lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 1 }],
      placements: { 's510|2|0': 'l1' },
    });
    return {
      ...d,
      dated: {
        absent: [{ id: 'oMC', from: '2026-11-17', to: '2026-11-20' }],
        covers: [{ date: '2026-11-19', classId: 's510', hour: 0, teacherId: null }],
      },
    };
  }
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;

  it('bir tuş basılıyken gelen değer yazılmıyor, kutudan çıkınca yazılıyor ve kalkan ikame söyleniyor', () => {
    const state = covered();
    const writes: State[] = [];
    draw(state, 'oMC', (apply) => void writes.push(apply(state)));
    const box = document.querySelector<HTMLInputElement>('[data-away="oMC"]')!;
    act(() => {
      box.dispatchEvent(new KeyboardEvent('keydown', { key: '1', code: 'Digit1', bubbles: true }));
      setValue.call(box, '2026-11-18');
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    // The digit is kept on screen, nothing is written.
    expect(writes).toEqual([]);
    expect(box.value).toBe('2026-11-18');
    act(() => {
      box.dispatchEvent(new KeyboardEvent('keyup', { key: '1', code: 'Digit1', bubbles: true }));
      box.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    });
    expect(writes.map((x) => x.dated.absent[0]!.to)).toEqual(['2026-11-18']);
    expect(writes[0]!.dated.covers).toEqual([]);
    const text = document.body.textContent ?? '';
    expect(text).toContain(
      `${state.teachers[0]!.name} için son gün Çarşamba 18 Kasım; 1 ikame kalktı.`,
    );
    expect([...document.querySelectorAll('button')].some((b) => b.textContent === 'Geri al')).toBe(
      true,
    );
  });

  it('Enter yazar, Esc taslağı bırakır; uzayan yokluk bildirim vermez', () => {
    const state = covered();
    const writes: State[] = [];
    draw(state, 'oMC', (apply) => void writes.push(apply(state)));
    const box = document.querySelector<HTMLInputElement>('[data-away="oMC"]')!;
    const type = (v: string) =>
      act(() => {
        box.dispatchEvent(
          new KeyboardEvent('keydown', { key: '2', code: 'Digit2', bubbles: true }),
        );
        setValue.call(box, v);
        box.dispatchEvent(new Event('input', { bubbles: true }));
      });
    type('2026-11-18');
    act(() => {
      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      box.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    });
    expect(writes).toEqual([]);
    type('2026-11-25');
    act(() => {
      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(writes.map((x) => x.dated.absent[0]!.to)).toEqual(['2026-11-25']);
    expect(document.body.textContent ?? '').not.toContain('ikame kalktı');
  });

  // Night polish, item 4: Sil took the absence's covers with it and said
  // nothing; Ctrl+Z was the only way back.
  it('Sil ikame kaldırıyorsa söylüyor ve Geri al veriyor', () => {
    const state = covered();
    const writes: State[] = [];
    draw(state, 'oMC', (apply) => void writes.push(apply(state)));
    const sil = document.querySelector<HTMLButtonElement>(
      `button[aria-label="Sil: ${state.teachers[0]!.name}"]`,
    )!;
    act(() => sil.click());
    expect(writes).toHaveLength(1);
    expect(writes[0]!.dated.absent).toEqual([]);
    expect(writes[0]!.dated.covers).toEqual([]);
    expect(document.body.textContent ?? '').toContain(
      `${state.teachers[0]!.name} için yokluk silindi; 1 ikame kalktı.`,
    );
    expect([...document.querySelectorAll('button')].some((b) => b.textContent === 'Geri al')).toBe(
      true,
    );
  });

  it('ikamesi olmayan yokluğu silmek bildirim vermiyor', () => {
    const state: State = { ...covered(), dated: { ...covered().dated, covers: [] } };
    const writes: State[] = [];
    draw(state, 'oMC', (apply) => void writes.push(apply(state)));
    act(() =>
      document
        .querySelector<HTMLButtonElement>(`button[aria-label="Sil: ${state.teachers[0]!.name}"]`)!
        .click(),
    );
    expect(writes.map((x) => x.dated.absent)).toEqual([[]]);
    expect(document.body.textContent ?? '').not.toContain('yokluk silindi');
  });
});

// Review 4, finding 2: "Bugün yok…" then another date moves the one-day
// absence there; its notice's "Geri al" took the record back to the 17th, but
// the page stayed on the 18th, showing a date where nobody was away any more.
describe('DayDialog Tarih', () => {
  function moved(): State {
    const d = makeWorld({
      days: 5,
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: [{ id: 's510', name: '510', roomId: null }],
      lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 5 }],
      placements: {
        's510|0|0': 'l1',
        's510|1|0': 'l1',
        's510|2|0': 'l1',
        's510|3|0': 'l1',
        's510|4|0': 'l1',
      },
    });
    return {
      ...d,
      dated: {
        absent: [{ id: 'oMC', from: '2026-11-17', to: '2026-11-17' }],
        covers: [{ date: '2026-11-17', classId: 's510', hour: 0, teacherId: null }],
      },
    };
  }

  it('Geri al kaydı geri alınca sayfa da eski güne dönüyor', () => {
    const state = moved();
    const writes: State[] = [];
    const dates: string[] = [];
    const show = (date: string | null) =>
      act(() =>
        root.render(
          <LangProvider>
            <UndoIfProvider value={() => true}>
              <ToastProvider>
                <DayDialog
                  state={state}
                  change={(apply) => void writes.push(apply(state))}
                  date={date}
                  setDate={(iso) => void dates.push(iso)}
                  person="oMC"
                  onClose={() => undefined}
                />
              </ToastProvider>
            </UndoIfProvider>
          </LangProvider>,
        ),
      );
    show('2026-11-17');
    const box = document.querySelector<HTMLInputElement>('input[type="date"]:not([data-away])')!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    act(() => {
      setValue.call(box, '2026-11-18');
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(writes.map((x) => x.dated.covers.length)).toEqual([0]);
    expect(dates).toEqual(['2026-11-18']);
    show('2026-11-18');
    const back = () =>
      [...document.querySelectorAll('button')].find((b) => b.textContent === 'Geri al')!;
    act(() => back().click());
    expect(dates).toEqual(['2026-11-18', '2026-11-17']);
  });

  it('sayfa kapandıysa ya da başka güne geçtiyse Geri al sayfayı açmıyor', () => {
    const state = moved();
    const dates: string[] = [];
    const show = (date: string | null) =>
      act(() =>
        root.render(
          <LangProvider>
            <UndoIfProvider value={() => true}>
              <ToastProvider>
                <DayDialog
                  state={state}
                  change={() => undefined}
                  date={date}
                  setDate={(iso) => void dates.push(iso)}
                  person="oMC"
                  onClose={() => undefined}
                />
              </ToastProvider>
            </UndoIfProvider>
          </LangProvider>,
        ),
      );
    show('2026-11-17');
    const box = document.querySelector<HTMLInputElement>('input[type="date"]:not([data-away])')!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    act(() => {
      setValue.call(box, '2026-11-18');
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    show(null);
    const back = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Geri al');
    expect(back).toBeDefined();
    act(() => back!.click());
    expect(dates).toEqual(['2026-11-18']);
  });
});
