import { describe, expect, it, vi } from 'vitest';
import {
  applyRelaxations,
  applySuggestion,
  outdone,
  sameChanges,
  suggestionQuestions,
  suggest,
  suggestionLines,
  suggestionSentence,
  verifySuggestion,
} from './index';
import type { RelaxFamily, RelaxOptions, Suggestion } from './index';
import { solve } from '../solver/solver';
import { activePlacements, replaceActiveGrid } from '../grid/programs';
import { buildIndex, pendingBlocks } from '../constraints';
import { findViolations } from '../constraints/rules';
import { parseKey } from '../../leaf/model/keys';
import { WORLDS, closeHours, closeWeek, illegalBlocks, makeWorld } from '../worlds';
import { addNotSameDay, forbids } from '../entities';
import type { State } from '../../leaf/model/types';

// Every case here runs the solver to a stuck week and then the suggestion
// search, a SAT search with no clock in it (the budget is 600 s and never
// reached). "Aynı girdi aynı öneriyi veriyor" runs it twice: 1.2 s on a quiet
// run, over Vitest's 5 s on 2026-11-16 with other sessions on the same cores.
// The limit only measured the machine (pitfall 171).
//
// Under Stryker the ceiling is ten times that (RF3): instrumented code is
// slow, and a file-level `setConfig` outranks the runner's `testTimeout`, so
// raising that one does nothing here (TESTFINDINGS 2026-10-24 saw the same
// with a per-test ceiling). Stryker's
// vitest setup file creates `globalThis.__stryker__` before any test, so its
// presence is "this is a mutation run".
const UNDER_STRYKER = '__stryker__' in globalThis;
vi.setConfig({ testTimeout: UNDER_STRYKER ? 300_000 : 30_000 });

// TODO B5.9: when a week cannot be built, what would have to change. The rules
// every suggestion keeps, whatever the data:
//   - it never opens a class's or a room's closed hour (there is no change for
//     either), and the data it hands back has every such key the input had;
//   - it comes with a week, and that week is legal and whole for the CHANGED
//     data, asked of two auditors that do not share code (blocker() through
//     illegalBlocks, and rules.ts).

function world(name: string): State {
  const found = WORLDS.find((w) => w.name === name);
  if (found === undefined) throw new Error(name);
  return found.state;
}

/** The stuck run, then the suggestions for it. */
function stuckAndSuggest(d: State, families?: RelaxFamily[]) {
  const stuck = solve(d, { keepPlaced: false });
  expect(stuck.phase).toBe('stuck');
  return suggest(d, activePlacements(stuck.state), {
    keepPlaced: false,
    budgetMs: 600_000,
    ...(families === undefined ? {} : { families }),
  }).suggestions;
}

/** Every rule above, for one suggestion. */
function expectHonest(base: State, s: Suggestion) {
  expect(verifySuggestion(base, s, { keepPlaced: false })).toEqual([]);
  const applied = applySuggestion(base, s);

  const teachers = new Set(base.teachers.map((x) => x.id));
  for (const key of Object.keys(base.unavailable)) {
    const id = parseKey(key)?.id;
    if (id !== undefined && !teachers.has(id)) expect(applied.unavailable[key], key).toBe(1);
  }
  expect(illegalBlocks(applied)).toEqual([]);
  expect(
    findViolations(applied, buildIndex(applied)).filter(
      (v) =>
        v.level === 'block' &&
        ['maxPerDay', 'maxConsecutive', 'maxSameLessonPerDay'].includes(v.rule),
    ),
  ).toEqual([]);
  const ix = buildIndex(applied);
  for (const lesson of applied.lessons) {
    expect(ix.placedHours.get(lesson.id) ?? 0, lesson.id).toBe(lesson.weeklyHours);
  }
}

function byFamily(list: Suggestion[]): Map<RelaxFamily, Suggestion> {
  return new Map(list.map((s) => [s.family, s]));
}

