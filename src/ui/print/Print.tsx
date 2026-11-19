// Printing: ONE ENTITY PER PAGE.
//
// WHAT DOES NOT GO ON PAPER: closed hours. The teacher sheet used to mark
// every unavailable hour with a x and a grey hatch. Asked for and removed
// (2026-08-26): a sheet that goes on a wall answers "where am I at 10:40",
// and a cross answers a question nobody is holding the paper to ask. It also
// cost the reader a column of ink per absent teacher. The information is not
// lost — Musaitlik is where it is edited and Kontrol is where it is counted.
//
// Row = day, column = lesson — the same way round as the availability grid, and
// the way a timetable is read on a wall. 12 lesson columns do not fit A4
// portrait (~15 mm each), so the page is LANDSCAPE: ~21 mm per column, which is
// exactly what the subject short forms were made for.
//
// Printing the 84-column main table is still impossible and still not attempted.
//
// What a page SAYS is worked out in `pure/paper` and drawn by `Sheet.tsx`; this
// screen holds what is chosen: which pages, how many to a sheet, what is on
// them, and when the job was stamped.

import { printStamp } from '../../leaf/app';
import { startTransition, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { blockSpans, buildIndex } from '../../pure/constraints';
import { parseKey, paletteColor, type State } from '../../leaf/model';
import { activePlacements, activeStudy } from '../../pure/grid';
import { classSheet, paperName, sheetHead, teacherSheet } from '../../pure/paper';
import { activePlanName } from '../../platform/storage';
import {
  markPrinted,
  PER_SHEET_LABELS,
  PRINT_OPTION_LABELS,
  PRINT_SIZE_LABELS,
  type Scope,
  type PrintOptions,
} from '../../platform/prefs';
import Sheet, { PaperHead } from './Sheet';
import { usePrintTitle } from './usePrintTitle';
import { HelpHead, NextStep, T, useT } from '../common';
import MailPanel from './MailPanel';

interface Props {
  state: State;
  /**
   * Held by App, not here: switching to Kurulum to fix one thing and coming
   * back would otherwise wipe the tick lists, because this component unmounts.
   */
  excluded: Excluded;
  setExcluded: (next: (prev: Excluded) => Excluded) => void;
  /** Which pages the preview builds. Owned by App; the tool strip CHANGES it. */
  scope: Scope;
  colored: boolean;
  setColored: (next: boolean) => void;
  /**
   * What each page carries. ONE prop rather than five, because they are one
   * decision; App owns it so it survives a trip to Kurulum, and printOptions.ts
   * remembers it so it survives the term.
   */
  options: PrintOptions;
  setOptions: (next: PrintOptions) => void;
}

/**
 * Which pages to print, stored as what is LEFT OUT rather than what is chosen.
 *
 * A class added after the last printout must come out of the printer next time
 * without anyone remembering to tick it; with a "selected" set it would silently
 * be missing. This lives in component state, not in State: it is a decision
 * about one printout, not something to carry in a backup — the same reason the
 * theme does not live there either.
 */
export type Excluded = { classes: Set<string>; teachers: Set<string> };

export const NOTHING_EXCLUDED: Excluded = { classes: new Set(), teachers: new Set() };

/**
 * ONE SHEET OF A4 holds `per` timetables (asked for on 2026-08-26: "bir A4
 * kağıdına 4 tane program yazılabilir olsun").
 *
 * `.print-sheet` is the PAPER — 297x205 mm, and the thing `break-after: page`
 * lives on. `.print-page` is one timetable, and it stays one timetable at every
 * setting: the tick lists count them, "3 sınıf = 3 sayfa" counts them, and
 * renaming what a page IS would have quietly changed what all of that means.
 * At per = 1 the two boxes are the same size and nothing about the sheet moved.
 */
function sheets(
  plans: React.ReactElement[],
  per: number,
  head: { plan: string; date: string | null; of: number },
): React.ReactElement[] {
  const out: React.ReactElement[] = [];
  for (let i = 0; i < plans.length; i += per) {
    const slice = plans.slice(i, i + per);
    out.push(
      <div className="print-sheet" key={`s${i}`}>
        <PaperHead {...head} n={i / per + 1} />
        {slice}
      </div>,
    );
  }
  return out;
}

/**
 * How many timetables the tab draws before it answers, and how many more each
 * frame after that. Every page at once was some 6,200 nodes in one task on
 * the father's week: a click on Çıktı froze for a fifth of a second on the
 * weak machine before anything moved. The first sheets are what is on screen;
 * the rest arrive behind them, a frame at a time.
 */
const FIRST_PAGES = 4;
const MORE_PAGES = 6;

/**
 * How many pages are drawn, growing to all of them after the first frame.
 * Printing never waits on it: `all()` draws the rest at once, and the print
 * button and the browser's own Ctrl+P (`beforeprint`) both call it first, so
 * paper always gets every page.
 */
function useGrowingCount(total: number): { drawn: number; all: () => void } {
  const [drawn, setDrawn] = useState(FIRST_PAGES);
  useEffect(() => {
    if (drawn >= total) return undefined;
    const frame = requestAnimationFrame(() =>
      startTransition(() => setDrawn((n) => n + MORE_PAGES)),
    );
    return () => cancelAnimationFrame(frame);
  }, [drawn, total]);
  const all = useMemo(
    () => () => {
      flushSync(() => setDrawn(Number.POSITIVE_INFINITY));
    },
    [],
  );
  useEffect(() => {
    window.addEventListener('beforeprint', all);
    return () => window.removeEventListener('beforeprint', all);
  }, [all]);
  return { drawn, all };
}

export default function Print({
  state,
  excluded,
  setExcluded,
  scope,
  colored,
  setColored,
  options,
  setOptions,
}: Props) {
  const t = useT();
  const ix = useMemo(() => buildIndex(state), [state]);
  // Where each placed block BEGINS and how wide it is — the same map the
  // screen grid reads, so paper and screen cut a run of hours in the same
  // places. Computed once for the whole print job rather than per sheet.
  const spans = useMemo(() => blockSpans(state), [state]);

  // Read once per mount, on purpose: the sheet says when it was printed, and
  // the honest answer is "about now". Recomputing it per page would put five
  // different minutes on five sheets that came out of the same job.
  const stamped = useMemo(() => printStamp(new Date()), []);
  const plan = useMemo(activePlanName, []);

  // The header of lesson numbers and bell times, the same on every page.
  const head = useMemo(() => sheetHead(state, options), [state, options]);

  // How much of the timetable the chosen pages actually carry. A page with
  // nothing on it prints just as willingly as a full one.
  //
  // Both sets are built in ONE pass over the placements: asking "does this
  // teacher have anything" per teacher would walk 1800 placements 25 times.
  //
  // Above the empty-screen return, like every hook here: lessons coming back
  // while the tab stays open (Ctrl+Z, "Dosyadan aç") must not change the hook
  // count.
  //
  // A question-solving hour fills a teacher's page (B8) but never a class's (B9).
  const { busyClasses, busyTeachers } = useMemo(() => {
    const classes = new Set<string>();
    const teachers = new Set<string>();
    for (const [key, lessonId] of Object.entries(activePlacements(state))) {
      const parts = parseKey(key);
      if (parts !== null) classes.add(parts.id);
      const lesson = ix.lessonById.get(lessonId);
      if (lesson !== undefined) teachers.add(lesson.teacherId);
    }
    for (const key of Object.keys(activeStudy(state))) {
      const parts = parseKey(key);
      if (parts !== null) teachers.add(parts.id);
    }
    return { busyClasses: classes, busyTeachers: teachers };
  }, [state, ix]);

  const { drawn, all } = useGrowingCount(state.classes.length + state.teachers.length);

  const classPages = scope !== 'teachers';
  const teacherPages = scope !== 'classes';

  const chosenClasses = classPages ? state.classes.filter((x) => !excluded.classes.has(x.id)) : [];
  const chosenTeachers = teacherPages
    ? state.teachers.filter((x) => !excluded.teachers.has(x.id))
    : [];
  const pageCount = chosenClasses.length + chosenTeachers.length;

  // The saved PDF's name: the one person when one page is chosen, else the plan.
  const only = pageCount === 1 ? (chosenClasses[0]?.name ?? chosenTeachers[0]?.name) : undefined;
  usePrintTitle(paperName(only ?? plan, new Date()));

  if (state.lessons.length === 0) {
    return (
      <>
        <div className="empty-screen">
          {/* The screen's heading, for a reader who moves by headings. */}
          <h2 className="visually-hidden">{t('Yazdır ve gönder')}</h2>
          <strong>{t('Yazdırılacak program yok.')}</strong>
          <T k="Önce dersleri girip **Program** sekmesinde programı yapın." />
          <NextStep state={state} />
        </div>
      </>
    );
  }

  // The pages drawn so far (see `useGrowingCount`): classes first, as before.
  const drawnClasses = chosenClasses.slice(0, drawn);
  const drawnTeachers = chosenTeachers.slice(0, Math.max(0, drawn - drawnClasses.length));

  const placedHours = Object.keys(activePlacements(state)).length;

  const emptyPages =
    chosenClasses.filter((c) => !busyClasses.has(c.id)).length +
    chosenTeachers.filter((t) => !busyTeachers.has(t.id)).length;

  function toggle(kind: keyof Excluded, id: string) {
    setExcluded((prev) => {
      const next = new Set(prev[kind]);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ...prev, [kind]: next };
    });
  }

  function setAll(kind: keyof Excluded, on: boolean) {
    const ids = kind === 'classes' ? state.classes : state.teachers;
    setExcluded((prev) => ({ ...prev, [kind]: on ? new Set() : new Set(ids.map((x) => x.id)) }));
  }

  /** One tick-list: which classes, or which teachers, go to the printer. */
  function picker(kind: keyof Excluded, title: string) {
    const items =
      kind === 'classes'
        ? state.classes.map((x) => ({ id: x.id, label: x.name, color: x.color }))
        : // The full name since 2026-11-16 (Sadeleşme): "MÇ" says who only to
          // somebody who already knows.
          state.teachers.map((x) => ({
            id: x.id,
            label: `${x.name} (${x.short})`,
            color: x.color,
          }));
    const chosen = items.filter((x) => !excluded[kind].has(x.id)).length;

    return (
      <div className="pick-list">
        <div className="pick-head">
          <b>
            {t('{ne} ({secili}/{toplam})', { ne: t(title), secili: chosen, toplam: items.length })}
          </b>
          <span className="pick-acts">
            <button className="btn" onClick={() => setAll(kind, true)}>
              {t('Hepsini seç')}
            </button>
            <button className="btn" onClick={() => setAll(kind, false)}>
              {t('Hiçbirini seçme')}
            </button>
          </span>
        </div>
        <div className="pick-items">
          {items.map((x) => (
            <label key={x.id} className="pick-item">
              <input
                type="checkbox"
                checked={!excluded[kind].has(x.id)}
                onChange={() => toggle(kind, x.id)}
              />
              <span className="row-dot" style={{ background: paletteColor(x.color) }} />
              <span className="pick-name" title={x.label}>
                {x.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  return (
    // The preview takes the room it needs; the choices stand BESIDE it instead
    // of pushing twenty pages of preview a screen down. When printing, `.cols`
    // collapses to a block and the whole control panel is `.no-print` anyway.
    // `print-cols`: this screen's rail is wider than the other six, because
    // this screen is the one with room to spare beside a fixed-size sheet.
    <div className="cols print-cols">
      <div className="print-area" data-per={options.perSheet} data-size={options.size}>
        {sheets(
          [
            ...drawnClasses.map((group) => (
              <Sheet
                key={group.id}
                sheet={classSheet(state, ix, spans, group, options, t)}
                head={head}
                colored={colored}
              />
            )),
            ...drawnTeachers.map((teacher) => (
              <Sheet
                key={teacher.id}
                sheet={teacherSheet(state, ix, spans, teacher, options, t)}
                head={head}
                colored={colored}
              />
            )),
          ],
          options.perSheet,
          {
            plan,
            date: options.stamp ? stamped : null,
            of: Math.ceil(pageCount / options.perSheet),
          },
        )}
      </div>

      <aside>
        <div className="panel no-print">
          {/* No "Arka plan grafikleri" advice any more: `print-color-adjust:
              exact` prints the colours with that box off too (measured in
              Chromium, 2026-11-16, e2e/yazdir.spec.ts). */}
          <h2>{t('Yazdır')}</h2>
          {/* "Ne basılsın" moved to the tool strip and "Renkli bas" to the
              Sayfa düzeni panel; the
              button stayed, because the page COUNT comes from the tick lists
              right below it. */}
          <div className="form-row">
            <button
              className="btn primary"
              disabled={pageCount === 0}
              onClick={() => {
                // The one Başlarken step the plan cannot show (Checklist.tsx).
                markPrinted();
                all();
                window.print();
              }}
            >
              {/* Sheets, not timetables: at 4-up, twenty classes are five
                  pieces of paper, and the number beside the button is the
                  number the printer will produce. */}
              {t('Yazdır ({n} kâğıt)', { n: Math.ceil(pageCount / options.perSheet) })}
            </button>
          </div>
          {/* Before the print window, where it is read: Chromium's own
              word for its destination. */}
          <p className="hint">{t('Bir öğretmenin PDF’i: öğretmenin sayfasında PDF kaydet.')}</p>

          {/* Tick lists, not a second dropdown: "print 510 and 511 only" is a
              normal request and used to mean printing all 45 pages and throwing
              43 away. */}
          <div className="form-row pickers">
            {classPages && picker('classes', 'Sınıflar')}
            {teacherPages && picker('teachers', 'Öğretmenler')}
          </div>

          {pageCount === 0 && (
            <div className="warn-box">{t('Hiçbir sayfa seçili değil, basılacak bir şey yok.')}</div>
          )}
        </div>

        {/* HOW THE SHEET IS LAID OUT — two questions, and they are not the
            same question as "what is on it", so they are not in the same
            panel. This one changes the geometry of the paper; the one below
            changes what is written on it.

            Two knobs and not one, on purpose (2026-08-26): the count picks a
            base scale so four timetables can fit an A4 at all, and the size is
            the reader's own adjustment on top of it. One knob would have had
            no room for "biraz daha büyük olsun". */}
        <div className="panel no-print">
          <HelpHead topic="Sayfa düzeni">
            <p>{t('Bir A4 kâğıda kaç program bassın, ve kâğıttaki yazı ne kadar büyük olsun.')}</p>
          </HelpHead>

          <h3>{t('Bir kâğıda kaç program')}</h3>
          <div className="form-row">
            {PER_SHEET_LABELS.map((x) => (
              <button
                key={x.value}
                className="btn"
                aria-pressed={options.perSheet === x.value}
                title={t(x.hint)}
                onClick={() => setOptions({ ...options, perSheet: x.value })}
              >
                {x.label}
              </button>
            ))}
          </div>
          {/* The sheet count is on the Yazdır button and only there: one
              count per screen (Sadeleşme, 2026-11-16). */}
          <p className="hint">
            {t(PER_SHEET_LABELS.find((x) => x.value === options.perSheet)?.hint ?? '')}
          </p>

          <h3>{t('Kâğıttaki yazı')}</h3>
          <div className="form-row">
            {PRINT_SIZE_LABELS.map((x) => (
              <button
                key={x.value}
                className="btn"
                aria-pressed={options.size === x.value}
                onClick={() => setOptions({ ...options, size: x.value })}
              >
                {t(x.label)}
              </button>
            ))}
          </div>

          {/* Colour on paper is chosen once, next to the other paper choices
              (it used to be the strip's only Daha fazla item). */}
          <label className="pick-item">
            <input type="checkbox" checked={colored} onChange={() => setColored(!colored)} />
            <span>{t('Renkli bas')}</span>
          </label>
        </div>

        {/* Which of the things on a sheet are wanted on THIS school's sheets.
            In the panel rather than the tool strip: five more icon+word
            buttons do not fit a strip that is already measured for spill at
            150%, and this is a term-long decision, not a per-glance one. */}
        <div className="panel no-print">
          <HelpHead topic="Sayfada ne olsun">
            <p>{t('İşareti kaldırılan şey kâğıda basılmaz.')}</p>
          </HelpHead>
          <div className="form-col">
            {PRINT_OPTION_LABELS.map((x) => (
              <label key={x.id} className="pick-item">
                <input
                  type="checkbox"
                  checked={options[x.id]}
                  onChange={() => setOptions({ ...options, [x.id]: !options[x.id] })}
                />
                <span>
                  {t(x.label)} <span className="muted-inline">· {t(x.hint)}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* After the sheet's look is chosen: the other way a teacher's page leaves
            this screen. Every teacher, whatever the tick lists say: sending
            one teacher's week is not a print job. */}
        <MailPanel state={state} ix={ix} spans={spans} colored={colored} />

        {/* What the printer is about to produce, in the numbers that matter at
            the printer: how many sheets, and whether any of them is going to
            come out with holes in it. An empty timetable printed for a parents'
            evening is the mistake this catches. */}
        <div className="panel no-print">
          <h2>{t('Çıktı özeti')}</h2>
          <table className="stat">
            <tbody>
              <tr>
                <td>{t('Program')}</td>
                <td className="num">{pageCount}</td>
              </tr>
              <tr>
                <td>{t('Kâğıt')}</td>
                <td className="num">{Math.ceil(pageCount / options.perSheet)}</td>
              </tr>
              <tr>
                <td>{t('Sayfa')}</td>
                <td className="num">{t('A4 yatay')}</td>
              </tr>
              <tr>
                <td>{t('Renk')}</td>
                <td className="num">{colored ? t('Renkli') : t('Siyah-beyaz')}</td>
              </tr>
              <tr>
                <td>{t('Yerleşmiş saat')}</td>
                <td className="num">{placedHours}</td>
              </tr>
            </tbody>
          </table>
          {emptyPages > 0 && (
            <div className="warn-box">
              {/* Two whole sentences: Turkish inflects the noun ("o
                  öğretmenlerin"), and a dictionary cannot add a case ending to
                  a word it has just translated. */}
              {scope === 'teachers' ? (
                <T
                  k="Seçilen sayfaların **{n}** tanesi tamamen boş. O öğretmenlerin programı henüz dizilmemiş. **Program** sekmesinden dizebilirsiniz."
                  vars={{ n: emptyPages }}
                />
              ) : (
                <T
                  k="Seçilen sayfaların **{n}** tanesi tamamen boş. O sınıfların programı henüz dizilmemiş. **Program** sekmesinden dizebilirsiniz."
                  vars={{ n: emptyPages }}
                />
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
