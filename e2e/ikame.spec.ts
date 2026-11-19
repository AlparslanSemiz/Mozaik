// İkame and the dated layer (schema v18, 2026-11-16).
//
// A teacher is not coming on a date: their page's "Bugün yok…" opens that
// date, their hours are listed with the teachers free then, and the one
// chosen lands in the saved plan without touching the base week. The Program
// strip's chip says the week has a change; the substitute's page counts it;
// the list prints; and a plan carrying it opens again with it.

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './kapan';
import { loadWorld, openSetup, savedState, savedText, settledText } from './helpers';
import { makeWorld } from '../src/pure/worlds';
import type { State } from '../src/leaf/model';

// A Tuesday. The school below teaches Tuesday and Wednesday.
const TODAY = new Date('2026-11-17T10:00:00');

function world(): State {
  const w = makeWorld({
    days: [
      { name: 'Salı', longBreakAfter: 0 },
      { name: 'Çarşamba', longBreakAfter: 0 },
    ],
    hours: 3,
    teachers: [
      { id: 'tAY', short: 'AY', subject: 'Fizik' },
      { id: 'tBK', short: 'BK', subject: 'Fizik' },
      { id: 'tCD', short: 'CD', subject: 'Kimya' },
    ],
    classes: [{ id: 'c510', name: '510', roomId: null }],
    lessons: [{ id: 'l1', classId: 'c510', teacherId: 'tAY', weeklyHours: 2 }],
    placements: { 'c510|0|0': 'l1', 'c510|1|1': 'l1' },
  });
  const names: Record<string, string> = {
    tAY: 'Ayşe Yılmaz',
    tBK: 'Bekir Kaya',
    tCD: 'Cem Doğan',
  };
  return { ...w, teachers: w.teachers.map((t) => ({ ...t, name: names[t.id]! })) };
}

