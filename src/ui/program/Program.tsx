// The main screen. Wires the grid, the lesson pool and the dragging together.
//
// Performance contract (for the slow machine):
//   - `rows` are useMemo'd on the state; `cards` follow it a moment late
//     (`useDeferredValue`), so a drop paints the grid before the tray.
//   - A row that draws as before keeps its object (`keepSameRows`) and the
//     cell handlers keep their identity (`useSteady`), so a drop redraws the
//     one or two rows it touched and not ~2100 cells (pitfall 10).
//   - Grid is React.memo; changing the reason bar does not redraw the grid.
//   - No state changes at all during a drag (see drag.ts).

import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type React from 'react';
import {
  blockAt,
  blockPinned,
  buildIndex,
  closedKey,
  addStudy,
  applyDrop,
  applyNudge,
  findNudge,
  nudgeText,
  dropMap,
  removeBlock,
  removeStudy,
  studyBlocker,
  addStudyEveryDay,
  pendingBlocks,
  placementKey,
  setBlockPinned,
  type BlockRef,
  type Index,
} from '../../pure/constraints';
import { cellKey, type State, type Id } from '../../leaf/model';
import { Help, NextStep, useGoTo, useToast, useUndoIf, T, useT } from '../common';
import { useInspect } from './Inspector';
import { useLessonEdit } from './LessonEdit';
import { lessonSubject, subjectShort } from '../../pure/entities';
import {
  buildPool,
  buildRows,
  classOfCell,
  describeBar,
  describeMenu,
  dropNotice,
  keepSameRows,
  markPreview,
  roomLetter,
  waitingSubjects,
  type ColorOf,
  type GridRow,
} from '../../pure/program';
import { focusCellSoon, useDrag, type DragData, type KeyMove } from '../../platform/dom';
import { lessonName } from '../../pure/feasibility';
import { dayLabel } from '../../leaf/lang';
import { samePlan, type SolverRun } from '../../platform/search';
import { activePlacements } from '../../pure/grid';
import {
  programColorIndex,
  type PoolSort,
  type View,
  type ProgramColorMode,
} from '../../platform/prefs';
import Grid from './Grid';
import type { GridMenuTarget } from './Grid';
import LessonPool from './LessonPool';
import Suggestions from './Suggestions';
import PreviewBar from './PreviewBar';
import GridMenu from './GridMenu';
import PoolMenu from './PoolMenu';
import { usePreview } from './usePreview';
import { WeekBar, useShownWeek } from '../dated';
import { weekView } from '../../pure/dated';

interface Props {
  /** False while the Activity keeps this tree mounted behind another tab. */
  active: boolean;
  state: State;
  change: (apply: (d: State) => State) => void;
  /** The automatic run. Owned by App so it survives a tab change. */
  solver: SolverRun;
  /** Which axis the rows are. Owned by App: the tool strip above shows it. */
  view: View;
  /** How the tray is arranged. A POSITION, owned by App (see toolState.ts). */
  poolSort: PoolSort;
  setPoolSort: (next: PoolSort) => void;
  poolFilter: string;
  setPoolFilter: (next: string) => void;
  colorMode: ProgramColorMode;
  /** The status chip's problem count, for the pool's head. */
  problems: number;
}

/**
 * Whether the plan is still the one `said` was said about. The bar's lines
 * after a run or an applied suggestion end in "Ctrl+Z ile geri alabilirsiniz",
 * and after that Ctrl+Z they went on saying it had worked (DENETIM DK4).
 *
 * The plan is recorded on the render the sentence first appears in: the run
 * and its result arrive in one batched update, so that render already holds
 * the plan the sentence describes. Storing it during render is React's own
 * pattern for "information from previous renders".
 */
function useStillSaid(said: unknown, state: State): boolean {
  const [at, setAt] = useState<{ said: unknown; state: State } | null>(null);
  if (said !== null && at?.said !== said) setAt({ said, state });
  return said === null || at === null || at.said !== said || samePlan(at.state, state);
}

/**
 * A handler with one identity for the life of the screen that always calls
 * the latest `fn`. The grid's rows are memoised, and a handler that closes
 * over `state` is new after every change: passed straight down it redrew
 * every row on every drop. Safe because these run from events, never during
 * render, so the latest closure is the one an event should see.
 */
