// What to CHANGE so a stuck card gets in.
//
// Every test here builds a world where one named cause is the ONLY thing in
// the way, then asks whether the engine names that cause and whether applying
// its answer actually opens the cell. "Applying it actually works" is the
// whole point: a suggestion that changes nothing is worse than no suggestion,
// because it spends the reader's trust (see the module header).

import { describe, expect, it } from 'vitest';
import { blocker, buildIndex } from '../../constraints';
import { closeHours, makeWorld } from '../../testing/worlds';
import {
  PLAN_LESSON_LIMIT,
  applyRemedy,
  lessonRemedies,
  noRemedyReason,
  pendingLessons,
  planRemedies,
  zeroSlack,
} from '../remedies';
import type { Remedy } from '../remedies';
import type { State } from '../../types';

/** The world used by most tests: one class, one teacher, one 2-hour lesson. */
function world(spec: Parameters<typeof makeWorld>[0] = {}): State {
  return makeWorld({
    hours: 4,
    teachers: [{ id: 'oMC', short: 'MÇ' }],
    classes: [{ id: 's510', name: '510', roomId: null }],
    lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 }],
    ...spec,
  });
}

/**
 * The same world with the class week UNLOCKED (v15).
 *
 * `fixedClassWeek` ships as true, so `world()` cannot be asked to open a class
 * hour and every test about that suggestion has to say it wants the other kind
 * of school. Spelling it out here is the point: the default is what my father
 * actually has, and a test that quietly flipped it would be measuring a school
 * that does not exist.
 */
function openClassWeek(spec: Parameters<typeof makeWorld>[0] = {}): State {
  return world({ fixedClassWeek: false, ...spec });
}

function remedies(d: State): Remedy[] {
  return lessonRemedies(d, buildIndex(d), 'l1');
}

function codes(list: Remedy[]): string[] {
  return list.map((r) => r.code);
}

describe('lessonRemedies — names the cause that is actually in the way', () => {
  it('a closed CLASS hour becomes "open this class hour"', () => {
    // Only hour 0 is open, so a 2-hour lesson can seat one hour and no more.
    const d = closeHours(openClassWeek(), 's510', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    const out = remedies(d);
    expect(codes(out)).toContain('openClassHour');
  });

  it('a closed TEACHER hour becomes "open this teacher hour"', () => {
    const d = closeHours(world(), 'oMC', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    expect(codes(remedies(d))).toContain('openTeacherHour');
  });

  it('a rule set to Engelle becomes "make it Uyar"', () => {
    // One hour is already down and the class may see this lesson once a day,
    // so every remaining cell is refused by the rule and nothing else.
    const d = world({
      limits: { maxSameLessonPerDay: 1 },
      rules: { maxSameLessonPerDay: 'block' },
      placements: { 's510|0|0': 'l1' },
    });
    expect(codes(remedies(d))).toContain('relaxRule');
  });

  it("a teacher's daily cap becomes \"raise the cap\"", () => {
    const d = world({
      teachers: [
        { id: 'oMC', short: 'MÇ', limits: { maxConsecutive: null, maxPerDay: 1, minPerDay: null } },
      ],
      limits: { maxSameLessonPerDay: 0 },
      rules: { maxPerDay: 'block', maxSameLessonPerDay: 'off' },
      placements: { 's510|0|0': 'l1' },
    });
    expect(codes(remedies(d))).toContain('raiseTeacherLimit');
  });

  it('a block that cannot fit the day becomes "split it into single hours"', () => {
    // A 3-hour block in a 4-hour day can only start at hour 0 or 1, and the
    // closed hour 1 kills both. As single hours it has three homes.
    const d = closeHours(
      world({ lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 3, blockSize: 3 }] }),
      's510',
      [[0, 1]],
    );
    expect(codes(remedies(d))).toContain('reshapeBlocks');
  });

  it('hours that cannot exist become "shorten the lesson", and say so', () => {
    // Capacity 2, load 4: two hours fit nowhere, in any timetable.
    const d = closeHours(
      world({ lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 4 }] }),
      's510',
      [
        [0, 2],
        [0, 3],
      ],
    );
    const reduce = remedies(d).find((r) => r.code === 'reduceLessonHours');
    expect(reduce).toBeDefined();
    expect(reduce?.change).toEqual({ kind: 'lessonHours', lessonId: 'l1', weeklyHours: 2 });
    // It does not fill cells and must not pretend to.
    expect(reduce?.unlocks).toBe(0);
    expect(reduce?.costs).toContain('yerleşen saati artırmaz');
  });
});

