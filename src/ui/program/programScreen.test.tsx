// @vitest-environment jsdom

// What the Program screen and the printed sheet DRAW, pinned before their
// working moves out of the components (TODO §8k, refactor step 4, RF8 and RF9).
//
// The rows, the tray, the line under the toolbar and the cut at the long break
// are all computed inside `Program.tsx`, `Grid.tsx` and `Print.tsx`, so they
// are read here the only way they can be read today: by rendering the real
// components and writing down what came out. The world is small enough to be
// checked on paper, and every case in it is one that has gone wrong before:
//
//   - a three-hour block the long break cuts 1 + 2 (Salı, 510, MÇ)
//   - a 2 + 1 lesson sitting on one day, which must stay two cells (Çarşamba, 511)
//   - a placed hour that has since been closed (MÇ, Çarşamba 5)
//   - two pinned hours, a teacher with two subjects teaching the second one,
//     a class with no room and a room closed under an empty class hour
//   - a teacher with no lessons at all (ZK)
//
// The snapshots are inline on purpose (see sentences.test.tsx): the expected
// drawing is in this file, and reviewing a change to it is reading it.

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { ReactNode } from 'react';
import { closedKey, placementKey } from '../../pure/constraints';
import { activePlacements, replaceActiveGrid } from '../../pure/grid/programs';
import { makeWorld } from '../../pure/worlds';
import type { Advice, SolverRun } from '../../platform/search';
import type { Suggestion } from '../../pure/relax';
import { PRINT_DEFAULTS, type PoolSort, type ProgramColorMode } from '../../platform/prefs';
import type { State, View } from '../../leaf/model/types';
import Program from './Program';
import Print, { NOTHING_EXCLUDED } from '../print/Print';
import { LangProvider } from '../common/T';
import { DialogProvider } from '../common/Dialogs';
import { ToastProvider } from '../common/Toasts';
import { InspectorProvider } from './Inspector';
import { LessonEditProvider } from './LessonEdit';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseState } from '../../pure/io/parseState';

// The full-course case draws the Program screen and the printed sheet of a
// week with hundreds of placements in jsdom: 4-7 s under load on 2026-11-16,
// over Vitest's 5 s. Synchronous rendering, no timer or wait (pitfall 171).
vi.setConfig({ testTimeout: 30_000 });

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}

// jsdom has no ResizeObserver; stubbed exactly as App.test.tsx stubs it.
class NoopResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= NoopResizeObserver as unknown as typeof ResizeObserver;

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => map.get(k) ?? null,
    key: (i: number) => [...map.keys()][i] ?? null,
    removeItem: (k: string) => void map.delete(k),
    setItem: (k: string, v: string) => void map.set(k, String(v)),
  };
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  Object.defineProperty(globalThis, 'localStorage', {
    value: memoryStorage(),
    configurable: true,
    writable: true,
  });
  localStorage.setItem('ders-programi-dil', 'tr');
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

// ------------------------------------------------------------------ dünya

function world(): State {
  const base = makeWorld({
    days: [
      { name: 'Salı', longBreakAfter: 2 },
      { name: 'Çarşamba', longBreakAfter: 3 },
    ],
    hours: 5,
    rooms: [{ id: 'dA', name: 'A' }],
    teachers: [
      { id: 'oMC', short: 'MÇ', subject: 'Matematik' },
      { id: 'oAY', short: 'AY', subject: 'Fizik' },
      { id: 'oZK', short: 'ZK', subject: 'Matematik' },
    ],
    classes: [
      { id: 's510', name: '510 SAY', roomId: 'dA' },
      { id: 's511', name: '511', roomId: null },
    ],
    lessons: [
      { id: 'L1', classId: 's510', teacherId: 'oMC', weeklyHours: 5, blockSize: 3 },
      { id: 'L2', classId: 's511', teacherId: 'oAY', weeklyHours: 3, blockSize: 2 },
      { id: 'L3', classId: 's510', teacherId: 'oAY', weeklyHours: 2, blockSize: 2 },
      { id: 'L4', classId: 's511', teacherId: 'oMC', weeklyHours: 1 },
    ],
    placements: {
      [placementKey('s510', 0, 1)]: 'L1',
      [placementKey('s510', 0, 2)]: 'L1',
      [placementKey('s510', 0, 3)]: 'L1',
      [placementKey('s510', 1, 4)]: 'L1',
      [placementKey('s511', 1, 0)]: 'L2',
      [placementKey('s511', 1, 1)]: 'L2',
      [placementKey('s511', 1, 2)]: 'L2',
      [placementKey('s511', 0, 0)]: 'L4',
    },
    unavailable: {
      [closedKey('oMC', 1, 4)]: 1,
      [closedKey('s511', 0, 4)]: 1,
      [closedKey('dA', 0, 0)]: 1,
    },
  });
  const teachers = base.teachers.map((t) =>
    t.id === 'oAY' ? { ...t, name: 'Ayşe Yılmaz', subject2: 'Kimya' } : t,
  );
  const lessons = base.lessons.map((l) => (l.id === 'L3' ? { ...l, second: true } : l));
  const settings = {
    ...base.settings,
    schoolName: 'Deneme Dershanesi',
    subjects: ['Matematik', 'Fizik', 'Kimya'],
  };
  return replaceActiveGrid(
    { ...base, settings, teachers, lessons },
    { pinned: { [placementKey('s511', 1, 0)]: 1, [placementKey('s511', 1, 1)]: 1 } },
  );
}

