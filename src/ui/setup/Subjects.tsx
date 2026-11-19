// Okul step two: the school's subject list, and each subject's short form.
//
// It was an Ayarlar section until this round, which put it one TAB away from
// the dropdown that reads it — so adding a subject meant leaving the teacher
// half-typed. It is a list the school builds, exactly like the other three,
// and it now sits where they sit, before the step that names it.
//
// Two jobs in one table on purpose — they are the same row.
//
// The LIST is what the Branş dropdown offers on the Öğretmenler step. It used
// to be free text, which meant "Matemtik" quietly became a second subject that
// still printed as "Mat" and could not be told from the first one on paper.
//
// The SHORT FORM exists because "Matematik" overflows a 34px grid cell and a
// ~21mm printed column; "Mat" does not. The boxes come FILLED with the default
// rather than showing it as a faint placeholder — a value you can read is a
// value you can correct — and only what is actually changed is stored.
//
// The ORDER is the only thing this array's order is FOR: it is the order the
// Branş dropdown offers on the Öğretmenler step.
//
// The panel is the LEFT column only. What used to be its own `<aside>` — the
// built-in subjects still on offer — is now a branch of `lists/Summary.tsx`,
// because this file is rendered INSIDE `setup/index.tsx`'s `.cols` and a
// second one nested in it would give the screen two asides and two "the list
// on this screen" answers (`e2e/helpers.ts` mainList()).

import { useState } from 'react';
import { AddPanel, useRowOrder } from '../lists';
import {
  moveFocusFromDeleted,
  useDialogs,
  type PanelProps,
  T,
  useT,
  useToast,
  useKeepBefore,
  useUndoIf,
} from '../common';
import { EMPTY_QUERY } from '../../pure/listview';
import {
  addSubject,
  deleteSubject,
  renameSubject,
  subjectKey,
  subjectLabel,
  subjectOptions,
  setSubjectShort,
  subjectShort,
  subjectTeachers,
} from '../../pure/entities';
import type { ReactElement } from 'react';
import type { Settings } from '../../leaf/model';

interface RowProps extends PanelProps {
  subject: string;
  /** Is it on the school's own list, or only carried by some teacher? */
  inList: boolean;
  /** The handle cell, or an empty one to keep the columns lined up. */
  grip: ReactElement;
  onRemove: (button: HTMLElement) => void;
  onRename: (next: string) => void;
  /** The built-in short's column: drawn only while some row differs from it. */
  showDefault: boolean;
}

/** "No overrides at all", for asking what a subject's short would be. */
const BLANK_SHORTS = { subjectShorts: {} } as Settings;