describe('applyRemedy — the suggestion actually opens the cell', () => {
  it('every suggestion it offers really does unlock what it claims', () => {
    const d = closeHours(world(), 's510', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    const out = remedies(d);
    expect(out.length).toBeGreaterThan(0);

    for (const r of out) {
      if (r.unlocks === 0) continue; // demand-only; nothing to unlock
      const after = applyRemedy(d, r.change);
      const ix = buildIndex(after);
      let legal = 0;
      for (let h = 0; h < after.settings.hours.length; h++) {
        if (blocker(after, ix, 'l1', 0, h, 1) === null) legal++;
      }
      // Before the change exactly one cell was legal.
      expect(legal).toBe(1 + r.unlocks);
    }
  });

  it('shortening a lesson really shortens it', () => {
    const d = closeHours(
      world({ lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 4 }] }),
      's510',
      [
        [0, 2],
        [0, 3],
      ],
    );
    const reduce = remedies(d).find((r) => r.code === 'reduceLessonHours');
    const after = applyRemedy(d, reduce!.change);
    expect(after.lessons.find((l) => l.id === 'l1')?.weeklyHours).toBe(2);
  });
});

describe('the verification pass is what makes the advice true', () => {
  // The cell is shut for the class AND for the teacher. Opening either side
  // alone changes nothing, so a proposer that trusted `blockerDetail`'s first
  // answer would offer a suggestion that does nothing when applied. This is
  // the case that made the compound remedy exist; if the engine ever goes
  // back to one-entity suggestions here, this goes red.
  function bothShut(): State {
    let d = openClassWeek();
    d = closeHours(d, 's510', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    d = closeHours(d, 'oMC', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    return d;
  }

  it('offers ONE suggestion that opens both sides, not two that open neither', () => {
    const out = remedies(bothShut());
    expect(out.length).toBeGreaterThan(0);
    const top = out[0]!;
    expect(top.change.kind).toBe('openMany');
  });

  it('and applying it really opens the cell', () => {
    const d = bothShut();
    const top = remedies(d)[0]!;
    const after = applyRemedy(d, top.change);
    const ix = buildIndex(after);
    let legal = 0;
    for (let h = 0; h < after.settings.hours.length; h++) {
      if (blocker(after, ix, 'l1', 0, h, 1) === null) legal++;
    }
    expect(legal).toBeGreaterThan(1);
  });

  // The case the gate exists for. Hour 1 is closed for the class, so it is
  // PROPOSED — but the teacher is teaching another class there, so opening it
  // changes nothing. Hours 2 and 3 are closed too and do work. A proposer that
  // skipped the measuring step would fold all three together and tell the
  // reader "any of 3 hours", which is false for one of them.
  function oneDeadCandidate(): State {
    let d = makeWorld({
      hours: 4,
      fixedClassWeek: false,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: [
        { id: 's510', name: '510', roomId: null },
        { id: 's520', name: '520', roomId: null },
      ],
      lessons: [
        { id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 },
        { id: 'l2', classId: 's520', teacherId: 'oMC', weeklyHours: 1 },
      ],
      // The teacher is busy at hour 1, in the other class.
      placements: { 's520|0|1': 'l2' },
    });
    d = closeHours(d, 's510', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    return d;
  }

  it('drops a proposal that measures zero, and does not count it as an option', () => {
    const open = remedies(oneDeadCandidate()).find((r) => r.code === 'openClassHour');
    expect(open).toBeDefined();
    // Two hours work, not three.
    expect(open?.alternatives).toBe(1);
    expect(open?.message).toContain('2 saatten herhangi biri');
  });

  it('and applies an hour that WORKS, not the earliest one proposed', () => {
    const d = oneDeadCandidate();
    const open = remedies(d).find((r) => r.code === 'openClassHour');
    // Hour 1 is the earliest closed hour but the teacher is busy there.
    expect(open?.change).toEqual({
      kind: 'openHours',
      entityId: 's510',
      cells: [{ day: 0, hour: 2 }],
    });
    const after = applyRemedy(d, open!.change);
    expect(blocker(after, buildIndex(after), 'l1', 0, 2, 1)).toBeNull();
  });

  it('says nothing at all when nothing is stuck', () => {
    // A wide open week: the lesson has plenty of homes, so there is nothing
    // to suggest and the engine must not invent something.
    expect(remedies(world())).toEqual([]);
  });

  it('never offers a suggestion whose measured gain is zero', () => {
    const out = remedies(bothShut());
    for (const r of out) {
      if (r.code === 'reduceLessonHours') continue;
      expect(r.unlocks).toBeGreaterThan(0);
    }
  });
});

describe('folding — one line per idea, not one per hour', () => {
  it('collapses same-day twins and counts them', () => {
    // Hours 1, 2 and 3 are each a separate way to say the same thing.
    const d = closeHours(openClassWeek(), 's510', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    const open = remedies(d).filter((r) => r.code === 'openClassHour');
    expect(open).toHaveLength(1);
    expect(open[0]?.alternatives).toBe(2);
    expect(open[0]?.message).toContain('3 saatten herhangi biri');
  });

  it('applies the EARLIEST of the folded hours', () => {
    const d = closeHours(openClassWeek(), 's510', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    const open = remedies(d).find((r) => r.code === 'openClassHour');
    expect(open?.change).toEqual({
      kind: 'openHours',
      entityId: 's510',
      cells: [{ day: 0, hour: 1 }],
    });
  });
});

describe('plan level', () => {
  const school = (): State =>
    closeHours(
      makeWorld({
        hours: 4,
        teachers: [{ id: 'oMC', short: 'MÇ' }],
        classes: [{ id: 's510', name: '510', roomId: null }],
        lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 4 }],
      }),
      's510',
      [
        [0, 2],
        [0, 3],
      ],
    );

  it('pendingLessons lists what is still owed, worst first', () => {
    const d = school();
    const rows = pendingLessons(d, buildIndex(d));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.missing).toBe(4);
  });

  it('pendingLessons ignores a lesson that is fully placed', () => {
    const d = makeWorld({
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: [{ id: 's510', name: '510', roomId: null }],
      lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 }],
      placements: { 's510|0|0': 'l1', 's510|0|1': 'l1' },
    });
    expect(pendingLessons(d, buildIndex(d))).toEqual([]);
  });

  it('planRemedies never advises on more than PLAN_LESSON_LIMIT lessons', () => {
    const many = Array.from({ length: PLAN_LESSON_LIMIT + 5 }, (_, i) => ({
      id: `l${i}`,
      classId: 's510',
      teacherId: 'oMC',
      weeklyHours: 4,
    }));
    const d = closeHours(
      makeWorld({
        hours: 4,
        teachers: [{ id: 'oMC', short: 'MÇ' }],
        classes: [{ id: 's510', name: '510', roomId: null }],
        lessons: many,
      }),
      's510',
      [[0, 3]],
    );
    const advised = new Set(planRemedies(d, buildIndex(d)).map((r) => r.lessonId));
    expect(advised.size).toBeLessThanOrEqual(PLAN_LESSON_LIMIT);
  });
});

