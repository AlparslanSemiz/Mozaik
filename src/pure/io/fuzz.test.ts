// Fuzz: the readers that take a file or a paste from outside (test programı TP4).
//
// Example tests ask "does this file open". These ask the other question: what
// happens to the files nobody wrote on purpose — a backup cut short, a field
// edited by hand, a column pasted from the wrong sheet. The rule they hold the
// readers to is the one DENETIM DK11 paid for: a file is either refused, or it
// opens as a plan that is whole. Never half a plan, and never a crash.
//
// Inputs are real files broken at random: the schema fixtures and the
// anonymised full course, with fields deleted or replaced by any JSON value,
// and cut at any byte. The paste side gets rows of cells joined the three ways
// Excel and a hand-written list join them.
//
// A lesson's weekly hours were taken at any size until 2026-11-19: a file's
// are now clamped (TB6) and a paste's refused above `WEEK_CEILING` (TB9), and
// the properties ask for both. `readPlanFile`
// used to THROW on some broken files (TB1); since 2026-10-24 it refuses them,
// and the properties hold it to never throwing.
//
// FUZZ_RUNS raises the run count (the nightly run); the default keeps the file
// to a few seconds. The "Bütün planları dosyadan aç" reader (`readBundlePlans`) came
// with TB8's fix (2026-10-23): one broken plan beside an intact one, and the
// intact one always opens while the broken one is refused or whole.

import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { readPlanFile } from './parseState';
import {
  parseClasses,
  parseLessons,
  parseRooms,
  parseTeachers,
  splitGrid,
  teacherColumns,
  type TeacherColumn,
} from './import';
import { buildBundle, parseBundle } from './bundle';
import { readBundlePlans } from './parseState';
import { WEEK_CEILING } from '../../leaf/model';

const RUNS = Number(process.env['FUZZ_RUNS'] ?? 300);
// Each run of the full course clones a large tree: measured 1.6–2.0 s per
// property at 300 runs here (2026-10-09, dirty conditions), so the ceiling
// grows with the count instead of sitting on Vitest's 5 s.
const TIMEOUT = Math.max(30_000, RUNS * 20);

type Json = unknown;
type Path = Array<string | number>;

/** File and its share of the runs. The full course is a fifth: it is the real
    shape, but every run clones its tree, and at the full count it alone took
    most of the file's time and doubled `npm run hizli` (measured 2026-10-09,
    dirty conditions). The nightly count still reaches it in thousands. */
const SOURCES: Array<[string, number]> = [
  ['src/fixtures/v16.json', RUNS],
  ['src/fixtures/v8.json', RUNS],
  ['src/fixtures/tam-dolu-kurs-dizili.json', Math.ceil(RUNS / 5)],
];
const LISTS = ['rooms', 'teachers', 'classes', 'lessons'];

function load(file: string): Json {
  return JSON.parse(readFileSync(file, 'utf8')) as Json;
}

/** Every path in the tree, the root included. */
function paths(x: Json, at: Path = [], out: Path[] = []): Path[] {
  out.push(at);
  if (Array.isArray(x)) x.forEach((v, i) => paths(v, [...at, i], out));
  else if (x !== null && typeof x === 'object')
    for (const k of Object.keys(x)) paths((x as Record<string, Json>)[k], [...at, k], out);
  return out;
}

/** Deletes (value undefined) or replaces the node at `path`; a path the
    earlier edits removed is skipped, not an error. */
function edit(root: Json, path: Path, value: Json, remove: boolean): Json {
  if (path.length === 0) return remove ? undefined : value;
  if (root === null || typeof root !== 'object') return root;
  const copy = structuredClone(root);
  let node = copy as Record<string | number, Json>;
  for (const key of path.slice(0, -1)) {
    const next = node?.[key];
    if (next === null || typeof next !== 'object') return copy;
    node = next as Record<string | number, Json>;
  }
  const last = path[path.length - 1]!;
  if (remove) {
    if (Array.isArray(node)) node.splice(last as number, 1);
    else delete node[last];
  } else node[last] = value;
  return copy;
}

const anyJson = fc.oneof(
  fc.constant(null),
  fc.boolean(),
  fc.integer(),
  fc.double({ noNaN: true }),
  fc.string(),
  fc.constant([]),
  fc.constant({}),
);