/**
 * The same teacher in two classes in one hour, the way an old backup or an
 * import can still hold it: MÇ's two-hour block in 510 covers Salı 1–2, and
 * 511's lesson of MÇ sits on Salı 2 too. The placements are written in that
 * order, so the teacher's index points at 511 for the second hour.
 */
function doubleBooked(): State {
  return makeWorld({
    days: [{ name: 'Salı', longBreakAfter: 0 }],
    hours: 4,
    teachers: [{ id: 'oMC', short: 'MÇ' }],
    classes: [
      { id: 's510', name: '510', roomId: 'dA' },
      { id: 's511', name: '511', roomId: null },
    ],
    lessons: [
      { id: 'L1', classId: 's510', teacherId: 'oMC', weeklyHours: 2, blockSize: 2 },
      { id: 'L4', classId: 's511', teacherId: 'oMC', weeklyHours: 1 },
    ],
    placements: {
      [placementKey('s510', 0, 0)]: 'L1',
      [placementKey('s510', 0, 1)]: 'L1',
      [placementKey('s511', 0, 1)]: 'L4',
    },
  });
}

/**
 * A way for `world()`, written by hand rather than searched for, and a legal
 * week: open MÇ's closed Çarşamba 5 (where L1 already sits), move 511's hour
 * of MÇ from Salı 1 to Çarşamba 4, and lay L1's last hour on 510's Salı 5, so
 * the tray of the suggested week is not the tray of this one.
 */
function way(state: State): Suggestion {
  return {
    family: 'teacherHours',
    changes: [{ kind: 'teacherHour', teacherId: 'oMC', day: 1, hour: 4 }],
    placements: Object.fromEntries([
      ...Object.entries(activePlacements(state)).filter(
        ([key]) => key !== placementKey('s511', 0, 0),
      ),
      [placementKey('s511', 1, 3), 'L4'],
      [placementKey('s510', 0, 4), 'L1'],
    ]),
    size: 1,
    proven: true,
    relaid: false,
    accepted: [],
  };
}

function advised(state: State): SolverRun {
  const advice: Advice = {
    forState: state,
    searching: false,
    stopped: false,
    progress: null,
    suggestions: [way(state)],
    answers: state.answers,
  };
  return idle({ advice });
}

// ------------------------------------------------------------------ çizim

function idle(over: Partial<SolverRun> = {}): SolverRun {
  return {
    running: false,
    progress: null,
    result: null,
    advice: null,
    applied: null,
    start: () => undefined,
    stop: () => undefined,
    apply: () => undefined,
    reconsider: () => undefined,
    resume: () => undefined,
    clear: () => undefined,
    ...over,
  };
}

function Providers({ state, children }: { state: State; children: ReactNode }) {
  const change = () => undefined;
  return (
    <LangProvider>
      <DialogProvider>
        <ToastProvider>
          <InspectorProvider state={state} change={change}>
            <LessonEditProvider state={state} change={change}>
              {children}
            </LessonEditProvider>
          </InspectorProvider>
        </ToastProvider>
      </DialogProvider>
    </LangProvider>
  );
}

interface ProgramProps {
  view?: View;
  poolSort?: PoolSort;
  poolFilter?: string;
  colorMode?: ProgramColorMode;
  solver?: SolverRun;
}

function drawProgram(state: State, p: ProgramProps = {}) {
  act(() =>
    root.render(
      <Providers state={state}>
        <Program
          active
          state={state}
          change={() => undefined}
          solver={p.solver ?? idle()}
          view={p.view ?? 'class'}
          poolSort={p.poolSort ?? 'row'}
          setPoolSort={() => undefined}
          poolFilter={p.poolFilter ?? ''}
          setPoolFilter={() => undefined}
          colorMode={p.colorMode ?? 'teacher'}
          problems={0}
        />
      </Providers>,
    ),
  );
}

