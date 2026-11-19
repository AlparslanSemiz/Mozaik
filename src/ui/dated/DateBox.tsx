// A date box that writes only a FINISHED date (review 3, finding 1, pitfall
// 223). Chromium, and so WebView2, fires `input` for every typed segment: a
// "25" typed into the day is first the 2nd, and a box that wrote each value
// ended an absence on the 2nd and dropped the covers after it. And a box that
// skipped the value snapped back to the saved one, forgetting the digit.
//
// So a typed value is a draft, shown but not written, until Enter or the box
// is left. So is a value the open calendar sends (review 4, finding 1): in
// Chromium every arrow inside it is an `input` with no key on the page, and
// 18 → 17 → 16 wrote both and dropped the row under the calendar. While the
// box matches `:open` its values are drafts; once it no longer does (a day
// chosen with Enter or the mouse, or Esc, which has already put the old value
// back) the box's value is written, once. A value that comes with no key and
// no calendar open (a paste from a script) is written at once. Escape drops
// the draft, and while there is one the box carries `data-draft` (the
// dialog's Esc then waits).

import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react';

/** The calendar is open. A browser that does not know `:open` throws: no calendar. */
function pickerOpen(box: HTMLInputElement): boolean {
  try {
    return box.matches(':open');
  } catch {
    return false;
  }
}

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> & {
  value: string;
  /** The finished date; `''` never comes. */
  onCommit: (value: string) => void;
};

export function DateBox({ value, onCommit, onKeyDown, onBlur, ...rest }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  /** The draft as the last event left it: Enter and blur read it before React draws. */
  const pending = useRef<string | null>(null);
  /**
   * A key went down in this task: the value its `input` brings is being typed.
   * Not "held until keyup": a keyup can go elsewhere (Cmd on a Mac, a
   * calendar opened from the keyboard), and the picked date stayed a draft.
   * Nor is the timer prompt: while Chromium's calendar is open the page's
   * tasks wait, so the flag of the key that opened it outlives the key.
   */
  const typing = useRef(false);
  const commit = () => {
    const v = pending.current;
    pending.current = null;
    setDraft(null);
    if (v !== null && v !== '' && v !== value) onCommit(v);
  };
  /** `commit` as the last render made it: the calendar closes frames later. */
  const latest = useRef(commit);
  useEffect(() => {
    latest.current = commit;
  });
  /** The calendar sent a value: no event says it closed, so each frame looks. */
  const watching = useRef(false);
  const box = useRef<HTMLInputElement>(null);
  const awaitClose = () => {
    if (watching.current) return;
    watching.current = true;
    const look = () => {
      const el = box.current;
      if (el !== null && pickerOpen(el)) {
        requestAnimationFrame(look);
        return;
      }
      watching.current = false;
      if (el === null || pending.current === null) return;
      pending.current = el.value;
      latest.current();
    };
    requestAnimationFrame(look);
  };
  return (
    <input
      {...rest}
      ref={box}
      type="date"
      value={draft ?? value}
      data-draft={draft !== null ? '' : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit();
        else if (e.key === 'Escape') {
          pending.current = null;
          setDraft(null);
        } else {
          typing.current = true;
          window.setTimeout(() => (typing.current = false), 0);
        }
        onKeyDown?.(e);
      }}
      onChange={(e) => {
        pending.current = e.target.value;
        // The calendar first: the key that opened it (Alt+↓) can stay
        // "typing" while it is open, its task waits, and its Enter then wrote
        // nothing until the box was left.
        if (pickerOpen(e.target)) {
          setDraft(e.target.value);
          awaitClose();
        } else if (typing.current) setDraft(e.target.value);
        else commit();
      }}
      onBlur={(e) => {
        // A key from before leaving is not typing the next value (a stale
        // flag kept a one-click date as a draft nobody wrote).
        typing.current = false;
        commit();
        onBlur?.(e);
      }}
    />
  );
}