/** Up to three random edits, each a deletion or a replacement. */
function broken(root: Json) {
  // The root itself is left out: a file that is not JSON at all is the cut
  // file's case below, and replacing the whole tree says nothing new.
  const all = paths(root).slice(1);
  const step = fc.record({
    path: fc.constantFrom(...all),
    value: anyJson,
    remove: fc.boolean(),
  });
  return fc.array(step, { minLength: 1, maxLength: 3 }).map((steps) => {
    let x = root;
    for (const s of steps) x = edit(x, s.path, s.value, s.remove);
    return x;
  });
}

/** What "a plan that is whole" means. */
function wholeness(state: {
  rooms: Array<{ id: string }>;
  teachers: Array<{ id: string }>;
  classes: Array<{ id: string }>;
  lessons: Array<{ id: string; classId: string; teacherId: string; weeklyHours: number }>;
  programs: Array<{ id: string; placements: Record<string, string> }>;
  activeProgramId: string;
  settings: { days: unknown[]; hours: unknown[] };
}): string | null {
  // B7.37: an id that is empty or taken twice leaves a placement pointing at
  // nobody knows which row.
  for (const [ad, liste] of [
    ['derslik, öğretmen ve sınıf', [...state.rooms, ...state.teachers, ...state.classes]],
    ['ders', state.lessons],
  ] as const) {
    const ids = liste.map((x) => x.id);
    if (ids.some((id) => typeof id !== 'string' || id === '')) return `${ad}: boş kimlik`;
    if (new Set(ids).size !== ids.length) return `${ad}: aynı kimlik iki kez`;
  }
  const classes = new Set(state.classes.map((c) => c.id));
  const teachers = new Set(state.teachers.map((t) => t.id));
  const lessons = new Set(state.lessons.map((l) => l.id));
  for (const l of state.lessons) {
    if (!classes.has(l.classId)) return `ders ${l.id}: olmayan sınıf ${l.classId}`;
    if (!teachers.has(l.teacherId)) return `ders ${l.id}: olmayan öğretmen ${l.teacherId}`;
    // TB6: a week holds a whole number of hours, at least one.
    const slots = state.settings.days.length * state.settings.hours.length;
    if (
      !Number.isInteger(l.weeklyHours) ||
      l.weeklyHours < 1 ||
      l.weeklyHours > Math.max(WEEK_CEILING, slots)
    )
      return `ders ${l.id}: haftalık saat ${l.weeklyHours}`;
  }
  if (!state.programs.some((p) => p.id === state.activeProgramId)) return 'etkin program yok';
  for (const p of state.programs)
    for (const [cell, id] of Object.entries(p.placements))
      if (!lessons.has(id)) return `program ${p.id}, ${cell}: olmayan ders ${id}`;
  if (state.settings.days.length === 0) return 'hiç gün yok';
  if (state.settings.hours.length === 0) return 'hiç saat yok';
  return null;
}

