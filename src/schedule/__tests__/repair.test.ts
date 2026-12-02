// The repair pass is allowed to MOVE things, which makes it the one part of the
// solver that can take a lesson off the grid. So what is tested here is mostly
// what it must NEVER do: touch a pin, touch a stranded block, or hand back a
// week emptier than the one it was given.

import { describe, expect, it } from 'vitest';
import { buildIndex, place, placementKey, setBlockPinned } from '../../constraints';
import { DEFAULT_BELL, DEFAULT_LIMITS, DEFAULT_RULES, NO_TEACHER_LIMITS } from '../../entities';
import { blankProgram, activePlacements, replaceActiveGrid } from '../../state/programs';
import { createRepair, splitBlocks } from '../repair';
import type { RuleLevel, State } from '../../types';
import { SCHEMA_VERSION } from '../../types';
import { closedKey } from '../../keys';
import { illegalBlocks } from '../../testing/worlds';

const NONE = { teacherIds: [], classIds: [], dayNames: [] };

/** 2 days x 4 hours. One room, shared by 510 and 511. */
function build(): State {
  return {
    schemaVersion: SCHEMA_VERSION,
    settings: {
      schoolName: '',
      days: [
        { name: 'Pazartesi', longBreakAfter: 0 },
        { name: 'Salı', longBreakAfter: 0 },
      ],
      hours: ['1', '2', '3', '4'],
      bell: { ...DEFAULT_BELL },
      limits: { ...DEFAULT_LIMITS },
      rules: { ...DEFAULT_RULES },
      subjects: [],
      subjectShorts: {},
      fixedClassWeek: true,
    },
    rooms: [{ id: 'dA', name: 'A' }],
    teachers: [
      { id: 'oMC', name: 'Mehmet Çelik', short: 'MÇ', subject: 'Matematik', subject2: '', gender: '', color: 0, limits: { ...NO_TEACHER_LIMITS } },
      { id: 'oAV', name: 'Ayşe Var', short: 'AV', subject: 'Fizik', subject2: '', gender: '', color: 1, limits: { ...NO_TEACHER_LIMITS } },
    ],
    classes: [
      { id: 's510', name: '510', roomId: null, color: 0, maxSameLessonPerDay: null },
      { id: 's511', name: '511', roomId: null, color: 1, maxSameLessonPerDay: null },
    ],
    lessons: [
      { id: 'x1', classId: 's510', teacherId: 'oMC', weeklyHours: 3, blocks: [], second: false, maxPerDay: null },
      { id: 'x2', classId: 's511', teacherId: 'oMC', weeklyHours: 3, blocks: [], second: false, maxPerDay: null },
      { id: 'x3', classId: 's510', teacherId: 'oAV', weeklyHours: 2, blocks: [2], second: false, maxPerDay: null },
    ],
    unavailable: {},
    programs: [blankProgram()],
    activeProgramId: 'program-1',
  };
}

function withRule(
  d: State,
  name: keyof State['settings']['limits'],
  limit: number,
  level: RuleLevel,
): State {
  return {
    ...d,
    settings: {
      ...d.settings,
      limits: { ...d.settings.limits, [name]: limit },
      rules: { ...d.settings.rules, [name]: level },
    },
  };
}

/**
 * ONE day, FOUR hours, one class, two teachers. Small enough that the only
 * arrangement that fits can be named out loud, which is what the two mutation
 * gates below need: a world where the wrong answer is a DIFFERENT number, not
 * merely a different-looking grid.
 *
 *   xA  3 hours as one block  (teacher MÇ)  -> only 0-2 or 1-3
 *   xB  `bHours` single hours (teacher AV)
 */
function tiny(bHours: number): State {
  const base = build();
  return {
    ...base,
    settings: {
      ...base.settings,
      days: [{ name: 'Pazartesi', longBreakAfter: 0 }],
    },
    classes: [{ id: 's510', name: '510', roomId: null, color: 0, maxSameLessonPerDay: null }],
    lessons: [
      { id: 'xA', classId: 's510', teacherId: 'oMC', weeklyHours: 3, blocks: [3], second: false, maxPerDay: null },
      { id: 'xB', classId: 's510', teacherId: 'oAV', weeklyHours: bHours, blocks: [], second: false, maxPerDay: null },
    ],
  };
}

