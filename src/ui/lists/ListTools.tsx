/**
 * The strip above a list: search, sort, and the group chips.
 *
 * One component for all four Kurulum lists, because they ask the same three
 * questions and answering them four different ways is how a program stops
 * feeling like one program. All of the actual work is in `src/listview.ts` —
 * this draws controls and reports what was chosen.
 */
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Search, X } from 'lucide-react';
import { useRef } from 'react';
import {
  canReorder,
  facetCounts,
  isFiltering,
  type ListConfig,
  type ListQuery,
} from '../../pure/listview';
import { T, useT } from '../common';

interface Props<T> {
  items: T[];
  query: ListQuery;
  setQuery: (next: ListQuery) => void;
  config: ListConfig<T>;
  /** How many rows are showing, for the "3 / 25" line. */
  shown: number;
  /** "öğretmen", "sınıf" — what the count is counting. */
  /** The bare word, for "search rooms". */
  noun: string;
  /**
   * The COUNT phrase, e.g. `'{n} derslik'`, and a separate prop rather than
   * `'{n} ' + noun` for one reason: only a whole key can carry a plural.
   * Turkish takes none after a number, so one phrase served both jobs for two
   * years; German wants "8 Räume" and the dictionary can only say so if the
   * number is inside the key it translates.
   */
  countKey: string;
  /**
   * What just happened to the order, said out loud. Keyboard reordering moves a
   * row somewhere the eye is not necessarily following, and the handle's own
   * label changing is not something a screen reader reliably announces.
   */
  notice?: string;
}

