// Feasibility check (v0.5). The answer to "why can this timetable not be built?"
// This is the thing aSc does not do and that hurts most at the school.

import { useMemo } from 'react';
import { buildIndex, closedConflicts } from '../../constraints';
import { buildReport } from '../../schedule/feasibility';
import { pendingLessons, zeroSlack } from '../../schedule/remedies';
import { useRemedies } from '../overlay/Remedies';
import type { ReportRow } from '../../schedule/feasibility';
import type { Id, State } from '../../types';
import { activePlacements } from '../../state/programs';
import type { CheckView } from '../../view/toolState';
import CapacityRows from '../common/CapacityRows';
import { T, useT } from '../T';

interface Props {
  state: State;
  /** Which part of the report the strip has chosen. */
  view: CheckView;
}

/**
 * One capacity panel, drawn FULL WIDTH as the whole page.
 *
 * It used to be one of three stacked in a sticky right rail, reached by strip
 * buttons that called `scrollIntoView`. That rail is pinned to the top of the
 * scrollport and has its own `overflow-y`, so the page never moved and the
 * buttons did nothing — with no pressed state to say a choice had been made.
 * Now the strip chooses WHICH panel exists, so a click always changes the
 * screen and there is nothing left to scroll past.
 */
function Section({
  id,
  title,
  rows,
  description,
  empty,
  colorOf,
}: {
  /** A stable handle for tests and for a future deep link. */
  id: string;
  title: string;
  rows: ReportRow[];
  description: string;
  /** Said when there is nothing to list. A chosen view must never be blank. */
  empty: string;
  colorOf?: ((id: Id) => number | null) | undefined;
}) {
  return (
    <div className="panel" id={id}>
      <h2>{title}</h2>
      <p className="hint">{description}</p>
      <CapacityRows rows={rows} empty={empty} problemsFirst colorOf={colorOf} />
    </div>
  );
}

/**
 * "What do I change so the tray empties" — the whole week's answer.
 *
 * Two things live here that nothing on screen said before:
 *
 *  - the lessons still owing hours. Not `unplaceable` (which needs a lesson to
 *    have NO legal cell anywhere and is therefore empty exactly when the tray
 *    is fullest) but every lesson short of its weekly hours;
 *  - the entities with ZERO slack. My father's school has 18 of them, and that
 *    single number is why his week will not close: with no spare hour anywhere
 *    the solver has nothing to move aside. Four different searches stopped at
 *    the same total, so this is not something a better search fixes.
 */
