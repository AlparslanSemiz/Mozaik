// A refused drop's one-step way out (plan A3): the teacher is in another class
// at that hour, so THAT block moves to an hour where its teacher and class are
// free, and the dropped one goes where it was let go. Two moves, one step.

import { t } from '../../leaf/i18n';
import { dayLabel, subjectLabel } from '../../leaf/lang';
import { type Id, type State, closedKey, lessonSubject, placementKey } from '../../leaf/model';
import { activePlacements } from '../grid';
import type { BlockRef } from './drop';
import { blockerDetail, check } from './engine';
import { buildIndex } from './occupancy';
import { blockAt, blockPinned, liftBlock, pinCells, place } from './placing';

export interface NudgeRequest {
  lessonId: Id;
  size: number;
  source: BlockRef | null;
  day: number;
  hour: number;
}

/** The block in the way and where it would go. */
export interface Nudge {
  block: BlockRef;
  day: number;
  hour: number;
}

/**
 * The state with the one block in the way lifted and the dropped block put
 * down, or null. Only a teacher busy in ONE other block qualifies: a pin, a
 * question-solving hour, a closed hour or anything else is the reader's own
 * "no" and is not argued with.
 */
function cleared(d: State, r: NudgeRequest): { state: State; block: BlockRef } | null {
  const src = r.source;
  if (src !== null) {
    if (activePlacements(d)[placementKey(src.classId, src.day, src.hour)] !== r.lessonId)
      return null;
    d = liftBlock(d, src.classId, src.day, src.hour);
  }
  const ix = buildIndex(d);
  const lesson = ix.lessonById.get(r.lessonId);
  if (lesson === undefined) return null;
  if (blockerDetail(d, ix, r.lessonId, r.day, r.hour, r.size)?.code !== 'teacherBusy') return null;
  let block: BlockRef | null = null;
  for (let i = 0; i < r.size; i++) {
    const id = ix.teacherBusy.get(closedKey(lesson.teacherId, r.day, r.hour + i));
    const other = id === undefined ? undefined : ix.lessonById.get(id);
    if (other === undefined) continue;
    const found = blockAt(d, other.classId, r.day, r.hour + i);
    if (found === null || (block !== null && block.hour !== found.hour)) return null;
    block = { lessonId: other.id, classId: other.classId, ...found };
  }
  if (block === null || blockPinned(d, block.classId, block.day, block.hour)) return null;
  const free = liftBlock(d, block.classId, block.day, block.hour);
  if (check(free, buildIndex(free), r.lessonId, r.day, r.hour, r.size).blocked !== null)
    return null;
  return { state: place(free, r.lessonId, r.day, r.hour, r.size), block };
}

/**
 * The first hour the block in the way can move to, its own day first, then the
 * days in order. It must break no rule, not even one set to "Uyar": the move
 * is Mozaik's idea, not the reader's.
 */
export function findNudge(d: State, r: NudgeRequest): Nudge | null {
  const c = cleared(d, r);
  if (c === null) return null;
  const ix = buildIndex(c.state);
  const { block } = c;
  const days = [block.day, ...d.settings.days.keys()].filter((g, i) => i === 0 || g !== block.day);
  for (const g of days) {
    for (let s = 0; s < d.settings.hours.length; s++) {
      const v = check(c.state, ix, block.lessonId, g, s, block.size);
      if (v.blocked === null && v.warning === null) return { block, day: g, hour: s };
    }
  }
  return null;
}

/** Both moves, checked again on the state given, and both blocks pinned (A1). */
export function applyNudge(d: State, r: NudgeRequest, n: Nudge): State {
  const c = cleared(d, r);
  const b = n.block;
  if (
    c === null ||
    c.block.lessonId !== b.lessonId ||
    c.block.hour !== b.hour ||
    c.block.size !== b.size
  )
    return d;
  if (check(c.state, buildIndex(c.state), b.lessonId, n.day, n.hour, b.size).blocked !== null)
    return d;
  const classId = d.lessons.find((x) => x.id === r.lessonId)!.classId;
  const next = pinCells(c.state, classId, r.day, r.hour, r.size);
  return pinCells(place(next, b.lessonId, n.day, n.hour, b.size), b.classId, n.day, n.hour, b.size);
}

/**
 * "9A sınıfındaki Matematik dersi Perşembe 3. saate kaydırılsın mı?", or, with
 * the lesson `placed`, what was done: "… yerleşti ve sabitlendi; 9A Matematik
 * Perşembe 3. saate kaydı."
 */
export function nudgeText(d: State, n: Nudge, placed?: string): string {
  const lesson = d.lessons.find((x) => x.id === n.block.lessonId)!;
  const say = {
    sinif: d.classes.find((x) => x.id === n.block.classId)?.name ?? '?',
    ders: subjectLabel(lessonSubject(d, lesson)),
    gun: dayLabel(d.settings.days[n.day]?.name ?? ''),
    saat: d.settings.hours[n.hour] ?? n.hour + 1,
    konan: placed ?? '',
  };
  return placed === undefined
    ? t('{sinif} sınıfındaki {ders} dersi {gun} {saat}. saate kaydırılsın mı?', say)
    : t('{konan} yerleşti ve sabitlendi; {sinif} {ders} {gun} {saat}. saate kaydı.', say);
}
