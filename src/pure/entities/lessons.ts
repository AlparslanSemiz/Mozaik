// Lessons: adding, updating, moving to another teacher or class, deleting.

import {
  type Id,
  type Lesson,
  type State,
  clampBlocks,
  clampWeeklyHours,
  lessonSubject,
  subjectKey,
  teacherSubjects,
} from '../../leaf/model';
import { t } from '../../leaf/i18n';
import {
  blocker,
  buildIndex,
  closedKey,
  place,
  placedBlocks,
  placementKey,
  sanitize,
} from '../constraints';
import { activePinned, activePlacements, mapProgramGrids, replaceActiveGrid } from '../grid';
import { newId } from './identity';

// ------------------------------------------------------------------- lesson

/** The week's own hours, the floor `clampWeeklyHours` never cuts below. */
const slotsOf = (d: State) => d.settings.days.length * d.settings.hours.length;

export function addLesson(
  d: State,
  // `second` is optional for the same reason `gender` is on addTeacher: every
  // caller that predates it hands over four fields, and the usual answer — the
  // teacher's only subject — is the one a missing field should mean.
  fields: Omit<Lesson, 'id' | 'maxPerDay' | 'second'> & { second?: boolean },
): State {
  const weeklyHours = clampWeeklyHours(fields.weeklyHours, slotsOf(d));
  const created: Lesson = {
    id: newId(),
    classId: fields.classId,
    teacherId: fields.teacherId,
    weeklyHours,
    blocks: clampBlocks(weeklyHours, fields.blocks),
    second: fields.second === true,
    maxPerDay: null,
  };
  return { ...d, lessons: [...d.lessons, created] };
}

export function updateLesson(d: State, id: Id, fields: Partial<Lesson>): State {
  const before = d.lessons.find((x) => x.id === id);
  const lessons = d.lessons.map((x) => {
    if (x.id !== id) return x;
    const merged = { ...x, ...fields, id };
    // A typed 10⁹ is clamped like a file's (TODO TB6). Raising the hours
    // leaves the blocks alone; lowering them can force the shape to shrink,
    // and the clamp is the one place that says by how much.
    const weeklyHours = clampWeeklyHours(merged.weeklyHours, slotsOf(d));
    return { ...merged, weeklyHours, blocks: clampBlocks(weeklyHours, merged.blocks) };
  });

  // If the SPLIT changed, the placed blocks are the wrong lengths and the
  // convention that reads them off the grid would chop the same cells up
  // differently; safest is to drop them.
  const after = lessons.find((x) => x.id === id);
  const splitChanged =
    before !== undefined &&
    after !== undefined &&
    (before.blocks.length !== after.blocks.length ||
      before.blocks.some((b, i) => b !== after.blocks[i]));
  if (!splitChanged) return { ...d, lessons };

  return mapProgramGrids({ ...d, lessons }, (program) => {
    const placements = { ...program.placements };
    for (const key in placements) {
      if (placements[key] === id) delete placements[key];
    }
    return { ...program, placements };
  });
}

/**
 * Hands one lesson to a different teacher, and JUDGES its placements.
 *
 * The naive version is one line — `updateLesson(d, id, { teacherId })` — and it
 * is wrong in a way nothing on screen would show. `placements` is keyed by
 * class, so every cell stays exactly where it was; but teacher occupancy is
 * DERIVED, and `buildIndex` writes it into a Map (`teacherBusy`). Two lessons
 * on one teacher at one hour therefore do not clash, they OVERWRITE — last one
 * in wins — and neither `sanitize()` nor `findViolations()` looks for it. The
 * receiving teacher would quietly stand in two rooms at once, on a printed
 * sheet, with every count still adding up.
 *
 * So each block is lifted and offered its own square back, against an index
 * rebuilt without it: whatever `blocker()` clears goes down again, whatever it
 * refuses returns to the pool. Same question the auditor asks of a laid-out
 * grid (`worlds.ts`), and the same one a drag asks — the rules cannot mean one
 * thing here and another there.
 *
 * `second` is re-read rather than carried: the flag points at one of the OLD
 * teacher's two fields, and the new teacher's fields are their own. Carried
 * over blindly, a lesson silently changes subject.
 *
 * Returns the HOURS that could NOT be re-placed: `returned` of the open
 * program, the tray the reader is looking at, and `elsewhere` of the plan's
 * other programs, said apart (review 4: a sum of both told of a tray nobody
 * could see).
 */
