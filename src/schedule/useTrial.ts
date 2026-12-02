// "What if I did that?" — runs the solver on a CHANGED copy of the timetable
// and reports the number, without touching anything.
//
// The twin of useSolver.ts, and the difference is the whole point: this one
// never calls `change()`. A suggestion says how many cells it opens, which is
// a true statement and not the one the reader wants; the question they are
// actually asking is "does the week close". Only the solver answers that, so
// the button that asks it has to be able to ask without committing.
//
// The budget is deliberately SHORTER than a real run and the screen says so.
// A trial that took the full thirty seconds per suggestion would be a worse
// way to spend the afternoon than trying the change by hand.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSolver } from './solver';
import type { Solver } from './solver';
import { applyRemedy } from './remedies';
import type { RemedyChange } from './remedies';
import type { State } from '../types';

const SLICE_MS = 10;

/** Short on purpose: this is an estimate, and it is labelled as one. */
export const TRIAL_BUDGET_MS = 10_000;

export interface TrialOutcome {
  /** Which suggestion this answers, so a stale result cannot be shown. */
  key: string;
  /** Blocks on the grid before the change. */
  before: number;
  /** Blocks on the grid after the change, within the trial budget. */
  after: number;
}

export interface TrialRun {
  /** The suggestion being tried right now, if any. */
  busyKey: string | null;
  outcome: TrialOutcome | null;
  run: (key: string, from: State, change: RemedyChange) => void;
  clear: () => void;
}

export function useTrial(): TrialRun {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<TrialOutcome | null>(null);

  const solver = useRef<Solver | null>(null);
  const pending = useRef<{ key: string; before: number } | null>(null);

  useEffect(() => {
    if (busyKey === null) return;
    let frame = 0;

    const tick = () => {
      const active = solver.current;
      const asked = pending.current;
      if (active === null || asked === null) return;

      const done = active.step(SLICE_MS);
      if (done === null) {
        frame = requestAnimationFrame(tick);
        return;
      }
      solver.current = null;
      pending.current = null;
      setBusyKey(null);
      setOutcome({ key: asked.key, before: asked.before, after: done.placedBlocks });
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [busyKey]);

  const run = useCallback((key: string, from: State, change: RemedyChange) => {
    // ONE run, and it keeps what is already down. Two alternatives were
    // considered and both were worse:
    //
    //   - a fresh `keepPlaced: false` search for the trial would be compared
    //     against a grid built by the real 30-second run, so a 10-second
    //     trial would come back lower and a suggestion that HELPS would read
    //     as one that hurt;
    //   - measuring the baseline with a second `solve()` call is honest but
    //     synchronous, and ten seconds of frozen window is not a preview.
    //
    // Starting from the grid on screen answers exactly the question being
    // asked — "if I change this and press the button again, do the leftover
    // cards get in" — and repair can never hand back fewer hours than it was
    // given, so the number cannot drop for a reason the reader did not cause.
    const before = createSolver(from, { keepPlaced: true, budgetMs: 0 }).progress().placedBlocks;

    const after = applyRemedy(from, change);
    solver.current = createSolver(after, { keepPlaced: true, budgetMs: TRIAL_BUDGET_MS });
    pending.current = { key, before };
    setOutcome(null);
    setBusyKey(key);
  }, []);

  const clear = useCallback(() => setOutcome(null), []);

  return useMemo(
    () => ({ busyKey, outcome, run, clear }),
    [busyKey, outcome, run, clear],
  );
}
