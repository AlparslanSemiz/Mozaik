// The Program screen's working, asked directly (pure/programView.ts).
//
// `programScreen.test.tsx` pins what the screen DRAWS; this file asks the
// rules that drawing cannot show on a small world: that a lesson's biggest
// card comes first in every order of the tray, that "opened" wins where a cell
// is both opened and moved,
// and the small answers the menu and the head of the tray lean on.

import {
  buildIndex,
  closedKey,
  dropMap,
  place,
  placementKey,
  setBlockPinned,
} from '../constraints';
import { replaceActiveGrid } from '../grid';
import {
  buildPool,
  buildRows,
  classOfCell,
  describeBar,
  describeMenu,
  describeStrip,
  dropNotice,
  keepSameRows,
  markPreview,
  movedNotice,
  roomLetter,
  waitingSubjects,
  type BarRun,
  type ColorOf,
} from './programView';
import { translate } from '../../leaf/i18n/i18n';
import type { PoolSort, State } from '../../leaf/model/types';
import { makeWorld } from '../worlds';

const t = (key: string, vars?: Record<string, string | number>) => translate('tr', key, vars);
const byTeacher: ColorOf = (d, lesson) => d.teachers.findIndex((x) => x.id === lesson.teacherId);

/**
 * Two lessons that each owe cards of more than one size: L1 is 2+2+1 and L2 is
 * 2+1, nothing placed, both in 510. In the class view every card has the same
 * row, so the tail of the comparator is what orders a lesson's own cards.
 */
function world(): State {
  return makeWorld({
    days: 2,
    hours: 4,
    teachers: [
      { id: 'oMC', short: 'MÇ' },
      { id: 'oAY', short: 'AY', subject: 'Fizik' },
    ],
    classes: [{ id: 's510', name: '510', roomId: 'dA' }],
    lessons: [
      { id: 'L1', classId: 's510', teacherId: 'oMC', weeklyHours: 5, blockSize: 2 },
      { id: 'L2', classId: 's510', teacherId: 'oAY', weeklyHours: 3, blockSize: 2 },
    ],
  });
}

describe('havuz', () => {
  const sorts: PoolSort[] = ['row', 'name', 'subject', 'size', 'left'];

  it.each(sorts)('%s sırasında bir dersin büyük bloğu önce', (sort) => {
    const d = world();
    const { cards } = buildPool(d, buildIndex(d), 'class', sort, '', byTeacher, t);
    // Within one lesson the biggest block comes first. ('size' puts a lesson's
    // two-hour and one-hour cards under different headings, which is the
    // order itself.) The deck, a lesson's identical blocks as one run, gets no
    // assertion of its own: the cards are pushed lesson by lesson and the sort
    // is stable, so identical blocks tie on every key and stay together
    // whatever the tail says. No mutation of the tail could turn it red.
    if (sort !== 'size') {
      for (const id of ['L1', 'L2']) {
        const sizes = cards.filter((c) => c.lessonId === id).map((c) => c.size);
        expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
      }
    }
    expect(cards).toHaveLength(5);
  });

  it('sayaç süzgeçten önce sayar, tamamlanan ders kart vermez', () => {
    const d = world();
    const ix = buildIndex(d);
    const all = buildPool(d, ix, 'class', 'row', '', byTeacher, t);
    const fizik = buildPool(d, ix, 'class', 'row', 'fizik', byTeacher, t);
    // `total` counts hours: the head says hours, never lessons.
    expect([all.total, all.completed, all.cards.length]).toEqual([8, 0, 5]);
    expect([fizik.total, fizik.cards.map((c) => c.lessonId)]).toEqual([8, ['L2', 'L2']]);

    // L2 laid out whole (2+1 on the first day): it counts as done, not waiting.
    const done = replaceActiveGrid(d, {
      placements: {
        [placementKey('s510', 0, 0)]: 'L2',
        [placementKey('s510', 0, 1)]: 'L2',
        [placementKey('s510', 0, 3)]: 'L2',
      },
    });
    const rest = buildPool(done, buildIndex(done), 'class', 'row', '', byTeacher, t);
    expect([rest.total, rest.completed, new Set(rest.cards.map((c) => c.lessonId))]).toEqual([
      5,
      1,
      new Set(['L1']),
    ]);
  });

  it('bekleyen branşlar', () => {
    expect(waitingSubjects(world())).toEqual([
      ['fizik', 'Fizik'],
      ['matematik', 'Matematik'],
    ]);
  });
});

