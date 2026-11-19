import { describe, expect, it } from 'vitest';
import { type Lesson, type RuleLevel, type State, closedKey } from '../../leaf/model';
import { buildIndex, blocker } from '../constraints';
import { replaceActiveGrid, withStudyClosed } from '../grid';
import { makeWorld } from '../worlds';
import { buildModel, frameOf } from './model';
import { DEFAULTS, type RelaxOptions } from './options';
import { not, type Lit } from './sat';

// RF2's remaining half (TODO §8k, refactor step 6): model.ts is the
// constraints' second writing, and nothing measured that it says the same
// thing as the first one. Here, on an empty grid, for every block a lesson
// owes, the starts the SAT formula lets that block take are exactly the cells
// blocker() lets it be dropped on.
//
// "Lets it take" is the formula's, not only the start filter's: the daily
// limits are counters, not filtered starts, so a start is asked of the solver
// with that start assumed and every change the kind allows assumed NOT made
// (no closed teacher hour opened). The kind is 'teacher', the one whose only
// freedom is opening hours, so with those off it is the data as it stands.
//
// One lesson and one block per question: with every lesson in, "can this
// block start here" would also ask whether the rest of the week fits around
// it, which blocker() does not ask. On an empty grid blocker() sees nothing
// else either, so the two answer the same question.

function rng(seed: number): () => number {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4_294_967_296;
  };
}

const LEVELS: RuleLevel[] = ['off', 'warn', 'block'];

/** A small world with closed hours of all three owners, study hours and the three limits. */
function world(seed: number): State {
  const r = rng(seed);
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = <T>(xs: readonly T[]) => xs[int(0, xs.length - 1)]!;
  const days = int(1, 4);
  const hours = int(2, 5);
  const teachers = Array.from({ length: int(1, 3) }, (_, i) => ({
    id: `t${i}`,
    short: `T${i}`,
    limits: {
      maxConsecutive: r() < 0.3 ? int(1, 3) : null,
      maxPerDay: r() < 0.3 ? int(1, 3) : null,
      minPerDay: null,
    },
  }));
  const classes = Array.from({ length: int(1, 2) }, (_, i) => ({
    id: `c${i}`,
    name: `C${i}`,
    roomId: r() < 0.6 ? 'rA' : null,
  }));
  const lessons = Array.from({ length: int(1, 4) }, (_, i) => ({
    id: `l${i}`,
    classId: pick(classes).id,
    teacherId: pick(teachers).id,
    weeklyHours: int(1, 5),
    blockSize: int(1, 3),
    maxPerDay: r() < 0.2 ? int(1, 3) : null,
  }));
  const unavailable: Record<string, 1> = {};
  const owners = [...teachers.map((x) => x.id), ...classes.map((x) => x.id), 'rA'];
  for (const id of owners)
    for (let g = 0; g < days; g++)
      for (let h = 0; h < hours; h++) if (r() < 0.15) unavailable[closedKey(id, g, h)] = 1;
  let d = makeWorld({
    days,
    hours,
    rooms: [{ id: 'rA', name: 'A' }],
    teachers,
    classes,
    lessons,
    unavailable,
    limits: {
      maxPerDay: r() < 0.4 ? int(1, 3) : 0,
      maxConsecutive: r() < 0.4 ? int(1, 3) : 0,
      maxSameLessonPerDay: r() < 0.4 ? int(1, 3) : 0,
    },
    rules: {
      maxPerDay: pick(LEVELS),
      maxConsecutive: pick(LEVELS),
      maxSameLessonPerDay: pick(LEVELS),
    },
  });
  if (r() < 0.3) {
    d = {
      ...d,
      classes: d.classes.map((c) => (r() < 0.5 ? { ...c, maxSameLessonPerDay: int(1, 2) } : c)),
    };
  }
  // A teacher's question-solving hour (v20): blocker() refuses it, and the
  // search reads it as a closed hour no way may open (search.ts).
  const study: Record<string, 1> = {};
  for (const t of teachers)
    for (let g = 0; g < days; g++)
      for (let h = 0; h < hours; h++) if (r() < 0.1) study[closedKey(t.id, g, h)] = 1;
  return replaceActiveGrid(d, { placements: {}, study });
}