function Remedies({ state }: { state: State }) {
  const t = useT();
  const ask = useRemedies();
  const { stuck, slack } = useMemo(() => {
    const ix = buildIndex(state);
    return { stuck: pendingLessons(state, ix), slack: zeroSlack(state) };
  }, [state]);

  return (
    <>
      <div className="panel" id="kontrol-oneriler">
        <h2>{t('Havuzda bekleyen dersler ({n})', { n: stuck.length })}</h2>
        {stuck.length === 0 ? (
          <p className="hint">{t('Bütün dersler yerleşmiş.')}</p>
        ) : (
          <>
            <p className="hint">
              <T k="Bir satırdaki **Ne yapmalı** düğmesi, o dersi programa sokmak için neyin değiştirilebileceğini söyler." />
            </p>
            <div className="stat-scroll">
              <table className="list">
                <thead>
                  <tr>
                    <th>{t('Ders')}</th>
                    <th className="w-col-sm">{t('Eksik')}</th>
                    <th className="w-col-lg" />
                  </tr>
                </thead>
                <tbody>
                  {stuck.map((row) => (
                    <tr key={row.lessonId}>
                      <td>{row.name}</td>
                      <td>{t('{n} saat', { n: row.missing })}</td>
                      <td>
                        <button className="btn" onClick={() => ask(row.lessonId)}>
                          {t('Ne yapmalı')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {slack.length > 0 && (
        <div className="panel" id="kontrol-pay">
          <h2>{t('Hiç payı olmayanlar ({n})', { n: slack.length })}</h2>
          {/* ONE sentence, and the reasoning goes to `title` — where it is
              looked FOR rather than read past. */}
          <p
            className="hint"
            title={t(
              'Bir hata değil: bir dersin yeri ancak başka bir ders kenara çekilince açılıyor, yani çözücünün deneyebileceği diziliş sayısı çok azalıyor.',
            )}
          >
            {t('Bunların açık saati dersine tam eşit: kenara çekilecek yer kalmıyor.')}
          </p>
          <div className="stat-scroll">
            <table className="list">
              <thead>
                <tr>
                  <th>{t('Ad')}</th>
                  <th className="w-col-lg">{t('Tür')}</th>
                </tr>
              </thead>
              <tbody>
                {slack.map((row) => (
                  <tr key={row.id}>
                    <td>{row.name}</td>
                    <td>{row.kind === 'class' ? t('Sınıf') : t('Öğretmen')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

export default function Check({ state, view }: Props) {
  const t = useT();
  const report = useMemo(() => buildReport(state), [state]);
  const conflicts = useMemo(() => closedConflicts(state, buildIndex(state)), [state]);

  // Where the week stands, from the same numbers the pool and the grid use.
  const placed = Object.keys(activePlacements(state)).length;
  const totalWanted = state.lessons.reduce((n, l) => n + l.weeklyHours, 0);
  const ix = useMemo(() => buildIndex(state), [state]);
  const doneLessons = state.lessons.filter(
    (l) => (ix.placedHours.get(l.id) ?? 0) >= l.weeklyHours,
  ).length;
  const capacity =
    state.classes.length * state.settings.days.length * state.settings.hours.length;
  const fillPercent = capacity === 0 ? 0 : Math.round((placed / capacity) * 100);
  const freeSlots = Math.max(0, capacity - placed);

  if (state.lessons.length === 0) {
    return (
      <>
        <div className="empty-screen">
          <strong>{t('Kontrol edilecek bir şey yok.')}</strong>
          <T k="**Okul** sekmesinden öğretmenleri, sınıfları ve dersleri girdikten sonra buraya dönün. Bu sayfa programın dizilip dizilemeyeceğini önceden söyler." />
        </div>
      </>
    );
  }

  return (
    // A READING WIDTH, and it is not decoration. Dropping the two-column layout
    // gave every table the whole 1900 px, so "Yerleşmiş saat" and "433 / 433"
    // ended up at opposite ends of the monitor with a metre of nothing between
    // them — and the number wrapped. A report is read, not scanned; 68rem is
    // about as wide as a four-column table can be and still be one object.
    <div className="check-page">
      {!report.hasProblem ? (
        <div className="panel">
          <div className={conflicts.length > 0 ? 'warn-box' : 'ok-box'}>
            <T k="**Sorun görünmüyor.** Öğretmen müsaitlikleri, sınıf ve derslik kapasiteleri yüklenen ders saatlerini karşılıyor. Program dizilebilir." />
          </div>
        </div>
      ) : (
        <div className="panel">
          <div className="warn-box">
            <T k="**Dikkat edilmesi gereken noktalar var.** Aşağıdaki listelerde" />{' '}
            <span className="badge impossible">{t('İmkânsız')}</span>{' '}
            <T k="yazan satırlar programın dizilmesini engeller. Önce onları çözün." />
          </div>
        </div>
      )}

      {/* ONE VIEW AT A TIME, chosen by the strip.
          It used to be two fixed columns with the three capacity panels in a
          sticky right rail, and the strip's four buttons called
          `scrollIntoView` at them. The rail is pinned to the top of the
          scrollport and scrolls inside itself, so three of those four buttons
          could not move anything; the fourth had ~9 % of a screen to travel.
          Nothing was pressed, nothing moved, and nothing said so.

          Choosing which panel EXISTS makes the click and the screen the same
          event — and it takes the page from something you scroll to something
          you read. */}
      {/* Where the week stands. It is the question you come to this tab with
          and the one it never answered: everything else here is about what
          COULD go wrong, and this is what is actually done. */}
      <div className="panel">
        <h2>{t('Programın durumu')}</h2>
        <table className="stat">
          <tbody>
            <tr>
              <td>{t('Yerleşmiş saat')}</td>
              <td className="num">
                {placed} / {totalWanted}
              </td>
            </tr>
            <tr>
              <td>{t('Tamamlanan ders')}</td>
              <td className="num">
                {doneLessons} / {state.lessons.length}
              </td>
            </tr>
            <tr>
              <td>{t('Haftanın doluluğu')}</td>
              <td className="num">%{fillPercent}</td>
            </tr>
            <tr>
              <td>{t('Boş kalan sınıf saati')}</td>
              <td className="num">{freeSlots}</td>
            </tr>
          </tbody>
        </table>
        {placed < totalWanted && (
          <p className="hint">
            <T
              k="Kalan **{n}** saat havuzda bekliyor. **Program** sekmesindeki **Otomatik diz** ile yerleştirebilirsiniz."
              vars={{ n: totalWanted - placed }}
            />
          </p>
        )}
      </div>


      {view === 'problems' && (
        <>
        {conflicts.length > 0 && (
          <div className="panel kontrol-sorun">
            <h2>{t('Kapalı saatte ders ({n})', { n: conflicts.length })}</h2>
            <p className="hint">
              <T k="Bu dersler konduktan **sonra** o saatler kapatıldı; hiçbiri silinmedi." />
            </p>
            <table className="list">
              <thead>
                <tr>
                  <th className="w-col-lg">{t('Durum')}</th>
                  <th>{t('Açıklama')}</th>
                </tr>
              </thead>
              <tbody>
                {conflicts.map((c) => (
                  <tr key={`${c.classId}|${c.day}|${c.hour}`}>
                    <td>
                      <span className="badge impossible">{t('Kapalı saat')}</span>
                    </td>
                    <td>{c.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {report.violations.length > 0 && (
          <div className="panel kontrol-sorun">
            <h2>{t('Kural ihlalleri ({n})', { n: report.violations.length })}</h2>
            <p className="hint">
              <T k="Program, **Ayarlar → Kurallar**'da girdiğiniz sınırları aşıyor." />
            </p>
            <table className="list">
              <thead>
                <tr>
                  <th className="w-col-lg">{t('Durum')}</th>
                  <th>{t('Açıklama')}</th>
                </tr>
              </thead>
              <tbody>
                {report.violations.map((v) => (
                  <tr key={v.key}>
                    <td>
                      <span className={`badge ${v.level === 'block' ? 'impossible' : 'tight'}`}>
                        {v.level === 'block' ? t('Kural dışı') : t('Uyarı')}
                      </span>
                    </td>
                    <td>{v.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {report.unplaceable.length > 0 && (
          <div className="panel kontrol-sorun">
            <h2>{t('Yerleşemeyen dersler ({n})', { n: report.unplaceable.length })}</h2>
            <p className="hint">
              {t('Bu derslerin yerleşmemiş saatleri var ama koyulacak boş hücre kalmamış.')}
            </p>
            <table className="list">
              <thead>
                <tr>
                  <th className="w-col-2xl">{t('Ders')}</th>
                  <th>{t('Sebep')}</th>
                </tr>
              </thead>
              <tbody>
                {report.unplaceable.map((u) => (
                  <tr key={u.lessonId}>
                    <td>{u.name}</td>
                    <td>{u.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

          {!report.hasProblem && conflicts.length === 0 && (
            <div className="panel">
              <p className="hint">
                {t('Kapalı saatte ders, kural ihlali ya da yerleşemeyen ders yok.')}
              </p>
            </div>
          )}
        </>
      )}

      {/* What to CHANGE so the tray empties. The `problems` view above lists
          `unplaceable`, which only holds lessons with no legal cell ANYWHERE —
          on my father's school that list is empty while five hours sit in the
          tray, so the reason bar's "Ayrıntı: Kontrol sekmesi" used to point at
          a screen that said "yerleşemeyen ders yok". This is the panel it
          meant. */}
      {view === 'remedies' && <Remedies state={state} />}

      {/* aSc's "Danışman" (Advisor): data that will not BLOCK a build but is
          worth a second look. Kept apart from the `problems` view above on
          purpose — aSc's own strip carries "Doğrulama" and "Danışman" as two
          separate buttons, and the "Sorun görünmüyor" box only answers the
          first question. */}
      {view === 'advisor' && (
        <div className="panel">
          <h2>{t('Danışman uyarıları ({n})', { n: report.advice.length })}</h2>
          <p className="hint">
            {t('Bunlar programı engellemez; veri girişinde gözden kaçmış olabilecek noktalardır.')}
          </p>
          {report.advice.length === 0 ? (
            <p className="hint">{t('Danışmanın söyleyecek bir şeyi yok.')}</p>
          ) : (
            // Bounded and scrolled in place — the pattern CapacityRows already
            // uses (`.stat-scroll`): a list that grows with the school must not
            // push the rest of the page down with it.
            <div className="stat-scroll">
              <table className="list">
                <thead>
                  <tr>
                    <th className="w-col-lg">{t('Durum')}</th>
                    <th>{t('Açıklama')}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.advice.map((a) => (
                    <tr key={a.key}>
                      <td>
                        <span className="badge tight">{t('Öneri')}</span>
                      </td>
                      <td>{a.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* The colour is the same mark the grid row and the pool card carry — a
          name without it makes the reader look the person up again. Rooms have
          none, so that Section is given no lookup. */}
      {view === 'teachers' && (
        <Section
          id="kontrol-ogretmenler"
          title={t('Öğretmenler')}
          rows={report.teachers}
          empty={t('Henüz öğretmen yok.')}
          colorOf={(id) => state.teachers.find((x) => x.id === id)?.color ?? null}
          description={t('Öğretmenin müsait saat sayısı, ona yüklenen ders saatinden az olamaz.')}
        />
      )}
      {view === 'classes' && (
        <Section
          id="kontrol-siniflar"
          title={t('Sınıflar')}
          rows={report.classes}
          empty={t('Henüz sınıf yok.')}
          colorOf={(id) => state.classes.find((c) => c.id === id)?.color ?? null}
          description={t('Sınıfa yüklenen toplam ders saati, sınıfın AÇIK olduğu saatlere sığmalı.')}
        />
      )}
      {view === 'rooms' && (
        <Section
          id="kontrol-derslikler"
          title={t('Derslikler')}
          rows={report.rooms}
          empty={t('Henüz derslik yok.')}
          description={t(
            'Aynı dersliği paylaşan sınıfların TOPLAM ders saati de haftaya sığmalı. En çok gözden kaçan darboğaz burasıdır.',
          )}
        />
      )}
    </div>
  );
}
