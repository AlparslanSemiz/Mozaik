import { useT } from './T';

/** A day holds at most sixteen hours (`hourLabels`), so no limit says more. */
export const MAX_LIMIT = 16;

/**
 * One limit box. Empty means "fall back to the wider number", and that number
 * is shown as the placeholder so nobody has to remember what it was.
 *
 * `fallback` is whatever the NEXT layer out actually says: the school's number
 * for a teacher's or a class's box, and the CLASS's for a lesson's — a
 * placeholder that names a number the empty box would not use is a lie.
 */
export default function LimitBox({
  value,
  fallback,
  onSet,
  title,
  label,
}: {
  value: number | null;
  fallback: number;
  onSet: (next: number | null) => void;
  title: string;
  /** The box's name for a screen reader; the title when not given. A title
   *  alone names it for the mouse only (axe `label-title-only`). */
  label?: string;
}) {
  const t = useT();
  return (
    <input
      type="number"
      min={0}
      max={MAX_LIMIT}
      className="num"
      title={title}
      aria-label={label ?? title}
      placeholder={fallback > 0 ? String(fallback) : t('yok')}
      defaultValue={value ?? ''}
      onBlur={(e) => {
        // `max` only stops the arrows: a typed 40 used to land as 40 (TODO
        // TB2). Clamped to a day's hours and a whole number, and the box shows
        // what was kept.
        const text = e.target.value.trim();
        const read = text === '' ? 0 : Math.round(Number(text) || 0);
        const next = read > 0 ? Math.min(MAX_LIMIT, read) : null;
        e.target.value = next === null ? '' : String(next);
        onSet(next);
      }}
    />
  );
}
