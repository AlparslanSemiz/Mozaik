// Persistence, backups and schema migration: the layer where a mistake costs
// my father his saved timetable, not just a wrong pixel.

import { beklenenHata, expect, test } from './kapan';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { SCHEMA_VERSION } from '../src/leaf/model/types';
import {
  FILE,
  FIXTURE,
  answerDialog,
  dragAndDrop,
  mainList,
  open,
  openFileMenu,
  openPerson,
  openSettings,
  openSetup,
  openWithSample,
  openedWithoutQuestion,
  reopen,
  savedText,
  KLASOR_YALNIZ_CHROMIUM,
  SAYDAM_GORUNTU_FIREFOX_YOK,
} from './helpers';

test.describe('1. Kalıcılık — file:// altında', () => {
  test('otomatik kayıt çalışıyor ve uyarı çıkmıyor', async ({ page }) => {
    await open(page);
    // If the warning shows, localStorage does not work under file://.
    await expect(page.locator('.save-warning')).toHaveCount(0);
  });

  test('yerleştirilen ders sayfa kapatılıp açılınca duruyor', async ({ page }) => {
    await openWithSample(page);
    await dragAndDrop(page);
    await expect(page.locator('table.grid .card')).not.toHaveCount(0);
    const before = await page.locator('table.grid .card').count();

    // Auto-save is debounced by 400 ms
    await page.waitForTimeout(700);
    await reopen(page);
    await page.getByRole('button', { name: 'Program', exact: true }).click();

    await expect(page.locator('table.grid .card')).toHaveCount(before);
  });
});

