import { describe, expect, it } from 'vitest';
import type { State, Teacher } from '../../leaf/model';
import { addStudy, sanitize } from '../constraints';
import { emptyState, makeDay } from '../entities';
import {
  addAway,
  addDays,
  clearWeek,
  coverCount,
  coverRows,
  dayName,
  dayOf,
  isAway,
  moveAway,
  setAwayEnd,
  setCover,
  studyRows,
  taughtOn,
  weekChanges,
  weekView,
  weekLabel,
  weekOf,
} from './dated';

// 2026-11-17 is a Tuesday; the school below teaches Tuesday and Wednesday.
const SALI = '2026-11-17';

function teacher(id: string, subject: string, subject2 = ''): Teacher {
  return {
    id,
    name: `Hoca ${id}`,
    short: id,
    subject,
    subject2,
    gender: '',
    color: 0,
    limits: { maxConsecutive: null, maxPerDay: null, minPerDay: null },
    email: '',
    phone: '',
  };
}

/**
 * AY (Matematik) teaches 510 at the first two hours on Tuesday, BK
 * (Matematik) teaches 511 at the first hour, CD (Fizik, second subject
 * Matematik) and EF (Tarih) teach nothing on Tuesday, GH (Matematik) is closed
 * at the first hour.
 */
function school(): State {
  const d = emptyState();
  d.settings.days = ['Salı', 'Çarşamba'].map(makeDay);
  d.settings.hours = ['1', '2', '3'];
  d.teachers = [
    teacher('AY', 'Matematik'),
    teacher('BK', 'Matematik'),
    teacher('CD', 'Fizik', 'Matematik'),
    teacher('EF', 'Tarih'),
    teacher('GH', 'Matematik'),
  ];
  d.classes = [
    { id: 'c510', name: '510', roomId: null, color: 1, maxSameLessonPerDay: null },
    { id: 'c511', name: '511', roomId: null, color: 2, maxSameLessonPerDay: null },
  ];
  const lesson = (id: string, classId: string, teacherId: string) => ({
    id,
    classId,
    teacherId,
    weeklyHours: 2,
    blocks: [],
    second: false,
    maxPerDay: null,
  });
  d.lessons = [lesson('l1', 'c510', 'AY'), lesson('l2', 'c511', 'BK'), lesson('l3', 'c511', 'EF')];
  d.programs[0]!.placements = {
    'c510|0|0': 'l1',
    'c510|0|1': 'l1',
    'c511|0|0': 'l2',
    'c511|1|2': 'l3',
  };
  d.unavailable = { 'GH|0|0': 1 };
  return d;
}

describe('tarihler', () => {
  it('haftanın günü kayıtlı gün adından okunuyor', () => {
    const d = school();
    expect(dayOf(d, SALI)).toBe(0);
    expect(dayOf(d, '2026-11-18')).toBe(1);
    // Monday is not taught here.
    expect(dayOf(d, '2026-11-16')).toBe(-1);
    expect(dayName(SALI)).toBe('Salı 17 Kasım');
  });

  it('hafta pazartesiden pazara, ay ve yıl sınırını aşıyor', () => {
    expect(weekOf(SALI)).toEqual(['2026-11-16', '2026-11-22']);
    expect(weekOf('2026-12-31')).toEqual(['2026-12-28', '2027-01-03']);
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
  });

  it('haftanın adı okulun ilk ve son günü', () => {
    const d = school();
    expect(weekLabel(d, SALI)).toBe('17–18 Kasım');
    d.settings.days = [makeDay('Salı')];
    expect(weekLabel(d, SALI)).toBe('17 Kasım');
    d.settings.days = ['Pazar', 'Pazartesi'].map(makeDay);
    expect(weekLabel(d, '2026-11-30')).toBe('30 Kasım–6 Aralık');
  });
});