function SubjectRow({
  subject,
  state,
  change,
  inList,
  grip,
  onRemove,
  onRename,
  showDefault,
}: RowProps) {
  const t = useT();
  const current = subjectShort(state.settings, subject);
  // The default AS DRAWN, not the one an override is compared against.
  // `defaultSubjectShort` is deliberately Turkish (see `setSubjectShort`: a
  // comparison that moved with the language would write different things into
  // `subjectShorts` in two sessions of one project). The hint is a reading, so
  // it takes the drawn one — it used to take the other, and an English screen
  // read "default: İng".
  const shown = subjectShort(BLANK_SHORTS, subject);
  const users = subjectTeachers(state, subject);
  return (
    <tr data-row-name={subject}>
      {grip}
      <td>
        {/* On the list: an editable NAME. A rename has to reach the teachers
            carrying it, because `Teacher.subject` stores the name and not an id
            — `renameSubject` is the one operation here that cascades.

            Off the list ("listede değil"): read-only. That name is a stray held
            by some teacher, and the school's list is not what would be edited;
            changing it there would rewrite a teacher from a row that claims to
            be about the list. */}
        {inList ? (
          <input
            type="text"
            aria-label={t('{ad} branşının adı', { ad: subjectLabel(subject) })}
            // defaultValue + a key that changes with the value: typing must not
            // re-render on every keystroke (PLAN pitfall 3).
            key={subject}
            defaultValue={subject}
            onBlur={(e) => onRename(e.target.value)}
          />
        ) : (
          <>
            {subjectLabel(subject)}
            <span className="hint" title={t('Bir öğretmende var ama listede yok')}>
              {' '}
              {t('· listede değil')}
            </span>
          </>
        )}
      </td>
      <td>
        <input
          type="text"
          className="text-sm"
          aria-label={t('{ad} kısaltması', { ad: subjectLabel(subject) })}
          // defaultValue + a key that changes with the value: typing
          // must not re-render on every keystroke (PLAN pitfall 3).
          key={current}
          defaultValue={current}
          onBlur={(e) => change((d) => setSubjectShort(d, subject, e.target.value))}
        />
      </td>
      <td className="num" title={users.map((x) => x.name).join(', ')}>
        {users.length}
      </td>
      {/* The word "varsayılan" is the COLUMN HEADING now. It used to be
          repeated on every row — "varsayılan" or "varsayılanı: Mat" — over a
          blank header, so the label was written once per subject and the
          column itself was never named. Where the box already holds the
          default the cell carries the empty-cell mark, a SHORT dash. */}
      {showDefault && (
        <td className="hint" title={t('Hazır kısaltma')}>
          {current === shown ? '–' : shown}
        </td>
      )}
      <td>
        {/* The same action cell as the other three lists. `.form-row` is what
            puts `Sil` on the right edge (`table.list td > .form-row` justifies
            to flex-end); without it this one list ended its row wherever the
            word happened to stop. */}
        <div className="form-row nowrap">
          <button
            className="btn danger"
            disabled={!inList}
            title={inList ? t('Listeden çıkar') : t('Bu branş zaten listede değil')}
            onClick={(e) => onRemove(e.currentTarget)}
          >
            {t('Sil')}
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function Subjects({ state, change }: PanelProps) {
  const t = useT();
  const { confirm, alert } = useDialogs();
  const notify = useToast();
  const undoIf = useUndoIf();
  const keepBefore = useKeepBefore();
  const [fresh, setFresh] = useState('');

  const options = subjectOptions(state);
  const listed = new Set(state.settings.subjects.map(subjectKey));
  const clash = options.some((x) => subjectKey(x) === subjectKey(fresh)) && fresh.trim() !== '';

  // Two groups, and the split is not cosmetic: only the school's OWN list has
  // an order to change. `subjectOptions` appends whatever a teacher carries but
  // the list does not hold, so a row's position on screen is not its position
  // in `settings.subjects` — dragging by the visible index would move the wrong
  // name. The strays get their own <tbody> for the same reason: `rowDrag` finds
  // its target by index among the tbody's children.
  const strays = options.filter((x) => !listed.has(subjectKey(x)));
  // A column of dashes says nothing: the built-in short shows up only once a
  // row's own short differs from it.
  const showDefault = [...state.settings.subjects, ...strays].some(
    (x) => subjectShort(state.settings, x) !== subjectShort(BLANK_SHORTS, x),
  );
  const order = useRowOrder({
    kind: 'subjects',
    count: state.settings.subjects.length,
    items: state.settings.subjects,
    // No ListTools here: twelve to twenty rows is not a list you search, and a
    // sort would only ever lock the handles. With nothing narrowing, the visible
    // rows ARE the array — which is the whole condition `canReorder` checks.
    query: EMPTY_QUERY,
    change,
  });

  function add() {
    const name = fresh.trim();
    if (name === '' || clash) return;
    change((d) => addSubject(d, name));
    setFresh('');
  }

  async function rename(subject: string, raw: string) {
    const next = raw.trim();
    if (next === '' || next === subject) return;

    // The two refusals `renameSubject` reports by returning the state
    // unchanged, said out loud here so the reader knows WHICH one it was. The
    // collision is the one that matters: merging two subjects would rewrite
    // every teacher on one of them, and there is no undo for "which of these
    // two did that teacher actually hold".
    const taken = subjectOptions(state).find(
      (x) => subjectKey(x) === subjectKey(next) && subjectKey(x) !== subjectKey(subject),
    );
    if (taken !== undefined) {
      await alert({
        title: t('“{ad}” adı zaten kullanılıyor', { ad: subjectLabel(taken) }),
        tone: 'warn',
        body: t('İki branş aynı adı taşıyamaz. Başka bir ad seçin.'),
      });
      return;
    }

    const users = subjectTeachers(state, subject);
    if (
      users.length > 0 &&
      !(await confirm({
        title: t('“{eski}” branşı “{yeni}” olacak', {
          eski: subjectLabel(subject),
          yeni: next,
        }),
        body: t('{n} öğretmenin branşı da bu adla değişecek ({kimler}).', {
          n: users.length,
          kimler: users.map((x) => x.short).join(', '),
        }),
        confirmLabel: t('Değiştir'),
      }))
    ) {
      return;
    }
    change((d) => renameSubject(d, subject, next));
  }

  async function remove(subject: string, button: HTMLElement) {
    const users = subjectTeachers(state, subject);
    if (users.length > 0) {
      await alert({
        title: t('“{ad}” branşı kullanılıyor', { ad: subjectLabel(subject) }),
        tone: 'warn',
        body: t(
          '{n} öğretmen bu branşta ({kimler}). Önce onların branşını değiştirin, sonra bu branşı silin.',
          { n: users.length, kimler: users.map((x) => x.short).join(', ') },
        ),
      });
      return;
    }
    // Nothing uses it, so nothing else goes with it: no question since SD1,
    // and the notice offers "Geri al" like every other deletion.
    const said = t('“{ad}” branşı listeden çıkarıldı.', { ad: subjectLabel(subject) });
    const next = deleteSubject(state, subject);
    moveFocusFromDeleted(button);
    keepBefore(state, said);
    change((d) => (d === state ? next : deleteSubject(d, subject)), said);
    notify(said, 'info', { label: t('Geri al'), run: () => undoIf(next), expected: next });
  }

  return (
    <>
      {/* ADDING IS ITS OWN BLOCK — not a rule drawn across one panel.
          ("Listelerde ekleme kısmı ayrı blok olsun. aynı özetin ayrı blok
           olduğu gibi, yani sadece çizgi olmasın.")

          A line says where something ends; a panel says the two are
          different things. Nothing moved: the form is still above the list.
          The COUNTED heading went with the list it counts, and this one
          names the work. No `.panel-head` here: that wrapper exists to put
          one control beside a heading, and this step has no paste button.
          (Excel’den yapıştır is missing on purpose — a subject is a word,
          and a column of words is not what anyone has in a spreadsheet.) */}
      <AddPanel
        title={t('Yeni branş')}
        description={<T k="Öğretmen eklerken branş **bu listeden** seçilir, elle yazılmaz." />}
        more={t(
          'Böylece aynı branş iki farklı yazımla iki branşa dönüşmez. Kısaltma ızgarada ve yazdırılan sayfada görünür; yalnızca değiştirdikleriniz saklanır. Satırları tutamağından sürükleyerek sıralayabilirsiniz; öğretmen eklerken açılan liste bu sırada gelir.',
        )}
      >
        <div className="form-row">
          <input
            type="text"
            placeholder={t('Yeni branş (örn. Robotik)')}
            aria-label={t('Yeni branş')}
            value={fresh}
            onChange={(e) => setFresh(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') add();
            }}
          />
          <button className="btn primary" disabled={fresh.trim() === '' || clash} onClick={add}>
            {t('Ekle')}
          </button>
          {clash && <span className="hint">{t('Bu branş listede zaten var.')}</span>}
        </div>
      </AddPanel>

      <div className="panel step-panel">
        {/* No count: Okul's strip says it, once per screen (Sadeleşme). */}
        <h2>{t('Branşlar')}</h2>

        {/* Said out loud, because a keyboard move happens somewhere the eye
            is not necessarily following. Same markup ListTools uses. */}
        <span className="list-said" role="status" aria-live="polite">
          {order.notice}
        </span>

        <div className="table-scroll">
          <table className="list">
            <thead>
              <tr>
                {order.head}
                <th className="w-col-xl">{t('Branş')}</th>
                {/* --w-col-sm, the number Teachers measured for the same box:
                  the heading asks for 78 px and the box holds "Mat". */}
                <th className="w-col-sm">{t('Kısaltma')}</th>
                <th className="num">{t('Öğretmen')}</th>
                {/* The built-in short. --w-col-md and not sm: the cell holds
                  "Mat" or a dash, so the width is the HEADING's now, and
                  "Varsayılan" is ten characters — sm's 10ch leaves nothing for
                  the cell padding. */}
                {showDefault && <th className="w-col-md">{t('Varsayılan')}</th>}
                <th className="w-col-md">
                  <span className="visually-hidden">{t('İşlemler')}</span>
                </th>
              </tr>
            </thead>
            <tbody ref={order.bodyRef}>
              {state.settings.subjects.map((subject, i) => (
                <SubjectRow
                  key={subjectKey(subject)}
                  subject={subject}
                  state={state}
                  change={change}
                  inList
                  showDefault={showDefault}
                  grip={order.grip(i, subjectLabel(subject))}
                  onRemove={(button) => void remove(subject, button)}
                  onRename={(next) => void rename(subject, next)}
                />
              ))}
            </tbody>
            {strays.length > 0 && (
              <tbody>
                {strays.map((subject) => (
                  <SubjectRow
                    key={subjectKey(subject)}
                    subject={subject}
                    state={state}
                    change={change}
                    inList={false}
                    showDefault={showDefault}
                    // A stray is read-only, so this is never reached — the prop is
                    // required so a new row site cannot forget it.
                    onRename={() => undefined}
                    // No number and no handle: these rows are not IN the
                    // ordered list, so numbering them would count a sequence
                    // they are not part of. Two empty cells keep the columns
                    // lined up with the table above.
                    grip={
                      <>
                        <td className="row-no" />
                        <td className="grip-col" />
                      </>
                    }
                    onRemove={(button) => void remove(subject, button)}
                  />
                ))}
              </tbody>
            )}
          </table>
        </div>
      </div>
    </>
  );
}