function drawPrint(state: State, scope: 'classes' | 'teachers' | 'both' = 'both') {
  act(() =>
    root.render(
      <Providers state={state}>
        <Print
          state={state}
          excluded={NOTHING_EXCLUDED}
          setExcluded={() => undefined}
          scope={scope}
          colored
          setColored={() => undefined}
          options={PRINT_DEFAULTS}
          setOptions={() => undefined}
        />
      </Providers>,
    ),
  );
  // Every page, as the printer gets them: the tab draws the rest of them
  // before printing (Print.tsx, `useGrowingCount`).
  act(() => {
    window.dispatchEvent(new Event('beforeprint'));
  });
}

const text = (el: Element | null | undefined): string => (el?.textContent ?? '').trim();

/**
 * One line per grid row: the head, then every <td> that carries a cell —
 * `gün.saat`, `×n` for a merged block, its classes, and the card it holds.
 */
function gridLines(): string[] {
  return [...container.querySelectorAll('table.grid tbody tr')].map((tr) => {
    const head = tr.querySelector('th.row-head');
    const cells = [...tr.querySelectorAll<HTMLTableCellElement>('td')].map((td) => {
      if (td.classList.contains('break-col')) return '|';
      const at = `${td.dataset.day}.${td.dataset.hour}${td.colSpan > 1 ? `×${td.colSpan}` : ''}`;
      const cls = td.className === '' ? '' : `(${td.className})`;
      const card = td.querySelector<HTMLElement>('.card');
      if (card === null) return `${at}${cls}${text(td) === '' ? '' : `:${text(td)}`}`;
      const flags = card.className.replace(/^card\s?/, '');
      return (
        `${at}${cls}:${text(card.querySelector('.card-top'))}/${text(card.querySelector('.card-bottom'))}` +
        `#${card.style.background}${flags === '' ? '' : `[${flags}]`}`
      );
    });
    return `${text(head?.querySelector('.inspect'))} — ${text(head?.querySelector('.secondary'))}: ${cells.join(' ')}`;
  });
}

/** Where each drawn cell of a grid row starts and how wide it is. */
function gridSpans(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const tr of container.querySelectorAll<HTMLElement>('table.grid tbody tr')) {
    const spans = [...tr.querySelectorAll<HTMLTableCellElement>('td[data-day]')].map(
      (td) => `${td.dataset.day}.${td.dataset.hour}×${td.colSpan}`,
    );
    out.set(tr.dataset.rowId ?? '', spans);
  }
  return out;
}

/** The tray: its head, then each group with its cards in order. */
function poolLines(): string[] {
  const out = [text(container.querySelector('.pool-count'))];
  for (const group of container.querySelectorAll('.pool-group')) {
    const cards = [...group.querySelectorAll<HTMLElement>('.pool-card')].map(
      (c) => `${c.dataset.lesson}:${c.dataset.size}:${text(c)}#${c.style.background}`,
    );
    out.push(`${group.getAttribute('aria-label') ?? ''}: ${cards.join(' ')}`);
  }
  return out;
}

/**
 * The bar as `class :: what it announces | what it only shows`. The live
 * region is read through its ROLE, so a counter that slips back into it (and
 * is read out many times a second) changes the line.
 */
function bar(): string {
  const el = container.querySelector('.reason-bar');
  const count = el?.querySelector('.reason-count');
  return (
    `${el?.className ?? ''}${el?.getAttribute('aria-busy') === 'true' ? ' [bar busy]' : ''} :: ` +
    `${text(el?.querySelector('[role="status"]'))}${count ? ` | ${text(count)}` : ''}`
  );
}

/** One line per printed page: its title, then each day's cells as `span:text`. */
function printLines(): string[] {
  return [...container.querySelectorAll('.print-page')].map((page) => {
    const title = [...page.querySelectorAll('h2 span.p-title-main, h2 span.p-title-sub')]
      .map(text)
      .join(' / ');
    const days = [...page.querySelectorAll('tbody tr')].map((tr) =>
      [...tr.querySelectorAll<HTMLTableCellElement>('td')]
        .map(
          (td) =>
            `${td.colSpan}${td.className === '' ? '' : `(${td.className})`}:${text(td)}` +
            `${td.style.background === '' ? '' : `#${td.style.background}`}`,
        )
        .join(' '),
    );
    return [title, ...days].join('\n  ');
  });
}

/**
 * The printed cells of one page as the grid would name them, `gün.saat×n`,
 * worked out from where each <td> falls in its row.
 */