describe('zeroSlack — why a week refuses to close', () => {
  it('names an entity whose open hours exactly equal its load', () => {
    // Class open for 2 hours, taught for 2: feasible, and with no room to move.
    const d = closeHours(
      makeWorld({
        hours: 4,
        teachers: [{ id: 'oMC', short: 'MÇ' }],
        classes: [{ id: 's510', name: '510', roomId: null }],
        lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 }],
      }),
      's510',
      [
        [0, 2],
        [0, 3],
      ],
    );
    expect(zeroSlack(d).map((r) => r.name)).toContain('510');
  });

  it('stays quiet when there is room to spare', () => {
    expect(zeroSlack(world())).toEqual([]);
  });

  it('does not count an entity with no load at all', () => {
    const d = makeWorld({
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: [{ id: 's510', name: '510', roomId: null }],
      lessons: [],
    });
    expect(zeroSlack(d)).toEqual([]);
  });
});

describe('fixedClassWeek — the school cannot buy a class another hour', () => {
  it('never proposes opening a CLASS hour when the week is fixed', () => {
    // The identical world that yields `openClassHour` above, with the flag at
    // its shipped value. Nothing else changes.
    const d = closeHours(world(), 's510', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    expect(codes(remedies(d))).not.toContain('openClassHour');
    // And it is the CLASS that is spared, not the whole sweep: a teacher shut
    // in the same shape is still offered.
    const t = closeHours(world(), 'oMC', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    expect(codes(remedies(t))).toContain('openTeacherHour');
  });

  it('offers nothing for a cell shut on BOTH sides, rather than a teacher-only half', () => {
    // The compound suggestion's whole reason for existing was that opening one
    // side alone does nothing. With the class side out of reach the teacher
    // half is all that can be built, it opens nothing, and the verification
    // pass has to throw it away instead of shipping advice that cannot work.
    let d = world();
    for (const id of ['s510', 'oMC']) {
      d = closeHours(d, id, [
        [0, 1],
        [0, 2],
        [0, 3],
      ]);
    }
    const out = remedies(d);
    expect(codes(out)).not.toContain('openClassHour');
    expect(codes(out)).not.toContain('openTeacherHour');
    expect(out.every((r) => r.change.kind !== 'openMany')).toBe(true);
  });

  it('still opens a class hour when the school says its week can move', () => {
    const d = closeHours(openClassWeek(), 's510', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    expect(codes(remedies(d))).toContain('openClassHour');
  });
});

describe('the levers left when a class week is fixed', () => {
  /** Two teachers of one subject; the lesson's own teacher is shut all week. */
  function twoTeachers(): State {
    return closeHours(
      makeWorld({
        hours: 4,
        teachers: [
          { id: 'oMC', short: 'MÇ', subject: 'Matematik' },
          { id: 'oAV', short: 'AV', subject: 'Matematik' },
        ],
        classes: [{ id: 's510', name: '510', roomId: null }],
        lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 }],
      }),
      'oMC',
      [
        [0, 1],
        [0, 2],
        [0, 3],
      ],
    );
  }

  it('offers the lesson to another teacher of the same subject', () => {
    const out = remedies(twoTeachers());
    const move = out.find((r) => r.code === 'changeTeacher');
    expect(move?.change).toEqual({ kind: 'lessonTeacher', lessonId: 'l1', teacherId: 'oAV' });
    expect(move?.unlocks).toBeGreaterThan(0);
  });

  it('and handing it over really places what it claims', () => {
    const d = twoTeachers();
    const move = remedies(d).find((r) => r.code === 'changeTeacher')!;
    const after = applyRemedy(d, move.change);
    expect(after.lessons.find((x) => x.id === 'l1')?.teacherId).toBe('oAV');
    const ix = buildIndex(after);
    let legal = 0;
    for (let h = 0; h < after.settings.hours.length; h++) {
      if (blocker(after, ix, 'l1', 0, h, 1) === null) legal++;
    }
    expect(legal).toBeGreaterThan(1);
  });

  it('does not offer a teacher who is just as stuck', () => {
    // Both teachers shut in the same hours: the move is proposed, measured,
    // and thrown away. Without the verification pass it would ship.
    let d = twoTeachers();
    d = closeHours(d, 'oAV', [
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    expect(codes(remedies(d))).not.toContain('changeTeacher');
  });

  it('raises THIS lesson\u0027s own daily box, not only the school rule', () => {
    const d = makeWorld({
      hours: 4,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: [{ id: 's510', name: '510', roomId: null }],
      lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 2, maxPerDay: 1 }],
      rules: { maxSameLessonPerDay: 'block' },
      placements: { 's510|0|0': 'l1' },
    });
    const out = remedies(d);
    const narrow = out.find((r) => r.code === 'raiseLessonLimit');
    expect(narrow?.change).toEqual({ kind: 'lessonLimit', lessonId: 'l1', maxPerDay: 2 });
    // Both are offered, and the narrow one comes first: loosening one lesson
    // beats loosening every class in the school.
    expect(codes(out)).toContain('relaxRule');
    expect(out.findIndex((r) => r.code === 'raiseLessonLimit')).toBeLessThan(
      out.findIndex((r) => r.code === 'relaxRule'),
    );
  });

  it('opens a closed ROOM hour, which nothing used to propose', () => {
    const d = closeHours(
      makeWorld({
        hours: 4,
        rooms: [{ id: 'dA', name: 'A' }],
        teachers: [{ id: 'oMC', short: 'MÇ' }],
        classes: [{ id: 's510', name: '510', roomId: 'dA' }],
        lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 }],
      }),
      'dA',
      [
        [0, 1],
        [0, 2],
        [0, 3],
      ],
    );
    const out = remedies(d);
    const room = out.find((r) => r.code === 'openRoomHour');
    expect(room).toBeDefined();
    expect(room?.change).toEqual({
      kind: 'openHours',
      entityId: 'dA',
      cells: [{ day: 0, hour: 1 }],
    });
    expect(applyRemedy(d, room!.change).unavailable['dA|0|1']).toBeUndefined();
  });
});