describe('öneri — küçük dünyalar', () => {
  it('bütün haftası kapalı öğretmen: iki saati açmak yetiyor, ve azı yok', () => {
    const d = world('ogretmen-hafta-kapali');
    const found = byFamily(stuckAndSuggest(d));
    const hours = found.get('teacherHours');
    expect(hours?.changes).toHaveLength(2);
    expect(hours?.changes.every((c) => c.kind === 'teacherHour' && c.teacherId === 'oAV')).toBe(
      true,
    );
    expect(hours?.proven).toBe(true);
    for (const s of found.values()) expectHonest(d, s);
  });

  // Not under Stryker (RF3): instrumented, this one search ran past its own
  // 120 s in the first run of `stryker.relax.config.mjs` (2026-11-19), more
  // than thirty times its time here, and every mutant it reaches would re-run
  // it. What only it would kill shows up as a survivor, to be read by hand.
  it.skipIf(UNDER_STRYKER)(
    'derslik darboğazı: derslik hiçbir yolda açılmıyor, saat azaltmak kalıyor',
    () => {
      const d = world('derslik-darbogazi');
      const found = byFamily(stuckAndSuggest(d));
      expect(found.has('teacherHours')).toBe(false);
      expect(found.has('rules')).toBe(false);
      const fewer = found.get('weeklyHours');
      // A room of 8 hours for 12 hours of lessons: 4 have to go, no fewer. That
      // "no fewer" is a pigeonhole argument, the one kind a SAT solver proves in
      // exponential time, so the size is asserted and the proof is not.
      expect(fewer?.size).toBe(4);
      for (const s of found.values()) expectHonest(d, s);
      // 2.6 s alone since the hand-over ways came (2.2 s before), twice that
      // with the whole suite on the same cores: over Vitest's 5 s once (2026-09-25).
      // It is a SAT search through every family with no clock in it (the budget
      // is 600 s and never reached), so the limit only measures the machine:
      // 14-24 s on 2026-11-16 with other sessions on the same cores, and over
      // 30 s at worse moments. 120 s, the relax suite's own limit (pitfall 171).
    },
    120_000,
  );

  it('haftaya sığmayan ders: sınırı bir yükseltmek ya da üç saat azaltmak', () => {
    const d = world('imkansiz-ders-yaninda');
    const found = byFamily(stuckAndSuggest(d));
    expect(found.has('teacherHours')).toBe(false);
    // `days` rides along for the sentence ("aynı gün 2 saat"); the question
    // here is which limit and to what.
    expect(found.get('rules')?.changes).toHaveLength(1);
    expect(found.get('rules')?.changes).toMatchObject([
      { kind: 'lessonDayLimit', lessonId: 'x1', limit: 2 },
    ]);
    expect(found.get('rules')?.proven).toBe(true);
    expect(found.get('weeklyHours')?.size).toBe(3);
    for (const s of found.values()) expectHonest(d, s);
  });

  it('kurala sığmayan blok: yalnız kural', () => {
    const d = world('blok-kurala-sigmiyor');
    const found = byFamily(stuckAndSuggest(d));
    expect([...found.keys()]).toEqual(['rules']);
    // `days` rides along for the sentence ("aynı gün 2 saat"); the question
    // here is which limit and to what.
    expect(found.get('rules')?.changes).toHaveLength(1);
    expect(found.get('rules')?.changes).toMatchObject([
      { kind: 'lessonDayLimit', lessonId: 'x1', limit: 2 },
    ]);
    for (const s of found.values()) expectHonest(d, s);
  });

  it('sınıfın kapalı saati en ucuz çare olsa da önerilmiyor', () => {
    // One day of five hours. The class is closed at 3 and 4, the teacher at 1
    // and 5, and the lesson wants 2: only hour 2 is open for both. Teaching in
    // one of the class's closed hours would cost nothing, the teacher's cost
    // one, and only the second is on offer. The class keeps a spare hour on
    // purpose: a full class would forbid the closed hours a second way (every
    // open hour taught) and hide a model that forgot the first.
    const d = closeHours(
      closeHours(
        makeWorld({
          days: 1,
          hours: 5,
          lessons: [{ id: 'x1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 }],
        }),
        's510',
        [
          [0, 2],
          [0, 3],
        ],
      ),
      'oMC',
      [
        [0, 0],
        [0, 4],
      ],
    );
    const found = byFamily(stuckAndSuggest(d));
    const opened = found.get('teacherHours')?.changes ?? [];
    expect(opened).toHaveLength(1);
    expect(opened[0]).toMatchObject({ kind: 'teacherHour', teacherId: 'oMC', day: 0 });
    for (const s of found.values()) expectHonest(d, s);
  });

  it('dizili dersler yerinde kalırken yol yoksa, sabitlenenler dışında yeniden diziyor', () => {
    // The father's file in miniature: two single hours laid out at 2 and 4, so
    // the 2-hour block has no two empty hours side by side, and no change of
    // any family moves a placed lesson. The second pass keeps only the pin.
    const world = makeWorld({
      days: 1,
      hours: 4,
      lessons: [
        { id: 'x1', classId: 's510', teacherId: 'oMC', weeklyHours: 1 },
        { id: 'x2', classId: 's510', teacherId: 'oMC', weeklyHours: 2, blockSize: 2 },
        { id: 'x3', classId: 's510', teacherId: 'oMC', weeklyHours: 1 },
      ],
    });
    const d = replaceActiveGrid(world, {
      placements: { 's510|0|1': 'x1', 's510|0|3': 'x3' },
      pinned: { 's510|0|1': 1 },
    });
    const stuck = solve(d, { keepPlaced: true });
    expect(stuck.phase).toBe('stuck');

    const [s, ...rest] = suggest(d, activePlacements(stuck.state), {
      keepPlaced: true,
      families: ['teacherHours'],
    }).suggestions;
    expect(rest).toEqual([]);
    expect(s?.relaid).toBe(true);
    expect(s?.changes).toEqual([]);
    expect(s?.placements['s510|0|1']).toBe('x1');
    expect(verifySuggestion(d, s!, { keepPlaced: false })).toEqual([]);
    // Not against the kept grid: it moved x3.
    expect(verifySuggestion(d, s!, { keepPlaced: true })).not.toEqual([]);
  });

  // RF2 (2026-10-08): the two limits the suggestion search writes a second time
  // into its formula, and that no fast test measured. With relax.ts's
  // `maxConsecutive` windows taken out nothing went red; with `maxPerDay`'s, only
  // the slow father's-week test did. Each world below is stuck by ONE rule and
  // nothing else (pitfall 129): one day of three hours, one class, one teacher,
  // three hours of one lesson. The same world with the rule off is laid out
  // whole, which is what makes it the only rule binding.
  //
  // What a missing rule changes is the weekly-hours way: without the rule in the
  // formula its first week needs no change at all, the checker throws that week
  // out, and the search ends at two hours dropped and unproven instead of one.
  // Measured red: relax.ts's `if (run > 0)` windows switched off (analysis M2)
  // turns the first test red and leaves the second green, `if (perDay > 0)`
  // switched off (M3) the other way round.
  function oneRule(rule: 'maxConsecutive' | 'maxPerDay', level: 'block' | 'off'): State {
    return makeWorld({
      days: 1,
      hours: 3,
      teachers: [{ id: 'oMC', short: 'MÇ' }],
      classes: [{ id: 's510', name: '510', roomId: null }],
      lessons: [{ id: 'x', classId: 's510', teacherId: 'oMC', weeklyHours: 3 }],
      limits: { [rule]: 2 },
      rules: { [rule]: level },
    });
  }

  it('yalnız "art arda en fazla 2" bağlıyorsa: sınırı 3 yapmak ya da bir saat azaltmak', () => {
    expect(solve(oneRule('maxConsecutive', 'off'), { keepPlaced: false }).phase).toBe('solved');
    const d = oneRule('maxConsecutive', 'block');
    const found = byFamily(stuckAndSuggest(d));
    expect(found.get('rules')?.changes).toMatchObject([
      { kind: 'teacherConsecutive', teacherId: 'oMC', limit: 3 },
    ]);
    expect(found.get('weeklyHours')?.changes).toMatchObject([
      { kind: 'weeklyHours', lessonId: 'x', hours: 2 },
    ]);
    expect(found.get('weeklyHours')?.proven).toBe(true);
    for (const s of found.values()) expectHonest(d, s);
  });

  it('yalnız "günde en fazla 2" bağlıyorsa: sınırı 3 yapmak ya da bir saat azaltmak', () => {
    expect(solve(oneRule('maxPerDay', 'off'), { keepPlaced: false }).phase).toBe('solved');
    const d = oneRule('maxPerDay', 'block');
    const found = byFamily(stuckAndSuggest(d));
    expect(found.get('rules')?.changes).toMatchObject([
      { kind: 'teacherDayLimit', teacherId: 'oMC', limit: 3 },
    ]);
    expect(found.get('weeklyHours')?.changes).toMatchObject([
      { kind: 'weeklyHours', lessonId: 'x', hours: 2 },
    ]);
    expect(found.get('weeklyHours')?.proven).toBe(true);
    for (const s of found.values()) expectHonest(d, s);
  });

  it('aynı girdi aynı öneriyi veriyor', () => {
    const d = world('imkansiz-ders-yaninda');
    expect(stuckAndSuggest(d)).toEqual(stuckAndSuggest(d));
  });
});

describe('öneri — yollar, cümleler ve "bu olmaz"', () => {
  it('reddedilen gün hiçbir yolda yok; iki gün de reddedilince saat açan yol kalmıyor', () => {
    const d = world('ogretmen-hafta-kapali');
    const stuck = solve(d, { keepPlaced: false });
    const ask = (extra: Partial<RelaxOptions>) =>
      suggest(d, activePlacements(stuck.state), { keepPlaced: false, ...extra }).suggestions;

    const first = byFamily(ask({})).get('teacherHours');
    const day = first?.changes[0]?.kind === 'teacherHour' ? first.changes[0].day : -1;
    expect(day).toBeGreaterThanOrEqual(0);

    const without = ask({ refused: [{ kind: 'teacherDay', teacherId: 'oAV', day }] });
    for (const s of without) {
      expectHonest(d, s);
      for (const c of s.changes) {
        if (c.kind === 'teacherHour') expect(c.day).not.toBe(day);
      }
    }
    expect(byFamily(without).get('teacherHours')?.size).toBe(2);

    const neither = ask({
      refused: [
        { kind: 'teacherDay', teacherId: 'oAV', day: 0 },
        { kind: 'teacherDay', teacherId: 'oAV', day: 1 },
      ],
    });
    expect(neither.some((s) => s.changes.some((c) => c.kind === 'teacherHour'))).toBe(false);
  });

  it('ders başka öğretmene yalnız aynı branştan verilir', () => {
    // One hour, two classes, both taught by MÇ: he cannot be in both. AV
    // teaches the same subject and is free; FZ is free and teaches another.
    const d = makeWorld({
      days: 1,
      hours: 1,
      teachers: [
        { id: 'oMC', short: 'MÇ' },
        { id: 'oAV', short: 'AV' },
        { id: 'oFZ', short: 'FZ', subject: 'Fizik' },
      ],
      classes: [
        { id: 's510', name: '510', roomId: null },
        { id: 's511', name: '511', roomId: null },
      ],
      lessons: [
        { id: 'x1', classId: 's510', teacherId: 'oMC', weeklyHours: 1 },
        { id: 'x2', classId: 's511', teacherId: 'oMC', weeklyHours: 1 },
      ],
    });
    const found = byFamily(stuckAndSuggest(d, ['reassign']));
    const handed = found.get('reassign');
    expect(handed?.changes).toHaveLength(1);
    expect(handed?.changes[0]).toMatchObject({ kind: 'lessonTeacher', teacherId: 'oAV' });
    expectHonest(d, handed!);
    // The denetçi says no to a lesson handed to someone who does not hold its subject.
    const wrong = {
      ...handed!,
      changes: [{ kind: 'lessonTeacher' as const, lessonId: 'x1', teacherId: 'oFZ' }],
    };
    expect(applyRelaxations(d, wrong.changes).lessons.find((x) => x.id === 'x1')?.teacherId).toBe(
      'oMC',
    );
  });

  it('en az öğretmen: tek öğretmenin saatleri', () => {
    const d = world('ogretmen-hafta-kapali');
    const one = byFamily(stuckAndSuggest(d, ['fewTeachers'])).get('fewTeachers');
    expect(one?.changes.every((c) => c.kind === 'teacherHour' && c.teacherId === 'oAV')).toBe(true);
    expect(one?.size).toBe(2);
    expectHonest(d, one!);
  });

  it('cümle babanın diliyle: saatler, gün ve "de gelebilirse"', () => {
    const d = world('ogretmen-hafta-kapali');
    const s: Suggestion = {
      family: 'teacherHours',
      changes: [
        { kind: 'teacherHour', teacherId: 'oAV', day: 0, hour: 2 },
        { kind: 'teacherHour', teacherId: 'oAV', day: 0, hour: 3 },
      ],
      placements: {},
      size: 2,
      proven: false,
      relaid: false,
      accepted: [],
    };
    expect(suggestionSentence(d, s)).toMatch(
      /^AV .+ 3–4\. saatlere de gelebilirse program kuruluyor\.$/,
    );
    const one = { ...s, changes: [s.changes[0]!] };
    expect(suggestionSentence(d, one)).toMatch(
      /^AV .+ 3\. saate de gelebilirse program kuruluyor\.$/,
    );
  });

  it('aynı öğretmenden aynı gün aynı sayıda saat isteyen iki yol aynı satırdır', () => {
    const at = (hour: number) => ({ kind: 'teacherHour' as const, teacherId: 'oAV', day: 0, hour });
    const base = { placements: {}, size: 2, proven: false, relaid: false, accepted: [] };
    const a: Suggestion = { ...base, family: 'teacherHours', changes: [at(0), at(1)] };
    const b: Suggestion = { ...base, family: 'fewTeachers', changes: [at(2), at(3)] };
    const c: Suggestion = { ...base, family: 'teacherDays', changes: [at(0)] };
    expect(sameChanges(a, b)).toBe(true);
    expect(sameChanges(a, c)).toBe(false);
  });
});

describe('öneri — veri ve denetçi', () => {
  it('sınıf kimliğiyle gelen bir "öğretmen saati" hiçbir şey açmıyor', () => {
    const d = world('ogretmen-hafta-kapali');
    const forged = applyRelaxations(d, [
      { kind: 'teacherHour', teacherId: 's510', day: 0, hour: 0 },
      { kind: 'teacherHour', teacherId: 'dA', day: 0, hour: 0 },
    ]);
    expect(forged.unavailable).toEqual(d.unavailable);
  });

  it('denetçi eksik haftayı ve sınıfın kapalı saatini yakalıyor', () => {
    const d = world('ogretmen-hafta-kapali');
    const [s] = stuckAndSuggest(d, ['teacherHours']);
    expect(s).toBeDefined();

    // A week with a block taken off is not whole.
    const cut = { ...s!.placements };
    delete cut[Object.keys(cut)[0]!];
    expect(verifySuggestion(d, { ...s!, placements: cut }, { keepPlaced: false })).not.toEqual([]);

    // A week on a class's closed hour does not pass, whatever it claims to open.
    const taught = Object.keys(s!.placements).find((key) => key.startsWith('s510|'))!;
    const closed = { ...d, unavailable: { ...d.unavailable, [taught]: 1 as const } };
    const problems = verifySuggestion(closed, s!, { keepPlaced: false });
    expect(
      problems.some((p) => /510 sınıfı .* kapalı/.test(p)),
      problems.join(' | '),
    ).toBe(true);
  });

  it('denetçi iki saatlik bloğun tek saatini ve iki güne bölünmesini eksik sayıyor', () => {
    // A 2-hour block with one hour on the grid, or its two hours on two days,
    // reads as singles, and pendingBlocks took a single for the block: the
    // week looked whole (found by cpModel.test.ts, 2026-11-15).
    const d = makeWorld({
      days: 2,
      hours: 4,
      lessons: [{ id: 'l', classId: 's510', teacherId: 'oMC', weeklyHours: 2, blockSize: 2 }],
    });
    const s: Suggestion = {
      family: 'teacherHours',
      changes: [],
      placements: { 's510|0|1': 'l' },
      size: 0,
      proven: false,
      relaid: false,
      accepted: [],
    };
    expect(verifySuggestion(d, s, { keepPlaced: false })).toContain('eksik kaldı: l');
    const split = { 's510|0|1': 'l', 's510|1|2': 'l' };
    expect(verifySuggestion(d, { ...s, placements: split }, { keepPlaced: false })).toContain(
      'eksik kaldı: l',
    );
    expect(
      verifySuggestion(
        d,
        { ...s, placements: { 's510|0|1': 'l', 's510|0|2': 'l' } },
        { keepPlaced: false },
      ),
    ).toEqual([]);
  });

  it('denetçi tutulan hücresi olan derste de dizilen saatleri borçlu bloklara bölüyor', () => {
    // A 2+1 lesson with one kept single owes a 2-hour block. Two singles, or
    // one single an hour short, passed: the kept lesson was not cut and
    // pendingBlocks took a single for the 2 (cpModel.test.ts, seed 55, B5.13).
    let d = makeWorld({
      days: 2,
      hours: 4,
      lessons: [{ id: 'l', classId: 's510', teacherId: 'oMC', weeklyHours: 3, blockSize: 2 }],
    });
    d = replaceActiveGrid(d, { placements: { 's510|0|0': 'l' } });
    const s: Suggestion = {
      family: 'teacherHours',
      changes: [],
      placements: {},
      size: 0,
      proven: false,
      relaid: false,
      accepted: [],
    };
    const check = (placements: Record<string, string>) =>
      verifySuggestion(d, { ...s, placements }, { keepPlaced: true });
    const kept = { 's510|0|0': 'l' };
    expect(check({ ...kept, 's510|1|0': 'l', 's510|1|2': 'l' })).toContain('eksik kaldı: l');
    expect(check({ ...kept, 's510|1|0': 'l' })).toContain('eksik kaldı: l');
    expect(check({ ...kept, 's510|1|0': 'l', 's510|1|1': 'l' })).toEqual([]);
    // Next to the kept hour: the run the search laid is still the 2.
    expect(check({ ...kept, 's510|0|1': 'l', 's510|0|2': 'l' })).toEqual([]);
    // One laid hour beside the kept one makes the 2 with it, the other is the
    // 1 (review 3, finding 4: the solver lays that, seed 377).
    expect(check({ ...kept, 's510|0|1': 'l', 's510|1|2': 'l' })).toEqual([]);
  });

  it('tutulan tek saatli 2 saatlik blok bir saat borçlu: öneri o saati de diziyor (tohum 9)', () => {
    // Review 4, finding 3: pendingBlocks took a kept single of a 2-hour block
    // for the whole block, so the lesson owed nothing; 70 of 400 worlds' accepted
    // suggestions left it an hour short, the pool said "Hepsi yerleşti" and
    // "Kalanı diz" never laid the hour. The cmp test's world, seed 9.
    let d = makeWorld({
      days: 2,
      hours: 3,
      rooms: [{ id: 'rA', name: 'A' }],
      teachers: [
        { id: 't0', short: 'T0' },
        { id: 't1', short: 'T1' },
      ],
      classes: [
        { id: 'c0', name: 'C0', roomId: 'rA' },
        { id: 'c1', name: 'C1', roomId: null },
      ],
      lessons: [
        { id: 'l0', classId: 'c1', teacherId: 't1', weeklyHours: 3, blockSize: 2 },
        { id: 'l1', classId: 'c1', teacherId: 't0', weeklyHours: 2, blockSize: 2 },
        { id: 'l2', classId: 'c1', teacherId: 't0', weeklyHours: 1 },
      ],
      unavailable: { 't0|0|1': 1, 't0|1|2': 1, 't1|0|2': 1, 't1|1|1': 1, 'c0|1|1': 1 },
    });
    d = addNotSameDay(d, 'l0', 'l1');
    d = replaceActiveGrid(d, { placements: { 'c1|0|0': 'l0', 'c1|1|0': 'l1' } });
    const l1 = d.lessons.find((x) => x.id === 'l1')!;
    expect(pendingBlocks(d, l1)).toEqual([1]);
    const stuck = solve(d, { keepPlaced: true });
    const list = suggest(d, activePlacements(stuck.state), {
      keepPlaced: true,
      budgetMs: 600_000,
    }).suggestions;
    expect(list.length).toBeGreaterThan(0);
    for (const s of list) {
      expect(verifySuggestion(d, s, { keepPlaced: !s.relaid }), s.family).toEqual([]);
      const applied = applySuggestion(d, s);
      const ix = buildIndex(applied);
      for (const lesson of applied.lessons)
        expect(ix.placedHours.get(lesson.id) ?? 0, `${s.family} ${lesson.id}`).toBe(
          lesson.weeklyHours,
        );
    }
    // The week that passed before: l1's kept hour and nothing else.
    const short: Suggestion = {
      family: 'teacherHours',
      changes: [{ kind: 'teacherHour', teacherId: 't1', day: 0, hour: 2 }],
      placements: {
        'c1|0|0': 'l0',
        'c1|1|0': 'l1',
        'c1|0|1': 'l0',
        'c1|0|2': 'l0',
        'c1|1|1': 'l2',
      },
      size: 1,
      proven: false,
      relaid: false,
      accepted: [],
    };
    expect(verifySuggestion(d, short, { keepPlaced: true })).toContain('eksik kaldı: l1');
  });

  it('tutulan tek saatli 2 saatlik bloğun borçlu saatini düşmek dersi 1 saat yapıyor, 0 değil', () => {
    // The kept single owes a 1 the plan does not name; the weeklyHours family
    // took the plan's 2 off for it and wrote 0 hours beside a placed hour
    // (review 4, the 400-world run's seeds 187 and 238).
    let d = makeWorld({
      days: 1,
      hours: 2,
      lessons: [
        { id: 'a', classId: 's510', teacherId: 'oMC', weeklyHours: 2, blockSize: 2 },
        { id: 'b', classId: 's510', teacherId: 'oMC', weeklyHours: 1 },
      ],
    });
    d = replaceActiveGrid(d, { placements: { 's510|0|0': 'a', 's510|0|1': 'b' } });
    const stuck = solve(d, { keepPlaced: true });
    const [s] = suggest(d, activePlacements(stuck.state), {
      keepPlaced: true,
      families: ['weeklyHours'],
      budgetMs: 600_000,
    }).suggestions;
    expect(s?.changes).toEqual([{ kind: 'weeklyHours', lessonId: 'a', hours: 1, blocks: [] }]);
    expect(verifySuggestion(d, s!, { keepPlaced: true })).toEqual([]);
  });

  it('saatler öğretmen ve gün başına birleşiyor', () => {
    const d = world('ogretmen-hafta-kapali');
    const lines = suggestionLines(d, {
      family: 'teacherHours',
      changes: [
        { kind: 'teacherHour', teacherId: 'oAV', day: 0, hour: 0 },
        { kind: 'teacherHour', teacherId: 'oAV', day: 0, hour: 1 },
        { kind: 'teacherHour', teacherId: 'oAV', day: 0, hour: 3 },
      ],
      placements: {},
      size: 3,
      proven: false,
      relaid: false,
      accepted: [],
    });
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^AV .+ 1–2 ve 4\. saat$/);
  });
});

// TODO B5.11: the answer book. "Olmaz" in four strengths and "Olur", each in a
// world where the rule under test is the only thing deciding (pitfall 129):
// AV's whole week is closed, her lesson needs 2 of her hours, and nothing
// else stands in the way.
describe("öneri — cevap defteri: Olmaz'ın dört türü ve Olur", () => {
  const d = world('ogretmen-hafta-kapali');
  const stuck = solve(d, { keepPlaced: false });
  const ask = (extra: Partial<RelaxOptions>) =>
    suggest(d, activePlacements(stuck.state), { keepPlaced: false, ...extra }).suggestions;
  const avHours = (s: Suggestion) =>
    s.changes.flatMap((c) => (c.kind === 'teacherHour' && c.teacherId === 'oAV' ? [c] : []));

  it('yalnız bu saatler: o saatler çıkıyor, aynı günün öteki saatleri kalıyor', () => {
    const first = byFamily(ask({})).get('teacherHours')!;
    const [a, b] = avHours(first);
    expect(a!.day).toBe(b!.day);
    const refusal = {
      kind: 'teacherHours' as const,
      teacherId: 'oAV',
      day: a!.day,
      hours: [a!.hour, b!.hour],
    };
    const found = ask({ refused: [refusal] });
    expect(found.length).toBeGreaterThan(0);
    for (const s of found) {
      expectHonest(d, s);
      expect(forbids(d, refusal, s.changes)).toBe(false);
    }
    // The day itself is not ruled out: four hours a day, two refused, two left.
    expect(
      found.some((s) => avHours(s).length > 0 && avHours(s).every((c) => c.day === a!.day)),
    ).toBe(true);
  });

  it('en fazla N saat: o gün N saatten çok açılmıyor', () => {
    // Day 1 refused and at most one hour on day 0: two are needed, so no way
    // opens AV's hours at all.
    const found = ask({
      refused: [
        { kind: 'teacherDay', teacherId: 'oAV', day: 1 },
        { kind: 'teacherCap', teacherId: 'oAV', day: 0, max: 1 },
      ],
    });
    expect(found.some((s) => avHours(s).length > 0)).toBe(false);
    // With two allowed, it is back.
    const two = ask({
      refused: [
        { kind: 'teacherDay', teacherId: 'oAV', day: 1 },
        { kind: 'teacherCap', teacherId: 'oAV', day: 0, max: 2 },
      ],
    });
    expect(byFamily(two).get('teacherHours')?.size).toBe(2);
  });

  it('öğretmene hiç dokunma: hiçbir yol onun saatine, sınırına ya da dersine dokunmuyor', () => {
    const refusal = { kind: 'teacher' as const, teacherId: 'oAV' };
    const found = ask({ refused: [refusal] });
    for (const s of found) {
      expectHonest(d, s);
      expect(forbids(d, refusal, s.changes)).toBe(false);
    }
    expect(found.some((s) => avHours(s).length > 0)).toBe(false);
  });

  it('Olur: kabul edilen bedelsiz, kalan yol yalnız eksiği istiyor; yetiyorsa hiçbir şey', () => {
    const one = { kind: 'teacherHour' as const, teacherId: 'oAV', day: 0, hour: 0 };
    const rest = byFamily(ask({ accepted: [one] })).get('teacherHours')!;
    expect(rest.accepted).toEqual([one]);
    expect(rest.size).toBe(1);
    expectHonest(d, rest);
    expect(applySuggestion(d, rest).unavailable['oAV|0|0']).toBeUndefined();

    const enough = ask({ accepted: [one, { ...one, hour: 1 }] });
    expect(enough).toHaveLength(1);
    expect(enough[0]!.changes).toEqual([]);
    expect(enough[0]!.accepted).toHaveLength(2);
    expectHonest(d, enough[0]!);
  });

  it("sorular öğretmen öğretmen; saat sorusunun Olmaz'ı dört türde", () => {
    const first = byFamily(ask({})).get('teacherHours')!;
    const [q, ...others] = suggestionQuestions(d, first);
    expect(others).toEqual([]);
    expect(q!.teacherId).toBe('oAV');
    expect(q!.text).toMatch(/saatlere gelebilir misiniz\?$/);
    expect(q!.changes).toEqual(first.changes);
    expect(q!.choices.map((c) => c.refusal.kind)).toEqual([
      'teacherHours',
      'teacherDay',
      'teacherCap',
      'teacher',
    ]);
  });
});

describe('öneri — karma: dersi başka öğretmene verip saat açmak', () => {
  it('"daha kötü" süzgeci yalnız iki karma yolu karşılaştırıyor', () => {
    // Written for the two hand-over ways, it first compared every way, and
    // the panel lost "fewest teachers" (6 hours) to "fewest hours" (4) on the
    // father's week: seen in the browser, not in a test (2026-09-25).
    const hour = (h: number) => ({
      kind: 'teacherHour' as const,
      teacherId: 'oAV',
      day: 0,
      hour: h,
    });
    const hand = { kind: 'lessonTeacher' as const, lessonId: 'x2', teacherId: 'oAV' };
    const base = { placements: {}, size: 0, proven: false, relaid: false, accepted: [] };
    const six: Suggestion = {
      ...base,
      family: 'fewTeachers',
      changes: [0, 1, 2, 3, 4, 5].map(hour),
    };
    const four: Suggestion = { ...base, family: 'teacherHours', changes: [0, 1, 2, 3].map(hour) };
    expect(outdone(six, four)).toBe(false);
    const few: Suggestion = {
      ...base,
      family: 'handFew',
      changes: [hand, hour(0), hour(1), hour(2), hour(3)],
    };
    const less: Suggestion = {
      ...base,
      family: 'handHours',
      changes: [hand, hour(0), hour(1), hour(2)],
    };
    expect(outdone(few, less)).toBe(true);
    expect(outdone(less, few)).toBe(false);
  });

  it('saat tek başına yetmezken bir dersi aynı branştan öğretmene verip onun saatini açıyor', () => {
    // One day of two hours; MÇ owes both classes two hours each, which no
    // number of his own hours fits. AV holds the same subject, her day is
    // closed: hand one lesson to her and open her two hours.
    const d = closeWeek(
      makeWorld({
        days: 1,
        hours: 2,
        teachers: [
          { id: 'oMC', short: 'MÇ' },
          { id: 'oAV', short: 'AV' },
        ],
        classes: [
          { id: 's510', name: '510', roomId: null },
          { id: 's511', name: '511', roomId: null },
        ],
        lessons: [
          { id: 'x1', classId: 's510', teacherId: 'oMC', weeklyHours: 2 },
          { id: 'x2', classId: 's511', teacherId: 'oMC', weeklyHours: 2 },
        ],
      }),
      'oAV',
    );
    const found = byFamily(stuckAndSuggest(d));
    expect(found.get('teacherHours')).toBeUndefined();
    expect(found.get('reassign')).toBeUndefined();
    const few = found.get('handFew')!;
    expect(few.changes.filter((c) => c.kind === 'lessonTeacher')).toHaveLength(1);
    expect(few.changes.filter((c) => c.kind === 'teacherHour')).toHaveLength(2);
    expectHonest(d, few);
    const hours = found.get('handHours');
    if (hours !== undefined) {
      expectHonest(d, hours);
      expect(outdone(few, hours) || outdone(hours, few) || sameChanges(few, hours)).toBe(true);
    }
  });
});

describe('öneri — soru çözüm saatleri (v20)', () => {
  // Denetim 2026-11-19: the search read question-solving hours as free, laid
  // lessons on them, and verifySuggestion turned every week down: no suggestion.
  it('soru çözümü yüzünden takılan haftaya öneri var; hiçbiri soru çözüm saatine ders koymuyor ya da onu açmıyor', () => {
    let d = makeWorld({
      days: 2,
      hours: 4,
      teachers: [{ id: 'tA', short: 'A' }],
      classes: [{ id: 'c1', name: '1', roomId: null }],
      lessons: [{ id: 'l1', classId: 'c1', teacherId: 'tA', weeklyHours: 6 }],
    });
    const study = { 'tA|0|0': 1, 'tA|0|1': 1, 'tA|1|0': 1, 'tA|1|1': 1 } as const;
    d = replaceActiveGrid(d, { study });
    const stuck = solve(d, { keepPlaced: false });
    expect(stuck.phase).not.toBe('solved');
    const res = suggest(d, activePlacements(stuck.state), { keepPlaced: false });
    expect(res.suggestions.length).toBeGreaterThan(0);
    expect(
      res.suggestions.some((s) =>
        s.changes.some((c) => c.kind === 'weeklyHours' && c.lessonId === 'l1' && c.hours === 4),
      ),
    ).toBe(true);
    for (const s of res.suggestions) {
      expect(verifySuggestion(d, s, { keepPlaced: false })).toEqual([]);
      for (const c of s.changes)
        if (c.kind === 'teacherHour')
          expect(Object.keys(study)).not.toContain(`${c.teacherId}|${c.day}|${c.hour}`);
      for (const key of Object.keys(s.placements)) {
        const p = parseKey(key)!;
        expect(Object.keys(study)).not.toContain(`tA|${p.day}|${p.hour}`);
      }
      const after = applySuggestion(d, s);
      expect(after.unavailable).toEqual(d.unavailable);
      expect(after.programs[0]!.study).toEqual(study);
    }
  });

  it('verifySuggestion soru çözüm saatini açan bir değişikliği reddediyor', () => {
    let d = makeWorld({
      days: 1,
      hours: 2,
      teachers: [{ id: 'tA', short: 'A' }],
      classes: [{ id: 'c1', name: '1', roomId: null }],
      lessons: [{ id: 'l1', classId: 'c1', teacherId: 'tA', weeklyHours: 1 }],
    });
    d = replaceActiveGrid(d, { study: { 'tA|0|0': 1 } });
    const s = {
      family: 'teacherHours',
      changes: [{ kind: 'teacherHour', teacherId: 'tA', day: 0, hour: 0 }],
      accepted: [],
      placements: { 'c1|0|1': 'l1' },
    } as unknown as Suggestion;
    expect(verifySuggestion(d, s, { keepPlaced: false }).join('\n')).toContain(
      'soru çözüm saati açıldı: tA|0|0',
    );
  });
});