/** Runs a repair pass to completion (or to `rounds` chunks) and returns the grid. */
function run(base: State, rounds = 200): State {
  const placements = { ...activePlacements(base) };
  const work = replaceActiveGrid(base, { placements });
  const ix = buildIndex(work);
  const repair = createRepair(work, placements, ix, splitBlocks(work, ix, NONE), {
    seed: 1,
    exclusions: NONE,
  });
  for (let n = 0; n < rounds; n++) if (repair.step(200)) break;
  return replaceActiveGrid(base, { placements: repair.best() });
}

describe('splitBlocks', () => {
  it('havuzdaki blokları evsiz, ızgaradakileri yerinde sayar', () => {
    const d = place(build(), 'x1', 0, 0);
    const split = splitBlocks(d, buildIndex(d), NONE);
    expect(split.frozen).toEqual([]);
    const homeless = split.movable.filter((block) => block.at === null);
    // x1 put one of its three singles down; x2 owes 3, x3 owes one 2-block.
    expect(split.movable.length - homeless.length).toBe(1);
    expect(homeless.map((block) => block.lesson.id).sort()).toEqual(['x1', 'x1', 'x2', 'x2', 'x2', 'x3']);
  });

  it('SABİTLENMİŞ blok donuk tarafta', () => {
    let d = place(build(), 'x3', 0, 0);
    d = setBlockPinned(d, 's510', 0, 0, true);
    const split = splitBlocks(d, buildIndex(d), NONE);
    expect(split.frozen.map((block) => block.lesson.id)).toEqual(['x3']);
    expect(split.movable.some((block) => block.at !== null)).toBe(false);
  });

  it('KAPALI saatte mahsur kalmış blok donuk tarafta (ilke 6)', () => {
    // Placed first, then the hour is closed under it. Picking it up would be a
    // one-way trip: blocker() would never let it back.
    let d = place(build(), 'x3', 0, 0);
    d = { ...d, unavailable: { ...d.unavailable, [closedKey('oAV', 0, 1)]: 1 } };
    const split = splitBlocks(d, buildIndex(d), NONE);
    expect(split.frozen.map((block) => block.lesson.id)).toEqual(['x3']);
  });

  it('kapsam dışı bırakılan dersin blokları donuk ve havuzu sayılmaz', () => {
    const d = place(build(), 'x1', 0, 0);
    const exclusions = { teacherIds: [], classIds: ['s510'], dayNames: [] };
    const split = splitBlocks(d, buildIndex(d), exclusions);
    expect(split.frozen.map((block) => block.lesson.id)).toEqual(['x1']);
    expect(split.movable.every((block) => block.lesson.classId === 's511')).toBe(true);
  });

  it('kapsam dışı bırakılan GÜNdeki blok donuk', () => {
    const d = place(build(), 'x1', 1, 0);
    const exclusions = { teacherIds: [], classIds: [], dayNames: ['Salı'] };
    const split = splitBlocks(d, buildIndex(d), exclusions);
    expect(split.frozen.map((block) => block.lesson.id)).toEqual(['x1']);
  });
});