describe('changeTeacher never trades placed hours for empty squares', () => {
  /**
   * The shape found in my father's own file: two of his four stuck lessons
   * produced it.
   *
   * Three hours. MÇ can teach 0 and 1 and has the lesson sitting there; AV can
   * teach 1 and 2. Moving the lesson to AV knocks the hour-0 block out — and
   * that empty square is what makes hour 2 measurable as "a new place". The
   * lesson would go from two hours placed to one, and the count would call it
   * progress.
   */
  function lossySwap(): State {
    let d = makeWorld({
      hours: 3,
      teachers: [
        { id: 'oMC', short: 'MÇ', subject: 'Matematik' },
        { id: 'oAV', short: 'AV', subject: 'Matematik' },
      ],
      classes: [{ id: 's510', name: '510', roomId: null }],
      lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 3 }],
      placements: { 's510|0|0': 'l1', 's510|0|1': 'l1' },
    });
    d = closeHours(d, 'oMC', [[0, 2]]);
    d = closeHours(d, 'oAV', [[0, 0]]);
    return d;
  }

  it('drops the swap, and still offers the change that really does open a cell', () => {
    const d = lossySwap();
    // The premise: the lesson is stuck, and the swap DOES leave a legal cell
    // behind — so the engine has every incentive to offer it.
    const ix = buildIndex(d);
    expect(blocker(d, ix, 'l1', 0, 2, 1)).not.toBeNull();
    const swapped = applyRemedy(d, { kind: 'lessonTeacher', lessonId: 'l1', teacherId: 'oAV' });
    expect(blocker(swapped, buildIndex(swapped), 'l1', 0, 2, 1)).toBeNull();

    const out = remedies(d);
    expect(codes(out)).not.toContain('changeTeacher');
    // Opening MÇ's own closed hour costs nothing and really does help, so the
    // lesson is not left without advice.
    expect(codes(out)).toContain('openTeacherHour');
  });
});

