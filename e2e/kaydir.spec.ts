// A3 in the real browser: a drop refused because the teacher is in another
// class offers "Kaydır ve koy"; one press moves that lesson and puts this one
// down, both pinned, and one "Geri al" takes both back.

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
  await toast.getByRole('button', { name: 'Kaydır ve koy' }).click();

  await expect(page.locator('.toast').last()).toContainText('yerleşti ve sabitlendi');
  const after = await savedState(page, before);
  expect(grid(after).placements).toEqual({ 'c510|0|0': 'l1', 'c511|0|1': 'l2' });
  expect(grid(after).pinned).toEqual({ 'c510|0|0': 1, 'c511|0|1': 1 });

  const moved = await settledText(page);
  await page.locator('.toast').last().getByRole('button', { name: 'Geri al' }).click();
  const undone = await savedState(page, moved);
  expect(grid(undone).placements).toEqual({ 'c511|0|0': 'l2' });
  expect(grid(undone).pinned).toEqual({});
});