describe('ızgara', () => {
  it('önizlemede hem açılan hem yeri değişen hücre "açılan" işaretini alır', () => {
    const d = makeWorld({
      days: 2,
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: [{ id: 's510', name: '510', roomId: 'dA' }],
      lessons: [{ id: 'L1', classId: 's510', teacherId: 'oMC', weeklyHours: 1 }],
      placements: { [placementKey('s510', 0, 1)]: 'L1' },
    });
    const rows = buildRows(d, buildIndex(d), 'class', byTeacher, t);
    const diff = {
      opened: new Set([closedKey('oMC', 0, 1)]),
      moved: new Set([placementKey('s510', 0, 1)]),
      movedBlocks: 1,
    };
    const marked = markPreview(rows, d, diff, 'class');
    expect(marked[0]?.cells[1]?.mark).toBe('opened');
    const onlyMoved = markPreview(rows, d, { ...diff, opened: new Set() }, 'class');
    expect(onlyMoved[0]?.cells[1]?.mark).toBe('moved');
  });

  it('bir yerleşimden sonra yalnız değişen satır yeni nesne, değişmeyen eskisi', () => {
    const d = makeWorld({
      days: 2,
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: [
        { id: 's510', name: '510', roomId: null },
        { id: 's511', name: '511', roomId: null },
      ],
      lessons: [{ id: 'L1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 }],
      placements: { [placementKey('s510', 0, 1)]: 'L1' },
    });
    const rowsOf = (x: State) => buildRows(x, buildIndex(x), 'class', byTeacher, t);
    const before = rowsOf(d);
    // The same plan built again: the very same array comes back.
    expect(keepSameRows(before, rowsOf(d))).toBe(before);
    const moved = replaceActiveGrid(d, {
      placements: { [placementKey('s510', 1, 2)]: 'L1' },
    });
    const after = keepSameRows(before, rowsOf(moved));
    expect(after).not.toBe(before);
    expect(after[0]).not.toBe(before[0]);
    expect(after[0]?.cells[1 * 4 + 2]?.lessonId).toBe('L1');
    expect(after[0]?.cells[1]).toBeNull();
    expect(after[1]).toBe(before[1]);
    expect(keepSameRows(null, before)).toBe(before);
  });

  it('soru çözüm saati yalnız öğretmen satırında, ve yalnız o satır değişince yeniden çiziliyor', () => {
    const d = world();
    const teacherRows = (x: State) => buildRows(x, buildIndex(x), 'teacher', byTeacher, t);
    const before = teacherRows(d);
    const withStudy = replaceActiveGrid(d, { study: { [closedKey('oMC', 1, 1)]: 1 } });
    const after = keepSameRows(before, teacherRows(withStudy));
    expect(after).not.toBe(before);
    expect(after[0]?.study[1 * 4 + 1]).toBe(true);
    expect(after[0]?.study.filter(Boolean)).toHaveLength(1);
    // Only that teacher's row is new; every other keeps its drawing.
    expect(after.slice(1).every((row, i) => row === before[i + 1])).toBe(true);
    // The class view has none, whatever the plan holds.
    const classRows = buildRows(withStudy, buildIndex(withStudy), 'class', byTeacher, t);
    expect(classRows.every((row) => row.study.every((x) => !x))).toBe(true);
  });

  it('boş saate tık: öğretmen görünümünde ekle, soru çözümünde kaldır, dolu saatte ve sınıfta hiçbiri', () => {
    const d = makeWorld({
      days: 2,
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      lessons: [{ id: 'L1', classId: 's510', teacherId: 'oMC', weeklyHours: 1 }],
      placements: { [placementKey('s510', 0, 2)]: 'L1' },
      unavailable: { [closedKey('oMC', 1, 3)]: 1 },
    });
    const withOne = replaceActiveGrid(d, { study: { [closedKey('oMC', 0, 0)]: 1 } });
    const slot = (x: State, view: 'teacher' | 'class', rowId: string, day: number, hour: number) =>
      describeMenu(x, buildIndex(x), view, { rowId, day, hour }).slot;
    expect(slot(withOne, 'teacher', 'oMC', 0, 1)).toBe('free');
    expect(slot(withOne, 'teacher', 'oMC', 0, 0)).toBe('study');
    expect(slot(withOne, 'teacher', 'oMC', 0, 2)).toBeNull(); // in a lesson (B4)
    expect(slot(withOne, 'teacher', 'oMC', 1, 3)).toBeNull(); // closed
    expect(slot(withOne, 'class', 's510', 0, 1)).toBeNull();
    expect(describeMenu(withOne, buildIndex(withOne), 'teacher', null).slot).toBeNull();
  });

  it('"Her gün bu saat" yalnız başka bir güne de eklenebiliyorsa (B6)', () => {
    const d = makeWorld({
      days: 2,
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      lessons: [{ id: 'L1', classId: 's510', teacherId: 'oMC', weeklyHours: 1 }],
      placements: { [placementKey('s510', 0, 2)]: 'L1' },
      unavailable: { [closedKey('oMC', 1, 3)]: 1 },
    });
    const everyDay = (view: 'teacher' | 'class', day: number, hour: number) =>
      describeMenu(d, buildIndex(d), view, { rowId: 'oMC', day, hour }).everyDay;
    expect(everyDay('teacher', 0, 1)).toBe(true);
    // Day 0 has a lesson at hour 2: only day 1 could take it.
    expect(everyDay('teacher', 1, 2)).toBe(false);
    // Day 1 is closed at hour 3: only day 0.
    expect(everyDay('teacher', 0, 3)).toBe(false);
    expect(everyDay('class', 0, 1)).toBe(false);
  });

  it('öğretmen görünümünde hücrenin sınıfı o saatteki dersten', () => {
    const d = makeWorld({
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      lessons: [{ id: 'L1', classId: 's510', teacherId: 'oMC', weeklyHours: 1 }],
      placements: { [placementKey('s510', 0, 2)]: 'L1' },
    });
    expect(classOfCell(d, 'teacher', 'oMC', 0, 2)).toBe('s510');
    expect(classOfCell(d, 'teacher', 'oMC', 0, 1)).toBeNull();
    expect(classOfCell(d, 'class', 's510', 0, 1)).toBe('s510');
  });

  it('dersliğin adı, dersliği olmayan ya da silinmiş sınıfta boş', () => {
    const ix = buildIndex(world());
    expect([roomLetter(ix, 'dA'), roomLetter(ix, null), roomLetter(ix, 'yok')]).toEqual([
      'A',
      '',
      '',
    ]);
  });
});

describe('araç çubuğunun altındaki satır', () => {
  const idle: BarRun = { running: false, progress: null, result: null, applied: null };

  it('koşu sürerken ilerlemeyi, sürmüyorsa görünümü söyler', () => {
    const running: BarRun = {
      ...idle,
      running: true,
      progress: { placedBlocks: 1, totalBlocks: 4, nodes: 0, elapsedMs: 50 },
    };
    expect(describeBar(running, 'class', t, { applied: false, result: false })).toEqual({
      text: 'Program yapılıyor…',
      counter: '1/4 ders · 0,1 sn',
      level: 'busy',
    });
    expect(describeBar(idle, 'teacher', t, { applied: false, result: false }).level).toBe('');
  });

  it('artık geçerli olmayan sonuç ve uygulanan öneri söylenmez', () => {
    const d = world();
    const said: BarRun = {
      ...idle,
      applied: {},
      result: {
        phase: 'solved',
        state: d,
        stuck: [],
        placedBlocks: 2,
        totalBlocks: 2,
        nodes: 0,
        elapsedMs: 0,
      },
    };
    expect(describeBar(said, 'class', t, { applied: false, result: false }).level).toBe('');
    expect(describeBar(said, 'class', t, { applied: false, result: true }).text).toMatch(
      /^Bütün \d+ saat yerleşti\.$/,
    );
    expect(describeBar(said, 'class', t, { applied: true, result: true }).text).toMatch(
      /^Öneri uygulandı/,
    );
  });
});

// The Program strip's counts. They were worked out inside the strip until RF10
// (TODO §8k) moved them here unchanged; these pin what the two destructive
// questions and "Otomatik diz (N)" read.
describe('şeridin sayıları', () => {
  it('boş ızgarada bütün bloklar bekliyor, silinecek saat yok', () => {
    expect(describeStrip(world())).toEqual({
      pending: 5,
      placed: 0,
      pinnedHours: 0,
      gridEmpty: true,
      allPinned: false,
    });
  });

  it('sabitlenen saat silinecekler arasında sayılmaz, hepsi sabitse kaldırma önerilir', () => {
    const placed = place(world(), 'L1', 0, 0, 2);
    const loose = describeStrip(placed);
    expect([
      loose.pending,
      loose.placed,
      loose.pinnedHours,
      loose.gridEmpty,
      loose.allPinned,
    ]).toEqual([4, 2, 0, false, false]);

    const pinned = describeStrip(setBlockPinned(placed, 's510', 0, 0, true));
    expect([pinned.pending, pinned.placed, pinned.pinnedHours, pinned.allPinned]).toEqual([
      4,
      0,
      2,
      true,
    ]);
  });
});

// The Program screen's menus and drag, moved out of `ui/program/Program.tsx`
// without a change to what they compute (2026-10-24).
describe('sağ tık menüsü ve sürükleme', () => {
  it('bir kartın menüsü bloğu, dersini ve sabitliğini okuyor', () => {
    const d = setBlockPinned(place(world(), 'L1', 0, 1, 2), 's510', 0, 1, true);
    const facts = describeMenu(d, buildIndex(d), 'class', { rowId: 's510', day: 0, hour: 2 });
    expect([facts.classId, facts.lessonId, facts.pinned]).toEqual(['s510', 'L1', true]);
    expect(describeMenu(d, buildIndex(d), 'class', null).at).toBeNull();
  });

  it('boş hücreye bırakmanın cümlesi yok, birini havuza düşürenin var', () => {
    const d = place(world(), 'L2', 0, 0, 2);
    const ix = buildIndex(d);
    const map = dropMap(d, ix, 'L1', 2, null);
    expect(dropNotice(ix, 'L1', null, map.get('1|0'))).toBe('');
    const onTop = map.get('0|0');
    expect(onTop?.evicts.length ?? 0).toBeGreaterThan(0);
    expect(dropNotice(ix, 'L1', null, onTop)).not.toBe('');
  });
});

describe('movedNotice', () => {
  // "Kalanı diz" names what it moved (denetim, 2026-11-16): up to three by
  // name, then "ve N ders daha". Six one-hour lessons in six classes, each
  // placed on its own cell; `after` moves the first k of them one hour on.
  function laid(k: number): { before: State; after: State } {
    const names = ['501', '502', '503', '504', '505', '506'];
    const base = makeWorld({
      days: 1,
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: names.map((n) => ({ id: `s${n}`, name: n, roomId: 'dA' })),
      lessons: names.map((n) => ({
        id: `L${n}`,
        classId: `s${n}`,
        teacherId: 'oMC',
        weeklyHours: 1,
      })),
    });
    // One teacher, one hour each: spread over the 4 hours is impossible for 6,
    // so the cells are written straight, the way `withLesson` does.
    const placements: Record<string, string> = {};
    const moved: Record<string, string> = {};
    names.forEach((n, i) => {
      placements[placementKey(`s${n}`, 0, 0)] = `L${n}`;
      moved[placementKey(`s${n}`, 0, i < k ? 1 : 0)] = `L${n}`;
    });
    return {
      before: replaceActiveGrid(base, { placements }),
      after: replaceActiveGrid(base, { placements: moved }),
    };
  }

  it('hiçbir şey oynamadıysa susar', () => {
    const { before } = laid(0);
    expect(movedNotice(before, before)).toBe('');
  });

  it('üç dersi adıyla söyler', () => {
    const { before, after } = laid(3);
    const said = movedNotice(before, after);
    expect(said).toContain('501 · MÇ');
    expect(said).toContain('503 · MÇ');
    expect(said).not.toContain('504');
    expect(said).not.toContain('daha');
  });

  it('dördüncüden sonrasını sayar', () => {
    const { before, after } = laid(5);
    const said = movedNotice(before, after);
    expect(said).toContain('503 · MÇ');
    expect(said).not.toContain('504');
    expect(said).toContain('ve 2 ders daha');
  });
});