export function transferLesson(
  d: State,
  id: Id,
  teacherId: Id,
): { state: State; returned: number; elsewhere: number } {
  const lesson = d.lessons.find((x) => x.id === id);
  const next = d.teachers.find((x) => x.id === teacherId);
  if (lesson === undefined || next === undefined || lesson.teacherId === teacherId) {
    return { state: d, returned: 0, elsewhere: 0 };
  }

  // Which of the new teacher's fields teaches what this lesson was under. Not
  // found -> the first one, which is what a single-subject teacher means.
  const wanted = subjectKey(lessonSubject(d, lesson));
  const mine = teacherSubjects(next);
  const second = mine.length > 1 && subjectKey(mine[1] ?? '') === wanted;

  const lessons = d.lessons.map((x) => (x.id === id ? { ...x, teacherId, second } : x));
  let returned = 0;
  let elsewhere = 0;
  const originalActive = d.activeProgramId;
  let work: State = { ...d, lessons };

  // The teacher is shared, so every alternative grid has to be judged. Doing
  // only the open one would leave a quiet double-booking in the others.
  for (const program of d.programs) {
    let grid: State = { ...work, activeProgramId: program.id };
    const changedLesson = grid.lessons.find((item) => item.id === id)!;
    const blocks = placedBlocks(grid, changedLesson);
    const placements = { ...activePlacements(grid) };
    for (const key in placements) {
      if (placements[key] === id) delete placements[key];
    }
    grid = replaceActiveGrid(grid, { placements });

    for (const block of blocks) {
      const ix = buildIndex(grid);
      if (blocker(grid, ix, id, block.day, block.hour, block.size) === null) {
        grid = place(grid, id, block.day, block.hour, block.size);
      } else if (program.id === originalActive) {
        // Hours (audit 4, finding 3), and of EVERY program: an alternative
        // program's blocks that go back are lost the same way, so they ask the
        // question, keep the week before and get "Geri al" too (review 3,
        // finding 2), counted apart from the open one's (review 4).
        returned += block.size;
      } else {
        elsewhere += block.size;
      }
    }
    work = grid;
  }
  return { state: sanitize({ ...work, activeProgramId: originalActive }), returned, elsewhere };
}

/**
 * Hands one lesson to a different CLASS, and judges its placements.
 *
 * The mirror of `transferLesson`, and wrong in the opposite way if written
 * naively. There the cells stayed put and the teacher's occupancy was derived;
 * here `placements` is keyed BY CLASS, so changing `classId` leaves every hour
 * of this lesson sitting in the old class's row — the timetable would show the
 * lesson under a class that no longer has it, and the new class would look
 * free. `sanitize()` would not notice: the keys are well formed and the lesson
 * exists.
 *
 * So each block is lifted off the old row and offered the SAME square on the
 * new one, against an index rebuilt without it. Whatever `blocker()` clears
 * goes down again; whatever it refuses goes back to the tray. Same question
 * the auditor asks and the same one a drag asks.
 *
 * PINS GO. A pin is `classId|day|hour`, so a pin left behind would point at a
 * square belonging to someone else and lock a stranger's hour. The count comes
 * back so the caller can say what it cost before it happens.
 *
 * `blocks` and `second` are carried untouched: the shape of the week and which
 * of the teacher's branches this is are facts about the lesson, and neither
 * end of it moved.
 *
 * Returns the HOURS that could NOT be re-placed and the pins lifted, each the
 * open program's and the other programs' apart (review 5: pins summed over
 * every program said "2 sabitleme kalkar" of a program where nothing changed).
 */
