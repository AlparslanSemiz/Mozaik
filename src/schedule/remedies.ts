// WHAT TO CHANGE so a card in the tray gets in. PURE functions.
//
// Kontrol already answers "why is this lesson still in the tray"
// (`feasibility.ts`: `commonestBlock`, `shortfalls`). This file answers the
// next question, the only one the reader can act on: *what do I change?* — and
// it answers with a change the machine can apply, not only with a sentence.
//
// Measured on my father's own school (docs/STATUS.md): 19 of its 20 classes
// have ZERO slack — open hours exactly equal taught hours — so the week cannot
// close by searching harder. Four independent searches all stopped at the same
// number. It closes when the DATA changes, and this module names the change.
//
// THE ONE RULE HERE: propose from the refusal codes, then VERIFY by asking
// blocker() again on a scratch copy. `blockerDetail` returns only the FIRST
// obstacle of the FIRST offending hour, so a cell with two causes stays shut
// after one of them is lifted. Without the verification pass this module would
// cheerfully say "open Friday hour 8" and nothing would happen when it was
// opened — the worst kind of advice, because it spends the reader's trust.
// Occupancy guesses are a HINT; the verdict is still blocker() (repair.ts).

import { t } from '../i18n';
import { blockerDetail, buildIndex, closedKey, pendingBlocks, sanitize } from '../constraints';
import type { Index } from '../constraints';
import { setAvailability } from '../entities/availability';
import { updateLesson } from '../entities/lessonCrud';
import { transferLesson } from '../entities/lessonMove';
import { subjectTeachers } from '../entities/subjectList';
import { lessonSubject } from './subjects';
import { updateRules } from '../entities/settingsEdit';
import { setTeacherLimit } from '../entities/teacherCrud';
import { dayLabel } from './names';
import { buildCapacity, lessonName, shortfalls } from './feasibility';
import { lessonLimit, limitFor, ruleActive } from './rules';
import type { Id, RuleLevel, RuleName, State } from '../types';

/** WHICH kind of change this is — a code, not the sentence (pitfall 22). */
export type RemedyCode =
  | 'openClassHour'
  | 'openTeacherHour'
  | 'openRoomHour'
  | 'changeTeacher'
  | 'relaxRule'
  | 'raiseTeacherLimit'
  | 'raiseLessonLimit'
  | 'reshapeBlocks'
  | 'reduceLessonHours';

export interface Cell {
  day: number;
  hour: number;
}

/** The change itself, in a shape a machine can apply. Never a sentence. */
export type RemedyChange =
  | { kind: 'openHours'; entityId: Id; cells: Cell[] }
  /**
   * One suggestion that opens the same hour for TWO entities. Not a
   * convenience: when a slot is shut for the class AND for the teacher,
   * opening either one alone changes nothing, so offering them separately
   * would be offering two suggestions that both do nothing.
   */
  | { kind: 'openMany'; parts: Array<{ kind: 'openHours'; entityId: Id; cells: Cell[] }> }
  | { kind: 'lessonHours'; lessonId: Id; weeklyHours: number }
  | { kind: 'lessonBlocks'; lessonId: Id; blocks: number[] }
  /** Hand the lesson to another teacher of the same subject. */
  | { kind: 'lessonTeacher'; lessonId: Id; teacherId: Id }
  /** Raise THIS lesson's own daily box, not the school's rule. */
  | { kind: 'lessonLimit'; lessonId: Id; maxPerDay: number }
  | { kind: 'ruleLevel'; rule: RuleName; level: RuleLevel }
  | {
      kind: 'teacherLimit';
      teacherId: Id;
      key: 'maxPerDay' | 'maxConsecutive';
      value: number | null;
    };

export interface Remedy {
  /** Stable across recomputes, so a list does not reshuffle under the cursor. */
  key: string;
  code: RemedyCode;
  /** Which stuck lesson this serves; null for a whole-plan suggestion. */
  lessonId: Id | null;
  message: string;
  /**
   * VERIFIED: how many more legal starting cells this block gains. Zero for
   * `reduceLessonHours`, which removes demand instead of opening room.
   */
  unlocks: number;
  /** What it costs, when it costs something. Data loss is always named. */
  costs: string | null;
  /**
   * How many OTHER hours of the same day would do just as well. One line
   * saying "any hour of Tuesday" is advice; the twelve lines it replaces are
   * a list to scroll past. The change applies the earliest of them.
   */
  alternatives: number;
  change: RemedyChange;
}