describe('gelmeyenler', () => {
  it('bir kez eklenir, son günü uzatılır, geri alınır', () => {
    let d = addAway(school(), 'AY', SALI);
    expect(addAway(d, 'AY', SALI)).toBe(d);
    d = setAwayEnd(d, 0, '2026-11-19');
    expect(isAway(d, 'AY', '2026-11-19')).toBe(true);
    expect(isAway(d, 'AY', '2026-11-20')).toBe(false);
    // A last day before the first is the first.
    expect(setAwayEnd(d, 0, '2026-11-01').dated.absent[0]!.to).toBe(SALI);
    expect(setAwayEnd(d, 0, null).dated.absent).toEqual([]);
  });

  it('kişi sayfasından açılan tek günlük yokluk tarihle birlikte taşınıyor', () => {
    const d = moveAway(addAway(school(), 'AY', SALI), 'AY', SALI, '2026-11-18');
    expect(d.dated.absent).toEqual([{ id: 'AY', from: '2026-11-18', to: '2026-11-18' }]);
  });

  it('haftanın değişiklikleri sayılıyor ve silinince dışarı taşan günler kalıyor', () => {
    let d = addAway(school(), 'AY', '2026-11-12');
    d = setAwayEnd(d, 0, '2026-11-24');
    d = addAway(d, 'BK', SALI);
    d = setCover(d, SALI, 'c510', 0, 'CD');
    d = setCover(d, '2026-11-24', 'c510', 0, 'CD');
    expect(weekChanges(d, SALI)).toBe(2);
    const out = clearWeek(d, SALI);
    expect(out.dated.absent).toEqual([
      { id: 'AY', from: '2026-11-12', to: '2026-11-15' },
      { id: 'AY', from: '2026-11-23', to: '2026-11-24' },
    ]);
    expect(out.dated.covers.map((c) => c.date)).toEqual(['2026-11-24']);
    expect(weekChanges(out, SALI)).toBe(0);
  });
});