export function moveLessonToClass(
  d: State,
  id: Id,
  classId: Id,
): Required<HandLoss> & { state: State } {
  const lesson = d.lessons.find((x) => x.id === id);
  const next = d.classes.find((x) => x.id === classId);
  if (lesson === undefined || next === undefined || lesson.classId === classId) {
    return { state: d, returned: 0, elsewhere: 0, unpinned: 0, unpinnedElsewhere: 0 };
  }

  const lessons = d.lessons.map((x) => (x.id === id ? { ...x, classId } : x));
  let returned = 0;
  let elsewhere = 0;
  let unpinned = 0;
  let unpinnedElsewhere = 0;
  const originalActive = d.activeProgramId;
  let work: State = { ...d, lessons };

  // Every alternative grid, for the same reason `transferLesson` walks them:
  // the school data is shared and only the grids differ.
  for (const program of d.programs) {
    let grid: State = { ...work, activeProgramId: program.id };
    // Read off the OLD row, so the blocks have to be found before the lessons
    // list is swapped under them.
    const old: State = { ...grid, lessons: d.lessons };
    const blocks = placedBlocks(old, lesson);

    const placements = { ...activePlacements(grid) };
    for (const key in placements) {
      if (placements[key] === id) delete placements[key];
    }
    const pinned = { ...activePinned(grid) };
    for (const block of blocks) {
      for (let k = 0; k < block.size; k++) {
        if (pinned[placementKey(lesson.classId, block.day, block.hour + k)] !== undefined) {
          delete pinned[placementKey(lesson.classId, block.day, block.hour + k)];
          if (program.id === originalActive) unpinned++;
          else unpinnedElsewhere++;
        }
      }
    }
    grid = replaceActiveGrid(grid, { placements, pinned });

    for (const block of blocks) {
      const ix = buildIndex(grid);
      if (blocker(grid, ix, id, block.day, block.hour, block.size) === null) {
        grid = place(grid, id, block.day, block.hour, block.size);
      } else if (program.id === originalActive) {
        // Hours, the open program's and the others' apart: the rule
        // `transferLesson` keeps. A block counted as one said "1 ders" for two
        // hours, and the question has to name what the tray gains.
        returned += block.size;
      } else {
        elsewhere += block.size;
      }
    }
    work = grid;
  }
  return {
    state: sanitize({ ...work, activeProgramId: originalActive }),
    returned,
    elsewhere,
    unpinned,
    unpinnedElsewhere,
  };
}

/**
 * Gives a CLASS another room, and judges the hours it already has (TODO §8d).
 *
 * `updateClass(d, id, { roomId })` alone wrote the new room and judged
 * nothing: every placed hour that met another class of the new room became a
 * room clash on the grid, quietly. So each of the class's placed blocks is
 * offered the new room as it stands; a block that meets another class there,
 * or an hour the room is closed, goes back to the tray, with its pins, in every program
 * (the rooms are the plan's, only the grids differ). Nothing else is judged:
 * the class, its teachers and its hours did not move.
 *
 * The other class keeps its hour: it was there first, and the change being
 * made is this one's.
 */
export function moveClassToRoom(
  d: State,
  classId: Id,
  roomId: Id | null,
): Required<HandLoss> & { state: State } {
  const group = d.classes.find((x) => x.id === classId);
  const loss = { returned: 0, elsewhere: 0, unpinned: 0, unpinnedElsewhere: 0 };
  if (group === undefined || group.roomId === roomId) return { state: d, ...loss };

  const classes = d.classes.map((x) => (x.id === classId ? { ...x, roomId } : x));
  const mates =
    roomId === null ? [] : classes.filter((x) => x.roomId === roomId && x.id !== classId);
  const originalActive = d.activeProgramId;
  let work: State = { ...d, classes };
  if (roomId !== null) {
    for (const program of d.programs) {
      let grid: State = { ...work, activeProgramId: program.id };
      const placements = { ...activePlacements(grid) };
      const pinned = { ...activePinned(grid) };
      const open = program.id === originalActive;
      // Another class of the room at that hour, or the room itself closed then:
      // the two room questions `blocker()` asks of a drop.
      const taken = (day: number, hour: number) =>
        d.unavailable[closedKey(roomId, day, hour)] !== undefined ||
        mates.some((m) => placements[placementKey(m.id, day, hour)] !== undefined);
      for (const lesson of grid.lessons) {
        if (lesson.classId !== classId) continue;
        for (const block of placedBlocks(grid, lesson)) {
          const hours = Array.from({ length: block.size }, (_, k) => block.hour + k);
          if (!hours.some((h) => taken(block.day, h))) continue;
          for (const h of hours) {
            const key = placementKey(classId, block.day, h);
            delete placements[key];
            if (pinned[key] !== undefined) {
              delete pinned[key];
              if (open) loss.unpinned++;
              else loss.unpinnedElsewhere++;
            }
          }
          if (open) loss.returned += block.size;
          else loss.elsewhere += block.size;
        }
      }
      grid = replaceActiveGrid(grid, { placements, pinned });
      work = grid;
    }
  }
  return { state: sanitize({ ...work, activeProgramId: originalActive }), ...loss };
}