/** Reducing hours cannot be judged by counting cells: it removes the need. */
function demandOnly(code: RemedyCode): boolean {
  return code === 'reduceLessonHours';
}

/** Cheapest first when two remedies unlock the same amount. */
const COST_RANK: Record<RemedyCode, number> = {
  openTeacherHour: 1,
  openRoomHour: 1,
  openClassHour: 2,
  // Narrower than relaxing the school rule, and cheaper for exactly that
  // reason: it moves one lesson's own box instead of every class's.
  raiseLessonLimit: 3,
  relaxRule: 4,
  raiseTeacherLimit: 4,
  // Real work outside this screen — somebody has to be free and willing — but
  // it is the only lever left when a class's week is fixed and full. Measured
  // on my father's school: 104 of 146 lessons have another teacher of the same
  // subject with hours to spare, while 18 of 20 classes have none.
  changeTeacher: 5,
  reshapeBlocks: 6,
  reduceLessonHours: 9,
};

/** How many cells this block could legally START in, right now. */
function legalStarts(d: State, ix: Index, lessonId: Id, size: number): number {
  let n = 0;
  for (let g = 0; g < d.settings.days.length; g++) {
    for (let s = 0; s < d.settings.hours.length; s++) {
      if (blockerDetail(d, ix, lessonId, g, s, size) === null) n++;
    }
  }
  return n;
}

function hourLabel(d: State, hour: number): string {
  return d.settings.hours[hour] ?? String(hour + 1);
}

function whenLabel(d: State, cells: Cell[]): string {
  const first = cells[0];
  if (first === undefined) return '';
  return t('{gun} {saat}', {
    gun: dayLabel(d.settings.days[first.day]?.name ?? ''),
    saat: cells.map((c) => hourLabel(d, c.hour)).join(', '),
  });
}

// ------------------------------------------------------------- applying

/**
 * Apply one remedy. Writes NO rule of its own — every branch goes through the
 * mutator the matching screen already uses, so a change made from here and the
 * same change made by hand cannot drift apart. sanitize() closes every path
 * (pitfall 6); the store would call it anyway, and calling it here keeps the
 * pure preview honest about what the reader would actually get.
 */
export function applyRemedy(d: State, change: RemedyChange): State {
  switch (change.kind) {
    case 'openHours':
      return sanitize(setAvailability(d, change.entityId, change.cells, false));
    case 'openMany': {
      let next = d;
      for (const part of change.parts) {
        next = setAvailability(next, part.entityId, part.cells, false);
      }
      return sanitize(next);
    }
    case 'lessonHours':
      return sanitize(updateLesson(d, change.lessonId, { weeklyHours: change.weeklyHours }));
    case 'lessonBlocks':
      return sanitize(updateLesson(d, change.lessonId, { blocks: change.blocks }));
    // `.state`, and the `returned` count is thrown away here on purpose: the
    // candidate already counted it into `costs` where the reader can read it,
    // and applyRemedy's contract is State in, State out.
    case 'lessonTeacher':
      return sanitize(transferLesson(d, change.lessonId, change.teacherId).state);
    case 'lessonLimit':
      return sanitize(updateLesson(d, change.lessonId, { maxPerDay: change.maxPerDay }));
    case 'ruleLevel':
      return updateRules(d, { [change.rule]: change.level });
    case 'teacherLimit':
      return sanitize(setTeacherLimit(d, change.teacherId, change.key, change.value));
  }
}

// ------------------------------------------------------------ proposing

interface Candidate {
  key: string;
  code: RemedyCode;
  message: string;
  costs: string | null;
  change: RemedyChange;
  /** The block size to re-measure with: `reshapeBlocks` changes it. */
  verifySize: number;
  /** Ordering hint BEFORE verification: fewer cells to open is cheaper. */
  effort: number;
  /** Which day this opens, for collapsing same-day twins. null = not a day. */
  day: number | null;
  /** Same suggestion, different hour of the same day: these fold together. */
  groupKey: string;
  /** Earliest hour touched, so the survivor of a fold is the first one. */
  hour: number;
}

