// The two numbers that decide whether somebody's week can even exist, on the
// row that names them.
//
// Load FIRST, open second — the order the reader asks it in ("kaç saat dersi
// var, kaç saati açık"). It was the other way round for two versions and a bare
// "15/15" says nothing about which is which either way, so the pair carries a
// title that spells both out.
//
// TWO visible states, not the three `capacityLevel` knows. `tight` is real and
// stays in the title, but colouring it here would be colour carrying a state on
// its own, and this tool's second design contract says it may not (the setup
// lists spell the same ladder out in WORDS for the same reason). Over capacity
// gets the warning glyph as well as the red, so the state survives without it.
import { capacityLevel } from '../../schedule/feasibility';
import { useT } from '../T';
import type { Translate } from '../T';

interface Props {
  /** Weekly lesson hours asked of this teacher, class or room. */
  load: number;
  /** Cells still open in its week. */
  open: number;
}

export default function LoadCount({ load, open }: Props) {
  const t = useT();
  const level = capacityLevel(open, load);
  return (
    <span
      className="entity-count"
      data-level={level}
      title={loadTitle(t, load, open)}
    >
      {load}/{open}
      {level === 'impossible' && ' ⚠'}
    </span>
  );
}

/** The sentence behind the pair. Exported so a row can put it on its own cell. */
export function loadTitle(t: Translate, load: number, open: number): string {
  const head = t('{yuk} saat ders yüklenmiş, {acik} saat açık.', { yuk: load, acik: open });
  if (load > open) {
    return `${head} ${t('{n} saat fazla, bu program dizilemez.', { n: load - open })}`;
  }
  if (capacityLevel(open, load) === 'tight') return `${head} ${t('Zor olacak.')}`;
  return head;
}