test.describe('5. Yedek ve şema göçü', () => {
  test('yedek düğmeleri: adlar açık, Sıfırla ayrı, not ızgaradan yer çalmıyor', async ({
    page,
  }) => {
    await openWithSample(page);

    // The old names said what the file format was, not what the button does
    // Kaydet on the bar, Dosyadan aç in Dosya ▾ (Sadeleşme, 2026-11-16).
    await expect(
      page.locator('.topbar').getByRole('button', { name: 'Kaydet', exact: true }),
    ).toBeVisible();
    await openFileMenu(page);
    await expect(page.getByRole('menuitem', { name: 'Dosyadan aç', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Yedek indir' })).toHaveCount(0);

    // Where the teaching went. The sentence used to be 400px of explanation on
    // the top bar; C9 moved it to Ayarlar → Hakkında, beside the report that says
    // where the data actually IS, and left a short version on the save
    // button's own tooltip — which is where somebody about to click it looks.
    await expect(
      page.locator('.topbar').getByRole('button', { name: 'Kaydet', exact: true }),
    ).toHaveAttribute('title', /kendiliğinden saklıyor/);

    // Since 2026-11-16 the tooltip alone says it: the same sentence in
    // Hakkında's folded "Teknik bilgiler" was a second copy nobody opened.
    await expect(page.getByRole('button', { name: 'Sıfırla' })).toHaveCount(0);
    await openSettings(page, 'Hakkında');

    // "Sıfırla" is not in the top bar at all any more: it was one careless
    // click from "Dosyadan aç" and it cannot be undone. It is in Ayarlar > Hakkında.
    await expect(page.getByRole('button', { name: 'Her şeyi sil' })).toBeVisible();
  });

  test('yedek indirilebiliyor', async ({ page }) => {
    await openWithSample(page);
    const download = page.waitForEvent('download');
    await page.locator('.topbar').getByRole('button', { name: 'Kaydet', exact: true }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^ders-programi-\d{4}-\d{2}-\d{2}-\d{4}\.json$/);
  });

  test('indirmenin blob adresi tıklamadan sonra da okunuyor, ve tarihi düğmede', async ({
    page,
  }) => {
    // Web audit, 2026-11-16: the object URL was revoked in the same tick as
    // the click, and some WebKit builds read the blob AFTER the click, so the
    // download came out empty or not at all. The URL now lives on for half a
    // minute; this reads it back right after the click, which a same-tick
    // revoke would fail.
    await page.addInitScript(() => {
      const real = URL.createObjectURL.bind(URL);
      (window as unknown as { __bloblar: string[] }).__bloblar = [];
      URL.createObjectURL = (b: Blob | MediaSource) => {
        const url = real(b);
        (window as unknown as { __bloblar: string[] }).__bloblar.push(url);
        return url;
      };
    });
    await openWithSample(page);
    const kaydet = page.locator('.topbar').getByRole('button', { name: 'Kaydet', exact: true });
    await expect(kaydet).not.toHaveAttribute('title', /Son plan dosyası/);
    const download = page.waitForEvent('download');
    await kaydet.click();
    await download;
    const text = await page.evaluate(async () => {
      const urls = (window as unknown as { __bloblar: string[] }).__bloblar;
      const res = await fetch(urls[urls.length - 1]!);
      return res.text();
    });
    expect(JSON.parse(text)).toHaveProperty('schemaVersion');
    // The day of that file, in the button's own tooltip (fileSaved.ts).
    await expect(kaydet).toHaveAttribute('title', /Son plan dosyası: \d{1,2} \S+ \d{4}\./);
  });

  test('rename öncesi indirilmiş (v1) yedek hâlâ açılıyor', async ({ page }) => {
    // The one test that proves the schemaVersion 1 -> 2 migration works on the
    // real path: a backup file downloaded before the rename, picked through the
    // actual file dialog. Every backup my father already has is v1.
    await open(page);

    const v1 = {
      semaSurumu: 1,
      ayar: { gunler: ['Pazartesi', 'Salı'], saatler: ['1', '2', '3', '4'] },
      derslikler: [{ id: 'dA', ad: 'A' }],
      ogretmenler: [{ id: 'oMC', ad: 'Mehmet Çelik', kisaltma: 'MÇ', brans: 'Matematik', renk: 0 }],
      siniflar: [{ id: 's510', ad: '510', derslikId: 'dA' }],
      dersler: [{ id: 'x1', sinifId: 's510', ogretmenId: 'oMC', haftalikSaat: 2, blok: 2 }],
      musaitDegil: { 'oMC|1|0': 1 },
      yerlesim: { 's510|0|0': 'x1', 's510|0|1': 'x1' },
    };

    await page.locator('input[type=file]').setInputFiles({
      name: 'ders-programi-2026-08-01-0900.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(v1)),
    });
    await openedWithoutQuestion(page);

    // The teacher, the class and the placed 2-hour block all survived.
    await page.getByRole('button', { name: 'Program', exact: true }).click();
    // ONE card, and it stands for TWO hours: since 2026-08-27 a two-hour
    // block is drawn as a single wide cell rather than two cards with their
    // touching corners squared off. Counting the cells it COVERS is the
    // stronger claim anyway — it is what "the block survived" actually means,
    // and it would still be 2 if the drawing changed back.
    await expect(page.locator('table.grid .card')).toHaveCount(1);
    await expect(page.locator('table.grid td:has(.card)')).toHaveAttribute('colspan', '2');
    await expect(page.locator('tbody .row-head').first()).toContainText('MÇ');
    await expect(page.locator('table.grid .card').first()).toContainText('510');
  });

  test('günlük saat azaltılınca taşan dersler temizleniyor', async ({ page }) => {
    await openWithSample(page);
    await dragAndDrop(page);
    await openSettings(page, 'Zil ve günler');

    const hourBox = page.getByLabel('Günlük saat sayısı');
    await hourBox.fill('4');
    await hourBox.blur();

    await page.getByRole('button', { name: 'Program', exact: true }).click();
    // 12 -> 4 hours: 4 columns left per day, 6 days
    await expect(page.locator('tbody tr').first().locator('td')).toHaveCount(24);
  });

  test('v2 biçimli yedek (düz metin günler) açılıyor, blok yerinde kalıyor', async ({ page }) => {
    // The v2 -> v3 migration on the REAL path. Every backup downloaded between
    // the English rename and this version has plain string days and no rules.
    await open(page);

    const v2 = {
      schemaVersion: 2,
      settings: { days: ['Cuma', 'Cumartesi'], hours: ['1', '2', '3', '4'] },
      rooms: [{ id: 'dA', name: 'A' }],
      teachers: [{ id: 'oMC', name: 'Mehmet Çelik', short: 'MÇ', subject: 'Matematik', color: 0 }],
      classes: [{ id: 's510', name: '510', roomId: 'dA' }],
      lessons: [{ id: 'x1', classId: 's510', teacherId: 'oMC', weeklyHours: 2, blockSize: 2 }],
      unavailable: { 'oMC|1|0': 1 },
      placements: { 's510|0|0': 'x1', 's510|0|1': 'x1' },
    };

    await page.locator('input[type=file]').setInputFiles({
      name: 'ders-programi-2026-08-20-1200.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(v2)),
    });
    await openedWithoutQuestion(page);

    await page.getByRole('button', { name: 'Program', exact: true }).click();
    // ONE card, and it stands for TWO hours: since 2026-08-27 a two-hour
    // block is drawn as a single wide cell rather than two cards with their
    // touching corners squared off. Counting the cells it COVERS is the
    // stronger claim anyway — it is what "the block survived" actually means,
    // and it would still be 2 if the drawing changed back.
    await expect(page.locator('table.grid .card')).toHaveCount(1);
    await expect(page.locator('table.grid td:has(.card)')).toHaveAttribute('colspan', '2');
    await expect(page.locator('.day-head').first()).toHaveText('Cuma');
    // The bell times the migration filled in are visible in the header.
    // In the hour heading's title since 2026-11-16 (K6: the grid draws no clock).
    await expect(page.locator('table.grid thead th[data-col]').first()).toHaveAttribute(
      'title',
      /^09:00–/,
    );
  });

  test('v3 biçimli yedek (branş kısaltması yokken) açılıyor, blok yerinde kalıyor', async ({
    page,
  }) => {
    // The v3 -> v4 migration on the REAL path. Every backup downloaded between
    // v0.6 and v0.7 has no settings.subjectShorts at all. If this file does not
    // open, that is data loss, not a bug.
    await open(page);

    const v3 = {
      schemaVersion: 3,
      settings: {
        schoolName: 'Semiz Kurs',
        days: [
          { name: 'Salı', longBreakAfter: 5 },
          { name: 'Çarşamba', longBreakAfter: 5 },
        ],
        hours: ['1', '2', '3', '4'],
        bell: { start: '09:00', lessonMinutes: 40, breakMinutes: 10, longBreakMinutes: 30 },
        limits: { maxConsecutive: 0, maxPerDay: 0, minPerDay: 0, maxSameLessonPerDay: 0 },
        rules: {
          maxConsecutive: 'block',
          maxPerDay: 'block',
          minPerDay: 'warn',
          maxSameLessonPerDay: 'block',
        },
        // no subjectShorts here — that is the whole point
      },
      rooms: [{ id: 'dA', name: 'A' }],
      teachers: [
        {
          id: 'oMC',
          name: 'Mehmet Çelik',
          short: 'MÇ',
          subject: 'Matematik',
          color: 0,
          limits: { maxConsecutive: null, maxPerDay: null, minPerDay: null },
        },
      ],
      classes: [{ id: 's510', name: '510', roomId: 'dA' }],
      lessons: [
        {
          id: 'x1',
          classId: 's510',
          teacherId: 'oMC',
          weeklyHours: 2,
          blockSize: 2,
          maxPerDay: null,
        },
      ],
      unavailable: { 'oMC|1|0': 1 },
      placements: { 's510|0|0': 'x1', 's510|0|1': 'x1' },
    };

    await page.locator('input[type=file]').setInputFiles({
      name: 'ders-programi-2026-08-24-1500.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(v3)),
    });
    await openedWithoutQuestion(page);

    await page.getByRole('button', { name: 'Program', exact: true }).click();
    // ONE card, and it stands for TWO hours: since 2026-08-27 a two-hour
    // block is drawn as a single wide cell rather than two cards with their
    // touching corners squared off. Counting the cells it COVERS is the
    // stronger claim anyway — it is what "the block survived" actually means,
    // and it would still be 2 if the drawing changed back.
    await expect(page.locator('table.grid .card')).toHaveCount(1);
    await expect(page.locator('table.grid td:has(.card)')).toHaveAttribute('colspan', '2');
    await expect(page.locator('.day-head').first()).toHaveText('Salı');
    await expect(page.locator('tbody .row-head').first()).toContainText('MÇ');

    // The built-in table applies straight away: the class view says "Mat"
    await page.getByRole('button', { name: 'Sınıf görünümü' }).click();
    await expect(page.locator('table.grid .card').first()).toContainText('Mat');
  });

  test('v4 biçimli yedek (sınıf rengi ve branş listesi yokken) açılıyor', async ({ page }) => {
    // The v4 -> v5 migration on the REAL path. A v4 file has no ClassGroup.color
    // and no settings.subjects, and its teacher colours come from a palette that
    // only had twelve entries — so two of these three teachers share one.
    await open(page);

    const v4 = {
      schemaVersion: 4,
      settings: {
        schoolName: 'Semiz Kurs',
        days: [
          { name: 'Salı', longBreakAfter: 5 },
          { name: 'Çarşamba', longBreakAfter: 5 },
        ],
        hours: ['1', '2', '3', '4'],
        bell: { start: '09:00', lessonMinutes: 40, breakMinutes: 10, longBreakMinutes: 30 },
        limits: { maxConsecutive: 0, maxPerDay: 0, minPerDay: 0, maxSameLessonPerDay: 0 },
        rules: {
          maxConsecutive: 'block',
          maxPerDay: 'block',
          minPerDay: 'warn',
          maxSameLessonPerDay: 'block',
        },
        subjectShorts: { matematik: 'Mtk' },
        // no `subjects` here — that is the whole point
      },
      rooms: [{ id: 'dA', name: 'A' }],
      teachers: [
        {
          id: 'oMC',
          name: 'Mehmet Çelik',
          short: 'MÇ',
          subject: 'Matematik',
          color: 3,
          limits: { maxConsecutive: null, maxPerDay: null, minPerDay: null },
        },
        {
          id: 'oAY',
          name: 'Ayşe Yıldız',
          short: 'AY',
          subject: 'Fizik',
          color: 3, // the collision an old twelve-colour file is full of
          limits: { maxConsecutive: null, maxPerDay: null, minPerDay: null },
        },
      ],
      // no `color` on either class
      classes: [
        { id: 's510', name: '510', roomId: 'dA' },
        { id: 's511', name: '511', roomId: null },
      ],
      lessons: [
        {
          id: 'x1',
          classId: 's510',
          teacherId: 'oMC',
          weeklyHours: 2,
          blockSize: 2,
          maxPerDay: null,
        },
      ],
      unavailable: { 'oMC|1|0': 1 },
      placements: { 's510|0|0': 'x1', 's510|0|1': 'x1' },
    };

    await page.locator('input[type=file]').setInputFiles({
      name: 'ders-programi-2026-08-24-1900.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(v4)),
    });
    await openedWithoutQuestion(page);

    // The laid-out block survived the migration untouched.
    await page.getByRole('button', { name: 'Program', exact: true }).click();
    // ONE card, and it stands for TWO hours: since 2026-08-27 a two-hour
    // block is drawn as a single wide cell rather than two cards with their
    // touching corners squared off. Counting the cells it COVERS is the
    // stronger claim anyway — it is what "the block survived" actually means,
    // and it would still be 2 if the drawing changed back.
    await expect(page.locator('table.grid .card')).toHaveCount(1);
    await expect(page.locator('table.grid td:has(.card)')).toHaveAttribute('colspan', '2');
    await expect(page.locator('table.grid .card').first()).toContainText('510');

    // The two teachers no longer share a colour...
    await openSetup(page, 'Öğretmenler');
    const teacherColors = await page
      .locator('table.list tbody tr .person-open .row-dot')
      .evaluateAll((list) => list.map((el) => getComputedStyle(el).backgroundColor));
    expect(teacherColors).toHaveLength(2);
    expect(new Set(teacherColors).size).toBe(2);

    // ...and the classes were given colours of their own.
    await openSetup(page, 'Sınıflar');
    const classColors = await page
      .locator('table.list tbody tr .person-open .row-dot')
      .evaluateAll((list) => list.map((el) => getComputedStyle(el).backgroundColor));
    expect(classColors).toHaveLength(2);
    expect(new Set(classColors).size).toBe(2);

    // The hand-written override still wins over the built-in table.
    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await page.getByRole('button', { name: 'Sınıf görünümü' }).click();
    await expect(page.locator('table.grid .card').first()).toContainText('Mtk');
  });

  test('v16 biçimli yedek (öğretmen e-postası yokken) açılıyor, yazılan adres bugünkü sürümle duruyor', async ({
    page,
  }) => {
    // The v16 -> v17 migration on the real path: the example file the schema
    // recipe writes (scripts/sema-ornek.mjs), picked through the file dialog.
    await open(page);
    await page.locator('input[type=file]').setInputFiles({
      name: 'ders-programi-2026-10-24-1900.json',
      mimeType: 'application/json',
      buffer: readFileSync(resolve('src/fixtures/v16.json')),
    });
    await openedWithoutQuestion(page);

    await openSetup(page, 'Öğretmenler');
    // On the teacher's page since 2026-11-16 (K5).
    const eposta = async (n: number) =>
      (await openPerson(page, n)).getByRole('textbox', { name: 'E-posta' });
    await expect(await eposta(1)).toHaveValue('');
    await page.keyboard.press('Escape');
    const kutu = await eposta(0);
    await expect(kutu).toHaveValue('');

    await kutu.fill('  mehmet.celik@example.com ');
    await kutu.press('Tab');
    // On the address itself: the load already wrote the plan as v18, before
    // the address was typed, and the store writes 400 ms after a change.
    const kayit = async () =>
      JSON.parse((await savedText(page)) || '{}') as {
        schemaVersion?: number;
        teachers?: Array<{ email: string }>;
      };
    await expect
      .poll(async () => (await kayit()).teachers?.map((t) => t.email))
      .toEqual(['mehmet.celik@example.com', '']);
    // The version of today's build, not a number: each schema bump broke this line.
    expect((await kayit()).schemaVersion).toBe(SCHEMA_VERSION);

    await reopen(page);
    await openSetup(page, 'Öğretmenler');
    await expect(await eposta(0)).toHaveValue('mehmet.celik@example.com');
  });
});

// ---------------------------------------------------------------------------
// Undo / redo
//
// Dropping a card in the wrong place happens constantly, so this is a basic
// function rather than a nicety — and until now exactly one Ctrl+Z was tested.

test.describe('28. Geri al / ileri al', () => {
  // "İleri al" is an item of Dosya ▾ since 2026-11-16 (Sadeleşme): Ctrl+Y and
  // the menu, the bar keeps Geri al alone.
  const redoEnabled = async (page: import('@playwright/test').Page) => {
    await openFileMenu(page);
    const item = page.getByRole('menuitem', { name: /İleri al/ });
    const on = (await item.getAttribute('data-disabled')) === null;
    await page.keyboard.press('Escape');
    return on;
  };
  const redo = async (page: import('@playwright/test').Page) => {
    await openFileMenu(page);
    await page.getByRole('menuitem', { name: /İleri al/ }).click();
  };

  test('açılışta ikisi de kapalı', async ({ page }) => {
    await open(page);
    await expect(
      page.locator('.topbar').getByRole('button', { name: 'Geri al', exact: true }),
    ).toBeDisabled();
    expect(await redoEnabled(page)).toBe(false);
  });

  test('düğmelerle üç adım geri, üç adım ileri', async ({ page }) => {
    await open(page);
    await openSetup(page, 'Derslikler');
    const box = page.getByPlaceholder('Derslik adı, örn. A');
    for (const name of ['A', 'B', 'C']) {
      await box.fill(name);
      await page.getByRole('button', { name: 'Ekle', exact: true }).click();
    }
    await expect(mainList(page).locator('tbody tr')).toHaveCount(3);

    const back = page.locator('.topbar').getByRole('button', { name: 'Geri al', exact: true });
    for (const expected of [2, 1, 0]) {
      await back.click();
      await expect(mainList(page).locator('tbody tr')).toHaveCount(expected);
    }
    await expect(back).toBeDisabled();

    for (const expected of [1, 2, 3]) {
      await redo(page);
      await expect(mainList(page).locator('tbody tr')).toHaveCount(expected);
    }
    expect(await redoEnabled(page)).toBe(false);
  });

  test('geri aldıktan sonra yeni bir değişiklik ileriyi siliyor', async ({ page }) => {
    await open(page);
    await openSetup(page, 'Derslikler');
    const box = page.getByPlaceholder('Derslik adı, örn. A');
    await box.fill('A');
    await page.getByRole('button', { name: 'Ekle', exact: true }).click();
    await box.fill('B');
    await page.getByRole('button', { name: 'Ekle', exact: true }).click();

    await page.locator('.topbar').getByRole('button', { name: 'Geri al', exact: true }).click();
    expect(await redoEnabled(page)).toBe(true);

    await box.fill('C');
    await page.getByRole('button', { name: 'Ekle', exact: true }).click();
    expect(await redoEnabled(page)).toBe(false);
    await expect(mainList(page).locator('tbody tr')).toHaveCount(2);
  });

  test('metin kutusundayken Ctrl+Z programı geri almıyor', async ({ page }) => {
    await open(page);
    await openSetup(page, 'Derslikler');
    const box = page.getByPlaceholder('Derslik adı, örn. A');
    await box.fill('A');
    await page.getByRole('button', { name: 'Ekle', exact: true }).click();
    await expect(mainList(page).locator('tbody tr')).toHaveCount(1);

    // Inside a text box Ctrl+Z belongs to the box, not to the timetable.
    await box.click();
    await box.fill('yanlış');
    await page.keyboard.press('Control+z');
    await expect(mainList(page).locator('tbody tr')).toHaveCount(1);
  });

  test('yedek yüklemek geçmişi sıfırlıyor', async ({ page }) => {
    await open(page);
    await openSetup(page, 'Derslikler');
    await page.getByPlaceholder('Derslik adı, örn. A').fill('A');
    await page.getByRole('button', { name: 'Ekle', exact: true }).click();
    await expect(
      page.locator('.topbar').getByRole('button', { name: 'Geri al', exact: true }),
    ).toBeEnabled();

    await page.locator('input[type=file]').setInputFiles({
      name: 'ders-programi-2026-08-25-1200.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(FIXTURE)),
    });
    await answerDialog(page);

    await expect(
      page.locator('.topbar').getByRole('button', { name: 'Geri al', exact: true }),
    ).toBeDisabled();
  });
});

// ---------------------------------------------------------------------------
// Failure paths. Every one of these ends in data loss if it goes wrong quietly.

test.describe('29. Hata yolları', () => {
  test('bozuk dosya açıkça reddediliyor, program bozulmuyor', async ({ page }) => {
    await openWithSample(page);
    const before = await page.locator('table.grid tbody tr').count();

    await page.locator('input[type=file]').setInputFiles({
      name: 'bozuk.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{ bu json değil'),
    });

    // Read while it is on screen, then dismiss it: the dialog is the program's
    // own now, so the text is in the DOM rather than in a browser event.
    const said = await answerDialog(page);
    expect(said).toContain('Bu dosya okunamadı');
    // What to pick instead, in the words of the button he saved it with.
    expect(said).toContain('Bu, Mozaik’in kaydettiği bir dosya değil.');
    expect(said).toContain('Kaydet');
    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await expect(page.locator('table.grid tbody tr')).toHaveCount(before);
  });

  // A first run that opens last term's file had a red question counting
  // "Şu an: 0 öğretmen, 0 sınıf" — a warning about nothing.
  test('boş plana dosya açmak soru sormuyor, ama dolu plana açmak soruyor', async ({ page }) => {
    await open(page);
    const file = {
      name: 'ders-programi-2026-08-25-1200.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(FIXTURE)),
    };
    await page.locator('input[type=file]').setInputFiles(file);
    await openedWithoutQuestion(page);
    await expect.poll(() => savedText(page)).toContain('Mehmet Çelik');

    await page.locator('input[type=file]').setInputFiles(file);
    expect(await answerDialog(page, 'cancel')).toContain('Açık olan planın yerine geçecek');
  });

  // TB1: a file whose lesson list holds a null row threw out of the reader,
  // and the top bar said nothing at all.
  test('bozuk satırlı dosya okunamadı diye reddediliyor, kayıtlı plan aynı kalıyor', async ({
    page,
  }) => {
    await openWithSample(page);
    const saved = await savedText(page);
    const broken = structuredClone(FIXTURE) as unknown as { lessons: unknown[] };
    broken.lessons[0] = null;

    await page.locator('input[type=file]').setInputFiles({
      name: 'bozuk-satir.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(broken)),
    });

    expect(await answerDialog(page)).toContain('Bu dosya okunamadı');
    expect(await savedText(page)).toBe(saved);
  });

  test('bilinmeyen (ileri) şema sürümü tahmin edilmiyor', async ({ page }) => {
    await openWithSample(page);

    await page.locator('input[type=file]').setInputFiles({
      name: 'gelecek.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ ...FIXTURE, schemaVersion: 99 })),
    });

    // DK10: it is not guessed at, and it is not called broken either. The file
    // is the program's own, written by a newer copy of it.
    const said = await answerDialog(page);
    expect(said).toContain('Bu dosya daha yeni bir sürümle yazılmış');
    expect(said).toContain('Mozaik’i güncelleyin');
    expect(said).not.toContain('okunamadı');
    // The answer is a button: "Güncellemeleri denetle" opens Ayarlar → Hakkında.
    await expect(page.locator('.tab[aria-current="true"]')).toHaveAttribute(
      'aria-label',
      'Okul bilgileri',
    );
    // Hakkında is behind the strip's Daha fazla since 2026-11-16; the strip
    // reads the version there.
    await expect(page.locator('.ribbon')).toContainText('Sürüm');
  });

  // DK11: a file with no teachers and no lessons at all used to be taken as a
  // valid plan and, one "Planı aç" later, empty the open one.
  test('öğretmeni ve dersi olmayan dosya eksik diye reddediliyor, plan değişmiyor', async ({
    page,
  }) => {
    await openWithSample(page);
    const before = await page.locator('table.grid tbody tr').count();
    const { teachers: _t, lessons: _l, ...cut } = FIXTURE;

    await page.locator('input[type=file]').setInputFiles({
      name: 'eksik.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(cut)),
    });

    const said = await answerDialog(page);
    expect(said).toContain('Bu dosya eksik');
    expect(said).not.toContain('Planı aç');
    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await expect(page.locator('table.grid tbody tr')).toHaveCount(before);
  });

  // Ö43: the question counts the file beside the open plan, so an empty or
  // wrong file is seen before it replaces anything.
  test('yükleme sorusu dosyayı açık planla yan yana sayıyor', async ({ page }) => {
    await openWithSample(page);
    await page.locator('input[type=file]').setInputFiles({
      name: 'ders-programi-2026-08-25-1200.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(FIXTURE)),
    });
    const said = await answerDialog(page, 'cancel');
    expect(said).toContain('Dosyada: 1 öğretmen, 1 sınıf, 1 ders, yerleşmiş 0 saat.');
    expect(said).toContain('Şu an: 25 öğretmen, 20 sınıf, 99 ders, yerleşmiş 0 saat.');
  });

  test('yükleme onayı reddedilince hiçbir şey değişmiyor', async ({ page }) => {
    await openWithSample(page);
    const before = await page.locator('table.grid tbody tr').count();

    await page.locator('input[type=file]').setInputFiles({
      name: 'ders-programi-2026-08-25-1200.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(FIXTURE)),
    });
    await answerDialog(page, 'cancel');

    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await expect(page.locator('table.grid tbody tr')).toHaveCount(before);
  });

  test('aynı dosya arka arkaya iki kez seçilebiliyor', async ({ page }) => {
    await open(page);
    const file = {
      name: 'ders-programi-2026-08-25-1200.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(FIXTURE)),
    };

    await page.locator('input[type=file]').setInputFiles(file);
    await openedWithoutQuestion(page);
    await expect(page.getByRole('button', { name: 'Program', exact: true })).toBeVisible();

    // The input clears its own value, so picking the same path fires again.
    await page.locator('input[type=file]').setInputFiles(file);
    expect(await answerDialog(page)).toContain('Açık olan planın yerine geçecek');
  });

  test('kayıt çalışmıyorsa kalıcı kırmızı uyarı çıkıyor', async ({ page }) => {
    // The loudest safety net in the app, and its presence was never tested —
    // only its absence.
    await page.addInitScript(() => {
      const blow = () => {
        throw new Error('kapalı');
      };
      // Counted, so the check below waits for a write that really failed.
      const w = window as unknown as { yazim: number };
      w.yazim = 0;
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        value: {
          getItem: blow,
          setItem: () => {
            w.yazim++;
            blow();
          },
          removeItem: blow,
          clear: blow,
          key: blow,
          length: 0,
        },
      });
      // With storage gone the language preference cannot be read either, so
      // the app falls back to `navigator.language` — which is en-US here. That
      // fallback is correct and `dil.spec.ts` measures it; THIS test is about
      // the warning, so the device language is pinned rather than left to
      // decide which dictionary the sentence below comes from.
      Object.defineProperty(navigator, 'language', { value: 'tr-TR', configurable: true });
    });
    // NOT `open()`: that helper writes the language preference into storage,
    // and storage is exactly what has been taken away. The warning is found by
    // class rather than by tab name for the same reason.
    await page.goto(FILE);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    const warning = page.locator('.save-warning').filter({ hasText: 'otomatik kayıt çalışmıyor' });
    await expect(warning).toBeVisible();
    await expect(warning).toContainText('otomatik kayıt çalışmıyor');
    await expect(warning).toContainText('Kaydet');

    // ONE strip, not two (TODO B7.31). A change makes the autosave try, every
    // write throws, and the store reports "full"; the "storage full" strip
    // (VK2) used to appear beside this one with the wrong reason. The store
    // debounces, so the check waits until the sample's own write has failed.
    const yazim = () => page.evaluate(() => (window as unknown as { yazim: number }).yazim);
    const once = await yazim();
    await page.getByRole('button', { name: /Örnek okulu yükle/ }).click();
    await answerDialog(page);
    await expect.poll(yazim).toBeGreaterThan(once);
    // Two frames: the failed write's state change has been drawn.
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    );
    await expect(page.locator('.save-warning')).toHaveCount(1);
    await expect(page.getByText('depolama alanı dolu')).toHaveCount(0);
  });
});