/** Every hour any side is shut on, once, in order. */
function mergeCells(...lists: Cell[][]): Cell[] {
  const seen = new Map<string, Cell>();
  for (const list of lists) {
    for (const cell of list) seen.set(`${cell.day}.${cell.hour}`, cell);
  }
  return [...seen.values()].sort((a, b) => a.day - b.day || a.hour - b.hour);
}

function roomName(d: State, roomId: Id | null): string {
  return d.rooms.find((r) => r.id === roomId)?.name ?? '';
}

/** Closed cells of one entity inside a candidate block, in order. */
function closedWithin(d: State, entityId: Id, day: number, hour: number, size: number): Cell[] {
  const out: Cell[] = [];
  for (let i = 0; i < size; i++) {
    if (d.unavailable[closedKey(entityId, day, hour + i)] !== undefined) {
      out.push({ day, hour: hour + i });
    }
  }
  return out;
}

/**
 * How many candidates are verified. One per start cell at most, so the ceiling
 * is a week's worth of cells and the first shape of this file capped it at 8 —
 * a guess, and a wrong one: ranked by "how many hours does this open", eight
 * one-cell candidates crowded out the two-cell suggestion that was the only
 * one that actually worked. MEASURED instead (docs/STATUS.md): verifying every
 * candidate on my father's school costs single-digit milliseconds per lesson,
 * because each check is one buildIndex plus a days x hours blocker() sweep.
 */
const VERIFY_LIMIT = 96;

/** Suggestions worth showing; the rest are the same idea with worse numbers. */
export const SHOW_LIMIT = 6;

/**
 * Everything worth changing so ONE lesson's next pending block finds a home.
 *
 * Cheap enough to run when a menu opens: the sweep is days x hours blocker()
 * calls, and verification re-runs that for at most VERIFY_LIMIT candidates.
 */
