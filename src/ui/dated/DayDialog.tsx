// One date over the base week (schema v18): who is not coming, who takes
// their hours ("ikame"). A class away is a trip or an exam. Its one
// primary button prints the İkame listesi. Opened from the Program strip's
// date chip and from a person page's "Bugün yok…".
//
// Every choice is written at once (a typed date once it is finished,
// `DateBox`), as one undo step, and only to the dated layer: the base week,
// the grid and the solver never see it. A date that takes covers with it
// says so, with "Geri al".

import * as Dialog from '@radix-ui/react-dialog';
import { CalendarX, Printer, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { subjectLabel } from '../../leaf/lang';
import type { Id, State } from '../../leaf/model';
import {
  addAway,
  clearWeek,
  coverRows,
  dayName,
  moveAway,
  setAwayEnd,
  setCover,
  studyRows,
  taughtOn,
  weekChanges,
} from '../../pure/dated';
import {
  sheetHead,
  useAnnounce,
  useKeepBefore,
  useReturnFocus,
  useT,
  useToast,
  useUndoIf,
} from '../common';
import { usePrintNow } from '../print';
import { DateBox } from './DateBox';

type Change = (apply: (d: State) => State, label?: string) => void;

/** The İkame listesi on paper: one table, nothing else on the page. */
function Paper({ title, rows, done }: { title: string; rows: string[][]; done: () => void }) {
  usePrintNow(done, false);
  return createPortal(
    <div className="print-one-box" aria-hidden="true">
      <h1>{title}</h1>
      <table className="list">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (i === 0 ? <th key={j}>{c}</th> : <td key={j}>{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>,
    document.body,
  );
}

export function DayDialog({
  state,
  change,
  date,
  setDate,
  person,
  ask,
  onClose,
  onShow,
}: {
  state: State;
  change: Change;
  /** The date shown; `null` is closed. */
  date: string | null;
  setDate: (iso: string) => void;
  /** Opened by this person's "Bugün yok…": a new date moves their one-day absence. */
  person?: Id | undefined;
  /**
   * Opened by "Bugün yok…" but nothing written yet: the one button writes the
   * absence, closing the window writes nothing. While it is set the date is
   * today's and the date box is not drawn.
   */
  ask?: { id: Id; run: () => void } | undefined;
  onClose: () => void;
  /** Draws the date's week on the Program grid (the strip's chip only). */
  onShow?: () => void;
}) {
  const t = useT();
  const announce = useAnnounce();
  const notify = useToast();
  const undoIf = useUndoIf();
  const keepBefore = useKeepBefore();
  const returnFocus = useReturnFocus(date !== null);
  /** The date the page shows now: a notice's Geri al outlives it. */
  const shown = useRef(date);
  useEffect(() => {
    shown.current = date;
  });
  const askButton = useRef<HTMLButtonElement>(null);
  /** Whose row takes the focus once the absence is written and the button is gone. */
  const [focusRow, setFocusRow] = useState<Id | null>(null);
  /** A removed row's button is gone: the keyboard goes to the next row, or to the heading when none is left. */
  const awayHead = useRef<HTMLHeadingElement>(null);
  const [focusHead, setFocusHead] = useState(false);
  /** A row left the page under the keyboard: the next row's id, or '' for the heading. */
  const [rescue, setRescue] = useState<Id | null>(null);
  const [printing, setPrinting] = useState(false);
  const donePrinting = useCallback(() => setPrinting(false), []);
  const iso = date ?? '';
  const nameOf = (id: Id | null | undefined) =>
    state.teachers.find((x) => x.id === id)?.name ?? state.classes.find((x) => x.id === id)?.name;
  const rows = date === null ? [] : coverRows(state, iso);
  const taught = date === null ? [] : taughtOn(state, iso);
  // An away teacher's question-solving hour: its own row, needing no cover (plan B, "İkame ile ilişkisi").
  const study = date === null ? [] : studyRows(state, iso);
  const away = state.dated.absent.flatMap((a, i) =>
    a.from <= iso && iso <= a.to ? [{ ...a, i }] : [],
  );
  const title = dayName(iso);
  useEffect(() => {
    if (focusRow === null) return;
    const input = document.querySelector<HTMLElement>(`[data-away="${CSS.escape(focusRow)}"]`);
    if (input === null) return;
    input.focus();
    setFocusRow(null);
  }, [focusRow, away.length]);
  useEffect(() => {
    if (!focusHead) return;
    awayHead.current?.focus();
    setFocusHead(false);
  }, [focusHead, away.length]);
  useEffect(() => {
    if (rescue === null) return;
    setRescue(null);
    const at = document.activeElement;
    // Lost: on <body>, or on the dialog itself (Radix catches a removed focus there).
    const lost = at === null || at === document.body || at.getAttribute('role') === 'dialog';
    if (!lost) return;
    if (rescue === '') awayHead.current?.focus();
    else document.querySelector<HTMLElement>(`[data-away="${CSS.escape(rescue)}"]`)?.focus();
  }, [rescue]);
  const room = (classId: Id) => {
    const roomId = state.classes.find((c) => c.id === classId)?.roomId;
    return state.rooms.find((r) => r.id === roomId)?.name ?? '';
  };
  const hourOf = (h: number) => state.settings.hours[h] ?? '';
  const moveTo = (h: number) => t('{n}. saate', { n: hourOf(h) });
  /** The table's rows in hour order: a cover row, or (`r` undefined) a question-solving hour. */
  const lines = [
    ...rows.map((r) => ({ hour: r.hour, r, who: r.teacherId })),
    ...study.map((x) => ({ hour: x.hour, r: undefined, who: x.teacherId })),
  ].sort((a, b) => a.hour - b.hour);
  const paper = [
    [t('Saat'), t('Sınıf'), t('Öğretmen'), t('Yerine'), t('Derslik')],
    ...lines.map(({ hour, r, who }) =>
      r === undefined
        ? [hourOf(hour), t('Soru çözüm saati'), nameOf(who) ?? '', t('İkame gerekmez'), '']
        : [
            hourOf(hour),
            nameOf(r.classId) ?? '',
            nameOf(who) ?? '',
            r.to !== undefined
              ? moveTo(r.to)
              : r.cover === null
                ? t('Boş geçsin')
                : (nameOf(r.cover) ?? ''),
            room(r.classId),
          ],
    ),
  ];

  /**
   * A changed date, as one undo step. When it takes covers with it, counted
   * first on the state on screen, that is said with the way back: a shorter
   * absence used to drop them without a word (review 3, finding 1). `back`
   * runs when that way back is taken: a moved absence takes the page with it
   * (review 4, finding 2).
   */
  const write = (apply: (d: State) => State, say: (n: number) => string, back?: () => void) => {
    const next = apply(state);
    if (next === state) return;
    const n = state.dated.covers.length - next.dated.covers.length;
    const said = n > 0 ? say(n) : '';
    if (said !== '') keepBefore(state, said);
    change((d) => (d === state ? next : apply(d)));
    if (said !== '')
      notify(said, 'info', {
        label: t('Geri al'),
        run: () => {
          const undone = undoIf(next);
          if (undone) back?.();
          return undone;
        },
        expected: next,
      });
  };

  return (
    <Dialog.Root open={date !== null} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dlg-overlay" />
        <Dialog.Content
          className="sheet dated"
          aria-describedby={undefined}
          // Asked from "Bugün yok…": the one button is what the window is for,
          // so the keyboard lands on it, and it names the person.
          onOpenAutoFocus={(e) => {
            if (ask === undefined) return;
            e.preventDefault();
            askButton.current?.focus();
          }}
          onCloseAutoFocus={returnFocus}
          // Esc in a date box with a typed draft takes the draft back only.
          // A notice's "Geri al" pressed with the mouse is no click outside:
          // the page stays open and shows the date as it came back. By the
          // notice, not the region: the pressed notice may already be off it.
          onInteractOutside={(e) => {
            if (e.target instanceof Element && e.target.closest('.toast') !== null)
              e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (document.activeElement?.hasAttribute('data-draft') === true) e.preventDefault();
          }}
        >
          <div className="sheet-head" ref={sheetHead}>
            <div className="sheet-id">
              <Dialog.Title className="sheet-title">{title}</Dialog.Title>
              <span className="sheet-kind">{t('İkame listesi')}</span>
            </div>
            <div className="sheet-actions">
              {/* TODO(gönder, aşama 4): the send work's button goes here, beside
                  Yazdır, sending `paper` (the same rows) by WhatsApp or e-mail. */}
              <button
                className="btn primary"
                disabled={lines.length === 0}
                onClick={() => setPrinting(true)}
              >
                <Printer size={16} strokeWidth={2} aria-hidden="true" />
                {t('Yazdır')}
              </button>
            </div>
            <Dialog.Close className="btn icon" aria-label={t('Kapat')}>
              <X size={18} strokeWidth={2.2} />
            </Dialog.Close>
          </div>

          {ask !== undefined && (
            <div className="form-row">
              <button
                ref={askButton}
                className="btn primary"
                onClick={() => {
                  const { id, run } = ask;
                  const ad = nameOf(id) ?? '';
                  run();
                  announce(t('{ad} bugün yok olarak işaretlendi.', { ad }));
                  setFocusRow(id);
                }}
              >
                <CalendarX size={16} strokeWidth={2} aria-hidden="true" />
                {t('{ad} bugün yok olarak işaretle', { ad: nameOf(ask.id) ?? '' })}
              </button>
            </div>
          )}
          <div className="form-row" hidden={ask !== undefined}>
            <label>
              {t('Tarih')}{' '}
              <DateBox
                value={iso}
                required
                onCommit={(next) => {
                  // A year still being typed is no date yet (Firefox writes it at once).
                  if (next < '2000') return;
                  if (person !== undefined)
                    write(
                      (d) => moveAway(d, person, iso, next),
                      (n) =>
                        t('{ad} artık {gun} günü yok; {n} ikame kalktı.', {
                          ad: nameOf(person) ?? '',
                          gun: dayName(next),
                          n,
                        }),
                      // Only while the page still shows the new date: closed, or
                      // on another one, it is not opened again.
                      () => {
                        if (shown.current === next) setDate(iso);
                      },
                    );
                  setDate(next);
                }}
              />
            </label>
          </div>

          <h3 className="sheet-h" ref={awayHead} tabIndex={-1}>
            {t('Yok olanlar')}
          </h3>
          <div>
            {away.map((a, at) => (
              <div key={a.i} className="form-row">
                <span>{nameOf(a.id)}</span>
                <label>
                  {t('Son gün')}{' '}
                  <DateBox
                    aria-label={`${t('Son gün')}: ${nameOf(a.id) ?? ''}`}
                    value={a.to}
                    min={a.from}
                    data-away={a.id}
                    required
                    onCommit={(end) => {
                      // Not written at all: `setAwayEnd` clamps an earlier day
                      // to the first one (audit 4, finding 16). The picker's
                      // `min` keeps the earlier days out of reach.
                      if (end < a.from) return;
                      write(
                        (d) => setAwayEnd(d, a.i, end),
                        (n) =>
                          t('{ad} için son gün {gun}; {n} ikame kalktı.', {
                            ad: nameOf(a.id) ?? '',
                            gun: dayName(end),
                            n,
                          }),
                      );
                      // The row leaves this date: if the keyboard went with it,
                      // it goes to the next one (not when it moved on itself).
                      if (end < iso) setRescue(away[at + 1]?.id ?? '');
                    }}
                  />
                </label>
                <button
                  className="btn"
                  aria-label={`${t('Sil')}: ${nameOf(a.id)}`}
                  onClick={() => {
                    const after = away[at + 1];
                    // The covers go with the absence: said, with the way back,
                    // like a shorter "Son gün" (it was Ctrl+Z only).
                    write(
                      (d) => setAwayEnd(d, a.i, null),
                      (n) =>
                        t('{ad} için yokluk silindi; {n} ikame kalktı.', {
                          ad: nameOf(a.id) ?? '',
                          n,
                        }),
                    );
                    if (after !== undefined) setFocusRow(after.id);
                    else setFocusHead(true);
                  }}
                >
                  {t('Sil')}
                </button>
              </div>
            ))}
          </div>
          <select
            aria-label={t('Yok olan ekle…')}
            value=""
            onChange={(e) => {
              const id = e.target.value;
              if (id === '') return;
              change((d) => addAway(d, id, iso));
              // The new row's "Son gün", as the button that adds one lands.
              setFocusRow(id);
            }}
          >
            <option value="">{t('Yok olan ekle…')}</option>
            {[...state.teachers, ...state.classes]
              .filter((p) => !away.some((a) => a.id === p.id))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </select>

          {lines.length === 0 ? (
            <p className="hint">
              {person !== undefined &&
              away.some((a) => a.id === person) &&
              !taught.some((x) => x.teacherId === person)
                ? state.classes.some((c) => c.id === person)
                  ? t('{ad} sınıfı bu gün yok; o günün dersleri yapılmayacak.', {
                      ad: nameOf(person) ?? '',
                    })
                  : t('{ad} için bu gün ders yok, değişecek ders yok.', {
                      ad: nameOf(person) ?? '',
                    })
                : t('Bu gün değişen ders yok.')}
            </p>
          ) : (
            <table className="list">
              <thead>
                <tr>
                  {paper[0]!.slice(0, 4).map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lines.map(({ r, hour, who }, i) =>
                  r === undefined ? (
                    <tr key={`s|${hour}|${who}`}>
                      {paper[i + 1]!.slice(0, 4).map((c, j) => (
                        <td key={j}>{c}</td>
                      ))}
                    </tr>
                  ) : (
                    <tr key={`${r.hour}|${r.classId}`}>
                      {paper[i + 1]!.slice(0, 3).map((c, j) => (
                        <td key={j}>{c}</td>
                      ))}
                      <td>
                        <select
                          aria-label={`${t('Yerine')}: ${state.settings.hours[r.hour]} · ${nameOf(r.classId)}`}
                          value={
                            r.to !== undefined
                              ? `>${r.to}`
                              : r.cover === undefined
                                ? ''
                                : (r.cover ?? '-')
                          }
                          onChange={(e) => {
                            const v = e.target.value;
                            change((d) =>
                              v[0] === '>'
                                ? setCover(d, iso, r.classId, r.hour, null, Number(v.slice(1)))
                                : setCover(
                                    d,
                                    iso,
                                    r.classId,
                                    r.hour,
                                    v === '' ? undefined : v === '-' ? null : v,
                                  ),
                            );
                          }}
                        >
                          <option value="">{t('Seçilmedi')}</option>
                          <option value="-">{t('Boş geçsin')}</option>
                          {r.options.map((o) => (
                            <option key={o.id} value={o.id}>
                              {[
                                nameOf(o.id),
                                subjectLabel(o.subject),
                                o.week > 0 ? t('bu hafta {n}', { n: o.week }) : '',
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </option>
                          ))}
                          {r.hours.map((h) => (
                            <option key={h} value={`>${h}`}>
                              {moveTo(h)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          )}

          {/* Any other lesson of the date: it becomes a row, first as "boş
              geçsin", then a substitute or another hour can be chosen. */}
          <select
            aria-label={t('Bir dersi değiştir…')}
            value=""
            onChange={(e) => {
              const x = taught[Number(e.target.value)];
              if (x !== undefined) change((d) => setCover(d, iso, x.classId, x.hour, null));
            }}
          >
            <option value="">{t('Bir dersi değiştir…')}</option>
            {taught.map((x, i) =>
              rows.some((r) => r.classId === x.classId && r.hour === x.hour) ? null : (
                <option key={i} value={i}>
                  {hourOf(x.hour)} · {nameOf(x.classId)} · {nameOf(x.teacherId)}
                </option>
              ),
            )}
          </select>

          {date !== null && weekChanges(state, iso) > 0 && (
            <div className="sheet-foot form-row">
              {onShow !== undefined && (
                <button className="btn" onClick={onShow}>
                  {t('Programda göster')}
                </button>
              )}
              <button className="btn" onClick={() => change((d) => clearWeek(d, iso))}>
                {t('Bu haftanın değişikliklerini sil')}
              </button>
            </div>
          )}
          {printing && (
            <Paper title={`${t('İkame listesi')} · ${title}`} rows={paper} done={donePrinting} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