describe('ikame önerisi', () => {
  it('gelmeyenin o günkü saatleri, boş olan hocalar önce aynı branş', () => {
    const rows = coverRows(addAway(school(), 'AY', SALI), SALI);
    expect(rows.map((r) => [r.hour, r.classId, r.teacherId, r.cover])).toEqual([
      [0, 'c510', 'AY', undefined],
      [1, 'c510', 'AY', undefined],
    ]);
    // Hour 1: BK teaches 511, GH is closed. CD has Matematik as a second
    // subject; EF is Tarih.
    expect(rows[0]!.options.map((o) => [o.id, o.subject])).toEqual([
      ['CD', 'Matematik'],
      ['EF', 'Tarih'],
    ]);
    // Hour 2: BK is free and at school that day, so before GH and CD, who
    // are not; EF last, another subject.
    expect(rows[1]!.options.map((o) => o.id)).toEqual(['BK', 'CD', 'GH', 'EF']);
  });

  it('bu hafta az ikame girmiş olan önce geliyor', () => {
    let d = addAway(school(), 'AY', SALI);
    d = setCover(d, '2026-11-18', 'c511', 2, 'BK');
    d = setCover(d, '2026-11-19', 'c511', 2, 'BK');
    const second = coverRows(d, SALI)[1]!;
    expect(second.options.map((o) => [o.id, o.week])).toEqual([
      ['CD', 0],
      ['GH', 0],
      ['BK', 2],
      ['EF', 0],
    ]);
    expect(coverCount(d, 'BK', SALI)).toEqual([2, 2]);
    expect(coverCount(d, 'BK', '2026-11-30')).toEqual([2, 0]);
  });

  it('bir saate seçilen hoca aynı saatte başka sınıfa önerilmiyor, kendi satırında kalıyor', () => {
    let d = addAway(addAway(school(), 'AY', SALI), 'BK', SALI);
    d = setCover(d, SALI, 'c510', 0, 'CD');
    const rows = coverRows(d, SALI);
    const first510 = rows.find((r) => r.classId === 'c510' && r.hour === 0)!;
    const first511 = rows.find((r) => r.classId === 'c511' && r.hour === 0)!;
    expect(first510.cover).toBe('CD');
    // Its own choice is not counted as "already this week".
    expect(first510.options.find((o) => o.id === 'CD')!.week).toBe(0);
    expect(first511.options.map((o) => o.id)).not.toContain('CD');
    // Choosing again replaces; undefined takes it back; null is "boş geçsin".
    expect(setCover(d, SALI, 'c510', 0, null).dated.covers).toEqual([
      { date: SALI, classId: 'c510', hour: 0, teacherId: null },
    ]);
    expect(setCover(d, SALI, 'c510', 0, undefined).dated.covers).toEqual([]);
  });

  it('yokluk silinince, kısalınca ya da taşınınca o günlerin ikamesi de gidiyor', () => {
    let d = addAway(school(), 'AY', SALI);
    d = setAwayEnd(d, 0, '2026-11-18');
    d = setCover(d, SALI, 'c510', 0, 'CD');
    d = setCover(d, SALI, 'c511', 0, 'EF'); // BK's hour: not AY's, stays
    expect(setAwayEnd(d, 0, null).dated.covers.map((c) => c.teacherId)).toEqual(['EF']);
    expect(setAwayEnd(d, 0, SALI).dated.covers).toHaveLength(2);
    const one = setCover(addAway(school(), 'AY', SALI), SALI, 'c510', 0, 'CD');
    expect(moveAway(one, 'AY', SALI, '2026-11-18').dated.covers).toEqual([]);
  });

  it('seçilen hoca sonradan dolsa da seçicide kalıyor', () => {
    let d = setCover(addAway(school(), 'AY', SALI), SALI, 'c510', 0, 'CD');
    d = { ...d, unavailable: { ...d.unavailable, 'CD|0|0': 1 } };
    const first = coverRows(d, SALI)[0]!;
    expect(first.cover).toBe('CD');
    expect(first.options.map((o) => o.id)).toEqual(['EF', 'CD']);
  });

  it('soru çözümündeki hoca vekil önerilmiyor, ders soru çözüm saatine kaydırılmıyor', () => {
    // CD is in a question-solving hour at Tuesday's first hour: busy, like closed.
    const away = addAway(addStudy(school(), 'CD', 0, 0), 'AY', SALI);
    expect(coverRows(away, SALI)[0]!.options.map((o) => o.id)).toEqual(['EF']);
    // AY is here; the hour is changed on its own, so it may move: to hour 3, not when AY studies then.
    const own = (d: State): State => ({
      ...d,
      dated: { ...d.dated, covers: [{ date: SALI, classId: 'c510', hour: 0, teacherId: null }] },
    });
    expect(coverRows(own(school()), SALI)[0]!.hours).toEqual([2]);
    expect(coverRows(own(addStudy(school(), 'AY', 0, 2)), SALI)[0]!.hours).toEqual([]);
  });

  it('gelmeyenin o günkü soru çözüm saati ayrı satır, ikame istemiyor ve sayılmıyor', () => {
    // AY studies on Tuesday at the third hour and Wednesday at the first; CD on Tuesday at the first.
    const study = addStudy(addStudy(addStudy(school(), 'AY', 0, 2), 'AY', 1, 0), 'CD', 0, 0);
    const d = addAway(study, 'AY', SALI);
    expect(studyRows(d, SALI)).toEqual([{ hour: 2, teacherId: 'AY' }]);
    // Not a cover row, not a change: the chip's count and the rows are those without it.
    const plain = addAway(school(), 'AY', SALI);
    expect(coverRows(d, SALI).map((r) => r.hour)).toEqual([0, 1]);
    expect(weekChanges(d, SALI)).toBe(weekChanges(plain, SALI));
    // Another day: AY is here on Wednesday, so its hour there is no row; nobody away, no row.
    expect(studyRows(d, '2026-11-18')).toEqual([]);
    expect(studyRows(addAway(study, 'AY', '2026-11-18'), '2026-11-18')).toEqual([
      { hour: 0, teacherId: 'AY' },
    ]);
    expect(studyRows(study, SALI)).toEqual([]);
    // A class away is no teacher: nothing; a day without lessons: nothing.
    expect(studyRows(addAway(study, 'c510', SALI), SALI)).toEqual([]);
    expect(studyRows(addAway(study, 'AY', '2026-11-16'), '2026-11-16')).toEqual([]);
  });

  it('gezideki sınıfın saatleri ikame istemiyor ve öğretmeni boş sayılıyor', () => {
    let d = addAway(school(), 'BK', SALI);
    expect(coverRows(d, SALI)).toHaveLength(1);
    d = addAway(d, 'c511', SALI);
    expect(coverRows(d, SALI)).toEqual([]);
    const rows = coverRows(addAway(school(), 'AY', SALI), SALI);
    const withTrip = coverRows(addAway(addAway(school(), 'AY', SALI), 'c511', SALI), SALI);
    expect(rows[0]!.options.map((o) => o.id)).not.toContain('BK');
    expect(withTrip[0]!.options.map((o) => o.id)).toContain('BK');
  });

  it('derssiz bir günde ve tabanda hiçbir şey değişmiyor', () => {
    const d = addAway(school(), 'AY', '2026-11-16');
    expect(coverRows(d, '2026-11-16')).toEqual([]);
    expect(d.programs[0]!.placements).toEqual(school().programs[0]!.placements);
  });

  it('silinen kişinin yokluğu ve ikamesi sanitize ile düşüyor', () => {
    let d = addAway(addAway(school(), 'AY', SALI), 'c511', SALI);
    d = setCover(d, SALI, 'c510', 0, 'CD');
    d = setCover(d, SALI, 'c510', 1, 'EF');
    d = {
      ...d,
      teachers: d.teachers.filter((t) => t.id !== 'EF' && t.id !== 'AY'),
      classes: d.classes.filter((c) => c.id !== 'c511'),
    };
    const out = sanitize(d);
    expect(out.dated.absent).toEqual([]);
    expect(out.dated.covers.map((c) => c.teacherId)).toEqual(['CD']);
    expect(sanitize(out)).toBe(out);
  });
});

