// `sanitize`: run on every load and every settings change, so an orphan id or
// an out-of-range placement never reaches the grid (pitfalls 4, 5 and 6).

import {
  type Id,
  type Refusal,
  type Relaxation,
  type State,
  type Teacher,
  clampBlocks,
  clampWeeklyHours,
  hasTwoSubjects,
  parseKey,
  cleanEmail,
  cleanPhone,
} from '../../leaf/model';
import { blankProgram } from '../grid';

// ------------------------------------------------------------ sanitize

/** A question-solving hour's key: `teacher|day|hour`, the day and hour in digits. */
const STUDY_KEY = /^[^|]+\|\d+\|\d+$/;

/**
 * Deletes overflowing and orphan records. Called on EVERY load and EVERY
 * settings change — deletion logic is not scattered across components.
 *
 * Returns the SAME object when nothing changed (so no needless re-render).
 */
export function sanitize(d: State): State {
  const roomIds = new Set(d.rooms.map((x) => x.id));
  const teacherIds = new Set(d.teachers.map((x) => x.id));
  const dayCount = d.settings.days.length;
  const hourCount = d.settings.hours.length;

  let changed = false;

  // Classes pointing at a deleted room -> roomId null
  let classes = d.classes;
  if (classes.some((c) => c.roomId != null && !roomIds.has(c.roomId))) {
    classes = classes.map((c) =>
      c.roomId != null && !roomIds.has(c.roomId) ? { ...c, roomId: null } : c,
    );
    changed = true;
  }
  const classIds = new Set(classes.map((x) => x.id));

  // Lessons whose class or teacher was deleted
  const kept = d.lessons.filter((x) => classIds.has(x.classId) && teacherIds.has(x.teacherId));
  if (kept.length !== d.lessons.length) changed = true;

  // …and lessons whose SPLIT no longer fits their hours. Nothing else validates
  // block geometry — `blocks` comes out of a backup file raw — and a list that
  // outruns the hours would make `blockPlan` and `placedBlocks` disagree about
  // how many blocks exist.
  //
  // The same pass clears an ORPHAN `second` flag: a lesson marked "taught under
  // the teacher's second subject" whose teacher no longer HAS a second subject.
  // That happens the moment somebody empties the box, and left alone the lesson
  // would keep claiming a subject nobody teaches — the same shape of orphan as
  // a placement pointing at a deleted lesson, and it is cleaned in the same
  // place for the same reason.
  const twoSubjects = new Set(d.teachers.filter(hasTwoSubjects).map((t) => t.id));
  //
  // And the weekly hours themselves: a file can say −5 or 10⁹ (TODO TB6). They
  // are clamped, never the lesson dropped, and the ceiling does not follow the
  // week's size, so a smaller week lowers nothing (`clampWeeklyHours`).
  const slots = dayCount * hourCount;
  const lessons = kept.map((x) => {
    const weeklyHours = clampWeeklyHours(x.weeklyHours, slots);
    const blocks = clampBlocks(weeklyHours, x.blocks);
    const second = x.second && twoSubjects.has(x.teacherId);
    const sameBlocks =
      Array.isArray(x.blocks) &&
      blocks.length === x.blocks.length &&
      blocks.every((b, i) => b === x.blocks[i]);
    if (sameBlocks && second === x.second && weeklyHours === x.weeklyHours) return x;
    changed = true;
    return { ...x, weeklyHours, blocks, second };
  });
  const lessonById = new Map(lessons.map((x) => [x.id, x]));

  // Every alternative grid is cleaned against the ONE shared school model.
  // A deleted teacher/class/lesson therefore cannot leave an orphan in a
  // program that happened not to be open when the edit was made.
  const seenIds = new Set<Id>();
  const seenNames = new Set<string>();
  const sourcePrograms =
    Array.isArray(d.programs) && d.programs.length > 0 ? d.programs : [blankProgram()];
  if (sourcePrograms !== d.programs) changed = true;

  const programs = sourcePrograms.map((program, index) => {
    let programChanged = false;
    let id = typeof program.id === 'string' ? program.id.trim() : '';
    if (id === '' || seenIds.has(id)) {
      const base = `program-${index + 1}`;
      id = base;
      let suffix = 2;
      while (seenIds.has(id)) id = `${base}-${suffix++}`;
      programChanged = true;
    }
    seenIds.add(id);

    let name = typeof program.name === 'string' ? program.name.trim() : '';
    if (name === '') {
      name = `Seçenek ${index + 1}`;
      programChanged = true;
    }
    const baseName = name;
    let nameKey = name.toLocaleLowerCase('tr');
    let suffix = 2;
    while (seenNames.has(nameKey)) {
      name = `${baseName} (${suffix++})`;
      nameKey = name.toLocaleLowerCase('tr');
      programChanged = true;
    }
    seenNames.add(nameKey);

    const placements: Record<string, Id> = {};
    for (const key in program.placements) {
      const lessonId = program.placements[key];
      if (lessonId === undefined) continue;

      const parts = parseKey(key);
      const lesson = lessonById.get(lessonId);
      if (parts === null) {
        programChanged = true;
        continue;
      }
      const { id: classId, day, hour } = parts;
      if (
        lesson === undefined ||
        lesson.classId !== classId ||
        !Number.isInteger(day) ||
        day < 0 ||
        day >= dayCount ||
        !Number.isInteger(hour) ||
        hour < 0 ||
        hour >= hourCount
      ) {
        programChanged = true;
        continue;
      }
      placements[key] = lessonId;
    }

    const pinned: Record<string, 1> = {};
    for (const key in program.pinned) {
      if (placements[key] === undefined) {
        programChanged = true;
        continue;
      }
      pinned[key] = 1;
    }

    // Question-solving hours (schema v20) name a teacher, a day and an hour:
    // one whose teacher was deleted, or whose day or hour is gone, goes with
    // them (pitfalls 4 and 5). The key is read strictly, digits only, since
    // Number('') is 0 and Number(' 1') is 1; and the value is 1 or nothing.
    const study: Record<string, 1> = {};
    for (const key in program.study) {
      const parts = STUDY_KEY.test(key) ? parseKey(key) : null;
      if (
        parts === null ||
        (program.study as Record<string, unknown>)[key] !== 1 ||
        !teacherIds.has(parts.id) ||
        !Number.isInteger(parts.day) ||
        parts.day < 0 ||
        parts.day >= dayCount ||
        !Number.isInteger(parts.hour) ||
        parts.hour < 0 ||
        parts.hour >= hourCount
      ) {
        programChanged = true;
        continue;
      }
      study[key] = 1;
    }

    if (!programChanged) {
      const samePlacements =
        Object.keys(placements).length === Object.keys(program.placements).length;
      const samePins = Object.keys(pinned).length === Object.keys(program.pinned).length;
      const sameStudy = Object.keys(study).length === Object.keys(program.study).length;
      if (samePlacements && samePins && sameStudy) return program;
    }
    changed = true;
    return { id, name, placements, pinned, study };
  });

  const activeProgramId = programs.some((program) => program.id === d.activeProgramId)
    ? d.activeProgramId
    : programs[0]!.id;
  if (activeProgramId !== d.activeProgramId) changed = true;

  // Closed hours: deleted teacher/class/room, or overflowing day/hour
  const unavailable: Record<string, 1> = {};
  for (const key in d.unavailable) {
    const parts = parseKey(key);
    if (parts === null) {
      changed = true;
      continue;
    }
    const { id: entityId, day, hour } = parts;

    if (
      !(teacherIds.has(entityId) || classIds.has(entityId) || roomIds.has(entityId)) ||
      !Number.isInteger(day) ||
      day < 0 ||
      day >= dayCount ||
      !Number.isInteger(hour) ||
      hour < 0 ||
      hour >= hourCount
    ) {
      changed = true;
      continue;
    }
    unavailable[key] = 1;
  }

  // The answers (schema v15) name teachers, lessons, days and hours like the
  // grid does, and are cleaned the same way: one whose teacher or lesson was
  // deleted, or whose day or hour is gone, is dropped (pitfalls 4 and 5).
  const lessonIds = new Set(lessons.map((x) => x.id));
  const inWeek = (day: number, hour?: number) =>
    Number.isInteger(day) &&
    day >= 0 &&
    day < dayCount &&
    (hour === undefined || (Number.isInteger(hour) && hour >= 0 && hour < hourCount));
  const given = d.answers ?? { accepted: [], refused: [] };
  const answerOk = (x: Relaxation | Refusal): boolean => {
    if ('teacherId' in x && !teacherIds.has(x.teacherId)) return false;
    if ('lessonId' in x && !lessonIds.has(x.lessonId)) return false;
    if ('hour' in x && !inWeek(x.day, x.hour)) return false;
    if ('hours' in x && x.kind === 'teacherHours' && !x.hours.every((h) => inWeek(x.day, h)))
      return false;
    if ('day' in x && !inWeek(x.day)) return false;
    return true;
  };
  const accepted = given.accepted.filter(answerOk);
  const refused = given.refused.filter(answerOk);
  let answers = given;
  if (
    d.answers === undefined ||
    accepted.length !== given.accepted.length ||
    refused.length !== given.refused.length
  ) {
    answers = { accepted, refused };
    changed = true;
  }

  // A relation lives only while both of its lessons do, and one pair is
  // said once: a lesson deleted, directly or with its class or teacher, takes
  // its relations with it.
  const givenRelations = d.relations ?? [];
  const seenPairs = new Set<string>();
  const relations = givenRelations.filter((r) => {
    const [a, b] = r.lessonIds;
    if (a === b || !lessonIds.has(a) || !lessonIds.has(b)) return false;
    const pair = `${r.kind}|${[a, b].sort().join('|')}`;
    if (seenPairs.has(pair)) return false;
    seenPairs.add(pair);
    return true;
  });
  if (d.relations === undefined || relations.length !== givenRelations.length) changed = true;

  // An address (schema v17) never keeps a line break or a control character:
  // it ends up in a `mailto:`, and a break there ends the address and starts
  // something the user never typed. Whatever else was typed stays as typed.
  // A phone (v19) keeps only what a number is written with (`cleanPhone`).
  let teachers = d.teachers;
  const clean = (t: Teacher) => t.email === cleanEmail(t.email) && t.phone === cleanPhone(t.phone);
  if (!teachers.every(clean)) {
    teachers = teachers.map((t) =>
      clean(t) ? t : { ...t, email: cleanEmail(t.email), phone: cleanPhone(t.phone) },
    );
    changed = true;
  }

  // The dated layer (v18) names people, classes and hours like the grid: an
  // absence of somebody deleted, or a cover whose class, hour or substitute is
  // gone, goes with them. A date is never judged here: the past is history.
  const givenDated = d.dated ?? { absent: [], covers: [] };
  const people = (id: Id) => teacherIds.has(id) || classIds.has(id);
  const absent = givenDated.absent.filter((a) => people(a.id));
  const covers = givenDated.covers.filter(
    (c) =>
      classIds.has(c.classId) &&
      Number.isInteger(c.hour) &&
      c.hour >= 0 &&
      c.hour < hourCount &&
      (c.teacherId === null || teacherIds.has(c.teacherId)) &&
      (c.to === undefined || (Number.isInteger(c.to) && c.to >= 0 && c.to < hourCount)),
  );
  let dated = givenDated;
  if (
    d.dated === undefined ||
    absent.length !== givenDated.absent.length ||
    covers.length !== givenDated.covers.length
  ) {
    dated = { ...givenDated, absent, covers };
    changed = true;
  }

  if (!changed) return d;
  return {
    ...d,
    teachers,
    classes,
    lessons,
    unavailable,
    programs,
    activeProgramId,
    answers,
    relations: relations.length === givenRelations.length ? givenRelations : relations,
    dated,
  };
}
