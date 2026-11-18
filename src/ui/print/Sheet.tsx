// One printed timetable, drawn from its model (`pure/paper`): the title, the
// header of lesson numbers, a row per day, and the stamp. It decides nothing
// about what the sheet says; `Print` chooses which sheets there are.

import { paletteColor } from '../../leaf/model';
import type { Sheet as SheetModel, SheetHour } from '../../pure/paper';
import { useT } from '../common';

interface Props {
  sheet: SheetModel;
  head: SheetHour[];
  colored: boolean;
}

/**
 * The line along the top of every sheet of paper: the plan on the left, the
 * date (when `Çıktı tarihi` is on) and "Sayfa 2 / 5" on the right. Out of the
 * flow (styles.css, `.p-head`), so it cannot push the plan off the sheet.
 * Numbered here and not by the browser: its header lives in the page margin,
 * and the margin is 0 so that the file path never reaches the paper.
 */
export function PaperHead({
  plan,
  date,
  n,
  of,
}: {
  plan: string;
  date: string | null;
  n: number;
  of: number;
}) {
  const t = useT();
  return (
    <div className="p-head">
      <span>{plan}</span>
      <span>
        {date === null ? '' : `${date} · `}
        {t('Sayfa {n} / {m}', { n, m: of })}
      </span>
    </div>
  );
}

export default function Sheet({ sheet, head, colored }: Props) {
  const t = useT();
  return (
    <div className="print-page">
      <h2>
        {/* Big line: what the sheet is. Small line: whose it is. The two used
            to be one long left-aligned string, which on paper read as a
            caption rather than a title. */}
        <span className="p-title-main">
          {colored && <span className="p-dot" style={{ background: paletteColor(sheet.color) }} />}
          {sheet.title}
        </span>
        {sheet.sub === '' ? null : <span className="p-title-sub">{sheet.sub}</span>}
      </h2>
      <table className="print">
        <thead>
          <tr>
            <th className="p-daycol">{t('Gün')}</th>
            {head.map((hour, s) => (
              <th key={s}>
                {hour.label}
                {hour.clock.map((g, i) => (
                  <span className="p-clock" key={i}>
                    {g.days !== null && <span className="p-clock-days">{g.days} </span>}
                    {g.start}–{g.end}
                  </span>
                ))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sheet.days.map((day, g) => (
            <tr key={g}>
              <th className="p-daycol">{day.label}</th>
              {day.cells.map((cell, i) => (
                <td
                  key={i}
                  colSpan={cell.span > 1 ? cell.span : undefined}
                  className={`${cell.breakAfter ? 'p-break' : ''}${cell.study ? ' p-study' : ''}`.trim()}
                  style={
                    colored && cell.color !== null
                      ? { background: paletteColor(cell.color) }
                      : undefined
                  }
                >
                  {cell.top !== null && (
                    <>
                      <span className="p-top">{cell.top}</span>
                      {cell.study && <span className="p-top p-short">{cell.study}</span>}
                      {cell.bottom !== null && <span className="p-bottom">{cell.bottom}</span>}
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {/* Last child of the page box, so `justify-content: safe center` centres
          the plan WITH it rather than around it. */}
      {sheet.legend.length > 0 && <div className="p-legend">{sheet.legend.join(' · ')}</div>}
    </div>
  );
}