// ---------------------------------------------------------------------------

test.describe('46. Gömülü yazı tipi', () => {
  // The offline principle says the tool fetches nothing. A web font is the single most
  // common way that promise breaks, and it breaks SILENTLY: on this machine
  // the face is cached, so the page looks right while my father's copy falls
  // back to Segoe. So the claim is checked in the built file, not in the CSS
  // source, and the face is also checked to actually be in use — a font that
  // is embedded but never applied is a wasted 31 KB.

  test('dist/index.html içinde tek bir font ADRESİ yok, font gömülü', async () => {
    const html = readFileSync('dist/index.html', 'utf8');

    for (const needle of ['fonts.googleapis', 'fonts.gstatic', '.woff2)', ".woff2'", '.woff2"']) {
      expect(html.includes(needle), `dist/index.html içinde "${needle}" geçiyor`).toBe(false);
    }
    expect(html).toContain('data:font/woff2;base64,');
    expect(html).toContain('font-display:block');
  });

  test('IBM Plex Sans gerçekten çiziliyor, yedek fonta düşmüyor', async ({ page }) => {
    await open(page);

    const drawn = await page.evaluate(() => ({
      ready: document.fonts.check('12px "IBM Plex Sans"'),
      loaded: [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`),
      // The advance of "0" is the whole reason the ch ladder works. Plex draws
      // it at 0.6em by construction; the fallback does not.
      zero: (() => {
        const probe = document.createElement('span');
        probe.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;white-space:pre';
        probe.style.fontFamily = getComputedStyle(document.body).fontFamily;
        probe.textContent = '0';
        document.body.appendChild(probe);
        const width = probe.getBoundingClientRect().width;
        probe.remove();
        return width;
      })(),
    }));

    expect(drawn.ready, `yüklü yüzler: ${drawn.loaded.join(' · ')}`).toBe(true);
    expect(drawn.loaded).toEqual(['IBM Plex Sans 400 700 loaded']);
    expect(drawn.zero, 'gövde Plex ile çizilmiyor').toBeCloseTo(60, 0);
  });

  test('700 ağırlığı GERÇEK — eksen 600’de kırpılmıyor', async ({ page }) => {
    await open(page);

    // A variable font CLAMPS an out-of-range weight, it does not fail. The
    // face shipped clipped at 600 while five rules in styles.css asked for
    // 700 — the pool card's top line, Müsaitlik's cross, and three things on
    // PAPER — and every one of them silently drew 600. Nothing was red, and
    // nothing could go red, because "600 was asked for" and "700 was asked
    // for and refused" produce the same pixels.
    //
    // So this measures the rendered result, not the @font-face declaration:
    // the declaration is what would be edited back.
    const width = await page.evaluate(() => {
      const at = (weight: number) => {
        const probe = document.createElement('span');
        probe.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;white-space:pre';
        probe.style.fontFamily = getComputedStyle(document.body).fontFamily;
        probe.style.fontWeight = String(weight);
        probe.textContent = 'Haftalık ders programı';
        document.body.appendChild(probe);
        const w = probe.getBoundingClientRect().width;
        probe.remove();
        return w;
      };
      return { w400: at(400), w600: at(600), w700: at(700) };
    });

    const seen = `400=${width.w400} 600=${width.w600} 700=${width.w700}`;
    expect(width.w600, seen).toBeGreaterThan(width.w400);
    expect(width.w700, `700 ile 600 aynı genişlikte — eksen kırpılı: ${seen}`).toBeGreaterThan(
      width.w600,
    );
  });

  test('rakamlar tablo hizalı — ızgara sayılardan ibaret', async ({ page }) => {
    await openWithSample(page);

    // Not asserted from the CSS: `font-variant-numeric` is a request, and a
    // face without the feature ignores it. Plex needs no feature because its
    // lining figures are already one width; this measures the RESULT.
    const widths = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;white-space:pre';
      probe.style.fontFamily = getComputedStyle(document.body).fontFamily;
      document.body.appendChild(probe);
      const out = [...'0123456789'].map((digit) => {
        probe.textContent = digit;
        return Math.round(probe.getBoundingClientRect().width * 100) / 100;
      });
      probe.remove();
      return out;
    });

    expect(new Set(widths).size, `rakam genişlikleri: ${widths.join(', ')}`).toBe(1);
  });
});

// ---------------------------------------------------------------------------

test.describe('72. Sekmedeki işaret — gömülü favicon', () => {
  // Task B3b. Without it the double-clicked file gets the browser's blank
  // page icon, which is what every other saved .html on the machine gets too.
  //
  // The mark exists in two places: an .svg file and a data: URI inside
  // index.html. Two copies of a drawing drift, and nobody notices a favicon
  // drifting — so the second test below decodes the URI and compares the
  // rectangles it draws with the ones in the file. (scripts/favicon.mjs
  // regenerates the URI; this test is what makes forgetting to run it loud.)
  //
  // The source is the SMALL variant, not site/icon.svg. A tab icon is always
  // drawn at 16-32 px, and the detailed mark was rendered at those sizes and
  // LOOKED AT: its hooks and five columns turn to mush at 16. site/icon.svg is
  // what the 192/512 PWA icons and the .ico from 32 px up use, where there is
  // room for it.

  /** Every <rect> in an SVG, as a sorted list of "x,y,w,h,rx,fill". */
  function rects(svg: string): string[] {
    const attr = (tag: string, name: string) =>
      new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1] ?? '';
    return (svg.match(/<rect[^>]*>/g) ?? [])
      .map((tag) =>
        ['x', 'y', 'width', 'height', 'rx', 'fill']
          .map((name) => `${name}=${attr(tag, name)}`)
          .join(' '),
      )
      .sort();
  }

  test('tek dosyada favicon var ve hiçbir ağ isteği DEĞİL', async ({ page }) => {
    const html = readFileSync('dist/index.html', 'utf8');
    const href = /<link[^>]*rel="icon"[^>]*href="([^"]*)"/.exec(html)?.[1];

    expect(href, 'dist/index.html içinde <link rel=icon> yok').toBeDefined();
    expect(href!.startsWith('data:image/svg+xml,')).toBe(true);

    // Pitfall 32's other half, said once more from this side and said about
    // the right thing: not "the word icon.svg does not appear" — a comment may
    // well name it — but "no attribute in this file addresses anything the
    // browser would have to go and get".
    const urls = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]!);
    expect(urls.length, 'hiç href/src yok — regex bozulmuş olabilir').toBeGreaterThan(0);
    for (const url of urls) {
      expect(url.startsWith('data:'), `dist/index.html dışarı bakıyor: ${url}`).toBe(true);
    }

    await open(page);
    const rel = await page.locator('link[rel="icon"]').getAttribute('href');
    expect(rel!.startsWith('data:')).toBe(true);
  });

  test('gömülü işaret site/icon-small.svg ile AYNI şeyi çiziyor', async () => {
    const html = readFileSync('index.html', 'utf8');
    const href = /<link[^>]*rel="icon"[^>]*href="([^"]*)"/.exec(html)![1]!;
    // Single quotes inside the URI, double quotes in the file it came from.
    const embedded = decodeURIComponent(href.slice('data:image/svg+xml,'.length)).replace(
      /'/g,
      '"',
    );
    const source = readFileSync('site/icon-small.svg', 'utf8').replace(/#ffffff/g, '#fff');

    // Five: the ground, the page and three lessons. Seven would mean the
    // detailed mark got put back here, which is the thing this section exists
    // to stop.
    expect(rects(embedded).length, 'gömülü işaret sade varyant değil').toBe(5);
    expect(rects(embedded)).toEqual(rects(source));
  });
});

// ---------------------------------------------------------------------------

test.describe('75. file:// gerçekte ne veriyor — ÖLÇÜM, iddia değil', () => {
  // This section exists because I got it wrong, and wrote the wrong thing into
  // four files before a screenshot caught it.
  //
  // I claimed file:// is not a secure context and therefore cannot have the
  // File System Access API, and built task B1's justification on that. It is
  // false in Chromium. The screenshot that caught it was of the panel's "the
  // API is not here" state — which rendered the "choose a folder" button
  // instead, because the API IS here.
  //
  // So the record is a test rather than a sentence: anyone who re-writes the
  // old claim has to make these go red first. The numbers are Chromium's, and
  // a change in them is worth knowing about either way.

  test('GÜVENLİ BAĞLAM ve klasör API’si file:// altında VAR', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', KLASOR_YALNIZ_CHROMIUM);
    await open(page);
    const facts = await page.evaluate(() => ({
      secure: window.isSecureContext,
      picker: typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker,
      idb: typeof indexedDB,
    }));

    expect(facts.secure, 'file:// güvenli bağlam DEĞİL — iddia değişti').toBe(true);
    // Brave switches the File System Access API off by default
    // (playwright.brave.config.ts, measured 2026-10-10): there the folder
    // panel has no picker to offer, and that is Brave's answer, not ours.
    const brave = test.info().project.name === 'brave';
    expect(facts.picker, 'showDirectoryPicker file:// altında yok — iddia değişti').toBe(
      brave ? 'undefined' : 'function',
    );
    expect(facts.idb).toBe('object');
  });

  test('...ama gerçek bir KÖKEN yok, ve fark bu', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', KLASOR_YALNIZ_CHROMIUM);
    await open(page);
    const facts = await page.evaluate(async () => {
      const out: Record<string, unknown> = { origin: location.origin };
      try {
        await navigator.storage.getDirectory();
        out['opfs'] = 'açıldı';
      } catch (err) {
        out['opfs'] = (err as Error).name;
      }
      try {
        await navigator.serviceWorker.register('./sw.js');
        out['sw'] = 'kaydoldu';
      } catch (err) {
        out['sw'] = (err as Error).name;
      }
      return out;
    });

    // No host: every local .html file on the machine shares this one origin,
    // and therefore the same storage namespace.
    expect(facts['origin']).toBe('file://');
    expect(facts['opfs'], 'OPFS artık file:// altında açılıyor — iddia değişti').toBe(
      'SecurityError',
    );
    expect(facts['sw'], 'service worker artık file:// altında kaydoluyor').toBe('TypeError');
  });
});

// ---------------------------------------------------------------------------

test.describe('77. Kaynak şablonu ile teslim edilen dosya karıştırılamaz', () => {
  // The failure this closes had no error message at all: double-clicking the
  // repository's own index.html gives a BLANK WHITE PAGE. It is Vite's
  // template, its module is `src="/src/main.tsx"`, and under file:// that
  // resolves to the drive root and dies in CORS. Nothing on screen says so.
  //
  // The guard in index.html is only allowed to exist because it is provably
  // dead in the built file: singlefile strips `src` and inlines the code, so
  // the selector below finds nothing there. Both halves are measured — a
  // guard that could fire in dist/index.html would be a new way to lose.

  const KAYNAK = pathToFileURL(resolve('index.html')).href;

  test('kaynak index.html çift tıklanınca BOŞ değil, nereye bakılacağını yazar', async ({
    page,
  }) => {
    // THE CONSOLE ERROR IS THE SUBJECT, not a side effect. Pitfall 72 is
    // exactly this: `file:///…/index.html` asks for `/src/main.tsx`, CORS
    // refuses it, and what used to be left behind was a blank white page with
    // nothing on screen to explain it. The warning this test measures is what
    // replaced the blank page — the error underneath it still happens, and it
    // has to, or there would be nothing to warn about.
    beklenenHata(page, /CORS|ERR_FAILED|main\.tsx/);
    await page.goto(KAYNAK);

    await expect(page.getByRole('heading', { name: /programın kendisi değil/i })).toBeVisible();
    await expect(page.locator('#root')).toContainText('dist/index.html');
    // The other half of the same confusion, one sentence away.
    await expect(page.locator('#root')).toContainText('npm run paket');
  });

  test('derlenmiş dosyada uyarı ÇALIŞAMAZ: src taşıyan modül betiği yok', async ({ page }) => {
    await open(page);

    const kalinti = await page.evaluate(() => ({
      srcli: document.querySelectorAll('script[type="module"][src]').length,
      uyari: document.body.innerText.includes('programın kendisi değil'),
    }));

    expect(kalinti.srcli, 'singlefile artık src bırakıyor — uyarı canlanabilir').toBe(0);
    expect(kalinti.uyari, 'kaynak uyarısı derlenmiş dosyada görünüyor').toBe(false);
  });
});

test.describe('79. Görev çubuğundaki işaret — .ico hangi boyları taşıyor', () => {
  // A bug my father saw and nobody could have found from the code: the icon
  // on the taskbar looked soft and "low-pixel". Two causes, both in the FILE
  // rather than in any code path.
  //
  //   1. The .ico carried 16/32/48/64/128/256 and nothing else. Windows asks
  //      for 40 at 125% scaling and 24 for small taskbar buttons, and when a
  //      size is missing it scales the nearest one. A 32 blown up to 40 is
  //      exactly the mush that was reported.
  //   2. Everything below 48 used the SIMPLIFIED drawing, so the taskbar at
  //      normal scaling got the three-column mark, which next to the real
  //      logo reads as a placeholder rather than as the program.
  //
  // Both were decided by looking (scripts/ikon-karsilastir.mjs renders both
  // drawings at 16/20/24/32/40/48 on light and dark).
  //
  // The rule today: 16, 20 and 24 are simplified, 32 and up detailed. The
  // detailed mark's hooks and five columns are a blur at 24, and 24 is what
  // the taskbar shows at 100 %. The release still verifies that the .exe
  // embeds this file byte-for-byte (`scripts/exe-ikon.mjs`).
  //
  // This test exists because that decision lived NOWHERE. `scripts/ikon.mjs`
  // has a constant; the committed .ico is what actually ships, and the two
  // could disagree for a year without a single red mark.
  /** The sizes in an .ico directory, plus each entry's byte length. */
  function icoEntries(file: Buffer): Array<{ size: number; bytes: number }> {
    expect(file.readUInt16LE(0), 'ICONDIR reserved').toBe(0);
    expect(file.readUInt16LE(2), 'ICONDIR type — 1 = icon').toBe(1);
    const count = file.readUInt16LE(4);
    return Array.from({ length: count }, (_, i) => {
      const at = 6 + 16 * i;
      // 0 means 256: the format stores the size in ONE byte.
      const w = file.readUInt8(at) === 0 ? 256 : file.readUInt8(at);
      return { size: w, bytes: file.readUInt32LE(at + 8) };
    });
  }

  test('Windows’un istediği HER boy dosyada var', async () => {
    const entries = icoEntries(readFileSync('kurulum/icon.ico'));
    const sizes = entries.map((e) => e.size).sort((a, b) => a - b);
    expect(sizes).toEqual([16, 20, 24, 32, 40, 48, 64, 128, 256]);
    // A directory entry pointing at nothing renders as a blank square.
    for (const e of entries) expect(e.bytes, `${e.size} px boş`).toBeGreaterThan(0);
  });

  test('32 ve üstü AYRINTILI çizim, 16, 20 ve 24 sade', async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', SAYDAM_GORUNTU_FIREFOX_YOK);
    // Compared by pixels, because the .ico holds PNGs and the .svg files hold
    // rectangles: the only thing the two have in common is what they look
    // like. Each entry is decoded and put next to a fresh render of both
    // drawings at that size, and the one it matches has to be the one the
    // threshold names.
    const entries = icoEntries(readFileSync('kurulum/icon.ico'));
    const file = readFileSync('kurulum/icon.ico');
    let offset = 6 + 16 * entries.length;

    const detay = readFileSync('site/icon.svg', 'utf8');
    const sade = readFileSync('site/icon-small.svg', 'utf8');

    for (const { size, bytes } of entries) {
      const png = file.subarray(offset, offset + bytes);
      offset += bytes;
      if (size > 48) continue; // above the threshold on both sides; nothing to tell apart

      const beklenen = size < 32 ? sade : detay;
      await page.setViewportSize({ width: size, height: size });
      await page.setContent(
        `<style>html,body{margin:0;padding:0}svg{display:block;width:${size}px;height:${size}px}</style>${beklenen}`,
      );
      const taze = await page.locator('svg').screenshot({ omitBackground: true });
      expect(
        Buffer.compare(taze, png),
        `${size} px, ${size < 20 ? 'sade' : 'ayrıntılı'} bekleniyordu`,
      ).toBe(0);
    }
  });
});

// ---------------------------------------------------------------------------

test.describe('91. Öneri aramasının worker’ı sayfanın kendi betiği', () => {
  // Pitfall 136. The suggestion search runs THIS file's inline module script a
  // second time, as a classic worker: relaxPool.ts takes its text and hands it
  // to `new Worker(blobUrl)`. That only works while the bundle has no top-level
  // import or export and no `import.meta`, none of which a classic script can
  // parse. If one creeps in, nothing goes red anywhere else: every worker fails
  // to start, the search waits five seconds and runs on the main thread, and
  // the father simply waits longer.
  //
  // Asked of the engine, not of a regex: `vm.Script` compiles the text with a
  // classic script's grammar, and a minified bundle carries the word "import"
  // in places that are not statements. It reads dist/, so it lives in a layer
  // that runs AFTER the build — under `npm run kontrol` the unit suite runs
  // before `vite build` and would read the previous one.
  //
  // Measured red: `Object.assign(globalThis, { __u: import.meta.url });` added
  // to src/ui/main.tsx and rebuilt. A bare `void import.meta.url;` proves
  // nothing: the minifier drops it and dist/ never sees it (pitfall 120).
  test('derlenmiş modül betiği klasik bir betik olarak da derleniyor', () => {
    const html = readFileSync('dist/index.html', 'utf8');
    const modules = [...html.matchAll(/<script type="module"[^>]*>([\s\S]*?)<\/script>/g)].map(
      (m) => m[1] ?? '',
    );
    expect(modules, 'tek bir satır içi modül betiği bekleniyordu').toHaveLength(1);
    const text = modules[0]!;
    // Pitfall 109's guard: a judge of a source asks first whether it read one.
    expect(text.length, 'betik boş okundu').toBeGreaterThan(100_000);
    expect(() => new Script(text, { filename: 'dist/index.html' })).not.toThrow();
  });
});