test.describe('İkame', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(TODAY);
    await page.addInitScript(() => {
      window.print = () => {
        (window as unknown as { basildi: boolean }).basildi = true;
      };
    });
  });

  test('Bugün yok… o günü açıyor, seçilen ikame kayda giriyor, taban hafta değişmiyor', async ({
    page,
    browserName,
  }) => {
    await loadWorld(page, world(), 'Öğretmenler');
    await openSetup(page, 'Öğretmenler');
    const before = await settledText(page);
    await page.getByRole('button', { name: 'Ayşe Yılmaz', exact: true }).click();
    await page.getByRole('button', { name: 'Bugün yok…' }).click();

    const day = page.getByRole('dialog', { name: 'Salı 17 Kasım' });
    await expect(day).toBeVisible();
    // Opening writes nothing: closing now leaves the plan as it was.
    await page.keyboard.press('Escape');
    await expect(day).toHaveCount(0);
    expect((JSON.parse(await savedText(page)) as State).dated).toEqual(
      (JSON.parse(before) as State).dated,
    );
    await page.getByRole('button', { name: 'Bugün yok…' }).click();
    await expect(day).toBeVisible();
    // Only the window's button writes the absence.
    await day.getByRole('button', { name: 'Ayşe Yılmaz bugün yok olarak işaretle' }).click();
    // Another date moves the one-day absence with it, and back.
    await day.getByLabel('Tarih').fill('2026-11-18');
    await expect(page.getByRole('dialog', { name: 'Çarşamba 18 Kasım' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Yerine: 2 · 510' })).toBeVisible();
    await page.getByLabel('Tarih').fill('2026-11-17');
    await expect(day).toBeVisible();
    const pick = day.getByRole('combobox', { name: 'Yerine: 1 · 510' });
    // Same subject first; Cem teaches another one.
    await expect(pick.locator('option')).toHaveText([
      'Seçilmedi',
      'Boş geçsin',
      'Bekir Kaya · Fizik',
      'Cem Doğan · Kimya',
    ]);
    // Firefox's content process crashes ("Page crashed") under axe's
    // `aria-dialog-name` and `hidden-content` once the date page has changed
    // its date (by `fill` or a plain script setting the value, with or without
    // the fixed clock, date inputs removed or not); before the change, and in
    // Chromium, the same scan is clean. A page cannot crash a browser, so it is
    // the browser's; Firefox runs the rest of the scan (2026-11-19, cila/gece).
    const firefoxCrash = browserName === 'firefox' ? ['aria-dialog-name', 'hidden-content'] : [];
    const scan = await new AxeBuilder({ page })
      .include('[role=dialog]')
      .disableRules(['color-contrast', ...firefoxCrash])
      .analyze();
    expect(scan.violations.map((v) => v.id)).toEqual([]);

    await pick.selectOption({ label: 'Bekir Kaya · Fizik' });
    // The absence and the cover are two saves; the second is the one asked about.
    await expect
      .poll(async () => (JSON.parse(await savedText(page)) as State).dated)
      .toEqual({
        absent: [{ id: 'tAY', from: '2026-11-17', to: '2026-11-17' }],
        covers: [{ date: '2026-11-17', classId: 'c510', hour: 0, teacherId: 'tBK' }],
      });
    const saved = await savedState(page, before);
    expect(saved.programs[0]!.placements).toEqual(world().programs[0]!.placements);

    // The list on paper: the one table, and nothing else.
    await day.getByRole('button', { name: 'Yazdır' }).click();
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { basildi?: boolean }).basildi))
      .toBe(true);
    const paper = page.locator('.print-one-box');
    await expect(paper.locator('h1')).toHaveText('İkame listesi · Salı 17 Kasım');
    await expect(paper.locator('tr').nth(1)).toHaveText(/1510Ayşe YılmazBekir Kaya/);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(paper).toHaveCount(0);

    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');

    // The substitute's page counts it.
    await page.getByRole('button', { name: 'Bekir Kaya', exact: true }).click();
    await expect(page.getByText('İkame: bu hafta 1, toplam 1 saat')).toBeVisible();
    await page.keyboard.press('Escape');

    // The Program strip says this week has a change.
    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Bu hafta: 17–18 Kasım, 1 değişiklik' }),
    ).toBeVisible();
  });

  test('tarihli değişiklikleri taşıyan plan dosyası yeniden açılıyor, hafta geri alınıyor', async ({
    page,
    browserName,
  }) => {
    const w = {
      ...world(),
      dated: {
        absent: [{ id: 'tAY', from: '2026-11-17', to: '2026-11-17' }],
        covers: [{ date: '2026-11-17', classId: 'c510', hour: 0, teacherId: null }],
      },
    };
    await loadWorld(page, w);
    const before = await settledText(page);
    expect((JSON.parse(before) as State).dated).toEqual(w.dated);

    const chip = page.getByRole('button', { name: 'Bu hafta: 17–18 Kasım, 1 değişiklik' });
    // WebKit (Safari, iPad) does not focus a button on a click or a tap, so a
    // dialog opened by the mouse has no opener to go back to and the keyboard
    // lands on <main> (useReturnFocus's fallback). Opened from the keyboard,
    // the way back to the chip is the one to check there.
    if (browserName === 'webkit') {
      await chip.focus();
      await page.keyboard.press('Enter');
    } else await chip.click();
    const day = page.getByRole('dialog', { name: 'Salı 17 Kasım' });
    await expect(day.getByRole('combobox', { name: 'Yerine: 1 · 510' })).toHaveValue('-');
    await day.getByRole('button', { name: 'Bu haftanın değişikliklerini sil' }).click();
    await expect(day.getByText('Bu gün değişen ders yok.')).toBeVisible();
    expect((await savedState(page, before)).dated).toEqual({ absent: [], covers: [] });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Bugün kim yok?' })).toBeFocused();
  });

  test('bir ders yalnız bu hafta başka saate taşınıyor, ızgara o haftayı işaretli gösteriyor', async ({
    page,
  }) => {
    await loadWorld(page, world());
    const before = await settledText(page);
    await page.getByRole('button', { name: 'Bugün kim yok?' }).click();
    const day = page.getByRole('dialog', { name: 'Salı 17 Kasım' });
    await day.getByRole('combobox', { name: 'Bir dersi değiştir…' }).selectOption({ index: 1 });
    const pick = day.getByRole('combobox', { name: 'Yerine: 1 · 510' });
    await expect(pick).toHaveValue('-');
    await pick.selectOption({ label: '3. saate' });
    await expect
      .poll(async () => (JSON.parse(await savedText(page)) as State).dated.covers)
      .toEqual([{ date: '2026-11-17', classId: 'c510', hour: 0, teacherId: null, to: 2 }]);
    expect((await savedState(page, before)).programs[0]!.placements).toEqual(
      world().programs[0]!.placements,
    );

    await day.getByRole('button', { name: 'Programda göster' }).click();
    const bar = page.getByRole('region', { name: '17–18 Kasım' });
    await expect(
      page.getByRole('button', { name: 'Bu hafta: 17–18 Kasım, 1 değişiklik' }),
    ).toBeVisible();
    await expect(bar).toContainText('Değişen');
    await expect(page.locator('.program-body.previewing .card.mark-moved')).toHaveCount(1);
    await bar.getByRole('button', { name: 'Temel haftaya dön' }).click();
    await expect(bar).toBeHidden();
    await expect(page.locator('.card.mark-moved')).toHaveCount(0);
  });
  test('gelmeyenin soru çözüm saati ayrı satır: ikame istemiyor, sayılmıyor, kâğıtta da var', async ({
    page,
  }) => {
    // Ayşe studies on Tuesday at the third hour and is away that day.
    const base = world();
    const w = {
      ...base,
      programs: base.programs.map((p) => ({ ...p, study: { 'tAY|0|2': 1 as const } })),
      dated: { absent: [{ id: 'tAY', from: '2026-11-17', to: '2026-11-17' }], covers: [] },
    };
    await loadWorld(page, w);
    // The absence is the week's one change; the hour adds none.
    await page.getByRole('button', { name: 'Bu hafta: 17–18 Kasım, 1 değişiklik' }).click();
    const day = page.getByRole('dialog', { name: 'Salı 17 Kasım' });
    const rows = day.locator('table.list tbody tr');
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(1)).toHaveText('3Soru çözüm saatiAyşe Yılmazİkame gerekmez');
    // No chooser for it: the one chooser is the lesson's.
    await expect(day.getByRole('combobox', { name: /^Yerine:/ })).toHaveCount(1);

    await day.getByRole('button', { name: 'Yazdır' }).click();
    const paper = page.locator('.print-one-box');
    await expect(paper.locator('tr').nth(2)).toHaveText(
      '3Soru çözüm saatiAyşe Yılmazİkame gerekmez',
    );
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(paper).toHaveCount(0);

    // Another day: Ayşe is here on Wednesday, nothing to list.
    await day.getByLabel('Tarih').fill('2026-11-18');
    await expect(page.getByRole('dialog', { name: 'Çarşamba 18 Kasım' })).toBeVisible();
    await expect(page.getByText('Bu gün değişen ders yok.')).toBeVisible();
  });

  // Review 3, finding 1 (pitfall 223): Chromium fires `input` for every typed
  // segment, so typing "25" into the day wrote the 2nd first. The absence
  // ended on 2 November, the three covers after it went, and the row left
  // the page without a word. The box now writes when the typing is done.
  test('Son gün rakam rakam yazılırken ikameler duruyor; gerçekten kısalınca bildirim ve Geri al', async ({
    page,
    browserName,
  }) => {
    const w = {
      ...world(),
      dated: {
        absent: [{ id: 'tAY', from: '2026-10-28', to: '2026-11-18' }],
        covers: [
          { date: '2026-11-04', classId: 'c510', hour: 1, teacherId: 'tBK' },
          { date: '2026-11-10', classId: 'c510', hour: 0, teacherId: 'tBK' },
          { date: '2026-11-17', classId: 'c510', hour: 0, teacherId: 'tBK' },
        ],
      },
    };
    await loadWorld(page, w);
    const before = await settledText(page);
    await page.getByRole('button', { name: /^Bu hafta/ }).click();
    const day = page.getByRole('dialog', { name: 'Salı 17 Kasım' });
    const box = day.getByLabel('Son gün: Ayşe Yılmaz');
    // The day's segment. Playwright's Chromium and Firefox lay the box out as
    // month/day/year whatever the locale, so the day is one Tab in; WebKit
    // follows tr-TR (day.month.year) and starts on the day.
    const toDay = async () => {
      await box.focus();
      if (browserName !== 'webkit') await page.keyboard.press('Tab');
    };
    await toDay();
    // Esc on a typed draft takes the draft back, and only that. Not in
    // Firefox: it reports no value for the "2" (no draft), so its Esc closes
    // the window as anywhere else. WebKit, like Chromium, reports the 2nd.
    if (browserName !== 'firefox') {
      await page.keyboard.type('2');
      await page.keyboard.press('Escape');
      await expect(day).toBeVisible();
      await expect(box).toHaveValue('2026-11-18');
      // "2" and "5" as two keys, from the box's start again.
      await box.blur();
      await toDay();
    }
    await page.keyboard.type('25', { delay: 150 });
    // Typed, not forgotten: the box shows it, and the row is still there.
    await expect(box).toHaveValue('2026-11-25');
    await page.keyboard.press('Enter');
    await expect
      .poll(async () => (JSON.parse(await savedText(page)) as State).dated)
      .toEqual({ ...w.dated, absent: [{ id: 'tAY', from: '2026-10-28', to: '2026-11-25' }] });
    expect((JSON.parse(before) as State).dated).toEqual(w.dated);
    // A longer absence costs nothing: no notice.
    await expect(page.getByText(/ikame kalktı/)).toHaveCount(0);

    // Now really shorter (a date chosen at once, as the calendar does): the
    // cover on the 17th goes, and that is said, with the way back.
    await box.fill('2026-11-10');
    const said = page.getByText('Ayşe Yılmaz için son gün Salı 10 Kasım; 1 ikame kalktı.');
    await expect(said).toBeVisible();
    await expect
      .poll(async () => (JSON.parse(await savedText(page)) as State).dated.covers.length)
      .toBe(2);
    await expect(box).toHaveCount(0);
    // Its row left the page: the keyboard is on the list's heading, not lost.
    await expect(day.getByRole('heading', { name: 'Yok olanlar' })).toBeFocused();
    await page.getByRole('button', { name: 'Geri al', exact: true }).last().click();
    await expect
      .poll(async () => (JSON.parse(await savedText(page)) as State).dated)
      .toEqual({ ...w.dated, absent: [{ id: 'tAY', from: '2026-10-28', to: '2026-11-25' }] });
    // The page stayed open under the notice, and the row is back.
    await expect(box).toHaveValue('2026-11-25');
  });

  // Review 4, finding 1 (pitfall 223): Chromium's calendar sends an `input`
  // for every arrow inside it, with no key on the page. 18 → ← 17 → ← 16
  // wrote both, the row left under the open calendar. Now what the calendar
  // shows is a draft until it closes on a choice, written once.
  const shortened = {
    absent: [{ id: 'tAY', from: '2026-10-28', to: '2026-11-18' }],
    covers: [
      { date: '2026-11-04', classId: 'c510', hour: 1, teacherId: 'tBK' },
      { date: '2026-11-10', classId: 'c510', hour: 0, teacherId: 'tBK' },
      { date: '2026-11-17', classId: 'c510', hour: 0, teacherId: 'tBK' },
    ],
  };
  test('takvimde oklarla gezinmek yazmıyor; seçim tek seferde, bildirimle', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Chromium’un takvimi');
    const w = { ...world(), dated: shortened };
    await loadWorld(page, w);
    await page.getByRole('button', { name: /^Bu hafta/ }).click();
    const day = page.getByRole('dialog', { name: 'Salı 17 Kasım' });
    const box = day.getByLabel('Son gün: Ayşe Yılmaz');
    const dated = async () => (JSON.parse(await savedText(page)) as State).dated;

    // Opened with the keyboard, walked two days back: shown, not written.
    await box.focus();
    await page.keyboard.press('Alt+ArrowDown');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(box).toHaveValue('2026-11-16');
    expect(await dated()).toEqual(shortened);
    // Enter chooses: one write, one notice, one way back to the 18th.
    await page.keyboard.press('Enter');
    await expect(
      page.getByText('Ayşe Yılmaz için son gün Pazartesi 16 Kasım; 1 ikame kalktı.'),
    ).toBeVisible();
    await expect.poll(dated).toEqual({
      absent: [{ id: 'tAY', from: '2026-10-28', to: '2026-11-16' }],
      covers: shortened.covers.slice(0, 2),
    });
    await expect(box).toHaveCount(0);
    await page.getByRole('button', { name: 'Geri al', exact: true }).last().click();
    await expect.poll(dated).toEqual(shortened);
    await expect(box).toHaveValue('2026-11-18');

    // Esc in the calendar takes the walk back, and only that.
    await box.focus();
    await page.keyboard.press('Alt+ArrowDown');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Escape');
    await expect(day).toBeVisible();
    await expect(box).toHaveValue('2026-11-18');
    expect(await dated()).toEqual(shortened);
    await box.blur();
    // A date chosen outside the calendar's walk (the mouse's one click) is written at once.
    await box.fill('2026-11-16');
    await expect(
      page.getByText('Ayşe Yılmaz için son gün Pazartesi 16 Kasım; 1 ikame kalktı.'),
    ).toBeVisible();
    await expect.poll(async () => (await dated()).covers.length).toBe(2);
  });
});
