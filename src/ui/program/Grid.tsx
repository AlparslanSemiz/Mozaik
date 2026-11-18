// The main grid: row = teacher (or class), column = 7 days x 12 hours.
//
// There are ~2100 cells. Every ROW is memoised separately: one placement
// redraws 1-2 rows, not the whole table. During a drag nothing re-renders at
// all (see drag.ts).

import { dayLabel } from '../../leaf/lang';
import type { Settings } from '../../leaf/model';
import {
  attachGridChrome,
  attachGridFit,
  attachGridKeys,
  startLongPress,
} from '../../platform/dom';
import { dayPeriods } from '../../pure/entities';
import type { GridRow, MenuTarget } from '../../pure/program';
import { useT } from '../common';
import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import type React from 'react';
import { Row } from './GridRow';
import * as ContextMenu from '@radix-ui/react-context-menu';

/** What a right-click was about; its shape lives with the menu's reading (`describeMenu`). */
export type GridMenuTarget = MenuTarget;

interface Props {
  settings: Settings;
  rows: GridRow[];
  dayIndices: number[];
  firstColumnTitle: string;
  onCellRemove: (rowId: string, day: number, hour: number) => void;
  onCellMoveStart: (e: React.PointerEvent, rowId: string, day: number, hour: number) => void;
  onCellPin: (rowId: string, day: number, hour: number) => void;
  /** T on a focused card: pick the block up from the keyboard. */
  onCellPick: (rowId: string, day: number, hour: number) => void;
  /**
   * A right click landed on a placed card: which one. Called BEFORE the menu
   * opens, so whatever `menu` draws can be about this block.
   */
  onMenu: (target: GridMenuTarget) => void;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  /**
   * The menu's own content, drawn by the caller. Grid knows where the click
   * landed and nothing about what may be done there — removing a block, editing
   * a lesson and pinning a cell all need `change`, dialogs and the teacher →
   * class translation, none of which belong in a table that draws 2100 cells.
   */
  menu: React.ReactNode;
}