function printSpans(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const pages = [...container.querySelectorAll('.print-page')];
  for (const [p, page] of pages.entries()) {
    const spans: string[] = [];
    for (const [g, tr] of [...page.querySelectorAll('tbody tr')].entries()) {
      let hour = 0;
      for (const td of tr.querySelectorAll<HTMLTableCellElement>('td')) {
        spans.push(`${g}.${hour}×${td.colSpan}`);
        hour += td.colSpan;
      }
    }
    out.set(String(p), spans);
  }
  return out;
}

// ------------------------------------------------------------------ testler

describe('Program ızgarası', () => {
  it('sınıf görünümü: teneffüs bloğu keser, 2+1 iki hücre kalır, kapalı saat görünür', () => {
    drawProgram(world(), { view: 'class' });
    expect(gridLines()).toMatchInlineSnapshot(`
      [
        "510 SAY — A dersliği: 0.0(day-first unavailable) 0.1(block-cont):MÇ/Mat#rgb(195, 162, 205) | 0.2×2(block-wide block-in):MÇ/Mat#rgb(195, 162, 205) 0.4 1.0(day-first band) 1.1(band) 1.2(band) | 1.3(band) 1.4(band):MÇ/Mat#rgb(195, 162, 205)[conflict]",
        "511 — derslik yok: 0.0(day-first):MÇ/Mat#rgb(195, 162, 205) 0.1 | 0.2 0.3 0.4(unavailable) 1.0×2(day-first block-wide band):AY/Fzk#rgb(159, 242, 146)[pinned] 1.2(band):AY/Fzk#rgb(159, 242, 146) | 1.3(band) 1.4(band)",
      ]
    `);
  });

  it('öğretmen görünümü: aynı bloklar, satırı öğretmen, hücrede sınıf ve derslik', () => {
    drawProgram(world(), { view: 'teacher' });
    expect(gridLines()).toMatchInlineSnapshot(`
      [
        "MÇ — Mat: 0.0(day-first):511/#rgb(195, 162, 205) 0.1(block-cont):510 SAY/A#rgb(195, 162, 205) | 0.2×2(block-wide block-in):510 SAY/A#rgb(195, 162, 205) 0.4 1.0(day-first band) 1.1(band) 1.2(band) | 1.3(band) 1.4(band):510 SAY/A#rgb(195, 162, 205)[conflict]",
        "Yılmaz — AY · Fzk · Kim: 0.0(day-first) 0.1 | 0.2 0.3 0.4 1.0×2(day-first block-wide band):511/#rgb(159, 242, 146)[pinned] 1.2(band):511/#rgb(159, 242, 146) | 1.3(band) 1.4(band)",
        "ZK — Mat: 0.0(day-first) 0.1 | 0.2 0.3 0.4 1.0(day-first band) 1.1(band) 1.2(band) | 1.3(band) 1.4(band)",
      ]
    `);
  });

  it('kart rengi seçilen eksenden: sınıf, derslik ve branş', () => {
    const colours = (['class', 'room', 'subject'] as const).map((colorMode) => {
      drawProgram(world(), { view: 'class', colorMode });
      return `${colorMode}: ${[...container.querySelectorAll<HTMLElement>('table.grid .card')]
        .map((c) => c.style.background)
        .join(' ')}`;
    });
    expect(colours).toMatchInlineSnapshot(`
      [
        "class: rgb(195, 162, 205) rgb(195, 162, 205) rgb(195, 162, 205) rgb(159, 242, 146) rgb(159, 242, 146) rgb(159, 242, 146)",
        "room: rgb(195, 162, 205) rgb(195, 162, 205) rgb(195, 162, 205) rgb(159, 242, 146) rgb(159, 242, 146) rgb(159, 242, 146)",
        "subject: rgb(195, 162, 205) rgb(195, 162, 205) rgb(195, 162, 205) rgb(195, 162, 205) rgb(159, 242, 146) rgb(159, 242, 146)",
      ]
    `);
  });

  it('önizleme önerilen haftayı çizer: açılan saat ve yeri değişen ders işaretli', () => {
    const state = world();
    const out: Record<string, unknown> = {};
    for (const view of ['class', 'teacher'] as const) {
      // A fresh mount per view: the preview is the screen's own state, and a
      // second press on a mounted screen would close it.
      act(() => root.render(null));
      drawProgram(state, { view, solver: advised(state) });
      const show = [...container.querySelectorAll('button')].find(
        (b) => text(b) === 'Izgarada göster',
      );
      if (show === undefined) throw new Error('"Izgarada göster" yok');
      act(() => {
        show.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      out[view] = {
        legend: text(container.querySelector('.preview-bar .preview-legend')),
        grid: gridLines(),
        pool: poolLines(),
      };
    }
    expect(out).toMatchInlineSnapshot(`
      {
        "class": {
          "grid": [
            "510 SAY — A dersliği: 0.0(day-first unavailable) 0.1(block-cont):MÇ/Mat#rgb(195, 162, 205) | 0.2×2(block-wide block-in):MÇ/Mat#rgb(195, 162, 205) 0.4:MÇ/Mat#rgb(195, 162, 205)[mark-moved] 1.0(day-first band) 1.1(band) 1.2(band) | 1.3(band) 1.4(band):MÇ/Mat#rgb(195, 162, 205)[mark-opened]",
            "511 — derslik yok: 0.0(day-first) 0.1 | 0.2 0.3 0.4(unavailable) 1.0×2(day-first block-wide band):AY/Fzk#rgb(159, 242, 146)[pinned] 1.2(band):AY/Fzk#rgb(159, 242, 146) | 1.3(band):MÇ/Mat#rgb(195, 162, 205)[mark-moved] 1.4(band)",
          ],
          "legend": "1 öğretmen saati açılıyor1 ders yer değiştiriyor",
          "pool": [
            "2 saat bekliyorsürükleyip bırakın",
            "510 SAY: L3:2:AY510 SAY0/2#rgb(159, 242, 146)",
          ],
        },
        "teacher": {
          "grid": [
            "MÇ — Mat: 0.0(day-first) 0.1(block-cont):510 SAY/A#rgb(195, 162, 205) | 0.2×2(block-wide block-in):510 SAY/A#rgb(195, 162, 205) 0.4:510 SAY/A#rgb(195, 162, 205)[mark-moved] 1.0(day-first band) 1.1(band) 1.2(band) | 1.3(band):511/#rgb(195, 162, 205)[mark-moved] 1.4(band):510 SAY/A#rgb(195, 162, 205)[mark-opened]",
            "Yılmaz — AY · Fzk · Kim: 0.0(day-first) 0.1 | 0.2 0.3 0.4 1.0×2(day-first block-wide band):511/#rgb(159, 242, 146)[pinned] 1.2(band):511/#rgb(159, 242, 146) | 1.3(band) 1.4(band)",
            "ZK — Mat: 0.0(day-first) 0.1 | 0.2 0.3 0.4 1.0(day-first band) 1.1(band) 1.2(band) | 1.3(band) 1.4(band)",
          ],
          "legend": "1 öğretmen saati açılıyor1 ders yer değiştiriyor",
          "pool": [
            "2 saat bekliyorsürükleyip bırakın",
            "AY: L3:2:510 SAYAY0/2#rgb(159, 242, 146)",
          ],
        },
      }
    `);
  });
});

describe('ders havuzu', () => {
  it('beş sıralamanın her biri, başlıklarıyla', () => {
    const sorts: PoolSort[] = ['row', 'name', 'subject', 'size', 'left'];
    const out: Record<string, string[]> = {};
    for (const view of ['class', 'teacher'] as const) {
      for (const poolSort of sorts) {
        drawProgram(world(), { view, poolSort });
        out[`${view}/${poolSort}`] = poolLines();
      }
    }
    expect(out).toMatchInlineSnapshot(`
      {
        "class/left": [
          "3 saat bekliyorsürükleyip bırakın",
          "2 saat kaldı: L3:2:AY510 SAY0/2#rgb(159, 242, 146)",
          "1 saat kaldı: L1:1:MÇ510 SAY4/5#rgb(195, 162, 205)",
        ],
        "class/name": [
          "3 saat bekliyorsürükleyip bırakın",
          "510 SAY: L3:2:AY510 SAY0/2#rgb(159, 242, 146) L1:1:MÇ510 SAY4/5#rgb(195, 162, 205)",
        ],
        "class/row": [
          "3 saat bekliyorsürükleyip bırakın",
          "510 SAY: L3:2:AY510 SAY0/2#rgb(159, 242, 146) L1:1:MÇ510 SAY4/5#rgb(195, 162, 205)",
        ],
        "class/size": [
          "3 saat bekliyorsürükleyip bırakın",
          "2 saatlik dersler: L3:2:AY510 SAY0/2#rgb(159, 242, 146)",
          "1 saatlik dersler: L1:1:MÇ510 SAY4/5#rgb(195, 162, 205)",
        ],
        "class/subject": [
          "3 saat bekliyorsürükleyip bırakın",
          "Kimya: L3:2:AY510 SAY0/2#rgb(159, 242, 146)",
          "Matematik: L1:1:MÇ510 SAY4/5#rgb(195, 162, 205)",
        ],
        "teacher/left": [
          "3 saat bekliyorsürükleyip bırakın",
          "2 saat kaldı: L3:2:510 SAYAY0/2#rgb(159, 242, 146)",
          "1 saat kaldı: L1:1:510 SAYMÇ4/5#rgb(195, 162, 205)",
        ],
        "teacher/name": [
          "3 saat bekliyorsürükleyip bırakın",
          "AY: L3:2:510 SAYAY0/2#rgb(159, 242, 146)",
          "MÇ: L1:1:510 SAYMÇ4/5#rgb(195, 162, 205)",
        ],
        "teacher/row": [
          "3 saat bekliyorsürükleyip bırakın",
          "MÇ: L1:1:510 SAYMÇ4/5#rgb(195, 162, 205)",
          "AY: L3:2:510 SAYAY0/2#rgb(159, 242, 146)",
        ],
        "teacher/size": [
          "3 saat bekliyorsürükleyip bırakın",
          "2 saatlik dersler: L3:2:510 SAYAY0/2#rgb(159, 242, 146)",
          "1 saatlik dersler: L1:1:510 SAYMÇ4/5#rgb(195, 162, 205)",
        ],
        "teacher/subject": [
          "3 saat bekliyorsürükleyip bırakın",
          "Kimya: L3:2:510 SAYAY0/2#rgb(159, 242, 146)",
          "Matematik: L1:1:510 SAYMÇ4/5#rgb(195, 162, 205)",
        ],
      }
    `);
  });

  it('branş süzgeci kartları daraltır, sayaç süzülmemiş toplamı söyler', () => {
    drawProgram(world(), { view: 'class', poolFilter: 'kimya' });
    const options = [...container.querySelectorAll('.pool-tools select option')].map(
      (o) => `${(o as HTMLOptionElement).value}=${text(o)}`,
    );
    expect({ pool: poolLines(), options }).toMatchInlineSnapshot(`
      {
        "options": [
          "row=Izgara sırası",
          "name=Ada göre",
          "subject=Branşa göre",
          "size=Uzun dersler önce",
          "left=En çok kalan",
          "=Bütün branşlar",
          "kimya=Kimya",
          "matematik=Matematik",
        ],
        "pool": [
          "2 saat bekliyor1 saat süzgeç dışında · sürükleyip bırakın",
          "510 SAY: L3:2:AY510 SAY0/2#rgb(159, 242, 146)",
        ],
      }
    `);
  });
});

describe('araç çubuğunun altındaki satır', () => {
  const result = {
    phase: 'solved' as const,
    state: world(),
    placedBlocks: 7,
    totalBlocks: 9,
    nodes: 10,
    elapsedMs: 3456,
    stuck: [] as Array<{ lessonId: string; name: string; missing: number; reason: string }>,
  };

  it('boşta, koşarken, bitince, takılınca ve durdurulunca', () => {
    const state = world();
    const lines: string[] = [];
    const say = (solver: SolverRun, view: View = 'class') => {
      drawProgram(state, { solver, view });
      lines.push(bar());
    };
    say(idle(), 'teacher');
    say(idle(), 'class');
    say(
      idle({
        running: true,
        progress: { placedBlocks: 3, totalBlocks: 9, nodes: 1, elapsedMs: 1234 },
      }),
    );
    say(idle({ applied: way(state) }));
    say(idle({ result: { ...result, state, placedBlocks: 9, stuck: [] } }));
    say(
      idle({
        result: {
          ...result,
          state,
          phase: 'stuck',
          stuck: [
            { lessonId: 'L1', name: '510 SAY — MÇ Matematik', missing: 1, reason: 'Öğretmen dolu' },
            { lessonId: 'L3', name: '510 SAY — AY Kimya', missing: 2, reason: 'Sınıf dolu' },
          ],
        },
      }),
    );
    say(
      idle({
        result: {
          ...result,
          state,
          phase: 'cancelled',
          stuck: [{ lessonId: 'L1', name: '510 SAY — MÇ Matematik', missing: 1, reason: 'x' }],
        },
      }),
    );
    expect(lines).toMatchInlineSnapshot(`
      [
        "reason-bar :: Yerleşmiş dersi sürükleyerek taşıyın · Klavye: T ile alın",
        "reason-bar :: Yerleşmiş dersi sürükleyerek taşıyın · Klavye: T ile alın",
        "reason-bar busy :: Program yapılıyor… | 3/9 ders · 1,2 sn",
        "reason-bar ok :: Öneri uygulandı ve program dizildi.",
        "reason-bar ok :: Bütün 8 saat yerleşti.",
        "reason-bar bad :: 8 / 11 saat yerleşti. 510 SAY — MÇ Matematik: 1 saat yerleşemedi. Öğretmen dolu (ve 2 saat daha).",
        "reason-bar warn :: Durduruldu. 8 / 11 saat yerleşti. 510 SAY — MÇ Matematik: 1 saat yerleşemedi. x.",
      ]
    `);
  });
});

describe('basılan kâğıt', () => {
  it('sınıf ve öğretmen sayfası: teneffüste kesilen blok, kalın kenar, renk', () => {
    drawPrint(world());
    expect(printLines()).toMatchInlineSnapshot(`
      [
        "510 SAY sınıfı · Haftalık ders programı / Deneme Dershanesi · A dersliği
        1: 1(p-break):MatMÇ#rgb(195, 162, 205) 2:MatMÇ#rgb(195, 162, 205) 1:
        1: 1: 1(p-break): 1: 1:MatMÇ#rgb(195, 162, 205)",
        "511 sınıfı · Haftalık ders programı / Deneme Dershanesi
        1:MatMÇ#rgb(195, 162, 205) 1(p-break): 1: 1: 1:
        2:FzkAY#rgb(159, 242, 146) 1(p-break):FzkAY#rgb(159, 242, 146) 1: 1:",
        "MÇ (MÇ) · Haftalık ders programı / Deneme Dershanesi · Matematik
        1:511#rgb(159, 242, 146) 1(p-break):510 SAYA#rgb(195, 162, 205) 2:510 SAYA#rgb(195, 162, 205) 1:
        1: 1: 1(p-break): 1: 1:510 SAYA#rgb(195, 162, 205)",
        "Ayşe Yılmaz (AY) · Haftalık ders programı / Deneme Dershanesi · Fizik · Kimya
        1: 1(p-break): 1: 1: 1:
        2:511#rgb(159, 242, 146) 1(p-break):511#rgb(159, 242, 146) 1: 1:",
        "ZK (ZK) · Haftalık ders programı / Deneme Dershanesi · Matematik
        1: 1(p-break): 1: 1: 1:
        1: 1: 1(p-break): 1: 1:",
      ]
    `);
  });
});

describe('teneffüste blok kesme: ekran ile kâğıt', () => {
  /**
   * The grid cuts with `continues` and a walk (Grid.tsx), the sheet with
   * `blockSpans()` and a clamp (Print.tsx). Two algorithms for one rule; this
   * says whether they draw the same cells.
   */
  function compare(state: State) {
    const ids = (view: View) =>
      view === 'class' ? state.classes.map((x) => x.id) : state.teachers.map((x) => x.id);
    const screen = (view: View) => {
      drawProgram(state, { view });
      const spans = gridSpans();
      return ids(view).map((id) => spans.get(id) ?? []);
    };
    const classes = screen('class');
    const teachers = screen('teacher');
    drawPrint(state);
    const pages = [...printSpans().values()];
    return {
      screen: [...classes, ...teachers],
      paper: pages,
    };
  }

  it('el yapımı dünyada aynı hücreler', () => {
    const { screen, paper } = compare(world());
    expect(paper).toEqual(screen);
  });

  it('tam dolu kursun dizili haftasında aynı hücreler', () => {
    const state = parseState(
      readFileSync(
        join(import.meta.dirname, '../../fixtures', 'tam-dolu-kurs-dizili.json'),
        'utf8',
      ),
    );
    if (state === null) throw new Error('tam-dolu-kurs-dizili.json okunamadı');
    expect(Object.keys(activePlacements(state)).length).toBeGreaterThan(100);
    const { screen, paper } = compare(state);
    expect(paper).toEqual(screen);
  });

  /**
   * The place they used to part (TODO RK15). The screen walks the teacher's
   * ROW: MÇ's 510 block covers Salı 1–2 and the 511 hour under it is not drawn.
   * The sheet asked each hour's own class, drew the 511 hour as well, and a
   * four-hour day printed five columns. It now walks the row too.
   */
  it('aynı saatte iki sınıfa yazılmış öğretmende kâğıt ızgaranın hücrelerini çiziyor (RK15)', () => {
    const { screen, paper } = compare(doubleBooked());
    expect(paper).toEqual(screen);
    expect(paper[paper.length - 1]).toEqual(['0.0×2', '0.2×1', '0.3×1']);
  });

  /**
   * The same, with the 511 lesson a two-hour block under the second hour of
   * 510's: the screen's walk carries on into it and draws one three-hour cell.
   * Skipping only what the 510 block covers would have left Salı 3 undrawn.
   */
  it('alttaki ders de blok olunca kâğıt sütun kaybetmiyor (RK15)', () => {
    const base = doubleBooked();
    const state: State = {
      ...base,
      lessons: base.lessons.map((x) => (x.id === 'L4' ? { ...x, weeklyHours: 2, blocks: [2] } : x)),
    };
    const placed = replaceActiveGrid(state, {
      placements: { ...activePlacements(state), [placementKey('s511', 0, 2)]: 'L4' },
    });
    const { screen, paper } = compare(placed);
    expect(paper).toEqual(screen);
    expect(paper[paper.length - 1]).toEqual(['0.0×3', '0.3×1']);
  });
});

// ------------------------------------------------- soru çözüm saatleri (v20)

/** `world()` and two question-solving hours: ZK on Salı 3, AY on Salı 4. */
function studying(): State {
  return replaceActiveGrid(world(), {
    study: { [closedKey('oZK', 0, 2)]: 1, [closedKey('oAY', 0, 3)]: 1 },
  });
}

describe('soru çözüm saatleri (B5, B7, B9)', () => {
  it('öğretmen görünümü: SÇ hücresi ayrı renk sınıfında, boş saat tıklanır, dolu ve kapalı saat değil', () => {
    drawProgram(studying(), { view: 'teacher' });
    const zk = container.querySelector('tr[data-row-id="oZK"]')!;
    const cell = (row: Element, day: number, hour: number) =>
      row.querySelector<HTMLElement>(`td[data-day="${day}"][data-hour="${hour}"]`)!;
    expect(cell(zk, 0, 2).classList.contains('study')).toBe(true);
    expect(text(cell(zk, 0, 2))).toBe('SÇ');
    expect(cell(zk, 0, 2).getAttribute('aria-label')).toBe('Soru çözüm saati');
    expect(cell(zk, 0, 2).dataset.slot).toBe('study');
    expect(cell(zk, 0, 1).dataset.slot).toBe('free');
    // A lesson's hour and a closed hour of MÇ are neither.
    const mc = container.querySelector('tr[data-row-id="oMC"]')!;
    expect(cell(mc, 0, 1).dataset.slot).toBeUndefined();
    expect(cell(mc, 1, 4).dataset.slot).toBeUndefined();
    // Another teacher's hour is not drawn on this row.
    expect(cell(zk, 0, 3).classList.contains('study')).toBe(false);
    expect(
      container.querySelector('tr[data-row-id="oAY"] td[data-hour="3"][data-day="0"]')!.className,
    ).toContain('study');
  });

  it('sınıf görünümü soru çözümünü çizmiyor ve hücrelere tık yolu vermiyor (B7)', () => {
    drawProgram(studying(), { view: 'class' });
    expect(container.querySelector('.study')).toBeNull();
    expect(container.querySelector('[data-slot]')).toBeNull();
    expect(container.textContent).not.toContain('SÇ');
    expect(container.textContent).not.toContain('Soru çözüm');
  });

  it('sınıf kâğıdında "Soru çözüm" geçmiyor, soru çözümü olan okulda da (B9)', () => {
    drawPrint(studying(), 'classes');
    const pages = container.querySelectorAll('.print-page');
    expect(pages.length).toBe(2);
    expect(container.innerHTML).not.toContain('Soru çözüm');
    expect(container.innerHTML).not.toContain('SÇ');
    // The same pages as for a school with none: a study hour changes nothing here.
    const withStudy = printLines();
    act(() => root.unmount());
    root = createRoot(container);
    drawPrint(world(), 'classes');
    expect(printLines()).toEqual(withStudy);
  });

  it('bütün öğretmen sayfaları soru çözümünü taşıyor, aynı baskıdaki sınıf sayfaları taşımıyor (B10, B9)', () => {
    drawPrint(studying(), 'both');
    const pages = [...container.querySelectorAll('.print-page')];
    const study = (page: Element) =>
      [...page.querySelectorAll('td.p-study .p-top:not(.p-short)')].map(text);
    const of = (title: string) => pages.find((p) => text(p.querySelector('h2')).includes(title))!;
    expect(study(of('ZK (ZK)'))).toEqual(['Soru çözümü']);
    expect(study(of('Ayşe Yılmaz (AY)'))).toEqual(['Soru çözümü']);
    expect(study(of('MÇ (MÇ)'))).toEqual([]);
    const classPages = pages.filter((p) => text(p.querySelector('h2')).includes('sınıfı'));
    expect(classPages).toHaveLength(2);
    for (const page of classPages) expect(page.innerHTML).not.toContain('Soru çözüm');
  });

  it('Çıktı özeti yalnız soru çözümü olan öğretmenin sayfasını boş saymıyor', () => {
    // Regression: ZK has no lesson, only a question-solving hour, and his page
    // was counted "tamamen boş" although it prints one.
    const warning = () => text(container.querySelector('.warn-box'));
    drawPrint(world(), 'teachers');
    expect(warning()).toContain('1 tanesi tamamen boş');
    act(() => root.unmount());
    root = createRoot(container);
    drawPrint(studying(), 'teachers');
    expect(container.querySelector('.warn-box')).toBeNull();
  });
});