/** What handing a lesson over costs: hours back to the tray and pins lifted,
    the open program's and the plan's other programs' apart. */
export interface HandLoss {
  returned: number;
  elsewhere: number;
  unpinned?: number;
  unpinnedElsewhere?: number;
}

/**
 * The question's body for a hand-over (`transferLesson`, `moveLessonToClass`),
 * one wording for Dersi düzenle and the person page. '' when nothing goes.
 */
export function handQuestion(l: HandLoss): string {
  const n = l.returned;
  const s = l.unpinned ?? 0;
  const open =
    n + s === 0
      ? ''
      : s === 0
        ? t('{n} saat havuza döner.', { n })
        : n === 0
          ? t('{s} sabitleme kalkar.', { s })
          : t('{n} saat havuza döner, {s} sabitleme kalkar.', { n, s });
  return [open, othersSaid(l, false)].filter((x) => x !== '').join(' ');
}

/** The notice after it: `head` ("Ders 511 sınıfına taşındı."), then what went. */
export function handNotice(head: string, l: HandLoss): string {
  const n = l.returned;
  const s = l.unpinned ?? 0;
  const open =
    n + s === 0
      ? ''
      : s === 0
        ? t('{n} saat havuza döndü.', { n })
        : n === 0
          ? t('{s} sabitleme kalktı.', { s })
          : t('{n} saat havuza döndü, {s} sabitleme kalktı.', { n, s });
  return [head, open, othersSaid(l, true)].filter((x) => x !== '').join(' ');
}

/**
 * The plan's other programs, in a sentence of their own (review 4). Before it
 * happens and nothing changes in the open program, the sentence says so first.
 */
function othersSaid(l: HandLoss, done: boolean): string {
  const n = l.elsewhere;
  const s = l.unpinnedElsewhere ?? 0;
  if (n + s === 0) return '';
  const open = l.returned + (l.unpinned ?? 0);
  if (!done && open === 0) {
    return s === 0
      ? t(
          'Bu programda bir şey değişmez; bu plandaki öteki programlarda {n} saat havuza dönecek.',
          { n },
        )
      : n === 0
        ? t(
            'Bu programda bir şey değişmez; bu plandaki öteki programlarda {s} sabitleme kalkacak.',
            { s },
          )
        : t(
            'Bu programda bir şey değişmez; bu plandaki öteki programlarda {n} saat havuza dönecek, {s} sabitleme kalkacak.',
            { n, s },
          );
  }
  // "da" (also) only when the open program loses the same kind too.
  if (s === 0) {
    const da = l.returned > 0;
    return done
      ? da
        ? t('Bu plandaki öteki programlarda da {n} saat havuza döndü.', { n })
        : t('Bu plandaki öteki programlarda {n} saat havuza döndü.', { n })
      : da
        ? t('Bu plandaki öteki programlarda da {n} saat havuza dönecek.', { n })
        : t('Bu plandaki öteki programlarda {n} saat havuza dönecek.', { n });
  }
  if (n === 0) {
    const da = (l.unpinned ?? 0) > 0;
    return done
      ? da
        ? t('Bu plandaki öteki programlarda da {s} sabitleme kalktı.', { s })
        : t('Bu plandaki öteki programlarda {s} sabitleme kalktı.', { s })
      : da
        ? t('Bu plandaki öteki programlarda da {s} sabitleme kalkacak.', { s })
        : t('Bu plandaki öteki programlarda {s} sabitleme kalkacak.', { s });
  }
  const da = open > 0;
  return done
    ? da
      ? t('Bu plandaki öteki programlarda da {n} saat havuza döndü, {s} sabitleme kalktı.', {
          n,
          s,
        })
      : t('Bu plandaki öteki programlarda {n} saat havuza döndü, {s} sabitleme kalktı.', { n, s })
    : da
      ? t('Bu plandaki öteki programlarda da {n} saat havuza dönecek, {s} sabitleme kalkacak.', {
          n,
          s,
        })
      : t('Bu plandaki öteki programlarda {n} saat havuza dönecek, {s} sabitleme kalkacak.', {
          n,
          s,
        });
}

export function deleteLesson(d: State, id: Id): State {
  return sanitize({ ...d, lessons: d.lessons.filter((x) => x.id !== id) });
}
