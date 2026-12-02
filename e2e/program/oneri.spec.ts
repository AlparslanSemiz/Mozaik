// Çözüm önerileri: what to CHANGE so a card in the tray gets in.
//
// The unit tests (src/schedule/__tests__/remedies.test.ts) prove the engine
// names the right cause and that applying its answer really opens the cell.
// What only this layer can prove is that the two doors reach it, that "Uygula"
// is ONE undo step, and that the Kontrol panel says the thing the reason bar
// has been pointing at all along.

import { expect, test } from '../kapan';
import { loadWorld, onScreen, open, savedText } from '../helpers';

/**
 * A week with no room in it: the class is open for two hours and taught for
 * four, so two hours fit nowhere and two cards stay in the tray. Small enough
 * to reason about on paper, which is the point — a world whose numbers are
 * known turns a wrong answer into a different NUMBER, not a different-looking
 * screen.
 */
const TIGHT = {
  schemaVersion: 14,
  settings: {
    schoolName: 'Dar Hafta',
    days: [{ name: 'Salı', longBreakAfter: 0 }],
    hours: ['1', '2', '3', '4'],
    bell: { start: '09:00', lessonMinutes: 40, breakMinutes: 10, longBreakMinutes: 30 },
    limits: {
      maxConsecutive: 0,
      maxPerDay: 0,
      minPerDay: 0,
      maxSameLessonPerDay: 0,
      maxGapsTeacher: 0,
      maxGapsClass: 0,
    },
    rules: {
      maxConsecutive: 'off',
      maxPerDay: 'off',
      minPerDay: 'off',
      maxSameLessonPerDay: 'off',
      maxGapsTeacher: 'off',
      maxGapsClass: 'off',
    },
    subjects: ['Matematik'],
    subjectShorts: {},
  },
  rooms: [],
  teachers: [
    {
      id: 'oMC',
      name: 'MÇ',
      short: 'MÇ',
      subject: 'Matematik',
      subject2: '',
      gender: '',
      color: 0,
      limits: { maxConsecutive: null, maxPerDay: null, minPerDay: null },
    },
  ],
  classes: [{ id: 's510', name: '510', roomId: null, color: 1, maxSameLessonPerDay: null }],
  lessons: [
    {
      id: 'l1',
      classId: 's510',
      teacherId: 'oMC',
      weeklyHours: 4,
      blocks: [],
      second: false,
      maxPerDay: null,
    },
  ],
  // Hours 3 and 4 are shut for the class: capacity 2, load 4.
  unavailable: { 's510|0|2': 1, 's510|0|3': 1 },
  programs: [{ id: 'program-1', name: 'Program 1', placements: {}, pinned: {} }],
  activeProgramId: 'program-1',
};

test.describe('havuz kartından: Niçin girmiyor?', () => {
  test('sağ tık menüsü öneriyi açıyor ve sebebi söylüyor', async ({ page }) => {
    await loadWorld(page, TIGHT);

    await page.locator('.pool-card').first().click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Niçin girmiyor?' }).click();

    const sheet = page.locator('.sheet');
    await expect(sheet).toBeVisible();
    await expect(sheet.getByText('niçin girmiyor?')).toBeVisible();
    // The arithmetic sentence, not "there is a clash": two of the four hours
    // fit into no timetable at all and the reader has to be told which.
    await expect(sheet.getByText('hiçbir dizilişe sığmaz')).toBeVisible();
  });

  test('öneri UYGULANINCA veri değişiyor ve Ctrl+Z TEK adımda geri alıyor', async ({ page }) => {
    await loadWorld(page, TIGHT);

    await page.locator('.pool-card').first().click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Niçin girmiyor?' }).click();

    const before = await savedText(page);
    await page.locator('.remedy').first().getByRole('button', { name: 'Uygula' }).click();
    // Shortening a lesson loses hours, so it is asked in red and counted.
    const confirm = page.getByRole('alertdialog');
    if (await confirm.isVisible()) {
      await confirm.getByRole('button', { name: 'Uygula' }).click();
    }

    await expect
      .poll(async () => (await savedText(page)) !== before, { timeout: 5_000 })
      .toBe(true);

    // ONE undo step: the whole suggestion is a single move, so one Ctrl+Z
    // puts the plan back exactly as it was.
    await page.keyboard.press('Control+z');
    await expect.poll(async () => savedText(page), { timeout: 5_000 }).toBe(before);
  });
});