describe('fuzz · "Dosyadan aç" (readPlanFile)', () => {
  for (const [file, runs] of SOURCES) {
    const root = load(file);

    it(
      `${file}: bozulan dosya ya reddediliyor ya bütün bir plan olarak açılıyor`,
      { timeout: TIMEOUT },
      () => {
        let opened = 0;
        fc.assert(
          fc.property(broken(root), (x) => {
            const read = readPlanFile(JSON.stringify(x));
            if (!('state' in read)) return;
            opened++;
            expect(wholeness(read.state)).toBeNull();
          }),
          { numRuns: runs, seed: 20261009 },
        );
        // Zero opened files would be a free green: every assertion above sits
        // behind "it opened".
        expect(opened).toBeGreaterThan(runs / 2);
      },
    );

    it(`${file}: dört listeden biri hiç yoksa açılmıyor (DK11)`, { timeout: TIMEOUT }, () => {
      const missing = fc.subarray(LISTS, { minLength: 1 }).chain((gone) =>
        broken(root).map((x) => {
          let y = x;
          for (const field of gone) y = edit(y, [field], undefined, true);
          return y;
        }),
      );
      fc.assert(
        fc.property(missing, (x) => {
          const read = readPlanFile(JSON.stringify(x));
          expect('state' in read, 'liste alanı eksik bir dosya plan olarak açıldı').toBe(false);
        }),
        { numRuns: runs, seed: 20261009 },
      );
    });

    it(`${file}: kesik dosya açılmıyor`, { timeout: TIMEOUT }, () => {
      const text = JSON.stringify(root, null, 2);
      fc.assert(
        fc.property(fc.integer({ min: 0, max: text.length - 2 }), (cut) => {
          const read = readPlanFile(text.slice(0, cut));
          expect('state' in read).toBe(false);
        }),
        { numRuns: runs, seed: 20261009 },
      );
    });
  }

  // TB1 (2026-10-09). A null lesson row threw a TypeError out of the reader,
  // and the top bar's "Dosyadan aç" did not catch it: the plan stayed, nobody
  // was told. A file the reader cannot take is refused like any unreadable one.
  it('TB1: bozuk bir ders satırı readPlanFile’ı düşürmüyor, dosya reddediliyor', () => {
    const x = load('src/fixtures/v16.json') as { lessons: unknown[] };
    x.lessons[0] = null;
    expect(readPlanFile(JSON.stringify(x))).toEqual({ problem: 'okunamadi' });
  });

  // B7.37 (2026-10-24, TB1's review). A lesson with no id opened as a lesson
  // with id '', and two lessons sharing an id opened as they were, so a
  // placement pointed at whichever came first. Such a file is refused.
  it('B7.37: kimliği boş ya da aynı kimliği taşıyan satırı olan dosya reddediliyor', () => {
    const bozuk = (degistir: (x: Record<string, Array<Record<string, unknown>>>) => void) => {
      const x = load('src/fixtures/v16.json') as Record<string, Array<Record<string, unknown>>>;
      degistir(x);
      return readPlanFile(JSON.stringify(x));
    };
    expect(bozuk((x) => (x['lessons']![0]!['id'] = null))).toEqual({ problem: 'okunamadi' });
    expect(bozuk((x) => (x['lessons']![0]!['id'] = ''))).toEqual({ problem: 'okunamadi' });
    expect(bozuk((x) => (x['lessons']![1]!['id'] = x['lessons']![0]!['id']))).toEqual({
      problem: 'okunamadi',
    });
    expect(bozuk((x) => (x['teachers']![1]!['id'] = x['teachers']![0]!['id']))).toEqual({
      problem: 'okunamadi',
    });
    // A teacher and a class under one id: closed hours are keyed by that id
    // alone, so the teacher's closed hour would close the class as well.
    expect(bozuk((x) => (x['classes']![0]!['id'] = x['teachers']![0]!['id']))).toEqual({
      problem: 'okunamadi',
    });
    // ...and the file as it is still opens.
    expect('state' in bozuk(() => undefined)).toBe(true);
  });

  // TB6 (2026-10-09). A lesson's weekly hours opened as written: −5, or 10⁹,
  // which `blockPlan` turns into a list that long. They are clamped, the
  // lesson kept, and the file still opens.
  it('TB6: anlamsız haftalık saat kırpılıyor, ders düşmüyor', () => {
    const opened = (hours: unknown) => {
      const x = load('src/fixtures/v16.json') as { lessons: Array<{ weeklyHours: unknown }> };
      const count = x.lessons.length;
      x.lessons[0]!.weeklyHours = hours;
      const read = readPlanFile(JSON.stringify(x));
      if (!('state' in read)) throw new Error('dosya açılmadı');
      expect(read.state.lessons).toHaveLength(count);
      return read.state.lessons[0]!.weeklyHours;
    };
    expect(opened(-5)).toBe(1);
    expect(opened(0)).toBe(1);
    expect(opened(2.5)).toBe(3);
    expect(opened(1e9)).toBe(WEEK_CEILING);
    expect(opened(4)).toBe(4);
  });

  // v1..v8 build the block list from the hours before `sanitize()` sees them
  // (`blockSize`, `pairs`): the reader clamps first, or 10⁹ is a list that long.
  it('TB6: eski biçimde de dev saat blok listesinden önce kırpılıyor', () => {
    const x = load('src/fixtures/v8.json') as {
      lessons: Array<{ weeklyHours: unknown; pairs?: unknown }>;
    };
    x.lessons[0]!.weeklyHours = 1e9;
    x.lessons[0]!.pairs = 1e9;
    const read = readPlanFile(JSON.stringify(x));
    if (!('state' in read)) throw new Error('dosya açılmadı');
    expect(read.state.lessons[0]!.weeklyHours).toBe(WEEK_CEILING);
    expect(read.state.lessons[0]!.blocks.length).toBeLessThanOrEqual(WEEK_CEILING / 2);
  });
});

// ------------------------------------------------------------------- paste

