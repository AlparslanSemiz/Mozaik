// Where a printed row of hours is cut into cells.
//
// Moved out of `ui/Print.tsx` without a change (TODO §8k, RF9). A class's row
// is cut from the `blockSpans()` map (`cellSpan`). A teacher's row is cut by
// walking the row itself (`teacherDayCut`), the same walk the screen grid
// makes (`ui/program/GridRow.tsx`): reading each hour's own class drew one
// cell more for a teacher written into two classes at one hour (TODO RK15).

import { placementKey } from '../constraints';
import { activePlacements } from '../grid';
import type { State } from '../../leaf/model';

/**
 * How many hours the ONE printed cell starting at this hour stands for.
 *
 * 0 means "do not draw it": a block to the left already covers this hour. 1 is
 * an ordinary cell. Anything more is a merged block, drawn on paper the way the
 * screen grid draws it, from the same `blockSpans()` map — so a run of hours is
 * never cut in one place on screen and another on paper.
 *
 * CUT AT THE LONG BREAK, for a reason of its own. On screen the break is a
 * column of its own and swallowing it inside a colSpan would make it a drop
 * target (pitfall 13); on paper it is a thick right edge on one cell, and a
 * colSpan straddling it would put that edge through the middle of a block. Both
 * drawings therefore end a cell at the break, which is also the honest reading:
 * there really is something between those hours.
 */
export function cellSpan(
  spans: Map<string, number>,
  state: State,
  classId: string,
  day: number,
  hour: number,
  longBreakAfter: number,
): number {
  if (classId === '') return 1;
  const here = activePlacements(state)[placementKey(classId, day, hour)];
  if (here === undefined) return 1;

  const head = spans.get(placementKey(classId, day, hour));
  if (head === undefined) {
    // Not a block head. It is drawn on its own only if the break cut the block
    // just before it — otherwise the cell to its left is already covering it.
    return longBreakAfter === hour
      ? blockTail(spans, state, classId, day, hour, longBreakAfter)
      : 0;
  }
  return clampToBreak(head, hour, longBreakAfter, state.settings.hours.length);
}

/** The rest of a block after the long break cut it, as its own cell. */
function blockTail(
  spans: Map<string, number>,
  state: State,
  classId: string,
  day: number,
  hour: number,
  longBreakAfter: number,
): number {
  const id = activePlacements(state)[placementKey(classId, day, hour)];
  let start = hour;
  while (start > 0 && spans.get(placementKey(classId, day, start)) === undefined) start--;
  const size = spans.get(placementKey(classId, day, start)) ?? 1;
  const left = size - (hour - start);
  if (left <= 0 || id === undefined) return 1;
  return clampToBreak(left, hour, longBreakAfter, state.settings.hours.length);
}

/** A width that never reaches past the long break or past the last hour. */
function clampToBreak(
  size: number,
  hour: number,
  longBreakAfter: number,
  hourCount: number,
): number {
  const toBreak = longBreakAfter > hour ? longBreakAfter - hour : Infinity;
  return Math.max(1, Math.min(size, toBreak, hourCount - hour));
}

/** Who a teacher is teaching at one hour: the class and the lesson. */
export interface TeacherHour {
  classId: string;
  lessonId: string;
}

/**
 * How many hours each printed cell of ONE teacher's day stands for, by hour; 0
 * means "do not draw it".
 *
 * The screen grid's walk over the teacher's ROW (`GridRow.tsx`, with
 * `continues` from `programView.ts`), not each hour's own class. The two only
 * part when the teacher is written into two classes at one hour, which the app
 * never builds but an old backup or an import can carry (TODO RK15): the
 * screen's block in 510 swallows the 511 hour under it, and the paper used to
 * draw that hour as well, so a four-hour day printed five columns.
 */
export function teacherDayCut(
  spans: Map<string, number>,
  state: State,
  at: (hour: number) => TeacherHour | undefined,
  day: number,
  longBreakAfter: number,
): number[] {
  const hourCount = state.settings.hours.length;
  const breakAt = longBreakAfter > 0 && longBreakAfter < hourCount ? longBreakAfter : -1;
  const placements = activePlacements(state);
  // `continues` exactly as `buildRows` reads it: the next hour of this class
  // holds the same lesson and is not where a block of its own begins.
  const continues = (hour: number): boolean => {
    const here = at(hour);
    if (here === undefined || hour + 1 >= hourCount) return false;
    const next = placementKey(here.classId, day, hour + 1);
    return placements[next] === here.lessonId && !spans.has(next);
  };
  const out: number[] = [];
  for (let s = 0; s < hourCount; s++) {
    if (s > 0 && continues(s - 1) && breakAt !== s) {
      out.push(0); // absorbed by the cell to its left
      continue;
    }
    let span = 1;
    if (at(s) !== undefined) {
      for (let k = s; k + 1 < hourCount && breakAt !== k + 1 && continues(k); k++) span++;
    }
    out.push(span);
  }
  return out;
}