export function lessonRemedies(d: State, ix: Index, lessonId: Id): Remedy[] {
  const lesson = ix.lessonById.get(lessonId);
  if (lesson === undefined) return [];

  const size = pendingBlocks(d, lesson)[0];
  if (size === undefined) return [];

  const group = ix.classById.get(lesson.classId);
  const teacher = ix.teacherById.get(lesson.teacherId);
  if (group === undefined || teacher === undefined) return [];

  const dayCount = d.settings.days.length;
  const hourCount = d.settings.hours.length;
  const before = legalStarts(d, ix, lessonId, size);

  const candidates = new Map<string, Candidate>();
  let sawRule = false;
  let sawDayEnd = false;

  for (let g = 0; g < dayCount; g++) {
    for (let s = 0; s < hourCount; s++) {
      const found = blockerDetail(d, ix, lessonId, g, s, size);
      if (found === null) continue;

      if (found.code === 'rule') sawRule = true;
      if (found.code === 'dayEnd') sawDayEnd = true;

      // Deliberately NOT branching on `found.code`. blockerDetail reports the
      // FIRST obstacle only, so a cell where the class is closed AND the
      // teacher is closed comes back as one of the two and opening that one
      // changes nothing — the first shape of this file did exactly that and
      // two of my father's four stuck lessons got no advice at all. So the
      // question asked here is not "what did it say" but "what is shut in
      // this block", and both sides are offered together when both are shut.
      //
      // A cell that is merely BUSY yields no closed cells and so proposes
      // nothing: its only cure is a swap, and the solver already tries every
      // swap it is allowed to make.
      //
      // `settings.fixedClassWeek` decides whether the class's own shut hours
      // are even readable here. At my father's course a class is in the
      // building for exactly those hours and no more can be bought, so "open
      // 510's Tuesday" is not advice — it is an impossibility, and measured on
      // his file it was 90% of everything this sweep produced. No special case
      // is needed for a cell that is shut for BOTH: the teacher-only part
      // survives, opens nothing, and the verification pass below throws it out
      // on its own.
      const classCells = d.settings.fixedClassWeek
        ? []
        : closedWithin(d, group.id, g, s, size);
      const teacherCells = closedWithin(d, teacher.id, g, s, size);
      // The room was a blind spot until v15: blockerDetail can answer
      // `roomClosed`, and this sweep never looked at group.roomId, so that
      // cell produced no advice at all. Rooms belong to the school, so opening
      // one is as ordinary as opening a teacher's hour.
      const roomCells =
        group.roomId == null ? [] : closedWithin(d, group.roomId, g, s, size);
      if (classCells.length === 0 && teacherCells.length === 0 && roomCells.length === 0) {
        continue;
      }

      const parts: Array<{ kind: 'openHours'; entityId: Id; cells: Cell[] }> = [];
      if (classCells.length > 0) {
        parts.push({ kind: 'openHours', entityId: group.id, cells: classCells });
      }
      if (teacherCells.length > 0) {
        parts.push({ kind: 'openHours', entityId: teacher.id, cells: teacherCells });
      }
      if (roomCells.length > 0 && group.roomId != null) {
        parts.push({ kind: 'openHours', entityId: group.roomId, cells: roomCells });
      }

      // Content-addressed, so two start cells asking for the same opening are
      // one suggestion rather than two identical lines.
      const stamp = (cells: Cell[]) => cells.map((c) => `${c.day}.${c.hour}`).join('-');
      const key = `open|c${stamp(classCells)}|t${stamp(teacherCells)}|r${stamp(roomCells)}`;
      if (candidates.has(key)) continue;

      // Every hour the suggestion would open, once, in order — a side may be
      // shut on a different hour of the same block than the others.
      const when = whenLabel(d, mergeCells(classCells, teacherCells, roomCells));
      const effort = classCells.length + teacherCells.length + roomCells.length;
      const sides =
        (classCells.length > 0 ? 'c' : '') +
        (teacherCells.length > 0 ? 't' : '') +
        (roomCells.length > 0 ? 'r' : '');
      // One name per shut side. A single side gets its own sentence because
      // Turkish suffixes the noun differently for each role ("sınıfının" /
      // "için"); two or more get a colon and a list, which is the one shape
      // that stays grammatical however the sides combine.
      const who: string[] = [];
      if (classCells.length > 0) who.push(t('{ad} sınıfı', { ad: group.name }));
      if (teacherCells.length > 0) who.push(teacher.short);
      if (roomCells.length > 0) who.push(t('{ad} dersliği', { ad: roomName(d, group.roomId) }));

      candidates.set(key, {
        key,
        // Labelled by what it opens, class first: it is the one a school may
        // not be able to grant, so a consumer filtering on the code has to see
        // it even when the suggestion opens other things too.
        code:
          classCells.length > 0
            ? 'openClassHour'
            : roomCells.length > 0 && teacherCells.length === 0
              ? 'openRoomHour'
              : 'openTeacherHour',
        message:
          who.length > 1
            ? t('{ne_zaman} saatini açın: {kimler}', { ne_zaman: when, kimler: who.join(' · ') })
            : classCells.length > 0
              ? t('{sinif} sınıfının {ne_zaman} saatini açın', {
                  sinif: group.name,
                  ne_zaman: when,
                })
              : roomCells.length > 0
                ? t('{derslik} dersliğinin {ne_zaman} saatini açın', {
                    derslik: roomName(d, group.roomId),
                    ne_zaman: when,
                  })
                : t('{kim} için {ne_zaman} saatini açın', {
                    kim: teacher.short,
                    ne_zaman: when,
                  }),
        costs: null,
        change: parts.length === 1 ? parts[0]! : { kind: 'openMany', parts },
        verifySize: size,
        effort,
        day: g,
        groupKey: `open|${sides}|${g}|${effort}`,
        hour: s,
      });
    }
  }

  // A rule refused somewhere. WHICH rule is not in blockerDetail's answer — it
  // returns the breach's sentence, not its name — so every block-level rule
  // that is actually switched on becomes a candidate and verification throws
  // out the ones that were not the obstacle. That is cheaper than widening the
  // constraint API for a question only this file asks.
  if (sawRule) {
    const dailyLimit = lessonLimit(d, lesson, group);
    // The SAME obstacle, answered narrowly first. `lessonLimit` resolves
    // lesson -> class -> school, so raising this lesson's own box opens the
    // cell for this lesson alone; flipping the school rule opens it for every
    // class in the building. Both are offered and ranked by that difference —
    // the reader should not have to loosen a school to place one card.
    if (ruleActive(d, 'maxSameLessonPerDay', dailyLimit)) {
      candidates.set('lessonLimit|maxPerDay', {
        key: 'lessonLimit|maxPerDay',
        code: 'raiseLessonLimit',
        message: t('{ders} için günde en fazla {eski} olan sınırı {yeni} yapın', {
          ders: lessonName(ix, lessonId),
          eski: dailyLimit,
          yeni: dailyLimit + 1,
        }),
        costs: null,
        change: { kind: 'lessonLimit', lessonId, maxPerDay: dailyLimit + 1 },
        verifySize: size,
        effort: 3,
        day: null,
        groupKey: 'lessonLimit|maxPerDay',
        hour: 0,
      });
    }
    if (ruleActive(d, 'maxSameLessonPerDay', dailyLimit)) {
      candidates.set('rule|maxSameLessonPerDay', {
        key: 'rule|maxSameLessonPerDay',
        code: 'relaxRule',
        message: t('Aynı dersten günde en fazla kuralını Engelle yerine Uyar yapın'),
        costs: t('Kural bütün okulda gevşer: uyarır ama artık engellemez.'),
        change: { kind: 'ruleLevel', rule: 'maxSameLessonPerDay', level: 'warn' },
        verifySize: size,
        effort: 3,
        day: null,
        groupKey: 'rule|maxSameLessonPerDay',
        hour: 0,
      });
    }
    for (const rule of ['maxPerDay', 'maxConsecutive'] as const) {
      const limit = limitFor(d, teacher, rule);
      if (!ruleActive(d, rule, limit)) continue;
      candidates.set(`limit|${rule}`, {
        key: `limit|${rule}`,
        code: 'raiseTeacherLimit',
        message:
          rule === 'maxPerDay'
            ? t('{kim} için günde en fazla {eski} olan sınırı {yeni} yapın', {
                kim: teacher.short,
                eski: limit,
                yeni: limit + 1,
              })
            : t('{kim} için art arda en fazla {eski} olan sınırı {yeni} yapın', {
                kim: teacher.short,
                eski: limit,
                yeni: limit + 1,
              }),
        costs: null,
        change: { kind: 'teacherLimit', teacherId: teacher.id, key: rule, value: limit + 1 },
        verifySize: size,
        effort: 3,
        day: null,
        groupKey: `limit|${rule}`,
        hour: 0,
      });
    }
  }

  // Hand the lesson to somebody else who teaches the subject.
  //
  // Offered UNCONDITIONALLY, not off a refusal code: whether another teacher
  // has room is not a fact about any single cell, and the verification pass
  // below is what decides — it re-counts legal cells with the lesson already
  // moved, so an alternative who is just as stuck is thrown out. This is the
  // lever that replaces opening a class hour when the class week is fixed, and
  // it is the one the data supports: measured on my father's school, 104 of
  // 146 lessons have another teacher of the same subject with hours to spare,
  // while 18 of 20 classes have no spare hour at all.
  //
  // The cost is real and counted, not guessed: `transferLesson` re-offers every
  // placed block to the new teacher and reports how many fell back to the tray.
  {
    const subject = lessonSubject(d, lesson);
    for (const alt of subjectTeachers(d, subject)) {
      if (alt.id === teacher.id) continue;
      const moved = transferLesson(d, lessonId, alt.id);
      // A move that KNOCKS HOURS OUT is not offered, however good the count
      // downstream looks. `transferLesson` lifts the lesson's placed blocks and
      // offers each its own square back; a block the new teacher cannot take is
      // returned to the tray and its square falls empty — and an empty square
      // is exactly what `legalStarts` rewards. So a swap that loses two placed
      // hours and frees one cell measures as "+1 new place" when it is really a
      // step backwards, and the verification pass cannot tell the two apart,
      // because from where it stands they look identical. Measured on my
      // father's file: two of his four stuck lessons produced exactly this
      // shape. A reader who wants to weigh a lossy swap has `Dene`, which runs
      // the real solver and reports the real number.
      if (moved.returned > 0) continue;
      candidates.set(`teacher|${alt.id}`, {
        key: `teacher|${alt.id}`,
        code: 'changeTeacher',
        message: t('{ders} dersini {kim} öğretmene verin', {
          ders: lessonName(ix, lessonId),
          kim: alt.short,
        }),
        costs: null,
        change: { kind: 'lessonTeacher', lessonId, teacherId: alt.id },
        verifySize: size,
        effort: 4,
        day: null,
        groupKey: `teacher|${alt.id}`,
        hour: 0,
      });
    }
  }

  // The block does not fit before the day ends. Breaking it into single hours
  // is the only change that helps, and it is a real loss: the lesson stops
  // being taught back to back.
  if (sawDayEnd && size >= 2) {
    const blocks = [...lesson.blocks];
    const at = blocks.indexOf(size);
    if (at >= 0) {
      blocks.splice(at, 1);
      candidates.set('reshape', {
        key: 'reshape',
        code: 'reshapeBlocks',
        message: t('{boy} saatlik bloğu tek saatlere bölün', { boy: size }),
        costs: t('Ders artık art arda görülmez.'),
        change: { kind: 'lessonBlocks', lessonId, blocks },
        verifySize: 1,
        effort: 5,
        day: null,
        groupKey: 'reshape',
        hour: 0,
      });
    }
  }

  const out: Remedy[] = [];
  const ranked = [...candidates.values()].sort(
    (a, b) =>
      a.effort - b.effort ||
      COST_RANK[a.code] - COST_RANK[b.code] ||
      a.key.localeCompare(b.key),
  );

  // Verify, then FOLD. Verification is what makes a suggestion true; folding
  // is what makes the list readable. My father's school produced 53 verified
  // suggestions for one lesson, every one of them "open another hour of
  // Tuesday" — true, useless, and longer than the panel.
  const folded = new Map<string, { best: Candidate; gained: number; twins: number }>();
  for (const c of ranked.slice(0, VERIFY_LIMIT)) {
    const after = applyRemedy(d, c.change);
    const gained = legalStarts(after, buildIndex(after), lessonId, c.verifySize) - before;
    if (gained <= 0) continue;

    const seen = folded.get(c.groupKey);
    if (seen === undefined) {
      folded.set(c.groupKey, { best: c, gained, twins: 0 });
      continue;
    }
    seen.twins++;
    // The survivor is the one that opens the most, and the earliest of those:
    // a reader told "open an hour on Tuesday" should be handed Tuesday's
    // first hour, not whichever one the sweep happened to reach first.
    if (gained > seen.gained || (gained === seen.gained && c.hour < seen.best.hour)) {
      seen.best = c;
      seen.gained = gained;
    }
  }

  for (const { best: c, gained, twins } of folded.values()) {
    out.push({
      key: c.groupKey,
      code: c.code,
      lessonId,
      message:
        twins > 0 && c.day !== null
          ? t('{oneri} (o gün {n} saatten herhangi biri olur)', {
              oneri: c.message,
              n: twins + 1,
            })
          : c.message,
      unlocks: gained,
      costs: c.costs,
      alternatives: twins,
      change: c.change,
    });
  }

  // Hours that cannot exist at all: the class (or the teacher) is asked for
  // more than the week holds. No cell will ever open, so this one is kept
  // WITHOUT the unlock test — its effect is arithmetic, not spatial.
  const over = shortfalls(d).find((s) => s.id === group.id || s.id === teacher.id);
  if (over !== undefined && lesson.weeklyHours > over.missing) {
    const next = lesson.weeklyHours - over.missing;
    out.push({
      key: `reduce|${lessonId}`,
      code: 'reduceLessonHours',
      lessonId,
      alternatives: 0,
      message: t('{ders} dersini {eski} saatten {yeni} saate indirin', {
        ders: lessonName(ix, lessonId),
        eski: lesson.weeklyHours,
        yeni: next,
      }),
      unlocks: 0,
      // Says outright that this one does not fill more cells. It removes the
      // hours that were never going to fit, so the tray empties without the
      // grid gaining anything — and a reader who expected the opposite would
      // read the unchanged grid as "the suggestion did not work".
      costs: t(
        '{kim} için {n} saat açık ama {yuk} saat ders var: {fark} saat hiçbir dizilişe sığmaz. Bu değişiklik yerleşen saati artırmaz, sığmayan {fark} saati listeden kaldırır.',
        { kim: over.name, n: over.capacity, yuk: over.load, fark: over.missing },
      ),
      change: { kind: 'lessonHours', lessonId, weeklyHours: next },
    });
  }

  return out.sort(
    (a, b) =>
      Number(demandOnly(a.code)) - Number(demandOnly(b.code)) ||
      b.unlocks - a.unlocks ||
      COST_RANK[a.code] - COST_RANK[b.code] ||
      a.key.localeCompare(b.key),
  );
}

