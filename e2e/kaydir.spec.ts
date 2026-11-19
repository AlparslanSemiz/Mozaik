// A3 in the real browser: a drop refused because the teacher is in another
// class offers "Kaydır ve koy"; one press moves that lesson and puts this one
// down, both pinned, and one "Geri al" takes both back.

import type { Page } from '@playwright/test';
import { expect, test } from './kapan';
import { loadWorld, savedState, settledText, startDrag } from './helpers';
import { makeWorld } from '../src/pure/worlds';
import type { State } from '../src/leaf/model/types';

// Ali Bey: 511 on Salı 1. saat (laid out), 510 waiting in the pool.
const world = makeWorld({
  days: 2,
  hours: 4,
  teachers: [{ id: 'tMC', short: 'Ali Bey' }],
  classes: [
    { id: 'c510', name: '510', roomId: null },
    { id: 'c511', name: '511', roomId: null },
  ],
  lessons: [
    { id: 'l1', classId: 'c510', teacherId: 'tMC', weeklyHours: 1 },
    { id: 'l2', classId: 'c511', teacherId: 'tMC', weeklyHours: 1 },
  ],
  placements: { 'c511|0|0': 'l2' },
});

const grid = (d: State) => d.programs[0]!;

/** The grid cell the focus is in, as row|day|hour, or the focused tag. */
const focusedCell = (page: Page) =>
  page.evaluate(() => {
    const td = document.activeElement?.closest<HTMLElement>('td');
    return td
      ? `${td.dataset.row}|${td.dataset.day}|${td.dataset.hour}`
      : document.activeElement?.id || document.activeElement?.tagName;
  });

test('reddedilen bırakma Kaydır ve koy önerir, tek Geri al ikisini de geri alır (A3)', async ({
  page,
}) => {
  await loadWorld(page, world);
  const before = await settledText(page);

  await startDrag(page, 0);
  const target = page.locator('td[data-row="tMC"][data-day="0"][data-hour="0"]');
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 3 });
  await expect(target).toHaveClass(/drop-blocked/);
  await page.mouse.up();

  const toast = page.locator('.toast').last();
  await expect(toast).toContainText(
    '511 sınıfındaki Matematik dersi Salı 2. saate kaydırılsın mı?',
  );
  await expect(page.locator('.reason-bar')).toHaveClass(/bad/);
  await toast.getByRole('button', { name: 'Kaydır ve koy' }).click();

  await expect(page.locator('.toast').last()).toContainText(
    'yerleşti ve sabitlendi; 511 Matematik Salı 2. saate kaydı.',
  );
  // Review 3, finding 3: pressed with the mouse, the focus went to #icerik,
  // the page's top; it goes where the lesson landed, as from the keyboard.
  await expect.poll(() => focusedCell(page)).toBe('tMC|0|0');
  // The refusal is answered: its red reason leaves at once, not after REFUSAL_STAYS (5,5 s).
  await expect(page.locator('.reason-bar')).not.toHaveClass(/bad/, { timeout: 1000 });
  const after = await savedState(page, before);
  expect(grid(after).placements).toEqual({ 'c510|0|0': 'l1', 'c511|0|1': 'l2' });
  expect(grid(after).pinned).toEqual({ 'c510|0|0': 1, 'c511|0|1': 1 });

  const moved = await settledText(page);
  await page.locator('.toast').last().getByRole('button', { name: 'Geri al' }).click();
  const undone = await savedState(page, moved);
  expect(grid(undone).placements).toEqual({ 'c511|0|0': 'l2' });
  expect(grid(undone).pinned).toEqual({});
});

test('klavyeyle taşırken başka bildirimin düğmesi taşımayı bitirir, sonraki fare bırakması yer adı taşımaz', async ({
  page,
}) => {
  await loadWorld(page, world);
  const drop = async (day: number, hour: number) => {
    await startDrag(page, 0);
    const target = page.locator(`td[data-row="tMC"][data-day="${day}"][data-hour="${hour}"]`);
    const box = (await target.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 3 });
    await expect(target).toHaveClass(/drop-ok/);
    await page.mouse.up();
  };

  await drop(1, 0);
  // Held by its id: `.last()` would follow the newest notice.
  const id = await page.locator('.toast').last().getAttribute('data-toast-id');
  const first = page.locator(`.toast[data-toast-id="${id}"]`);
  await expect(first).toContainText('Matematik yerleşti ve sabitlendi.');

  // The 511 lesson is not pinned: T picks it up from the keyboard.
  await page.locator('td[data-row="tMC"][data-day="0"][data-hour="0"] .card').focus();
  await page.keyboard.press('t');
  await expect(page.locator('.reason-bar')).toContainText('alındı');
  // Another notice's button: the move ends without a word, the undo runs.
  await first.getByRole('button', { name: 'Geri al' }).click();
  await expect(page.locator('.pool-card')).toHaveCount(1);

  await drop(1, 1);
  // Before the fix the stale place of the keyboard's move rode along: "…sabitlendi: Çarşamba 2. saat."
  await expect(page.locator('.toast').last()).toContainText('Matematik yerleşti ve sabitlendi. ');
});

test('klavyeyle Kaydır ve koy: odak yerleşen dersin hücresine gidiyor, sayfanın başına değil', async ({
  page,
}) => {
  await loadWorld(page, world);
  await page.locator('.pool-card').first().focus();
  await page.keyboard.press('t');
  await expect(page.locator('.reason-bar')).toContainText('alındı');
  // The target walks from the first droppable hour (Salı 2.) to Salı 1., refused.
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  const offer = page.locator('.toast', { hasText: 'kaydırılsın mı?' });
  await expect(offer).toBeVisible();
  // Tab leaves the move; the notice's button is reached from the pool card.
  await page.keyboard.press('Tab');
  await offer.getByRole('button', { name: 'Kaydır ve koy' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.toast').last()).toContainText('yerleşti ve sabitlendi');
  // Before the fix: the pool card it came from was placed, so focus fell to the page's top.
  await expect.poll(() => focusedCell(page)).toBe('tMC|0|0');
});