describe('createRepair', () => {
  it('boş haftayı doldurur ve her blok blocker()a göre yasal durur', () => {
    const out = run(build());
    expect(Object.keys(activePlacements(out))).toHaveLength(8);
    expect(illegalBlocks(out)).toEqual([]);
  });

  it('aynı tohum aynı ızgarayı verir', () => {
    const a = run(build());
    const b = run(build());
    expect(activePlacements(a)).toEqual(activePlacements(b));
  });

  it('sabitlenmiş blok, HAFTAYI KAPATACAK olsa bile kıpırdamaz', () => {
    // The pin is placed where it hurts, deliberately: a single hour in the
    // MIDDLE of a four-hour day. xA is one 3-hour block, so it has exactly two
    // homes (0-2 and 1-3) and the pin sits in both of them. Honour the pin and
    // xA never goes down; ignore it and the week closes completely by sliding
    // xB one hour to the right. So the wrong answer here is a different NUMBER,
    // not a different-looking grid.
    let d = place(tiny(1), 'xB', 0, 1);
    d = setBlockPinned(d, 's510', 0, 1, true);

    const out = run(d, 400);
    const grid = activePlacements(out);
    expect(grid[placementKey('s510', 0, 1)]).toBe('xB');
    expect(Object.values(grid).filter((x) => x === 'xA')).toHaveLength(0);
    expect(illegalBlocks(out)).toEqual([]);
  });

  it('mahsur blok yerinde kalır, havuza düşmez (ilke 6)', () => {
    let d = place(build(), 'x3', 0, 0);
    d = { ...d, unavailable: { ...d.unavailable, [closedKey('oAV', 0, 1)]: 1 } };
    const before = { ...activePlacements(d) };
    const out = run(d);
    expect(activePlacements(out)[placementKey('s510', 0, 0)]).toBe('x3');
    expect(activePlacements(out)[placementKey('s510', 0, 1)]).toBe('x3');
    expect(Object.keys(activePlacements(out)).length).toBeGreaterThanOrEqual(
      Object.keys(before).length,
    );
  });

  it('verildiğinden AZ saat geri vermez', () => {
    // Four hours of room, five hours of lesson: something must stay homeless,
    // and the search will keep throwing blocks out to try the other shape.
    // xA (a 3-hour block) plus one hour of xB is FOUR — the fullest the week
    // can be — and one more ejection of xA to fit the second xB single would
    // leave two. Without the "never below the best" gate that two is what comes
    // back, and the reader's week loses two taught hours to a rearrangement
    // that did not work out.
    const d = run(tiny(2), 400);
    expect(Object.keys(activePlacements(d))).toHaveLength(4);
  });

  it('yerleşmiş bir blok, sığmayan bir blok uğruna FEDA EDİLMEZ', () => {
    // The same world, but started from a week that already holds the 3-block.
    // Whatever repair tries, it may not hand back less than it was handed.
    const start = place(place(place(tiny(2), 'xA', 0, 0), 'xA', 0, 1), 'xA', 0, 2);
    const before = Object.keys(activePlacements(start)).length;
    const out = run(start, 400);
    expect(Object.keys(activePlacements(out)).length).toBeGreaterThanOrEqual(before);
    expect(illegalBlocks(out)).toEqual([]);
  });

  it('Engelle seviyesindeki kuralı ÇİĞNEMEZ', () => {
    // One hour of the same lesson per day, enforced. 510 has 3 hours of x1 and
    // only 2 days, so at most 2 of them can ever go down.
    const d = withRule(build(), 'maxSameLessonPerDay', 1, 'block');
    const out = run(d);
    expect(illegalBlocks(out)).toEqual([]);
    for (const day of [0, 1]) {
      const hours = [0, 1, 2, 3].filter(
        (hour) => activePlacements(out)[placementKey('s510', day, hour)] === 'x1',
      );
      expect(hours.length).toBeLessThanOrEqual(1);
    }
  });

  it('öğretmen aynı saatte iki sınıfa giremez', () => {
    const out = run(build());
    const grid = activePlacements(out);
    for (let day = 0; day < 2; day++) {
      for (let hour = 0; hour < 4; hour++) {
        const one = grid[placementKey('s510', day, hour)];
        const two = grid[placementKey('s511', day, hour)];
        const bothMC = one !== undefined && two !== undefined && one !== 'x3';
        expect(bothMC).toBe(false);
      }
    }
  });

  it('stats gerçekten sayar', () => {
    const base = build();
    const placements = { ...activePlacements(base) };
    const work = replaceActiveGrid(base, { placements });
    const ix = buildIndex(work);
    const repair = createRepair(work, placements, ix, splitBlocks(work, ix, NONE), {
      seed: 1,
      exclusions: NONE,
    });
    expect(repair.stats().bestHours).toBe(0);
    while (!repair.step(200)) { /* to completion */ }
    const stats = repair.stats();
    expect(stats.bestHours).toBe(8);
    expect(stats.missingHours).toBe(0);
    expect(stats.missingBlocks).toBe(0);
    expect(stats.iterations).toBeGreaterThan(0);
    expect(stats.blockerCalls).toBeGreaterThan(0);
  });

  it('kapsam dışı gün BOŞ kalır', () => {
    const base = build();
    const exclusions = { teacherIds: [], classIds: [], dayNames: ['Salı'] };
    const placements: Record<string, string> = {};
    const work = replaceActiveGrid(base, { placements });
    const ix = buildIndex(work);
    const repair = createRepair(work, placements, ix, splitBlocks(work, ix, exclusions), {
      seed: 1,
      exclusions,
    });
    for (let n = 0; n < 200; n++) if (repair.step(200)) break;
    const grid = repair.best();
    expect(Object.keys(grid).some((key) => key.split('|')[1] === '1')).toBe(false);
  });
});
