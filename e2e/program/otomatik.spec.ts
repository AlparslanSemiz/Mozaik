// Automatic timetabling, in the real browser.
//
// The unit tests prove the search is legal by the same blocker() the drag uses.
// What only shows up here: that the button reaches the reducer, that the whole
// run is ONE undo step, that the page does not freeze, and that what the bar
// says afterwards is a sentence a person can act on.

import { type Page } from '@playwright/test';
import { expect, test } from '../kapan';
import { answerDialog, chooseEntity, openSettings, openWithSample, placedHours } from '../helpers';

/** Runs it and waits for the verdict line. */
async function autoFill(page: Page) {
  await page.getByRole('button', { name: /^Otomatik diz/ }).click();
  // 60 s, not 30: the solver's own budget is 30 s (solver.ts DEFAULTS), so a
  // 30 s wait is a flake by construction on anything that spends it.
  await expect(page.locator('.reason-bar.ok, .reason-bar.bad')).toBeVisible({ timeout: 60_000 });
}

test.describe('22. Otomatik dizme', () => {
  test('havuzdaki dersleri yerleştiriyor ve ne yaptığını söylüyor', async ({ page }) => {
    await openWithSample(page);
    await expect(page.locator('table.grid .card')).toHaveCount(0);
    const poolBefore = await page.locator('.pool-stack').evaluateAll((stacks) =>
      stacks.reduce((sum, stack) => sum + Number(stack.getAttribute('data-count') ?? 0), 0),
    );
    expect(poolBefore).toBeGreaterThan(0);

    await autoFill(page);

    await expect(page.locator('.reason-bar')).toContainText('Program dizildi');
    await expect(page.locator('.pool-card')).toHaveCount(0);
    expect(await placedHours(page)).toBeGreaterThan(400);
  });

  test('bütün dizim TEK Ctrl+Z ile geri alınıyor', async ({ page }) => {
    await openWithSample(page);
    await autoFill(page);
    const placed = await page.locator('table.grid .card').count();
    expect(placed).toBeGreaterThan(0);

    await page.keyboard.press('Control+z');
    await expect(page.locator('table.grid .card')).toHaveCount(0);

    await page.keyboard.press('Control+y');
    await expect(page.locator('table.grid .card')).toHaveCount(placed);
  });

  /**
   * The contract CHANGED here, on purpose (user decision, 2026-09-05).
   *
   * "Otomatik diz" used to touch nothing that was already on the grid, and this
   * test measured that. It cannot any more: a saturated week only closes if what
   * is already down can step aside, which is the whole of repair.ts. So the
   * promise moved to where it can actually be kept — a PIN holds a cell, and
   * nothing else does. An unpinned card may end up somewhere else; what it may
   * never do is fall off the week.
   */
  test('SABİTLENMİŞ kart tam yerinde kalıyor', async ({ page }) => {
    await openWithSample(page);

    const { dragAndDrop } = await import('../helpers');
    const spot = await dragAndDrop(page);
    const cell = page.locator(
      `td[data-row="${spot.row}"][data-day="${spot.day}"][data-hour="${spot.hour}"] .card`,
    );
    const before = await cell.textContent();
    expect(before).not.toBeNull();

    // Pin it: one click on the pin that sits on the card.
    await cell.locator('~ .card-pin, .card-pin').first().click({ force: true });
    await expect(page.locator(
      `td[data-row="${spot.row}"][data-day="${spot.day}"][data-hour="${spot.hour}"] .card-pin[aria-pressed="true"]`,
    )).toHaveCount(1);

    await autoFill(page);
    await expect(cell).toHaveText(before!);
  });

  test('sabitlenmemiş elle konmuş ders ızgarada KALIYOR (yeri değişebilir)', async ({ page }) => {
    await openWithSample(page);

    const { dragAndDrop } = await import('../helpers');
    const spot = await dragAndDrop(page);
    const before = await page
      .locator(`td[data-row="${spot.row}"][data-day="${spot.day}"][data-hour="${spot.hour}"] .card`)
      .textContent();
    expect(before).not.toBeNull();

    const hoursBefore = await placedHours(page);
    await autoFill(page);

    // It is still taught: the week has at least as many hours as before, and a
    // card with that text is still somewhere on the grid.
    expect(await placedHours(page)).toBeGreaterThanOrEqual(hoursBefore);
    await expect(page.locator('table.grid .card', { hasText: before!.trim() }).first()).toBeVisible();
  });

  test('"Baştan diz" önce soruyor, sonra baştan diziyor', async ({ page }) => {
    await openWithSample(page);
    await autoFill(page);
    const first = await page.locator('table.grid .card').count();

    await page.getByRole('button', { name: 'Baştan diz' }).click();
    const asked = await answerDialog(page);
    await expect(page.locator('.reason-bar.ok, .reason-bar.bad')).toBeVisible({ timeout: 30_000 });

    // The question counts what is about to go — "426 saatin tamamı", not
    // "the timetable". That number is the whole reason it is asked.
    expect(asked).toMatch(/Dizilmiş \d+ saatin tamamı silinecek/);
    expect(asked).toContain('sıfırdan dizilecek');
    expect(asked).toContain('Ctrl+Z ile geri alınabilir');
    expect(await page.locator('table.grid .card').count()).toBe(first);
  });

  test('havuz boşken "Otomatik diz" kapalı', async ({ page }) => {
    await openWithSample(page);
    await autoFill(page);
    await expect(page.getByRole('button', { name: /^Otomatik diz/ })).toBeDisabled();
  });

  test('yerleşemeyen dersin sebebini blocker cümlesiyle söylüyor', async ({ page }) => {
    await openWithSample(page);

    // Close one teacher's whole week: their lessons have nowhere to go.
    await page.getByRole('button', { name: 'Müsaitlik' }).click();
    const first = page.locator('.entity').first();
    const id = (await first.getAttribute('data-id'))!;
    await chooseEntity(page, id);
    await page.getByRole('button', { name: 'Tümünü kapat' }).click();

    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await autoFill(page);

    const bar = page.locator('.reason-bar');
    await expect(bar).toContainText('yerleşemedi');
    await expect(bar).toContainText('müsait değil');
    await expect(bar).toContainText('Ayrıntı: Kontrol sekmesi.');
  });

  test('Engelle seviyesindeki kuralı çiğnemiyor', async ({ page }) => {
    // "No rule was broken" is a claim an EMPTY grid also satisfies, and until
    // 2026-08-25 that is exactly how this test passed: tightening a rule at this
    // scale collapsed the search. So the grid is counted first, and only then
    // asked whether it is clean.
    test.setTimeout(90_000);
    await openWithSample(page);
    await openSettings(page, 'Kurallar');

    const rule = page.locator('table.list tr', { hasText: 'Öğretmen art arda en fazla' });
    await rule.locator('input[type=number]').fill('2');
    await rule.locator('input[type=number]').blur();
    await rule.locator('select').selectOption('block');

    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await autoFill(page);

    // The grid really is laid out: 424 of 426 hours, measured. An empty grid
    // cannot make this assertion pass, which is the whole point of it.
    const placed = await placedHours(page);
    expect(placed).toBeGreaterThan(400);

    // Kontrol lists every breach of a rule; at "Engelle" there must be none.
    await page.getByRole('button', { name: 'Kontrol', exact: true }).click();
    await expect(page.locator('.badge', { hasText: 'Kural dışı' })).toHaveCount(0);
  });

  test('sonuç çubuğu "Tamam" ile kapanıyor', async ({ page }) => {
    await openWithSample(page);
    await autoFill(page);
    await page.getByRole('button', { name: 'Tamam' }).click();
    // The bar does not go BLANK: it falls back to what it says at rest, which
    // is how to read the grid. What must go is the verdict and its button.
    await expect(page.getByRole('button', { name: 'Tamam' })).toHaveCount(0);
    await expect(page.locator('.reason-bar')).toContainText('Satırlar öğretmen');
    await expect(page.locator('.reason-bar.ok, .reason-bar.bad')).toHaveCount(0);
  });

  test('dizilen program yazdırılabiliyor', async ({ page }) => {
    await openWithSample(page);
    await autoFill(page);

    await page.getByRole('button', { name: 'Çıktı', exact: true }).click();
    await expect(page.locator('.print-page').first()).toBeVisible();
    expect(await page.locator('.print-page .p-top').count()).toBeGreaterThan(0);
  });

  test('sayfa donmuyor — dizim sırasında da sonrasında da tıklanabiliyor', async ({ page }) => {
    await openWithSample(page);
    await page.getByRole('button', { name: /^Otomatik diz/ }).click();
    // If the main thread were blocked this would time out rather than answer.
    await expect(page.getByRole('button', { name: 'Kontrol', exact: true })).toBeEnabled();
    await expect(page.locator('.reason-bar.ok, .reason-bar.bad')).toBeVisible({ timeout: 30_000 });
    await page.getByRole('button', { name: 'Kontrol', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Program', exact: true })).toBeVisible();
  });
});
