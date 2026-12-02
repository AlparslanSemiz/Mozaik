// The REPAIR pass: what a backtracking search cannot do on a saturated week.
//
// WHY IT EXISTS, measured on my father's own school (docs/hata-fotolari — 20
// classes, 18 teachers, 146 lessons, 348 hours): 19 of the 20 classes are
// EXACTLY saturated, open hours == taught hours, so the week has to be tiled to
// the last cell. Chronological backtracking thrashes on that shape, and
// solver.ts's answer to a stall is to give a lesson up FOREVER (`reseed`). It
// gave twelve of them up: 330/348, eighteen hours left in the tray, while the
// competitor laid the same school out.
//
//   greedy alone                    312 / 348
//   solver.ts on its own            330 / 348
//   greedy + this pass              343 / 348   (three seeds, same number)
//
// The ceiling is 346, not 348: class 453 has 15 open hours and 17 taught, so
// two of them fit nowhere at all. That gap is the whole point of the report —
// "I could not find it" and "it cannot exist" are different sentences.
//
// HOW: min-conflicts with ejection. Take a block that is homeless, find the
// cell that displaces the least, THROW THE OCCUPANTS OUT, and let them look for
// a new home in turn. A tabu stamp stops two blocks trading one cell forever,
// and the fullest grid ever seen is kept, so the pass can never hand back less
// than it was given.
//
// The constraint engine is NOT re-implemented here — the same contract
// solver.ts opens with. Occupancy (`placements`, `ix.teacherBusy`,
// `ix.roomBusy`) is read directly to GUESS which blocks are in the way, but
// nothing is ever put down until `blocker()` itself says yes.

import {
  blocker,
  closedConflicts,
  occupy,
  pendingBlocks,
  placedBlocks,
  vacate,
} from '../constraints';
import { closedKey, placementKey } from '../keys';
import type { Index } from '../constraints';
import { activePinned } from '../state/programs';
import type { Id, Lesson, State } from '../types';
import { lessonLimit, limitFor, ruleLevel } from './rules';
import { lessonExcluded } from '../view/programMask';
import type { SolverExclusions } from '../view/programMask';

/** One block of one lesson. `at` is a cell index: day * hourCount + hour. */
export interface RepairBlock {
  lesson: Lesson;
  roomId: Id | null;
  size: number;
  at: number | null;
}

export interface BlockSplit {
  /** Blocks this pass may pick up and put down again. */
  movable: RepairBlock[];
  /** Blocks it may not touch. They still hold their cells. */
  frozen: RepairBlock[];
}

/**
 * Which blocks this pass may move, and which it may not.
 *
 * THREE things are frozen, and moving any of them would be a bug:
 *
 *  - PINNED cells. "Nothing but unpinning takes a pinned block down" is written
 *    in CLAUDE.md without an exception, and a solver pass is not one.
 *  - Lessons and days the reader put OUT OF SCOPE (the temporary view mask).
 *  - STRANDED blocks: ones sitting where `blocker()` would now refuse them,
 *    because an hour was closed after the timetable was laid out. Picking one
 *    up is a one-way trip — it can never be put back, so a lesson that WAS on
 *    the grid would quietly end up in the tray. That is principle 6 exactly,
 *    and `closedConflicts()` already knows how to find them.
 */