function useSteady<A extends unknown[]>(fn: (...args: A) => void): (...args: A) => void {
  const latest = useRef(fn);
  useLayoutEffect(() => {
    latest.current = fn;
  });
  return useCallback((...args: A) => {
    latest.current(...args);
  }, []);
}

/**
 * `buildIndex`, remembering the last two plans it was asked about: the grid
 * reads the plan on screen and the tray (deferred) the one before it, and
 * neither should build an index the other already has. Two slots, not a map
 * keyed by plan: the undo stack keeps thirty plans alive.
 */
function useRecentIndex(): (d: State) => Index {
  const recent = useRef<Array<{ d: State; ix: Index }>>([]);
  return useCallback((d: State) => {
    const hit = recent.current.find((x) => x.d === d);
    if (hit !== undefined) return hit.ix;
    const built = buildIndex(d);
    recent.current = [{ d, ix: built }, ...recent.current].slice(0, 2);
    return built;
  }, []);
}

/** What a cell in the preview does when touched: nothing, it is not the timetable. */
const still = () => {};

function Program({
  active,
  state,
  change,
  solver,
  view,
  poolSort,
  setPoolSort,
  poolFilter,
  setPoolFilter,
  colorMode,
  problems,
}: Props) {
  const t = useT();
  const indexOf = useRecentIndex();
  const ix = useMemo(() => indexOf(state), [indexOf, state]);
  const notify = useToast();
  const editLesson = useLessonEdit();
  // "öğretmeni düzenleme ve sınıfı düzenlemede her şeyi düzenleyebilelim":
  // the entity sheet is the one that edits an entity, and from a card it is
  // the only way to reach the axis the grid is NOT drawn along.
  const inspect = useInspect();
  // The status chip's problem list, from the bar's "Ayrıntı" and the pool
  // card's "Neden bekliyor?" (K3).
  const goTo = useGoTo();

  const undoIf = useUndoIf();
  // The sentence of the keyboard's move in progress ("Salı 3. saat"), so the
  // one notice of the drop can carry it: the notice with "Geri al" must be the
  // NEWEST one, and a second one after it would take the button away.
  const keyPlace = useRef<((day: number, hour: number) => string) | null>(null);

  const drop = useCallback(
    (data: DragData, day: number, hour: number) => {
      // Read out of the map BEFORE change(): React runs a reducer callback
      // late, and reading a ref or a closure variable inside one is how the
      // solver's whole result once went missing (pitfall 20).
      const verdict = data.map.get(cellKey(day, hour));
      if (verdict === undefined) return;
      const told = dropNotice(ix, data.lessonId, data.source, verdict);
      const request = {
        lessonId: data.lessonId,
        size: data.blockSize,
        source: data.source,
        day,
        hour,
        action: verdict.action,
      };
      // Computed here too, for the notice's "Geri al": the drop and its pin
      // are ONE step of the history, and the button names exactly that step.
      const next = applyDrop(state, request);
      if (next === state) return;
      change((d) => (d === state ? next : applyDrop(d, request)));

      // A block put down by hand is pinned where it lands (A1, 2026-11-16),
      // so the next "Kalanı diz" leaves it where the hand put it. Said, with
      // the way back.
      const name = lessonName(ix, data.lessonId);
      const where = keyPlace.current?.(day, hour);
      const placed =
        where === undefined
          ? t('{ders} yerleşti ve sabitlendi.', { ders: name })
          : t('{ders} yerleşti ve sabitlendi: {yer}.', { ders: name, yer: where });
      const said =
        told === ''
          ? placed
          : verdict.action.kind === 'swap'
            ? t('{olay}, yerlerinde sabitlendi.', { olay: told })
            : t('{ders} yerleşti ve sabitlendi; {olay}.', { ders: name, olay: told });
      notify(said, 'info', { label: t('Geri al'), run: () => undoIf(next), expected: next });
    },
    [change, ix, notify, state, undoIf, t],
  );

  // A refused drop is a warning, not a success: the notice is amber and says it
  // once (the bar's own copy is silent to a reader, drag.ts).
  // A3: when one other block of the teacher's is all that stands in the way and
  // it can move somewhere free, the notice offers both moves as one step.
  const refused = useCallback(
    (why: string, data?: DragData, day = 0, hour = 0, settle?: () => void) => {
      const request = data && { ...data, size: data.blockSize, day, hour };
      const nudge = request && findNudge(state, request);
      if (!nudge) return notify(why, 'warn');
      const run = () => {
        keyPlace.current = null;
        const next = applyNudge(state, request, nudge);
        if (next === state) return;
        change((d) => (d === state ? next : applyNudge(d, request, nudge)));
        // The refusal is answered: its red reason leaves the bar now.
        settle?.();
        notify(nudgeText(state, nudge, lessonName(ix, request.lessonId)), 'info', {
          label: t('Geri al'),
          run: () => undoIf(next),
          expected: next,
        });
      };
      notify(`${why}. ${nudgeText(state, nudge)}`, 'warn', {
        label: t('Kaydır ve koy'),
        run,
        expected: state,
        apart: true,
        // The card it was picked up from is placed now: the keyboard goes to
        // the lesson's new cell, from the mouse too (review 3, finding 3),
        // not to the page's top. `focusCellSoon` waits for React to draw it.
        // No cell to go to (another page, a press that did nothing): the
        // content area, as any notice button (review 3).
        land: () => {
          focusCellSoon(data.rowId, day, hour);
          requestAnimationFrame(() =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                if (document.activeElement === document.body)
                  document.getElementById('icerik')?.focus();
              }),
            ),
          );
        },
      });
    },
    [change, ix, notify, state, undoIf, t],
  );
  const { start, startKeys } = useDrag(drop, refused);

  // `t` is IN the deps and not an import, so a language switch rebuilds the
  // rows. A module-level translator would read the new language only the next
  // time `state` happened to change.
  const advice = solver.advice;
  const {
    preview,
    setPreview,
    stale,
    previewed,
    diff: suggestedDiff,
    shown: suggested,
  } = usePreview(state, advice);
  // A dated week (v18) is drawn the way a suggestion is previewed: a copy laid
  // over the grid, marked, never edited. A suggestion's preview goes first.
  const week = useShownWeek();
  const dated = useMemo(
    () => (week === null || previewed !== null ? null : weekView(state, week)),
    [state, week, previewed],
  );
  const shown = suggested ?? dated?.state ?? null;
  const diff = suggestedDiff ?? dated?.diff ?? null;
  const colorOf = useCallback<ColorOf>(
    (d, lesson) => programColorIndex(d, lesson, colorMode),
    [colorMode],
  );
  // The preview's index, built once for the grid and the tray alike.
  const shownIx = useMemo(() => (shown === null ? null : buildIndex(shown)), [shown]);
  // The rows drawn last time, so an unchanged row keeps its object. Written
  // inside the memo: it runs only when its inputs change, and an aborted render
  // that wrote it can only make the next comparison start from newer rows.
  const lastRows = useRef<GridRow[] | null>(null);
  const rows = useMemo(() => {
    const built =
      shown !== null && shownIx !== null && diff !== null
        ? markPreview(buildRows(shown, shownIx, view, colorOf, t), shown, diff, view)
        : buildRows(state, ix, view, colorOf, t);
    const kept = keepSameRows(lastRows.current, built);
    lastRows.current = kept;
    return kept;
  }, [shown, shownIx, diff, state, ix, view, colorOf, t]);
  // The plan's answers are the search's: an answer, or an undo that takes one
  // back, runs it again (useSolver checks whether anything changed).
  const { reconsider } = solver;
  useEffect(() => {
    if (advice !== null) reconsider(state.answers);
  }, [state.answers, advice, reconsider]);
  // The tray follows the plan a moment late. A drop or an undo paints the
  // grid first and the tray in a render React may interrupt: on the weak
  // machine rebuilding both in one task was a quarter-second freeze with
  // nothing on screen changing. `useDeferredValue` hands back the plan the
  // tray last drew until that render runs, so the memos below hit their cache.
  const trayState = useDeferredValue(state);
  const trayIx = useMemo(() => indexOf(trayState), [indexOf, trayState]);
  const { cards, total: poolTotal } = useMemo(
    // In the preview the tray is the suggested week's too: what it leaves
    // waiting, which for a way that builds the week is nothing. A dated week
    // leaves the tray the base week's: what it waits for has not changed.
    () =>
      suggested === null || shownIx === null
        ? buildPool(trayState, trayIx, view, poolSort, poolFilter, colorOf, t)
        : buildPool(suggested, shownIx, view, poolSort, poolFilter, colorOf, t),
    [suggested, shownIx, trayState, trayIx, view, poolSort, poolFilter, colorOf, t],
  );
  // The branches with something still waiting (see `waitingSubjects`).
  const poolSubjects = useMemo(() => waitingSubjects(trayState), [trayState]);
  const dayIndices = useMemo(() => state.settings.days.map((_, i) => i), [state.settings.days]);

  // What the bar under the toolbar says. Drag first: that answers a question
  // the hand is asking right now.
  const current = {
    applied: useStillSaid(solver.applied, state),
    result: useStillSaid(solver.result, state),
  };
  const {
    text: idleText,
    level: barLevel,
    counter: barCounter,
  } = describeBar(solver, view, t, current);
  // An idle bar says ONE sentence since Sadeleşme phase 1 (2026-11-16); what
  // the rows are is behind its "?". A run, a result and a drag still speak in
  // full here.
  const idle = barLevel === '';
  // Nothing laid out yet: the one thing to do is the strip's main button.
  const hasPlaced = Object.keys(activePlacements(state)).length > 0;
  const barText = !idle
    ? idleText
    : !hasPlaced
      ? t('Dersleri yerleştirmek için Kalanı diz düğmesine basın.')
      : t('Yerleşmiş dersi sürükleyerek taşıyın · Klavye: T ile alın');

  /** WHICH CLASS a grid cell belongs to (see `classOfCell`). */
  const classAt = useCallback(
    (d: State, rowId: string, day: number, hour: number): Id | null =>
      classOfCell(d, view, rowId, day, hour),
    [view],
  );

  const cellRemove = useCallback(
    (rowId: string, day: number, hour: number) => {
      // Asked BEFORE the change so the refusal can be spoken. `removeBlock`
      // returns the same state for a pinned block, which the store correctly
      // treats as "nothing happened" — and nothing happening in silence is
      // what a reader reads as a broken key.
      const classId = classAt(state, rowId, day, hour);
      if (classId !== null && blockPinned(state, classId, day, hour)) {
        notify(t('Bu ders sabitlenmiş. Önce sabitlemeyi kaldırın.'), 'warn');
        return;
      }
      const found = classId === null ? null : blockAt(state, classId, day, hour);
      const removed =
        classId === null ? undefined : activePlacements(state)[placementKey(classId, day, hour)];
      change((d) => {
        const fresh = classAt(d, rowId, day, hour);
        return fresh === null ? d : removeBlock(d, fresh, day, hour);
      });
      if (found === null || removed === undefined) return;
      // Said, and focus kept on the grid: the card that had it is gone, and
      // focus used to fall to <body> with nothing heard (DENETIM KS9).
      notify(t('{ders} havuza kaldırıldı.', { ders: lessonName(ix, removed) }));
      // Only when focus was on the grid or in its menu, i.e. on the card being
      // removed: a removal asked from anywhere else does not pull focus here.
      const active = document.activeElement;
      if (active?.closest('.grid-wrap, [role=menu]') != null) {
        focusCellSoon(rowId, day, found.hour);
      }
    },
    [change, classAt, notify, state, t, ix],
  );

  /**
   * The right-click menu: which block it is about.
   *
   * Kept as the CELL that was clicked rather than as a resolved lesson, because
   * the state can move under an open menu (an autosave, an undo, a solver run)
   * and every item re-reads from the state it acts on.
   */
  const [menuTarget, setMenuTarget] = useState<GridMenuTarget | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [poolMenuLessonId, setPoolMenuLessonId] = useState<Id | null>(null);
  const [poolMenuOpen, setPoolMenuOpen] = useState(false);
  // Keep Radix's portal inside the Activity boundary. A body-level portal
  // would remain visible when React hides the retained Program tree.
  const menuPortalRef = useRef<HTMLDivElement>(null);

  // Activity runs this cleanup whenever the Program tab is hidden. Radix
  // portals live under <body>, outside the hidden grid, so close them by state
  // rather than relying on the grid's CSS visibility.
  useEffect(
    () => () => {
      setMenuOpen(false);
      setMenuTarget(null);
      setPoolMenuOpen(false);
      setPoolMenuLessonId(null);
    },
    [],
  );
  const menuFacts = describeMenu(state, ix, view, menuTarget);
  const { at: menuAt } = menuFacts;

  /**
   * Lock or unlock ONE block, wherever the ask came from.
   *
   * Two callers, and they are different kinds of thing: the pin drawn ON the
   * card (a hand, on a square it is already looking at) and the menu item (the
   * same question asked the long way). Both land here, so the toast and the
   * refusal cannot drift apart — the shape `cellRemove` already has.
   */
  const pinCell = useCallback(
    (rowId: string, day: number, hour: number) => {
      const classId = classAt(state, rowId, day, hour);
      if (classId === null) return;
      const on = !blockPinned(state, classId, day, hour);
      change((d) => {
        const fresh = classAt(d, rowId, day, hour);
        return fresh === null ? d : setBlockPinned(d, fresh, day, hour, on);
      });
      notify(on ? t('Ders sabitlendi.') : t('Sabitleme kaldırıldı.'));
    },
    [change, classAt, notify, state, t],
  );

  /**
   * A teacher's question-solving hour, put down or taken away from the click
   * menu of an empty hour (B5). One step of the history, and the notice names
   * exactly that step for its "Geri al". Asked of the state it acts on, so a
   * lesson that got there since (B4) says no instead of being overwritten.
   */
  const studySet = useCallback(
    (rowId: string, day: number, hour: number, on: boolean) => {
      const teacher = state.teachers.find((x) => x.id === rowId);
      if (teacher === undefined) return;
      const next = on ? addStudy(state, rowId, day, hour) : removeStudy(state, rowId, day, hour);
      if (next === state) {
        const why = on ? studyBlocker(state, rowId, day, hour) : null;
        if (why !== null) notify(why, 'warn');
        return;
      }
      change((d) =>
        d === state ? next : on ? addStudy(d, rowId, day, hour) : removeStudy(d, rowId, day, hour),
      );
      const where = t('{kim}, {gun} {saat}. saat', {
        kim: teacher.name,
        gun: dayLabel(state.settings.days[day]?.name ?? ''),
        saat: state.settings.hours[hour] ?? hour + 1,
      });
      notify(
        on
          ? t('Soru çözüm saati eklendi: {yer}.', { yer: where })
          : t('Soru çözüm saati kaldırıldı: {yer}.', { yer: where }),
        'info',
        { label: t('Geri al'), run: () => undoIf(next), expected: next },
      );
    },
    [change, notify, state, t, undoIf],
  );

  /**
   * "Her gün bu saat" (B6): the teacher's same hour on every day it can go,
   * ONE step of the history. Days with a lesson or a closed hour then are
   * skipped (B4) and named in the notice.
   */
  const studyEveryDay = useCallback(
    (rowId: string, hour: number) => {
      const { state: next, added, skipped } = addStudyEveryDay(state, rowId, hour);
      if (added.length === 0) return;
      change((d) => (d === state ? next : addStudyEveryDay(d, rowId, hour).state));
      const said = t('Soru çözüm saati {n} güne eklendi.', { n: added.length });
      const days = skipped.map((g) => dayLabel(state.settings.days[g]?.name ?? '')).join(', ');
      notify(
        skipped.length === 0 ? said : `${said} ${t('Atlanan: {gunler}.', { gunler: days })}`,
        'info',
        { label: t('Geri al'), run: () => undoIf(next), expected: next },
      );
    },
    [change, notify, state, t, undoIf],
  );

  const togglePin = useCallback(() => {
    if (menuAt === null) return;
    pinCell(menuAt.rowId, menuAt.day, menuAt.hour);
  }, [menuAt, pinCell]);

  const poolMenuLesson =
    poolMenuLessonId === null ? undefined : ix.lessonById.get(poolMenuLessonId);

  /**
   * One drag, two sources: a card from the pool (`source === null`) or a block
   * already on the grid, which is being MOVED.
   *
   * The map is computed against a state with the source block ALREADY LIFTED.
   * Without that a placed lesson blocks itself — hard constraints 2 (the class
   * is busy) and 5 (the teacher is in another class) both see its own cells —
   * and it could not even be dropped back where it came from. Nothing is
   * removed for real here: the lift happens inside the drop's single change().
   *
   * Two hands as well: a pointer, or the keyboard (`hand.origin`, the element
   * that had focus and gets it back). Same map, same painting, same drop.
   */
  const beginDrag = useCallback(
    (
      hand: React.PointerEvent | { origin: HTMLElement | null },
      lessonId: Id,
      source: { classId: Id; day: number; hour: number } | null,
      size: number,
    ) => {
      // The grid is being rewritten under the cursor; a drop now would race it.
      if (solver.running) return;

      const lesson = ix.lessonById.get(lessonId);
      if (lesson === undefined) return;
      // The tray follows the plan a moment late (`trayState`), so a card can
      // still be on it for a block the plan no longer owes: the lesson was just
      // completed, or its 2 went down and it owes a 1. Asked of the plan on
      // screen, or the drop would place hours nobody asked for.
      if (source === null && !pendingBlocks(state, lesson).includes(Math.max(1, size))) return;

      const sourceRef: BlockRef | null =
        source === null ? null : { ...source, lessonId, size: Math.max(1, size) };

      // Valid cells are computed HERE, once — never again during the drag.
      // The loop moved into `dropMap`: it is not a rendering decision, it is
      // the constraint engine answering 72 questions, and one of the answers
      // ("occupied by this class's own lesson") now costs an eviction to say.
      const map = dropMap(state, ix, lessonId, size, sourceRef);

      const group = ix.classById.get(lesson.classId);
      const teacher = ix.teacherById.get(lesson.teacherId);
      const teacherView = view === 'teacher';
      const rowId = teacherView ? lesson.teacherId : lesson.classId;
      const data: DragData = {
        lessonId,
        rowId,
        blockSize: Math.max(1, size),
        hourCount: state.settings.hours.length,
        map,
        source: sourceRef,
      };

      if ('origin' in hand) {
        const { origin } = hand;
        const name = lessonName(ix, lessonId);
        const place = (day: number, hour: number) =>
          t('{gun} {n}. saat', {
            gun: dayLabel(state.settings.days[day]?.name ?? ''),
            n: size > 1 ? `${hour + 1}–${hour + size}` : hour + 1,
          });
        const keys: KeyMove = {
          at: source === null ? null : { day: source.day, hour: source.hour },
          place,
          intro: t('{ders} alındı. Hedef hücreyi oklarla seçin, Enter bırakır, Esc vazgeçer.', {
            ders: name,
          }),
          onRefuse: refused,
          onCancel: (byTab) => {
            keyPlace.current = null;
            notify(t('Taşımadan vazgeçildi.'));
            if (byTab) return;
            if (origin?.isConnected === true && origin !== document.body) origin.focus();
            else if (source !== null) focusCellSoon(rowId, source.day, source.hour);
          },
          onDrop: (day, hour) => {
            // `drop` has said it, with the place (`keyPlace`).
            keyPlace.current = null;
            // A moved block is followed to where it went. A card from the
            // tray leaves focus on the tray, where the next one waits, unless
            // that was the last of its pile.
            requestAnimationFrame(() => {
              if (source !== null || origin?.isConnected !== true) focusCellSoon(rowId, day, hour);
            });
          },
        };
        keyPlace.current = place;
        startKeys(data, keys);
        return;
      }

      // A keyboard move that ended without a word (a notice's button, drag.ts)
      // leaves its place behind; a pointer drop names none.
      keyPlace.current = null;
      start(hand, data, {
        top: teacherView ? (group?.name ?? '?') : (teacher?.short ?? '?'),
        bottom: teacherView
          ? roomLetter(ix, group?.roomId)
          : subjectShort(state.settings, lessonSubject(state, lesson)),
        color: programColorIndex(state, lesson, colorMode),
      });
    },
    [state, ix, view, start, startKeys, notify, refused, solver.running, colorMode, t],
  );

  const cardStart = useCallback(
    (e: React.PointerEvent, lessonId: Id, size: number) => beginDrag(e, lessonId, null, size),
    [beginDrag],
  );

  /** Enter, Space or T on a pool card: pick it up from the keyboard. */
  const cardPick = useCallback(
    (origin: HTMLElement, lessonId: Id, size: number) =>
      beginDrag({ origin }, lessonId, null, size),
    [beginDrag],
  );

  /**
   * Left button on a placed block: pick it up and move it. Or, with no
   * pointer event, the keyboard's T and the menu's "Taşı" (`cellPick`).
   */
  const cellMoveStart = useCallback(
    (hand: React.PointerEvent | null, rowId: string, day: number, hour: number) => {
      const teacherView = view === 'teacher';
      const lessonId = teacherView
        ? ix.teacherBusy.get(closedKey(rowId, day, hour))
        : activePlacements(state)[placementKey(rowId, day, hour)];
      if (lessonId === undefined) return;

      const classId = teacherView ? (ix.lessonById.get(lessonId)?.classId ?? null) : rowId;
      if (classId === null) return;

      // The grabbed cell may be the middle of a block; the whole block moves —
      // and it carries its own length, which its lesson can no longer be asked
      // for now that one lesson can hold blocks of two different lengths.
      const found = blockAt(state, classId, day, hour);
      if (found === null) return;

      const origin = hand === null ? (document.activeElement as HTMLElement | null) : null;
      beginDrag(hand ?? { origin }, lessonId, { classId, day, hour: found.hour }, found.size);
    },
    [state, ix, view, beginDrag],
  );

  const cellPick = useCallback(
    (rowId: string, day: number, hour: number) => {
      const classId = classAt(state, rowId, day, hour);
      if (classId !== null && blockPinned(state, classId, day, hour)) {
        notify(t('Bu ders sabitlenmiş. Taşımak için önce P ile sabitlemeyi kaldırın.'), 'warn');
        return;
      }
      cellMoveStart(null, rowId, day, hour);
    },
    [cellMoveStart, classAt, notify, state, t],
  );
  // What the grid's rows hold: one identity each (see `useSteady`).
  const steadyRemove = useSteady(cellRemove);
  const steadyMoveStart = useSteady(cellMoveStart);
  const steadyPin = useSteady(pinCell);
  const steadyPick = useSteady(cellPick);

  if (state.lessons.length === 0) {
    return (
      <>
        <div className="empty-screen">
          {/* The screen's heading, for a reader who moves by headings: the
              sentence below says what is missing, the heading says where. */}
          <h2 className="visually-hidden">{t('Program')}</h2>
          <strong>{t('Henüz dizilecek ders yok.')}</strong>
          <T k="Önce **Öğretmenler** ve **Sınıflar** sekmelerinde öğretmenleri ve sınıfları, sonra her sınıfın derslerini girin." />
          <br />
          <br />
          {t('Buraya döndüğünüzde dersler alttaki havuzda bekliyor olacak.')}
          <NextStep state={state} />
        </div>
      </>
    );
  }

  return (
    <>
      <div ref={menuPortalRef} className="program-menu-portal" />
      {/* One bar, three jobs: the drag reason, the solver's progress and the
          solver's verdict. It has a FIXED height so the grid never jumps down
          when something appears in it, and it is the line the eye is already
          trained on. The drag always wins — that one is answering a question
          the hand is asking right now.

          `aria-live="polite"` because two of the three jobs are announcements
          nobody is looking at this line for: the solver runs for seconds and
          then says what it managed, and a blocked drop says why. The
          accessibility contract has named this line since the round that
          removed the design constraints; until 2026-08-27 it was the one place
          that never got it. `polite` and not `assertive`: it must not cut into
          a dialog, and the DRAG reason updates several times a second while the
          pointer moves — the region is on the wrapper so those coalesce into
          one announcement per settled state rather than one per frame.

          The live region is the FIRST span only, not the whole bar: the run's
          counter (`barCounter`) changes many times a second and sits beside
          it, outside, so the start is said once and the result once. The
          COUNTER is `aria-busy`, not the bar: a busy ancestor tells a screen
          reader to hold back the live region inside it, and the start would
          never be heard. */}
      <div className={`reason-bar${barLevel === '' ? '' : ` ${barLevel}`}`}>
        <span role="status" aria-live="polite">
          {barText}
        </span>
        {idle && (
          <Help topic="Program">
            <p>{idleText}</p>
          </Help>
        )}
        {barCounter !== undefined && (
          <span className="reason-count" aria-busy="true">
            {barCounter}
          </span>
        )}
        {((solver.result !== null && current.result) ||
          (solver.applied !== null && current.applied)) &&
          !solver.running && (
            <span className="bar-actions">
              {solver.result !== null && solver.result.stuck.length > 0 && (
                <button className="btn" onClick={() => goTo({ tab: 'program', problems: true })}>
                  {t('Ayrıntı')}
                </button>
              )}
              <button className="btn" onClick={solver.clear}>
                {t('Tamam')}
              </button>
            </span>
          )}
      </div>

      {advice !== null && (
        <Suggestions
          advice={advice}
          state={state}
          stale={stale}
          preview={preview}
          onPreview={setPreview}
          onApply={solver.apply}
          onAnswer={change}
          onResume={solver.resume}
          onClose={solver.clear}
        />
      )}

      {dated !== null && week !== null && <WeekBar state={state} week={week} />}
      {previewed !== null && preview !== null && diff !== null && (
        <PreviewBar
          previewed={previewed}
          preview={preview}
          setPreview={setPreview}
          diff={diff}
          stale={stale}
          apply={solver.apply}
        />
      )}

      {/* The instrument, and the pool under it in a drawer. The pool spent a
          while down the right; it came back under the grid once it could
          open into the room the timetable does not use and be closed. */}
      <div className={shown === null ? 'program-body' : 'program-body previewing'}>
        {/* The grid's place in the outline: h1 the school, h2 the grid and
            the pool (LessonPool), h3 the pool's groups. It had no h2, so the
            pool's groups hung straight off the school name. */}
        <h2 className="visually-hidden">{t('Program')}</h2>
        <Grid
          settings={state.settings}
          rows={rows}
          dayIndices={dayIndices}
          firstColumnTitle={view === 'teacher' ? t('Öğretmen') : t('Sınıf')}
          onCellRemove={shown === null ? steadyRemove : still}
          onCellMoveStart={shown === null ? steadyMoveStart : still}
          onCellPin={shown === null ? steadyPin : still}
          onCellPick={shown === null ? steadyPick : still}
          onMenu={shown === null ? setMenuTarget : still}
          menuOpen={active && menuOpen}
          onMenuOpenChange={setMenuOpen}
          menu={
            <GridMenu
              facts={menuFacts}
              running={solver.running}
              container={menuPortalRef.current}
              cellRemove={cellRemove}
              cellPick={cellPick}
              editLesson={editLesson}
              inspect={inspect}
              togglePin={togglePin}
              studySet={studySet}
              studyEveryDay={studyEveryDay}
            />
          }
        />

        <LessonPool
          cards={cards}
          problems={problems}
          total={poolTotal}
          sort={poolSort}
          setSort={setPoolSort}
          filter={poolFilter}
          setFilter={setPoolFilter}
          subjects={poolSubjects}
          onStart={shown === null ? cardStart : still}
          onPick={shown === null ? cardPick : still}
          onMenu={setPoolMenuLessonId}
          menuOpen={active && poolMenuOpen}
          onMenuOpenChange={setPoolMenuOpen}
          menu={
            <PoolMenu
              poolMenuLesson={poolMenuLesson}
              container={menuPortalRef.current}
              editLesson={editLesson}
              inspect={inspect}
              why={(id) => goTo({ tab: 'program', problems: id })}
            />
          }
        />
      </div>
    </>
  );
}

export default memo(Program);
