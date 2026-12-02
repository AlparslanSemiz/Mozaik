/**
 * "Niçin girmiyor?" — and, more to the point, what to do about it.
 *
 * Kontrol has always been able to say WHY a card is still in the tray. That
 * sentence is true and it is not enough: told only that a lesson could not be
 * placed, the reader goes hunting for a clash to shuffle, and on a saturated
 * week there is nothing to shuffle. This sheet answers the next question with
 * a change that can be measured and applied.
 *
 * THREE BUTTONS BECAUSE THERE ARE THREE DECISIONS, the same reasoning the
 * updater's `Denetle / İndir / Yeniden başlat` follows: reading a suggestion,
 * finding out whether it works, and accepting what it costs are not one act.
 *
 *   Öner   the list itself: verified, so every line really does open a cell
 *   Dene   runs the solver on a changed COPY and reports the number. Changes
 *          nothing. The number is what the reader actually wants to know,
 *          because "opens 1 cell" and "closes the week" are different claims
 *   Uygula one undo step, and anything that loses data is counted first
 *
 * A sheet and not a tab, for `LessonEdit`'s reason: the question is asked
 * ABOUT a card already on screen. Radix Dialog, so focus trapping and Escape
 * are not written a fifth time.
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Check, Play, X } from 'lucide-react';
import { buildIndex } from '../../constraints';
import { commonestBlock, lessonName } from '../../schedule/feasibility';
import { SHOW_LIMIT, applyRemedy, lessonRemedies, noRemedyReason } from '../../schedule/remedies';
import type { Remedy } from '../../schedule/remedies';
import { TRIAL_BUDGET_MS, useTrial } from '../../schedule/useTrial';
import { useDialogs } from './Dialogs';
import { useToast } from './Toasts';
import type { Id, State } from '../../types';
import { T, useT } from '../T';

type Open = (lessonId: Id) => void;

const RemedyContext = createContext<Open | null>(null);

/**
 * Opens the sheet. A no-op outside a provider, the contract `useInspect()` and
 * `useLessonEdit()` both keep: a menu item must be safe to draw anywhere.
 */
export function useRemedies(): Open {
  return useContext(RemedyContext) ?? (() => undefined);
}

export function RemediesProvider({
  state,
  change,
  children,
}: {
  state: State;
  change: (apply: (d: State) => State) => void;
  children: ReactNode;
}) {
  const [lessonId, setLessonId] = useState<Id | null>(null);
  const open = useCallback<Open>((id) => setLessonId(id), []);

  return (
    <RemedyContext.Provider value={open}>
      {children}
      <RemedySheet
        state={state}
        change={change}
        lessonId={lessonId}
        onClose={() => setLessonId(null)}
      />
    </RemedyContext.Provider>
  );
}

function RemedySheet({
  state,
  change,
  lessonId,
  onClose,
}: {
  state: State;
  change: (apply: (d: State) => State) => void;
  lessonId: Id | null;
  onClose: () => void;
}) {
  const t = useT();
  const { confirm } = useDialogs();
  const toast = useToast();
  const trial = useTrial();

  // Recomputed from the CURRENT state, like LessonEdit's boxes: applying a
  // suggestion has to make the list underneath it change, or the reader
  // cannot tell that anything happened.
  const view = useMemo(() => {
    if (lessonId === null) return null;
    const ix = buildIndex(state);
    const lesson = ix.lessonById.get(lessonId);
    if (lesson === undefined) return null;
    const placed = ix.placedHours.get(lessonId) ?? 0;
    return {
      name: lessonName(ix, lessonId),
      missing: lesson.weeklyHours - placed,
      reason: commonestBlock(state, ix, lessonId).reason,
      list: lessonRemedies(state, ix, lessonId).slice(0, SHOW_LIMIT),
      why: noRemedyReason(state, ix, lessonId),
    };
  }, [state, lessonId]);

  async function apply(r: Remedy) {
    // Anything that loses data is counted before it is asked, and asked in
    // red. Opening an hour takes nothing away, so it is not a question.
    if (r.costs !== null) {
      const ok = await confirm({
        title: r.message,
        body: r.costs,
        confirmLabel: t('Uygula'),
        danger: r.code === 'reduceLessonHours',
      });
      if (!ok) return;
    }
    change((d) => applyRemedy(d, r.change));
    trial.clear();
    toast(t('Uygulandı: {oneri}. Ctrl+Z ile geri alabilirsiniz.', { oneri: r.message }));
  }

  return (
    <Dialog.Root open={lessonId !== null} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content className="sheet" aria-describedby={undefined}>
          <div className="sheet-head">
            <Dialog.Title className="sheet-title">
              {view === null ? t('Ders bulunamadı') : t('{ders} niçin girmiyor?', { ders: view.name })}
            </Dialog.Title>
            <Dialog.Close className="btn icon" aria-label={t('Kapat')}>
              <X size={18} strokeWidth={2.2} />
            </Dialog.Close>
          </div>

          {view !== null && (
            <>
              <p className="data-hint">
                {view.missing > 0
                  ? t('{n} saati yerleşmemiş. Sebep: {sebep}', {
                      n: view.missing,
                      sebep: view.reason,
                    })
                  : t('Bu dersin bütün saatleri yerleşmiş.')}
              </p>

              {view.list.length === 0 ? (
                // An empty list still owes the reader the REASON. Once a class
                // week is fixed and full there is genuinely nothing one change
                // can do, and saying only "nothing found" sends somebody
                // hunting through a screen that has no answer either.
                view.why === null ? (
                  <p className="hint">
                    <T k="Tek bir değişiklikle açılacak bir yer bulunamadı. **Kontrol** sekmesindeki **Çözüm önerileri** bütün haftaya bakar." />
                  </p>
                ) : (
                  <div className="warn-box">
                    {view.why.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                )
              ) : (
                <ul className="remedy-list">
                  {view.list.map((r) => {
                    const shown = trial.outcome?.key === r.key ? trial.outcome : null;
                    const busy = trial.busyKey === r.key;
                    return (
                      <li key={r.key} className="remedy">
                        <p className="remedy-what">{r.message}</p>
                        <p className="remedy-gain">
                          {r.unlocks > 0
                            ? t('{n} yeni yer açar', { n: r.unlocks })
                            : t('Yerleşen saati artırmaz')}
                        </p>
                        {r.costs !== null && <p className="remedy-cost">{r.costs}</p>}

                        <div className="remedy-acts">
                          <button
                            className="btn"
                            disabled={trial.busyKey !== null}
                            title={t('Bu değişikliği geçici olarak deneyip sonucu söyler; hiçbir şey değişmez')}
                            onClick={() => trial.run(r.key, state, r.change)}
                          >
                            <Play size={14} strokeWidth={2.2} aria-hidden="true" />
                            {busy ? t('Deneniyor…') : t('Dene')}
                          </button>
                          <button className="btn primary" onClick={() => void apply(r)}>
                            <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                            {t('Uygula')}
                          </button>
                        </div>

                        {shown !== null && (
                          <p className="remedy-trial" role="status">
                            {shown.after > shown.before
                              ? t('Denendi: {onceki} blok yerine {sonraki} blok yerleşir.', {
                                  onceki: shown.before,
                                  sonraki: shown.after,
                                })
                              : t('Denendi: yerleşen blok sayısı değişmedi ({onceki}).', {
                                  onceki: shown.before,
                                })}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              <p className="hint">
                {t('Dene {n} saniyelik kısa bir arama yapar, bu yüzden bir tahmindir.', {
                  n: Math.round(TRIAL_BUDGET_MS / 1000),
                })}
              </p>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