test.describe('Kontrol: Çözüm önerileri', () => {
  test('bekleyen dersleri ve hiç payı olmayanları sayıyor', async ({ page }) => {
    await loadWorld(page, TIGHT, 'Kontrol');
    await page.getByRole('button', { name: /Çözüm önerileri/ }).click();

    // The list the reason bar has been pointing at. `unplaceable` would be
    // EMPTY here — the lesson has legal cells, it just cannot have four of
    // them — which is exactly why this panel had to exist.
    await expect(onScreen(page, '#kontrol-oneriler')).toBeVisible();
    await expect(page.getByText('Havuzda bekleyen dersler (1)')).toBeVisible();

    // Zero slack is a DIFFERENT row from a shortfall and the panel keeps them
    // apart. The class is over capacity (2 open, 4 taught) so it is not here;
    // the teacher is open exactly as many hours as they teach (4 and 4), so
    // they are. This test was first written asserting the panel stayed empty,
    // and the code was right and the assertion was wrong — which is the whole
    // reason the row exists: nothing on screen used to say this.
    await expect(onScreen(page, '#kontrol-pay')).toBeVisible();
    await expect(page.getByText('Hiç payı olmayanlar (1)')).toBeVisible();
    await expect(onScreen(page, '#kontrol-pay').getByText('MÇ')).toBeVisible();
  });

  test('satırdaki "Ne yapmalı" aynı öneri sayfasını açıyor', async ({ page }) => {
    await loadWorld(page, TIGHT, 'Kontrol');
    await page.getByRole('button', { name: /Çözüm önerileri/ }).click();
    await page.getByRole('button', { name: 'Ne yapmalı' }).first().click();

    await expect(page.locator('.sheet')).toBeVisible();
    await expect(page.locator('.remedy').first()).toBeVisible();
  });

  test('hiç payı olmayan varlık AYRI bir panelde sayılıyor', async ({ page }) => {
    // Same school, but the load trimmed to exactly what the week holds: now
    // nothing is impossible and the class has no slack at all.
    const exact = structuredClone(TIGHT);
    exact.lessons[0]!.weeklyHours = 2;
    await loadWorld(page, exact, 'Kontrol');
    await page.getByRole('button', { name: /Çözüm önerileri/ }).click();

    await expect(onScreen(page, '#kontrol-pay')).toBeVisible();
    await expect(page.getByText('Hiç payı olmayanlar (1)')).toBeVisible();

    // The `.hint` ceiling, checked HERE because this panel is conditional and
    // the sample school never grows one — `metin.spec.ts` walks this view but
    // cannot see a panel that is not drawn (pitfall 41). It shipped at 165
    // characters with the whole suite green, which is what this line is for.
    const uzun = await page.evaluate(() =>
      [...document.querySelectorAll('#kontrol-pay p.hint:not(.data-hint)')]
        .map((p) => (p as HTMLElement).innerText.split(/\s+/).join(' ').trim())
        .filter((s) => s.length > 140),
    );
    expect(uzun, `140 karakteri geçen açıklama:\n${uzun.join('\n')}`).toEqual([]);
  });
});

test('boş projede öneri paneli boş durumunu söylüyor', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Kontrol', exact: true }).click();
  // With no lessons at all Kontrol shows its own empty screen, and the strip
  // must not offer a count that means nothing.
  await expect(onScreen(page, '.empty-screen')).toBeVisible();
});

/**
 * v15: a class's week is FIXED unless the school says otherwise.
 *
 * My father's course cannot buy a class another hour, so "open 510's Tuesday"
 * is not advice, it is an impossibility — and measured on his own file it was
 * 90% of everything this engine produced. The flag decides, the Müsaitlik
 * screen still edits either way, and this is the layer that proves the switch
 * in Ayarlar actually reaches the sheet.
 */
const FIXED = {
  ...TIGHT,
  settings: { ...TIGHT.settings, schoolName: 'Sabit Hafta' },
  lessons: [
    {
      id: 'l1',
      classId: 's510',
      teacherId: 'oMC',
      weeklyHours: 2,
      blocks: [2],
      second: false,
      maxPerDay: null,
    },
  ],
  // Two open hours for two taught hours — no shortfall, so the arithmetic
  // suggestion stays away and the only cure on the class side is opening one
  // of the two shut hours in the middle.
  unavailable: { 's510|0|1': 1, 's510|0|2': 1 },
};

async function openWhy(page: import('@playwright/test').Page) {
  await page.locator('.pool-card').first().click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Niçin girmiyor?' }).click();
  await expect(page.locator('.sheet')).toBeVisible();
}

test.describe('sınıfların haftası sabitken', () => {
  test('sınıf saati açma önerisi HİÇ çıkmıyor', async ({ page }) => {
    await loadWorld(page, FIXED);
    await openWhy(page);
    const sheet = page.locator('.sheet');
    // Something is offered — the point is not an empty sheet, it is that the
    // one thing the school cannot do is not among the offers.
    await expect(sheet.locator('.remedy')).not.toHaveCount(0);
    await expect(sheet.getByText('510 sınıfının')).toHaveCount(0);
  });

  test('okul haftası değişebilir deyince aynı öneri geri geliyor', async ({ page }) => {
    await loadWorld(page, FIXED);

    await page.getByRole('button', { name: 'Ayarlar', exact: true }).click();
    await page.getByRole('button', { name: 'Kurallar', exact: true }).click();
    await page
      .getByRole('group', { name: 'Sınıfların haftası' })
      .getByRole('button', { name: 'Değiştirilebilir', exact: true })
      .click();

    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await openWhy(page);
    await expect(page.locator('.sheet').getByText('510 sınıfının')).not.toHaveCount(0);
  });

  test('ayar Ayarlar → Kurallar altında ve varsayılanı SABİT', async ({ page }) => {
    await loadWorld(page, FIXED, 'Ayarlar');
    await page.getByRole('button', { name: 'Kurallar', exact: true }).click();
    const group = page.getByRole('group', { name: 'Sınıfların haftası' });
    await expect(group.getByRole('button', { name: 'Sabit', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
