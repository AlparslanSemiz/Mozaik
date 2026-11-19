// A date box that writes only a FINISHED date (review 3, finding 1, pitfall
// 223). Chromium, and so WebView2, fires `input` for every typed segment: a
// "25" typed into the day is first the 2nd, and a box that wrote each value
// ended an absence on the 2nd and dropped the covers after it. And a box that
// skipped the value snapped back to the saved one, forgetting the digit.
//
// So a typed value is a draft, shown but not written, until Enter or the box
// is left. A value that comes with no key down (the calendar picker, a paste
// from a script) is written at once. Escape drops the draft, and while there
// is one the box carries `data-draft` (the dialog's Esc then waits).

import { useRef, useState, type InputHTMLAttributes } from 'react';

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
   */
  const typing = useRef(false);
  const commit = () => {
    const v = pending.current;
    pending.current = null;
    setDraft(null);
    if (v !== null && v !== '' && v !== value) onCommit(v);
  };
  return (
    <input
      {...rest}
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
        if (typing.current) setDraft(e.target.value);
        else commit();
      }}
      onBlur={(e) => {
        commit();
        onBlur?.(e);
      }}
    />
  );
}