describe('hafta istisnası: yalnız o hafta taşınan ya da boş geçen ders', () => {
  it('gelmeyen olmadan da bir ders boş geçer ya da aynı günün boş saatine taşınır', () => {
    const d = school();
    expect(taughtOn(d, SALI).map((x) => [x.classId, x.hour])).toEqual([
      ['c510', 0],
      ['c510', 1],
      ['c511', 0],
    ]);
    const off = setCover(d, SALI, 'c511', 0, null);
    const row = coverRows(off, SALI)[0]!;
    expect([row.classId, row.hour, row.cover, row.to]).toEqual(['c511', 0, null, undefined]);
    // 511 is free at 2 and 3; BK too, and not closed.
    expect(row.hours).toEqual([1, 2]);
    // 510 is taken at 1 and 2 by AY: it can only go to the third hour.
    expect(coverRows(setCover(d, SALI, 'c510', 0, null), SALI)[0]!.hours).toEqual([2]);
    expect(weekChanges(off, SALI)).toBe(1);
  });

  it('taşınan ders yeni saatinde sınıfını ve öğretmenini meşgul eder', () => {
    let d = setCover(school(), SALI, 'c511', 0, null, 1);
    expect(coverRows(d, SALI)[0]!.to).toBe(1);
    d = addAway(d, 'AY', SALI);
    // AY's second hour in 510: BK has moved there, so he is not free.
    const second = coverRows(d, SALI).find((r) => r.classId === 'c510' && r.hour === 1)!;
    expect(second.options.map((o) => o.id)).not.toContain('BK');
  });

  it('haftanın görünüşü tabana dokunmadan değişenleri işaretliyor', () => {
    let d = addAway(school(), 'AY', SALI);
    d = setCover(d, SALI, 'c510', 0, 'CD');
    d = setCover(d, SALI, 'c511', 0, null, 2);
    d = addAway(d, 'c511', '2026-11-18');
    const base = school().programs[0]!.placements;
    const { state, diff } = weekView(d, SALI);
    expect(d.programs[0]!.placements).toEqual(base);
    const shown = state.programs[0]!.placements;
    // Covered: the lesson under its substitute.
    const cover = state.lessons.find((l) => l.id === shown['c510|0|0'])!;
    expect(cover.teacherId).toBe('CD');
    // Moved: gone from the first hour, there at the third.
    expect(shown['c511|0|0']).toBeUndefined();
    expect(shown['c511|0|2']).toBe('l2');
    expect([...diff.moved].sort()).toEqual(['c510|0|0', 'c511|0|2']);
    // Nobody: AY's second hour; and 511 away on Wednesday.
    expect([...diff.opened].sort()).toEqual(['AY|0|1', 'EF|1|2']);
  });

  it('kendi dersine ikame olarak önerilmiyor; dolan hedef saat seçicide kalıyor', () => {
    let d = setCover(school(), SALI, 'c511', 0, null);
    expect(coverRows(d, SALI)[0]!.options.map((o) => o.id)).not.toContain('BK');
    d = setCover(d, SALI, 'c511', 0, null, 2);
    // Something else takes 511's third hour that day: the choice stays visible.
    d = { ...d, unavailable: { 'BK|0|2': 1 } };
    expect(coverRows(d, SALI)[0]!.hours).toContain(2);
  });

  it('boş geçen saate taşınan ders o saatte "kimse yok" diye işaretlenmiyor', () => {
    // BK: 511 at 1; give him 510's third hour too, cancel it, move 511 there.
    let d = school();
    d = {
      ...d,
      lessons: [...d.lessons, { ...d.lessons[1]!, id: 'l4', classId: 'c510' }],
      programs: [
        { ...d.programs[0]!, placements: { ...d.programs[0]!.placements, 'c510|0|2': 'l4' } },
      ],
    };
    d = setCover(d, SALI, 'c510', 2, null);
    d = setCover(d, SALI, 'c511', 0, null, 2);
    const { diff } = weekView(d, SALI);
    expect(diff.opened.has('BK|0|2')).toBe(false);
    expect(diff.moved.has('c511|0|2')).toBe(true);
  });

  it('başka saate taşıma sanitize ile saat silinince düşüyor', () => {
    const d = setCover(school(), SALI, 'c511', 0, null, 2);
    const out = sanitize({ ...d, settings: { ...d.settings, hours: ['1', '2'] } });
    expect(out.dated.covers).toEqual([]);
  });
});