function GridInner({
  settings,
  rows,
  dayIndices,
  firstColumnTitle,
  onCellRemove,
  onCellMoveStart,
  onCellPin,
  onCellPick,
  onMenu,
  menuOpen,
  onMenuOpenChange,
  menu,
}: Props) {
  const t = useT();
  const hourCount = settings.hours.length;
  const dayCount = dayIndices.length;

  // Bell times per day: the long break sits at a different period on weekdays
  // and at the weekend, so each day gets its own clock.
  const clocks = useMemo(
    () =>
      settings.days.map((day) => ({
        periods: dayPeriods(settings.bell, settings.hours, day.longBreakAfter),
        // The break is drawn on the LEFT edge of the period that follows it.
        breakAt: day.longBreakAfter > 0 && day.longBreakAfter < hourCount ? day.longBreakAfter : -1,
      })),
    [settings.days, settings.bell, settings.hours, hourCount],
  );
  const breakAt = useMemo(() => clocks.map((x) => x.breakAt), [clocks]);

  // Attached once to the scroll container, never re-run: the chrome reads the
  // DOM it is pointing at, so it does not care how many times the rows redraw.
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = wrapRef.current;
    if (wrap === null) return undefined;
    const detachChrome = attachGridChrome(wrap);
    const detachKeys = attachGridKeys(wrap);
    return () => {
      detachChrome();
      detachKeys();
    };
  }, []);
  // Before the first layout, not after it: the fit hides the table until its
  // first floor (gridFit.ts), and hiding it after the drawer's layout effect
  // has laid the page out cost a second style pass over the whole grid.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    return wrap === null ? undefined : attachGridFit(wrap);
  }, []);

  // Counts, not widths: the stylesheet derives --cell-w from the box it
  // is in, and the week is not always 6x12 — a seven-day week is 84 columns
  // and a hard-coded 72 in the stylesheet would be wrong the day somebody adds
  // Pazartesi. The design rule bans a MEASUREMENT written in the JSX; these are
  // how many columns there are, which is data the stylesheet cannot know.
  const columns = {
    '--lesson-cols': dayCount * hourCount,
    '--break-cols': dayIndices.filter((day) => (breakAt[day] ?? -1) >= 0).length,
    // One day rule per day, drawn inside that day's first hour (styles.css).
    '--day-cols': dayCount,
  } as React.CSSProperties;

  /**
   * ONE trigger for the whole table, not one per cell.
   *
   * 2100 cells, every row memoised (`Row` above): a trigger per card would put
   * a new element and a new handler into each of them and undo the one thing
   * this file is careful about. The event already says where it landed —
   * `data-row`, `data-day` and `data-hour` are on the <td> because drag.ts
   * needs them — so the menu reads the click the same way the drag does.
   *
   * A right click on anything that is NOT a card opens nothing, headings
   * included since 2026-11-16 (K7): preventDefault
   * here runs before Radix's own handler (it composes ours first and checks
   * `defaultPrevented`), so an empty cell keeps behaving as it always did.
   */
  /**
   * A CLICK on an empty hour of a teacher's row opens a one-item menu (B5,
   * Alp 2026-11-16): "Soru çözüm saati", or "Kaldır" on one that is. Two taps,
   * so it cannot be added by accident. It is the same menu and the same
   * trigger as the card's, asked the way the keyboard's Enter asks a card's:
   * a `contextmenu` at the point, flagged so `openMenu` knows this one is
   * wanted. A right click on an empty cell still opens nothing.
   */
  const asked = useRef(false);
  const ask = (td: Element | null | undefined, x: number, y: number) => {
    if (td == null) return;
    asked.current = true;
    td.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y }),
    );
    asked.current = false;
  };
  const clickMenu = (e: React.MouseEvent) => {
    if (e.button !== 0 || e.detail === 0) return;
    ask((e.target as Element).closest?.('td[data-slot]'), e.clientX, e.clientY);
  };
  /**
   * The same menu from the keyboard, on the empty hour the arrows are on
   * (gridKeys.ts focuses the <td> itself): Enter or Space as on a card, and
   * Shift+F10 or the menu key, which a cell would otherwise send as the right
   * click that opens nothing.
   */
  const keyMenu = (e: React.KeyboardEvent) => {
    const td = e.target as HTMLElement;
    const k = e.key;
    if (
      td.dataset.slot === undefined ||
      e.repeat ||
      !(k === 'Enter' || k === ' ' || k === 'ContextMenu' || (e.shiftKey && k === 'F10'))
    )
      return;
    e.preventDefault();
    const box = td.getBoundingClientRect();
    ask(td, box.left + box.width / 2, box.top + box.height / 2);
  };

  const openMenu = (e: React.MouseEvent) => {
    const element = e.target as Element;
    // Through the CELL and not through `.card`, because the card is no longer
    // the only thing in it: a right click that landed on the pin used to find
    // no `.card` above it, fall through every other branch and open nothing.
    const td = element.closest?.('td[data-row]') as HTMLElement | null | undefined;
    const card = td?.querySelector('.card') ?? null;
    if (card != null && td != null) {
      onMenu({
        rowId: td.dataset.row ?? '',
        day: Number(td.dataset.day),
        hour: Number(td.dataset.hour),
      });
      return;
    }
    if (asked.current && td != null && td.dataset.slot !== undefined) {
      onMenu({
        rowId: td.dataset.row ?? '',
        day: Number(td.dataset.day),
        hour: Number(td.dataset.hour),
      });
      return;
    }
    e.preventDefault();
  };

  return (
    <div className="grid-wrap" ref={wrapRef}>
      {/* The keys, said once when the grid is entered: nothing on the page tells
          a keyboard user that T picks a lesson up. Hidden text still describes. */}
      <span id="grid-keys" hidden>
        {t(
          'Oklarla gezin. T taşır, P sabitler, Enter menüyü açar, Delete havuza kaldırır. Bütün kısayollar: ?',
        )}
      </span>
      <ContextMenu.Root open={menuOpen} onOpenChange={onMenuOpenChange}>
        <ContextMenu.Trigger asChild onContextMenu={openMenu} onPointerDown={startLongPress}>
          {/* role=grid: the arrows belong to the table (platform/dom/gridKeys.ts),
              and a screen reader in browse mode would otherwise keep them. */}
          <table
            className="grid"
            role="grid"
            style={columns}
            aria-describedby="grid-keys"
            onClick={clickMenu}
            onKeyDown={keyMenu}
          >
            <caption className="sr-only">
              {t('Haftalık dersler')} · {firstColumnTitle}
            </caption>
            {/* Explicit columns make `table-layout: fixed` an actual contract.
                The table owns exactly the container width; card text
                may ellipsize, but it cannot impose a min-content floor. */}
            <colgroup>
              <col className="grid-row-col" />
              {dayIndices.flatMap((g) =>
                settings.hours.flatMap((_, s) => [
                  ...(breakAt[g] === s
                    ? [<col key={`break-${g}`} className="grid-break-col" />]
                    : []),
                  <col
                    key={`${g}-${s}`}
                    className={s === 0 ? 'grid-hour-col day-first-col' : 'grid-hour-col'}
                  />,
                ]),
              )}
            </colgroup>
            <thead>
              <tr>
                <th className="corner" rowSpan={2}>
                  {firstColumnTitle}
                </th>
                {dayIndices.map((g, visibleDay) => {
                  const day = settings.days[g]!;
                  return (
                    <th
                      key={g}
                      data-menu-day={g}
                      colSpan={hourCount + ((breakAt[g] ?? -1) >= 0 ? 1 : 0)}
                      className={visibleDay % 2 === 1 ? 'day-head band' : 'day-head'}
                    >
                      {dayLabel(day.name)}
                    </th>
                  );
                })}
              </tr>
              <tr>
                {dayIndices.map((g, visibleDay) =>
                  settings.hours.flatMap((hour, s) => [
                    ...(breakAt[g] === s
                      ? [
                          <th
                            key={`break-${g}`}
                            className={visibleDay % 2 === 1 ? 'break-col band' : 'break-col'}
                            title={t('Öğle arası')}
                          >
                            <span className="sr-only">{t('Öğle arası')}</span>
                          </th>,
                        ]
                      : []),
                    <th
                      key={`${g}-${s}`}
                      // The same column number as the body cell under it, so the
                      // crosshair can light both. Deliberately NOT data-day/
                      // data-hour: drag.ts finds its target with
                      // closest('[data-day]') and a heading answering that is
                      // pitfall 13.
                      data-col={g * hourCount + s}
                      data-menu-day={g}
                      data-menu-hour={s}
                      className={
                        [s === 0 ? 'day-first' : '', visibleDay % 2 === 1 ? 'band' : '']
                          .filter(Boolean)
                          .join(' ') || undefined
                      }
                      title={
                        clocks[g] === undefined
                          ? undefined
                          : `${clocks[g]?.periods[s]?.start ?? ''}–${clocks[g]?.periods[s]?.end ?? ''}`
                      }
                    >
                      {hour}
                    </th>,
                  ]),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <Row
                  key={row.id}
                  row={row}
                  dayIndices={dayIndices}
                  hourCount={hourCount}
                  breakAt={breakAt}
                  settings={settings}
                  onCellRemove={onCellRemove}
                  onCellMoveStart={onCellMoveStart}
                  onCellPin={onCellPin}
                  onCellPick={onCellPick}
                />
              ))}
            </tbody>
          </table>
        </ContextMenu.Trigger>
        {menu}
      </ContextMenu.Root>
    </div>
  );
}

/**
 * The closed context menu is intentionally ignored. Program creates its portal
 * JSX while rendering the reason bar; treating that fresh ReactNode as grid
 * data would redraw the table on drag start and on every reason change. The
 * moment the menu opens, `menuOpen` changes and the current portal is rendered.
 */
function sameGridProps(a: Props, b: Props): boolean {
  return (
    a.settings === b.settings &&
    a.rows === b.rows &&
    a.dayIndices === b.dayIndices &&
    a.firstColumnTitle === b.firstColumnTitle &&
    a.onCellRemove === b.onCellRemove &&
    a.onCellMoveStart === b.onCellMoveStart &&
    a.onCellPin === b.onCellPin &&
    a.onCellPick === b.onCellPick &&
    a.onMenu === b.onMenu &&
    a.menuOpen === b.menuOpen &&
    a.onMenuOpenChange === b.onMenuOpenChange &&
    (!a.menuOpen || a.menu === b.menu)
  );
}

export default memo(GridInner, sameGridProps);