export function splitBlocks(work: State, ix: Index, exclusions: SolverExclusions): BlockSplit {
  const hourCount = work.settings.hours.length;
  const pinned = activePinned(work);
  const excludedDays = new Set(exclusions.dayNames);
  const isExcludedDay = (day: number): boolean => {
    const name = work.settings.days[day]?.name;
    return name !== undefined && excludedDays.has(name);
  };

  const stranded = new Set<string>();
  for (const conflict of closedConflicts(work, ix)) {
    stranded.add(placementKey(conflict.classId, conflict.day, conflict.hour));
  }

  const movable: RepairBlock[] = [];
  const frozen: RepairBlock[] = [];

  for (const lesson of work.lessons) {
    const roomId = ix.classById.get(lesson.classId)?.roomId ?? null;
    const excluded = lessonExcluded(lesson, exclusions);

    for (const block of placedBlocks(work, lesson)) {
      let stuck = excluded || isExcludedDay(block.day);
      for (let i = 0; i < block.size && !stuck; i++) {
        const key = placementKey(lesson.classId, block.day, block.hour + i);
        if (pinned[key] !== undefined || stranded.has(key)) stuck = true;
      }
      const entry: RepairBlock = {
        lesson,
        roomId,
        size: block.size,
        at: block.day * hourCount + block.hour,
      };
      if (stuck) frozen.push(entry);
      else movable.push(entry);
    }

    if (excluded) continue;
    for (const size of pendingBlocks(work, lesson)) {
      movable.push({ lesson, roomId, size, at: null });
    }
  }

  return { movable, frozen };
}

export interface RepairOptions {
  /** Seeded, because the same school has to produce the same timetable. */
  seed?: number;
  exclusions: SolverExclusions;
}

export interface RepairStats {
  iterations: number;
  blockerCalls: number;
  /** Hours on the best grid found. Never below the grid this pass started from. */
  bestHours: number;
  missingHours: number;
  /** Blocks still homeless on that best grid. What the tray would show. */
  missingBlocks: number;
}

export interface Repair {
  /** Works for at most `budget` steps. true = nothing homeless is left. */
  step(budget: number): boolean;
  /** The fullest grid seen, by value, ready for `replaceActiveGrid`. */
  best(): Record<string, Id>;
  stats(): RepairStats;
}

/** How many of the cheapest cells to actually TRY before leaving a block homeless. */
const CANDIDATES = 6;

/**
 * Iterations without the grid getting any fuller before this pass says it is
 * finished. A COUNT, not a stopwatch: the same school has to stop at the same
 * place on any machine.
 *
 * Per movable block, because that is what the number has to scale with, and
 * MEASURED on both ends. My father's school is 211 blocks and its two longest
 * fruitless stretches were 685 000 and 545 000 iterations — both of them ended
 * in a real gain, so anything under ~700 000 would throw the last two hours
 * away. A test world of ten blocks has nothing left to find after a few
 * thousand, and used to sit out the whole budget proving it: five solver tests
 * failed on Vitest's timeout, not on a wrong answer.
 */
const STALL_PER_BLOCK = 6_000;

/** A frozen occupant. Not an index into `movable`, and never evictable. */
const FROZEN = -1;

/**
 * Deterministic LCG. `Math.random()` would make the same school produce a
 * different timetable on every press, and `solver.test.ts` asserts it does not.
 */