const cell = fc.oneof(
  fc.string(),
  fc.constantFrom('411', 'MÇ', 'Mehmet Çelik', 'İSAY', 'Matematik', 'Kadın', 'E', 'A', '', ' '),
  fc.integer({ min: -5, max: 60 }).map(String),
  fc.double({ min: -100, max: 100, noNaN: true }).map((n) => String(n).replace('.', ',')),
);
const paste = fc
  .record({
    rows: fc.array(fc.array(cell, { maxLength: 6 }), { maxLength: 12 }),
    sep: fc.constantFrom('\t', ';', ','),
    eol: fc.constantFrom('\n', '\r\n', '\r'),
    bom: fc.boolean(),
  })
  .map(({ rows, sep, eol, bom }) => (bom ? '﻿' : '') + rows.map((r) => r.join(sep)).join(eol));

describe('fuzz · Excel’den yapıştırma (import.ts)', () => {
  it('hiçbir okuyucu düşmüyor, ve alınan her satırın adı dolu', { timeout: TIMEOUT }, () => {
    fc.assert(
      fc.property(paste, (text) => {
        for (const read of [parseRooms, parseClasses]) {
          for (const row of read(text).accepted) expect(row.name.trim()).not.toBe('');
        }
        for (const row of parseTeachers(text).accepted) {
          expect(row.name.trim()).not.toBe('');
          expect(row.short).not.toBe('');
        }
      }),
      { numRuns: RUNS, seed: 20261009 },
    );
  });

  it(
    'alınan her dersin saati pozitif tam sayı ve blokları saate sığıyor',
    { timeout: TIMEOUT },
    () => {
      fc.assert(
        fc.property(paste, (text) => {
          // A cell that read as a huge number was TB9: the block list was built
          // from it and the run spent minutes filling it. The first fuzz run
          // found it on its own (hex and exponent spellings `Number` accepts).
          for (const row of parseLessons(text).accepted) {
            expect(Number.isInteger(row.weeklyHours) && row.weeklyHours > 0).toBe(true);
            expect(row.weeklyHours).toBeLessThanOrEqual(WEEK_CEILING);
            for (const b of row.blocks) expect(b === 2 || b === 3).toBe(true);
            expect(row.blocks.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(row.weeklyHours);
          }
        }),
        { numRuns: RUNS, seed: 20261009 },
      );
    },
  );

  // TB9 (2026-10-09). A hundred thousand hours is a typo, and the block list was
  // built from it (`Array(hours / block)`): at ten million, five million
  // entries. Such a row is refused, said so, and the rows beside it are taken.
  it('TB9: yapıştırılan dev haftalık saat reddediliyor, yanındaki satır alınıyor', () => {
    const read = parseLessons(`411\tMÇ\t100000\t2\n412\tMÇ\t1e7\t2\n413\tMÇ\t${WEEK_CEILING}\t2`);
    expect(read.accepted.map((r) => r.className)).toEqual(['413']);
    expect(read.errors).toHaveLength(2);
  });
});

// TODO §8f (2026-11-19): the paste readers with what a clipboard can really
// hold. Any code unit, lone surrogates and U+FFFD (half a UTF-8 sequence
// decoded), quotes and separators inside cells, header words, rows of any
// width; and a paste far larger than a school.

/** Bytes cut anywhere and decoded the way a browser decodes a broken file. */
const halfUtf8 = fc
  .uint8Array({ maxLength: 64 })
  .map((bytes) => new TextDecoder('utf-8').decode(bytes));
const wildCell = fc.oneof(
  cell,
  fc.string({ unit: 'binary', maxLength: 12 }),
  halfUtf8,
  fc.constantFrom('"', '""', '"a;b"', '\uD800', '\uDFFF', '\uFFFD', '\u0000', '\t\t', ';;', ',,'),
  fc.constantFrom('Sınıf', 'Ad', 'Adı', 'Soyadı', 'Kısa ad', 'Branş', 'E-posta', 'Derslik'),
  fc.constantFrom('0x10', '1e3', '1e400', '-0', 'Infinity', 'NaN', '  12  '),
);
const wildPaste = fc
  .record({
    rows: fc.array(fc.array(wildCell, { maxLength: 9 }), { maxLength: 15 }),
    sep: fc.constantFrom('\t', ';', ','),
    eol: fc.constantFrom('\n', '\r\n', '\r'),
  })
  .map(({ rows, sep, eol }) => rows.map((r) => r.join(sep)).join(eol));
const columns = fc.array(
  fc.constantFrom<TeacherColumn>('name', 'short', 'subject', 'subject2', 'gender', 'email', 'skip'),
  { maxLength: 10 },
);

describe('fuzz · bozuk yapıştırma (import.ts, TODO §8f)', () => {
  it('hiçbir okuyucu atmıyor, alınanlar yine bütün', { timeout: TIMEOUT }, () => {
    fc.assert(
      fc.property(wildPaste, columns, (text, given) => {
        for (const read of [parseRooms, parseClasses]) {
          for (const row of read(text).accepted) expect(row.name.trim()).not.toBe('');
        }
        const found = teacherColumns(splitGrid(text), []);
        expect(found.cols.length).toBeLessThanOrEqual(
          Math.max(1, ...splitGrid(text).map((r) => r.length)),
        );
        for (const cols of [undefined, given]) {
          for (const row of parseTeachers(text, undefined, cols).accepted) {
            expect(row.name.trim()).not.toBe('');
            expect(row.short).not.toBe('');
          }
        }
        for (const row of parseLessons(text).accepted) {
          expect(Number.isInteger(row.weeklyHours)).toBe(true);
          expect(row.weeklyHours).toBeGreaterThan(0);
          expect(row.weeklyHours).toBeLessThanOrEqual(WEEK_CEILING);
          expect(row.blocks.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(row.weeklyHours);
        }
      }),
      { numRuns: RUNS, seed: 20261119 },
    );
  });

  // A whole spreadsheet column, far past any school: the readers finish and
  // take every row. `teacherColumns` spread the row widths into `Math.max`,
  // and past ~125 000 rows that is more arguments than V8 takes: a
  // RangeError out of the paste dialog (found here, 2026-11-19).
  it('200 000 satırlık yapıştırma düşmüyor', { timeout: TIMEOUT }, () => {
    const n = 200_000;
    const rows = Array.from({ length: n }, (_, i) => `Öğretmen ${i}\tÖ${i}\tMatematik`);
    const text = rows.join('\n');
    expect(parseTeachers(text).accepted).toHaveLength(n);
    expect(parseRooms(text).accepted).toHaveLength(n);
    const lessons = Array.from({ length: n }, (_, i) => `S${i}\tMÇ\t4\t2`).join('\r\n');
    expect(parseLessons(lessons).accepted).toHaveLength(n);
  });
});

describe('fuzz · "Bütün planları dosyadan aç" (readBundlePlans, TB8)', () => {
  const root = load('src/fixtures/v16.json');
  /** Two plans: a broken one first, the intact school second. */
  const bundleOf = (x: Json) => {
    const text = buildBundle(
      {
        activeId: 'a',
        plans: [
          { id: 'a', name: 'Bozuk', draft: false },
          { id: 'b', name: 'Tam', draft: false },
        ],
      },
      { a: x, b: root },
    );
    const bundle = parseBundle(text);
    if (bundle === null) throw new Error('paket okunamadı');
    return bundle;
  };

  it(
    'bozuk planın yanındaki tam plan hep açılıyor, bozuk olan ya reddediliyor ya bütün',
    {
      timeout: TIMEOUT,
    },
    () => {
      fc.assert(
        fc.property(broken(root), (x) => {
          // An entry whose state is not an object never reaches the reader:
          // parseBundle drops it and names it in `skipped`, an unreadable plan.
          const { plans, unreadable } = readBundlePlans(bundleOf(x));
          expect(plans.map((p) => p.id)).toContain('b');
          for (const p of plans) expect(wholeness(p.state), p.id).toBeNull();
          expect(plans.length + unreadable.length).toBeGreaterThanOrEqual(1);
        }),
        { numRuns: RUNS, seed: 20261023 },
      );
    },
  );

  it('dört listeden biri hiç olmayan plan açılmıyor', { timeout: TIMEOUT }, () => {
    const missing = fc.subarray(LISTS, { minLength: 1 }).chain((gone) =>
      broken(root).map((x) => {
        let y = x;
        for (const field of gone) y = edit(y, [field], undefined, true);
        return y;
      }),
    );
    fc.assert(
      fc.property(missing, (x) => {
        const { plans } = readBundlePlans(bundleOf(x));
        expect(plans.map((p) => p.id)).toEqual(['b']);
      }),
      { numRuns: RUNS, seed: 20261023 },
    );
  });
});