/**
 * Why there is NOTHING to suggest — the sentence an empty list has to carry.
 *
 * An empty panel is the honest answer once a class's week is fixed and full,
 * and it is also the least useful thing a screen can say. Measured on my
 * father's file: with the class hours out of reach, three of his four stuck
 * lessons get no suggestion at all, because their class has no free square for
 * anyone to teach in — 18 of his 20 classes have open hours exactly equal to
 * their load. That is the fact to print, not "nothing found".
 *
 * Returns null when the emptiness has no such cause, and the generic sentence
 * stands.
 */
export function noRemedyReason(d: State, ix: Index, lessonId: Id): string[] | null {
  const lesson = ix.lessonById.get(lessonId);
  if (lesson === undefined) return null;
  const { teachers, classes } = buildCapacity(d);
  const group = classes.find((r) => r.id === lesson.classId);
  const teacher = teachers.find((r) => r.id === lesson.teacherId);

  if (group !== undefined && group.load >= group.capacity) {
    const said = [
      t('{sinif} sınıfının haftası dolu: {acik} saat açık, {yuk} saat ders var.', {
        sinif: group.name,
        acik: group.capacity,
        yuk: group.load,
      }),
    ];
    // Say where the switch is. A reader whose school CAN buy an hour would
    // otherwise never learn why that suggestion stopped appearing.
    if (d.settings.fixedClassWeek) {
      said.push(
        t('Sınıf müsaitliği sabit sayılıyor, o yüzden saat açmak önerilmiyor. Ayarlar → Kurallar.'),
      );
    }
    return said;
  }

  if (teacher !== undefined && teacher.load >= teacher.capacity) {
    return [
      t('{kim} için {acik} saat açık, {yuk} saat ders var: kenara çekilecek saat yok.', {
        kim: teacher.name,
        acik: teacher.capacity,
        yuk: teacher.load,
      }),
    ];
  }
  return null;
}