describe('noRemedyReason — an empty list still owes the reader a reason', () => {
  /** Class open for exactly the hours it is taught: full, but not overbooked. */
  function fullWeek(spec: Parameters<typeof makeWorld>[0] = {}): State {
    return closeHours(
      makeWorld({
        hours: 4,
        teachers: [{ id: 'oMC', short: 'MÇ' }],
        classes: [{ id: 's510', name: '510', roomId: null }],
        lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 }],
        ...spec,
      }),
      's510',
      [
        [0, 1],
        [0, 2],
      ],
    );
  }

  function reason(d: State): string[] | null {
    return noRemedyReason(d, buildIndex(d), 'l1');
  }

  it('names the class and BOTH numbers when its week is full', () => {
    const said = reason(fullWeek());
    expect(said).not.toBeNull();
    expect(said![0]).toContain('510');
    expect(said![0]).toContain('2 saat açık');
    expect(said![0]).toContain('2 saat ders');
  });

  it('says where the switch is, and only while it is on', () => {
    // A reader whose school CAN buy an hour would otherwise never learn why
    // that suggestion stopped appearing.
    expect(reason(fullWeek())!.join(' ')).toContain('Ayarlar → Kurallar');
    expect(reason(fullWeek({ fixedClassWeek: false }))!.join(' ')).not.toContain(
      'Ayarlar → Kurallar',
    );
  });

  it('stays quiet when there is room to spare, so the generic sentence stands', () => {
    expect(reason(world())).toBeNull();
  });

  it('falls back to the TEACHER when the class has room and the teacher does not', () => {
    const d = closeHours(
      makeWorld({
        hours: 4,
        teachers: [{ id: 'oMC', short: 'MÇ' }],
        classes: [{ id: 's510', name: '510', roomId: null }],
        lessons: [{ id: 'l1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 }],
      }),
      'oMC',
      [
        [0, 1],
        [0, 2],
      ],
    );
    const said = reason(d);
    expect(said).not.toBeNull();
    expect(said![0]).toContain('kenara çekilecek saat yok');
  });
});