function makeRandom(seed: number): () => number {
  let state = (seed | 0) || 1;
  return () => {
    state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

export function createRepair(
  work: State,
  placements: Record<string, Id>,
  ix: Index,
  split: BlockSplit,
  opts: RepairOptions,
): Repair {
  const dayCount = work.settings.days.length;
  const hourCount = work.settings.hours.length;
  const cellCount = dayCount * hourCount;
  const random = makeRandom(opts.seed ?? 1);

  const blocks = split.movable;
  const excludedDays = new Set(opts.exclusions.dayNames);
  const isExcludedDay = (day: number): boolean => {
    const name = work.settings.days[day]?.name;
    return name !== undefined && excludedDays.has(name);
  };

  // Who sits on each hour of each class / teacher / room row.
  //
  // NUMERIC, not the `id|day|hour` strings the dictionaries use, and the
  // difference was MEASURED: the candidate scan asks this question ~70 times
  // per iteration, and building the keys for it cost 70 000 iterations/sec
  // against 350 000 with flat arrays. These are the SEARCH's own scratch
  // tables — the grid itself is still `placements` and `ix`, written only ever
  // through occupy()/vacate().
  const EMPTY = -2;
  const rowOf = new Map<Id, number>();
  const addRow = (id: Id): number => {
    const found = rowOf.get(id);
    if (found !== undefined) return found;
    const next = rowOf.size;
    rowOf.set(id, next);
    return next;
  };
  // Ids are unique across classes, teachers and rooms (keys.ts says so and
  // blockerRules.test.ts pins it), so ONE table covers all three rows.
  for (const group of work.classes) addRow(group.id);
  for (const teacher of work.teachers) addRow(teacher.id);
  for (const room of work.rooms) addRow(room.id);
  const slot = new Int32Array(rowOf.size * cellCount).fill(EMPTY);

  interface Rows {
    classAt: number;
    teacherAt: number;
    roomAt: number;
  }
  const rowsOf = (block: RepairBlock): Rows => ({
    classAt: (rowOf.get(block.lesson.classId) ?? addRow(block.lesson.classId)) * cellCount,
    teacherAt: (rowOf.get(block.lesson.teacherId) ?? addRow(block.lesson.teacherId)) * cellCount,
    roomAt: block.roomId == null ? -1 : (rowOf.get(block.roomId) ?? addRow(block.roomId)) * cellCount,
  });

  const frozenRows = split.frozen.map(rowsOf);
  const rows = blocks.map(rowsOf);

  function paint(block: RepairBlock, at: Rows, cell: number, value: number): void {
    for (let i = 0; i < block.size; i++) {
      slot[at.classAt + cell + i] = value;
      slot[at.teacherAt + cell + i] = value;
      if (at.roomAt >= 0) slot[at.roomAt + cell + i] = value;
    }
  }

  for (let i = 0; i < split.frozen.length; i++) {
    const block = split.frozen[i]!;
    if (block.at === null) continue;
    paint(block, frozenRows[i]!, block.at, FROZEN);
  }
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]!;
    if (block.at === null) continue;
    paint(block, rows[i]!, block.at, i);
  }

  // STATIC domains: the cells a block could EVER start at, judged on the things
  // that do not change during a run — closed hours, the end of the day, the
  // out-of-scope days, and any cell a frozen block already holds. Everything
  // that does change is asked of blocker() at the moment of placing.
  const domains: number[][] = blocks.map((block, index) => {
    const at = rows[index]!;
    const out: number[] = [];
    for (let day = 0; day < dayCount; day++) {
      if (isExcludedDay(day)) continue;
      for (let hour = 0; hour + block.size <= hourCount; hour++) {
        const cell = day * hourCount + hour;
        let ok = true;
        for (let i = 0; i < block.size && ok; i++) {
          const h = hour + i;
          if (work.unavailable[closedKey(block.lesson.classId, day, h)] !== undefined) ok = false;
          else if (work.unavailable[closedKey(block.lesson.teacherId, day, h)] !== undefined)
            ok = false;
          else if (
            block.roomId != null &&
            work.unavailable[closedKey(block.roomId, day, h)] !== undefined
          )
            ok = false;
        }
        if (ok && block.at !== cell) {
          for (let i = 0; i < block.size && ok; i++) {
            if (
              slot[at.classAt + cell + i] === FROZEN ||
              slot[at.teacherAt + cell + i] === FROZEN ||
              (at.roomAt >= 0 && slot[at.roomAt + cell + i] === FROZEN)
            ) {
              ok = false;
            }
          }
        }
        if (ok) out.push(cell);
      }
    }
    return out;
  });

  // The two per-day limits, as counters the candidate scan can read in O(1).
  //
  // They are a HINT, exactly like the occupancy table: they say how many blocks
  // would have to step aside, so a cell that needs half a teacher's day cleared
  // is SCORED as expensive instead of being discovered afterwards. The verdict
  // is still blocker()'s. MEASURED: clearing the whole day blindly plateaued at
  // 339/348 and never moved again.
  const lessonRow = new Map<Id, number>();
  for (const lesson of work.lessons) lessonRow.set(lesson.id, lessonRow.size);
  const lessonCount = lessonRow.size;
  const teacherRows = rowOf.size;

  const lessonMax = new Int32Array(lessonCount);
  if (ruleLevel(work, 'maxSameLessonPerDay') === 'block') {
    for (const lesson of work.lessons) {
      const at = lessonRow.get(lesson.id);
      if (at !== undefined) {
        lessonMax[at] = lessonLimit(work, lesson, ix.classById.get(lesson.classId));
      }
    }
  }
  const teacherMax = new Int32Array(teacherRows);
  if (ruleLevel(work, 'maxPerDay') === 'block') {
    for (const teacher of work.teachers) {
      const at = rowOf.get(teacher.id);
      if (at !== undefined) teacherMax[at] = limitFor(work, teacher, 'maxPerDay');
    }
  }

  const lessonAt = blocks.map((block) => lessonRow.get(block.lesson.id) ?? 0);
  const teacherAt = blocks.map((block) => rowOf.get(block.lesson.teacherId) ?? 0);
  const lessonLoad = new Int32Array(lessonCount * dayCount);
  const teacherLoad = new Int32Array(teacherRows * dayCount);
  /** Placed blocks of one lesson / one teacher on one day, so relief is cheap. */
  const lessonDayList: number[][] = Array.from({ length: lessonCount * dayCount }, () => []);
  const teacherDayList: number[][] = Array.from({ length: teacherRows * dayCount }, () => []);

  function track(index: number, cell: number, on: boolean): void {
    const size = blocks[index]!.size;
    const day = Math.floor(cell / hourCount);
    const l = lessonAt[index]! * dayCount + day;
    const t = teacherAt[index]! * dayCount + day;
    if (on) {
      lessonLoad[l] = lessonLoad[l]! + size;
      teacherLoad[t] = teacherLoad[t]! + size;
      lessonDayList[l]!.push(index);
      teacherDayList[t]!.push(index);
    } else {
      lessonLoad[l] = lessonLoad[l]! - size;
      teacherLoad[t] = teacherLoad[t]! - size;
      const one = lessonDayList[l]!;
      one.splice(one.indexOf(index), 1);
      const two = teacherDayList[t]!;
      two.splice(two.indexOf(index), 1);
    }
  }
  for (let i = 0; i < blocks.length; i++) {
    const at = blocks[i]!.at;
    if (at !== null) track(i, at, true);
  }

  // Frozen blocks weigh on a day too, and can never step aside.
  const frozenLessonLoad = new Int32Array(lessonCount * dayCount);
  const frozenTeacherLoad = new Int32Array(teacherRows * dayCount);
  for (const block of split.frozen) {
    if (block.at === null) continue;
    const day = Math.floor(block.at / hourCount);
    const one = lessonRow.get(block.lesson.id);
    const two = rowOf.get(block.lesson.teacherId);
    const lday = (one ?? 0) * dayCount + day;
    if (one !== undefined) frozenLessonLoad[lday] = frozenLessonLoad[lday]! + block.size;
    const tday = (two ?? 0) * dayCount + day;
    if (two !== undefined) frozenTeacherLoad[tday] = frozenTeacherLoad[tday]! + block.size;
  }

  const homeless: number[] = [];
  for (let i = 0; i < blocks.length; i++) if (blocks[i]!.at === null) homeless.push(i);

  const frozenHours = split.frozen.reduce(
    (sum, block) => sum + (block.at === null ? 0 : block.size),
    0,
  );
  const movableHours = (): number =>
    blocks.reduce((sum, block) => sum + (block.at === null ? 0 : block.size), 0);

  let bestHours = frozenHours + movableHours();
  let bestMissingBlocks = homeless.length;
  let bestGrid: Record<string, Id> = { ...placements };
  const totalHours = frozenHours + blocks.reduce((sum, block) => sum + block.size, 0);

  const tabu = new Map<number, number>();
  const scratch: number[] = [];
  const stallLimit = STALL_PER_BLOCK * Math.max(1, blocks.length);
  let iterations = 0;
  let sinceGain = 0;
  let blockerCalls = 0;

  function put(index: number, cell: number): void {
    const block = blocks[index]!;
    occupy(
      placements,
      ix,
      block.lesson,
      block.roomId,
      Math.floor(cell / hourCount),
      cell % hourCount,
      block.size,
    );
    block.at = cell;
    paint(block, rows[index]!, cell, index);
    track(index, cell, true);
  }

  function lift(index: number): void {
    const block = blocks[index]!;
    const cell = block.at;
    if (cell === null) return;
    track(index, cell, false);
    paint(block, rows[index]!, cell, EMPTY);
    vacate(
      placements,
      ix,
      block.lesson,
      block.roomId,
      Math.floor(cell / hourCount),
      cell % hourCount,
      block.size,
    );
    block.at = null;
  }

  /**
   * The movable blocks standing on `cell`, or null when a FROZEN one does.
   * Pure occupancy — a guess at what a cell costs, never a verdict on it.
   */
  function evictionFor(index: number, cell: number, out: number[]): number[] | null {
    const block = blocks[index]!;
    const at = rows[index]!;
    const day = Math.floor(cell / hourCount);
    out.length = 0;

    for (let i = 0; i < block.size; i++) {
      const one = slot[at.classAt + cell + i]!;
      const two = slot[at.teacherAt + cell + i]!;
      const three = at.roomAt >= 0 ? slot[at.roomAt + cell + i]! : EMPTY;
      if (one === FROZEN || two === FROZEN || three === FROZEN) return null;
      if (one !== EMPTY && one !== index && !out.includes(one)) out.push(one);
      if (two !== EMPTY && two !== index && !out.includes(two)) out.push(two);
      if (three !== EMPTY && three !== index && !out.includes(three)) out.push(three);
    }

    // The two per-day limits. Take the FEWEST extra blocks off the day, longest
    // first, so one eviction buys as much room as it can.
    const relieve = (
      load: number,
      limit: number,
      frozenLoad: number,
      list: readonly number[],
      mine: (other: number) => boolean,
    ): boolean => {
      if (limit <= 0) return true;
      let over = load + block.size;
      for (const other of out) if (mine(other)) over -= blocks[other]!.size;
      if (over <= limit) return true;
      if (frozenLoad + block.size > limit) return false;
      for (const other of [...list].sort((a, b) => blocks[b]!.size - blocks[a]!.size)) {
        if (over <= limit) break;
        if (other === index || out.includes(other)) continue;
        out.push(other);
        over -= blocks[other]!.size;
      }
      return over <= limit;
    };

    const onDay = (other: number): boolean => {
      const where = blocks[other]!.at;
      return where !== null && Math.floor(where / hourCount) === day;
    };
    const l = lessonAt[index]! * dayCount + day;
    const t = teacherAt[index]! * dayCount + day;

    const lessonOk = relieve(
      lessonLoad[l]! + frozenLessonLoad[l]!,
      lessonMax[lessonAt[index]!]!,
      frozenLessonLoad[l]!,
      lessonDayList[l]!,
      (other) => lessonAt[other] === lessonAt[index] && onDay(other),
    );
    if (!lessonOk) return null;

    const teacherOk = relieve(
      teacherLoad[t]! + frozenTeacherLoad[t]!,
      teacherMax[teacherAt[index]!]!,
      frozenTeacherLoad[t]!,
      teacherDayList[t]!,
      (other) => teacherAt[other] === teacherAt[index] && onDay(other),
    );
    if (!teacherOk) return null;

    return out;
  }

  /**
   * Does this start cell lean on an hour the class already has?
   *
   * The tie-break `solver.ts`'s `order()` uses, and here for the same reason:
   * without it the repair punches holes the placing pass carefully avoided.
   * 0 = it abuts something, 1 = it opens a new island.
   */
  function opensIsland(index: number, cell: number): number {
    const block = blocks[index]!;
    const hour = cell % hourCount;
    const row = rows[index]!.classAt;
    const before = hour > 0 && slot[row + cell - 1] !== EMPTY;
    const after = hour + block.size < hourCount && slot[row + cell + block.size] !== EMPTY;
    return before || after ? 0 : 1;
  }

  function remember(): void {
    const hours = frozenHours + movableHours();
    if (hours <= bestHours) return;
    sinceGain = 0;
    bestHours = hours;
    bestMissingBlocks = blocks.reduce((n, block) => n + (block.at === null ? 1 : 0), 0);
    bestGrid = { ...placements };
  }

  /** One block looks for a home. True when it found one. */
  function rehome(index: number): boolean {
    const block = blocks[index]!;

    // Rank every cell by what it would cost to clear, and keep only the cheapest
    // few. Array reads and one scratch buffer — no allocation per cell, because
    // this runs ~70 times per iteration and iterations are the whole budget.
    const best: number[] = [];
    const bestScore: number[] = [];
    for (const cell of domains[index]!) {
      if (evictionFor(index, cell, scratch) === null) continue;
      let weight = 0;
      for (const other of scratch) weight += blocks[other]!.size;
      const stamp = tabu.get(index * cellCount + cell) ?? 0;
      const score =
        weight * 1000 +
        (stamp > iterations ? 1_000_000 : 0) +
        opensIsland(index, cell) * 100 +
        Math.floor(random() * 40);
      if (best.length === CANDIDATES && score >= bestScore[CANDIDATES - 1]!) continue;
      let at = best.length;
      while (at > 0 && bestScore[at - 1]! > score) at--;
      best.splice(at, 0, cell);
      bestScore.splice(at, 0, score);
      if (best.length > CANDIDATES) {
        best.pop();
        bestScore.pop();
      }
    }
    if (best.length === 0) return false;

    for (const cell of best) {
      const day = Math.floor(cell / hourCount);
      const hour = cell % hourCount;
      const evict = evictionFor(index, cell, scratch);
      if (evict === null) continue;

      // Where every block we pick up was standing, so a refusal costs nothing.
      const wasAt = new Map<number, number>();
      for (const other of evict) {
        const at = blocks[other]!.at;
        if (at === null) continue;
        wasAt.set(other, at);
        lift(other);
      }

      // blocker() is the ONLY judge. Everything above is a guess at what stands
      // in the way; this is the sentence that decides. A refusal here means the
      // guess missed something — `Art arda en fazla`, say, which no counter
      // above models — and the cell is simply dropped.
      blockerCalls++;
      const refusal = blocker(work, ix, block.lesson.id, day, hour, block.size);
      if (refusal !== null) {
        for (const [other, where] of wasAt) put(other, where);
        continue;
      }

      put(index, cell);
      tabu.set(index * cellCount + cell, iterations + 6 + Math.floor(random() * 12));
      for (const other of wasAt.keys()) {
        if (blocks[other]!.at === null) homeless.push(other);
      }
      remember();
      return true;
    }

    return false;
  }

  return {
    step(budget: number): boolean {
      for (let n = 0; n < budget; n++) {
        if (homeless.length === 0) return true;
        if (sinceGain > stallLimit) return true;
        iterations++;
        sinceGain++;
        const pick = Math.floor(random() * homeless.length);
        const index = homeless[pick]!;
        homeless.splice(pick, 1);
        if (!rehome(index)) homeless.push(index);
      }
      return homeless.length === 0 || sinceGain > stallLimit;
    },

    best(): Record<string, Id> {
      return bestGrid;
    },

    stats(): RepairStats {
      return {
        iterations,
        blockerCalls,
        bestHours,
        missingHours: totalHours - bestHours,
        missingBlocks: bestMissingBlocks,
      };
    },
  };
}
