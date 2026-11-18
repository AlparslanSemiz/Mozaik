// The person page's Yazdır (Sadeleşme, K5): ONE teacher's or one class's
// sheet, straight to the printer, without going through Çıktı.
//
// Two clicks from the list: the row opens the page, Yazdır opens the
// browser's print window. Çıktı's own tick lists are not touched — a single
// sheet printed from a person is not a decision about the next printout, the
// same reason `Excluded` lives outside `State`.
//
// The sheet is drawn into its own box under <body>, and while it is there the
// root carries `print-one`: on paper that hides everything else
// (styles.css, "print-one"). The pattern is the question sheet's
// (`Suggestions.tsx`, `print-questions`): drawn, printed, taken down again.

import { printStamp } from '../../leaf/app';
import { useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import type { State } from '../../leaf/model';
import { blockSpans, buildIndex } from '../../pure/constraints';
import { classSheet, paperName, sheetHead, teacherSheet } from '../../pure/paper';
import { activePlanName } from '../../platform/storage';
import { markPrinted, readPrintOptions } from '../../platform/prefs';
import { useT } from '../common';
import Sheet, { PaperHead } from './Sheet';
import { usePrintTitle } from './usePrintTitle';

/**
 * Prints the `.print-one-box` drawn beside it, then calls `done` once the
 * print window has closed. The person page's sheet and the İkame listesi.
 */
export function usePrintNow(done: () => void, program = true) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('print-one');
    // The one Başlarken step the plan cannot show (Checklist.tsx): a program,
    // not an İkame listesi.
    if (program) markPrinted();
    window.addEventListener('afterprint', done, { once: true });
    const frame = requestAnimationFrame(() => window.print());
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('afterprint', done);
      root.classList.remove('print-one');
    };
  }, [done, program]);
}

export function PrintOne({
  state,
  kind,
  id,
  colored,
  done,
}: {
  state: State;
  kind: 'teacher' | 'class';
  id: string;
  colored: boolean;
  /** Called once the print window has closed. */
  done: () => void;
}) {
  const t = useT();
  // Read once: the printout is one moment, and Çıktı writes every change of
  // these through to the same store (`writePrintOptions`).
  const options = useMemo(readPrintOptions, []);
  const sheet = useMemo(() => {
    const ix = buildIndex(state);
    const spans = blockSpans(state);
    if (kind === 'teacher') {
      const teacher = ix.teacherById.get(id);
      return teacher === undefined ? null : teacherSheet(state, ix, spans, teacher, options, t);
    }
    const group = ix.classById.get(id);
    return group === undefined ? null : classSheet(state, ix, spans, group, options, t);
  }, [state, kind, id, options, t]);
  const who = kind === 'teacher' ? state.teachers : state.classes;
  // Before the effect below: its `window.print()` fires `beforeprint`.
  usePrintTitle(paperName(who.find((x) => x.id === id)?.name ?? '', new Date()));

  usePrintNow(done);

  if (sheet === null) return null;
  return createPortal(
    <div className="print-one-box" aria-hidden="true">
      <div className="print-area" data-per={1} data-size={options.size}>
        <div className="print-sheet">
          <PaperHead
            plan={activePlanName()}
            date={options.stamp ? printStamp(new Date()) : null}
            n={1}
            of={1}
          />
          <Sheet sheet={sheet} head={sheetHead(state, options)} colored={colored} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