/** Lessons still owing hours cost real time to advise on; advise on the worst. */
export const PLAN_LESSON_LIMIT = 10;

export interface PendingLesson {
  lessonId: Id;
  name: string;
  missing: number;
}

/**
 * Every lesson with hours still in the tray, worst first.
 *
 * NOT `buildReport`'s `unplaceable`, which only lists lessons with no legal
 * cell ANYWHERE (`anyValid === false`). On my father's school that list is
 * empty while five hours sit in the tray, so the reason bar's "Ayrıntı:
 * Kontrol sekmesi" pointed at a screen that said "yerleşemeyen ders yok".
 */
export function pendingLessons(d: State, ix: Index): PendingLesson[] {
  const out: PendingLesson[] = [];
  for (const lesson of d.lessons) {
    const placed = ix.placedHours.get(lesson.id) ?? 0;
    const missing = lesson.weeklyHours - placed;
    if (missing <= 0) continue;
    out.push({ lessonId: lesson.id, name: lessonName(ix, lesson.id), missing });
  }
  return out.sort((a, b) => b.missing - a.missing || a.name.localeCompare(b.name, 'tr'));
}

/**
 * What to change so the WHOLE week can close, worst lesson first.
 *
 * Capped at PLAN_LESSON_LIMIT lessons on purpose: before anything is placed
 * every lesson is pending, and advising on all of them would be a full sweep
 * per lesson for a panel nobody reads to the bottom.
 */
export function planRemedies(d: State, ix: Index): Remedy[] {
  const out: Remedy[] = [];
  for (const row of pendingLessons(d, ix).slice(0, PLAN_LESSON_LIMIT)) {
    out.push(...lessonRemedies(d, ix, row.lessonId));
  }
  return out;
}

export interface SlackRow {
  id: Id;
  name: string;
  kind: 'class' | 'teacher';
}

/**
 * Entities whose open hours EXACTLY equal their load.
 *
 * Not an error and not a shortfall — but it is the reason a week refuses to
 * close: with no spare hour anywhere the solver has nothing to move aside. At
 * my father's school 19 of 20 classes sit here, and nothing on screen said so
 * before this row existed.
 */
export function zeroSlack(d: State): SlackRow[] {
  const { teachers, classes } = buildCapacity(d);
  const out: SlackRow[] = [];
  for (const row of classes) {
    if (row.load > 0 && row.load === row.capacity) {
      out.push({ id: row.id, name: row.name, kind: 'class' });
    }
  }
  for (const row of teachers) {
    if (row.load > 0 && row.load === row.capacity) {
      out.push({ id: row.id, name: row.name, kind: 'teacher' });
    }
  }
  return out;
}