export default function ListTools<T>({
  items,
  query,
  setQuery,
  config,
  shown,
  noun,
  countKey,
  notice = '',
}: Props<T>) {
  const t = useT();
  const filtering = isFiltering(query);
  const facets = config.facets ?? [];
  const box = useRef<HTMLInputElement>(null);

  return (
    <div className="list-tools">
      <div className="list-tools-row">
        <div className="search">
          <Search size={16} strokeWidth={2} aria-hidden="true" />
          <input
            ref={box}
            type="text"
            className="search-box"
            value={query.text}
            aria-label={t('{ne} ara', { ne: t(noun) })}
            placeholder={t('Ara…')}
            onChange={(e) => setQuery({ ...query, text: e.target.value })}
          />
          {/* Always in the box, hidden while there is nothing to clear: the
              button appearing with the first letter made the box 27 px wider
              and pushed the sort menu along (B1.6, measured at 1920x1080). The
              same construction as the sort direction below. */}
          <button
            className="search-clear"
            disabled={query.text === ''}
            aria-label={t('Aramayı temizle')}
            onClick={() => {
              setQuery({ ...query, text: '' });
              // The button hides once there is nothing to clear; focus goes
              // back to the box instead of falling to the page.
              box.current?.focus();
            }}
          >
            <X size={14} strokeWidth={2.4} />
          </button>
        </div>

        <label className="field">
          <span className="field-label">{t('Sırala')}</span>
          {/* Not `.text-sm`: sort labels are full phrases and a 16ch box showed
              "Girildiği s". A select that
              hides which sort is active is a select nobody trusts. */}
          <select
            className="sort-pick"
            value={query.sortId}
            // Choosing a NEW sort starts in the comparator's natural direction;
            // the separate arrow is the one place that states that direction.
            onChange={(e) => setQuery({ ...query, sortId: e.target.value, desc: false })}
          >
            {/* Entry order is a real answer and the DEFAULT one: it is the
                order they were typed in, which is the order the reader
                remembers them in — and, since the rows can be dragged, the
                order they were last PUT in. */}
            <option value="">{t('Girildiği sıra')}</option>
            {config.sorts.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        {/* "sıralamanın yanına aşağı ya da yukarı diye ayrı bir tuş koyalım ki
            o filtreye göre aşağı ya da yukarı olsun." Beside the menu and not
            in it, so five options stay five.

            NOTHING TO REVERSE IN "Girildiği sıra", so at the default sort it
            shows nothing — and the reason it is `visibility` rather than a
            `disabled` box or no element at all was measured, not chosen.

            Disabled, it was a lone white box with an unlabelled glyph sitting
            past the end of the sort menu: "arama kısmını düzelt böyle en sağda
            saçma sapan bir çizgi var gibi". The `ArrowUpNarrowWide` icon
            literally draws three stacked rules, and the surface is `--paper`
            while both of its neighbours are sunken, so it read as a stray mark
            rather than as a control waiting for a reason to exist.

            Not removed either. Measured at 1920x1080, sample school:

              button present   select 408.2  count 1479.6  ROW 37.5
              button removed   select 408.2  count 1479.6  ROW 31.0

            i.e. the note that used to stand here — "a control that appears and
            disappears beside a menu moves the menu" — is false in this layout:
            the button sits AFTER the menu and a `.spacer` eats its width, so
            nothing moves sideways. What it costs is 6.5px of ROW HEIGHT, which
            is the same jump the reader reported one round earlier about the
            ribbon (pitfall 94). `visibility: hidden` keeps the box and takes
            the mark: the two states are the same height BY CONSTRUCTION, the
            way the availability heading holds its second line (pitfall 102).

            THE ARROW SHOWS THE CURRENT DIRECTION, and it used to show the
            other one. The reasoning behind that was "a button's name says what
            pressing it will do" — true of the NAME, and exactly backwards for
            the picture: a list running Z→A drew an ascending arrow, so the one
            mark on screen contradicted the rows underneath it. "Sıralamada
            aşağı yukarı işareti düzgün olsun" is that contradiction.

            The name now carries both, in the order a reader needs them: what
            it is, then what a click does — and it deliberately does NOT begin
            with "Sıralama", because the `<select>` beside it is labelled
            "Sırala" and `getByLabel` matches substrings (pitfall 49). */}
        <button
          className="btn sort-dir"
          disabled={query.sortId === ''}
          aria-label={
            query.desc
              ? t('Azalan sıralı. Artana çevirmek için tıklayın')
              : t('Artan sıralı. Azalana çevirmek için tıklayın')
          }
          title={
            query.sortId === ''
              ? t('Önce bir sıralama seçin')
              : query.desc
                ? t('Azalan sıralı. Artana çevirmek için tıklayın')
                : t('Artan sıralı. Azalana çevirmek için tıklayın')
          }
          onClick={() => setQuery({ ...query, desc: !query.desc })}
        >
          {query.desc ? (
            <ArrowDownWideNarrow size={16} strokeWidth={2} aria-hidden="true" />
          ) : (
            <ArrowUpNarrowWide size={16} strokeWidth={2} aria-hidden="true" />
          )}
        </button>

        <span className="spacer" />

        {/* What the last keypress did to the order. It lives ON this row, not
            under it: as its own line it was an EMPTY line almost always and
            still held `min-height: 1.2em` open — most of the 44 px measured
            between the strip and the table. Here it costs nothing when empty,
            and it goes BEFORE the count so the count keeps its place at the
            right edge either way.

            Its class is `.list-said`, NOT `.list-note` — the note below is
            found by `.list-tools .list-note` and this element now comes FIRST
            in the DOM, so sharing the class would silently hand that selector
            a different element (pitfall 49). */}
        <span className="list-said" role="status" aria-live="polite">
          {notice}
        </span>

        {/* Only while a search or a group narrows the list: the plain total
            is already on the strip or in the heading, and one count per
            screen is the rule since Sadeleşme phase 1 (2026-11-16). */}
        <span className="list-count" aria-live="polite">
          {filtering && (
            <T
              k="**{gorunen}** / {sayim}"
              vars={{ gorunen: shown, sayim: t(countKey, { n: items.length }) }}
            />
          )}
        </span>

        {filtering && (
          <button className="btn" onClick={() => setQuery({ ...query, text: '', facets: {} })}>
            {t('Süzmeyi kaldır')}
          </button>
        )}
      </div>

      {/* One chip row per axis. Each is its own `role="group"` with its own
          name, so "Branş" and "Öğretmen" cannot be read as one long row.

          CHIPS AT EVERY COUNT, and that is a measurement rather than a
          preference. A dropdown fallback was written here for "too many
          groups" and then the groups were measured, on the sample school, in
          the box they actually live in:

            110 %   12 branş · 25 öğretmen · 20 sınıf   all ONE line, 28 px
            150 %   the same three                      all ~2 lines, 81 px

          The chips are short forms — "MÇ 4", "510 6" — so the count barely
          moves the row. There was no cliff to fall off, and the fallback's only
          real effect was to turn the one filter the reader already uses into a
          box that hides its own numbers. */}
      {facets.map((facet) => {
        const counts = facetCounts(items, query, config, facet.id);
        if (counts.length < 2 && facet.always !== true) return null;
        const chosen = query.facets[facet.id] ?? '';
        const pick = (value: string) =>
          setQuery({
            ...query,
            facets: { ...query.facets, [facet.id]: value },
          });

        return (
          <div className="chips" key={facet.id} role="group" aria-label={facet.label}>
            {/* The group's name, drawn: a row of bare numbers beside "Derslik"
                chips said nothing about what they sort by. The group already
                has it as its name, so a reader hears it once. */}
            <span className="chips-label" aria-hidden="true">
              {facet.label}:
            </span>
            {counts.map((f) => (
              <button
                key={f.value}
                className="chip"
                aria-pressed={chosen === f.value}
                onClick={() => pick(chosen === f.value ? '' : f.value)}
              >
                {f.value}
                <span className="chip-count">{f.count}</span>
              </button>
            ))}
          </div>
        );
      })}

      {/* Why the drag handles have gone quiet. It lives here rather than in the
          panel because it is a fact about the strip's own controls — and
          because `.list-tools` is not one of the panel's counted children. */}
      {!canReorder(query) && (
        <p className="list-note">
          <T k="Satırları elle sıralamak için **Sırala**’yı “Girildiği sıra”ya alın ve süzmeyi kaldırın." />
        </p>
      )}
    </div>
  );
}