/** The world with only `lesson` in it, owing exactly one block of `size`. */
function alone(d: State, lesson: Lesson, size: number): State {
  const one: Lesson = { ...lesson, weeklyHours: size, blocks: size >= 2 ? [size] : [] };
  return { ...d, lessons: [one], relations: [] };
}

const OPTS: RelaxOptions = { ...DEFAULTS, keepPlaced: false };

/** "start → day|hour" for each cell, by the formula and by blocker(). */
function compare(d: State, lessonId: string, size: number) {
  const days = d.settings.days.length;
  const hours = d.settings.hours.length;
  const ix = buildIndex(d);
  // As the search builds it: study hours read as closed ones (search.ts).
  const base = withStudyClosed(d);
  const model = buildModel(base, frameOf(base, OPTS), 'teacher', OPTS, {});
  expect(model.slots).toHaveLength(1);
  const slot = model.slots[0]!;
  const nothingOpened: Lit[] = [...model.opened.values()].map(not);
  const bySat: string[] = [];
  const byBlocker: string[] = [];
  const reasons: string[] = [];
  for (let day = 0; day < days; day++) {
    for (let hour = 0; hour < hours; hour++) {
      const at = slot.starts.indexOf(day * hours + hour);
      if (at >= 0 && model.sat.solve([slot.vars[at]!, ...nothingOpened]) === 'sat')
        bySat.push(`${day}|${hour}`);
      const why = blocker(d, ix, lessonId, day, hour, size);
      if (why === null) byBlocker.push(`${day}|${hour}`);
      else reasons.push(reasonOf(why));
    }
  }
  return { bySat, byBlocker, reasons };
}

/** blocker()'s sentence, by which of its checks wrote it. */
function reasonOf(why: string): string {
  if (why.includes('günün dışında') || why.includes('güne sığmıyor')) return 'dayEnd';
  if (why.includes('soru çözümünde')) return 'study';
  if (why.includes('dersliği')) return 'roomClosed';
  if (why.includes('sınıfı') && why.includes('kapalı')) return 'classClosed';
  if (why.includes('kapalı')) return 'teacherClosed';
  if (why.includes('art arda')) return 'maxConsecutive';
  if (why.includes('günü en fazla')) return 'maxPerDay';
  if (why.includes('dersinden en fazla')) return 'maxSameLessonPerDay';
  return why;
}

describe('SAT kodlaması ve blocker(): boş ızgarada aynı başlangıçlar (RF2)', () => {
  it('rastgele 400 küçük dünyada her dersin her blok boyu için iki küme aynı', () => {
    let asked = 0;
    let somewhere = 0;
    let refusedSomewhere = 0;
    const seen = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) {
      const d = world(seed);
      for (const lesson of d.lessons) {
        const sizes = new Set(lesson.blocks.length > 0 ? lesson.blocks : [1]);
        if (lesson.weeklyHours > lesson.blocks.reduce((a, b) => a + b, 0)) sizes.add(1);
        for (const size of sizes) {
          const one = alone(d, lesson, size);
          const { bySat, byBlocker, reasons } = compare(one, lesson.id, size);
          expect(bySat, `tohum ${seed}, ${lesson.id}, ${size} saat`).toEqual(byBlocker);
          asked++;
          if (byBlocker.length > 0) somewhere++;
          if (reasons.length > 0) refusedSomewhere++;
          for (const r of reasons) seen.add(r);
        }
      }
    }
    // The comparison is only worth something if both answers occur: blocks
    // that fit somewhere, and blocks some cell refuses (TRAPS 23).
    expect(asked).toBeGreaterThan(500);
    expect(somewhere).toBeGreaterThan(asked / 2);
    expect(refusedSomewhere).toBeGreaterThan(asked / 2);
    // And every one of blocker()'s reasons that can bite on an empty grid has
    // to be among the refusals compared above. A generator that never closed
    // a room hour, or never set a rule to "Engelle", would leave that half of
    // the formula unmeasured and this test green for free.
    expect([...seen].sort()).toEqual(
      [
        'classClosed',
        'dayEnd',
        'maxConsecutive',
        'maxPerDay',
        'maxSameLessonPerDay',
        'roomClosed',
        'study',
        'teacherClosed',
      ].sort(),
    );
  });
});
