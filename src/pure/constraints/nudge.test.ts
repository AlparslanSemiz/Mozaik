// A3: a drop refused because the teacher is in another class then offers to
// move that block somewhere free and put this one down, as one step.

import { describe, expect, it } from 'vitest';
import { activePinned, activePlacements } from '../grid';
import { makeWorld } from '../worlds';
import { reduce } from '../undo';
import { applyNudge, findNudge, nudgeText } from './nudge';
import { setBlockPinned } from './placing';
import { addStudy } from './study';
import type { Rules } from '../../leaf/model';

// Ali Bey teaches 510 (l1, in the pool) and 511 (l2, on Salı 1. saat). Dropping
// l1 on Salı 1. saat is refused: he is in 511 then.
const world = (rules: Partial<Rules> = {}, maxPerDay?: number) =>
  makeWorld({
    days: 2,
    hours: 4,
    teachers: [{ id: 'tMC', short: 'Ali Bey' }],
    classes: [
      { id: 'c510', name: '510', roomId: null },
      { id: 'c511', name: '511', roomId: null },
    ],
    lessons: [
      { id: 'l1', classId: 'c510', teacherId: 'tMC', weeklyHours: 1 },
      { id: 'l2', classId: 'c511', teacherId: 'tMC', weeklyHours: 1 },
    ],
    placements: { 'c511|0|0': 'l2' },
    rules,
    ...(maxPerDay === undefined ? {} : { limits: { maxPerDay } }),
  });
const request = { lessonId: 'l1', size: 1, source: null, day: 0, hour: 0 };

describe('A3: reddedilen taşımada tek adımlık öneri', () => {
  it('engelleyen blok aynı günün ilk boş saatine kaydırılır', () => {
    const nudge = findNudge(world(), request);
    expect(nudge).toEqual({
      block: { lessonId: 'l2', classId: 'c511', day: 0, hour: 0, size: 1 },
      day: 0,
      hour: 1,
    });
    expect(nudgeText(world(), nudge!)).toBe(
      '511 sınıfındaki Matematik dersi Salı 2. saate kaydırılsın mı?',
    );
  });

  it('engel sabitliyse öneri yok', () => {
    expect(findNudge(setBlockPinned(world(), 'c511', 0, 0, true), request)).toBeNull();
  });

  it('engel soru çözümüyse ya da kapalı saatse öneri yok', () => {
    const study = addStudy(world(), 'tMC', 0, 1);
    expect(findNudge(study, { ...request, hour: 1 })).toBeNull();
    const closed = world();
    closed.unavailable['tMC|0|0'] = 1;
    expect(findNudge(closed, request)).toBeNull();
  });

  it('kuralı çiğneyen yer atlanır, Uyar düzeyinde bile', () => {
    // At most one hour a day: every hour of Salı breaks it once l1 is there.
    const nudge = findNudge(world({ maxPerDay: 'warn' }, 1), request);
    expect(nudge).toMatchObject({ day: 1, hour: 0 });
    // Çarşamba closed too: nowhere is free, so nothing is offered.
    const full = world({ maxPerDay: 'warn' }, 1);
    for (let s = 0; s < 4; s++) full.unavailable[`tMC|1|${s}`] = 1;
    expect(findNudge(full, request)).toBeNull();
  });

  it('uygulama tek geri al adımı, iki blok da sabit', () => {
    const d = world();
    const nudge = findNudge(d, request)!;
    const box = reduce(
      { present: d, past: [], future: [], planId: '1' },
      { type: 'change', apply: (x) => applyNudge(x, request, nudge) },
    );
    expect(activePlacements(box.present)).toEqual({ 'c510|0|0': 'l1', 'c511|0|1': 'l2' });
    expect(activePinned(box.present)).toEqual({ 'c510|0|0': 1, 'c511|0|1': 1 });
    expect(reduce(box, { type: 'undo-if', expected: box.present }).present).toBe(d);
  });

  it('arada durum değiştiyse hiçbir şey yapmaz', () => {
    const d = world();
    const nudge = findNudge(d, request)!;
    const pinned = setBlockPinned(d, 'c511', 0, 0, true);
    expect(applyNudge(pinned, request, nudge)).toBe(pinned);
  });
});
