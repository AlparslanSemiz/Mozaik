// Colour, contrast and theme. Nothing here is claimed; everything is measured
// with real getComputedStyle values, WCAG contrast and CIE Lab ΔE.

import { expect, test } from './kapan';
import {
  answerDialog,
  contrast,
  darkTheme,
  deltaE,
  dragAndDrop,
  mainList,
  open,
  openLessons,
  openSettings,
  openSetup,
  openWithSample,
  relativeLuminance,
  reopen,
  rgb,
  setTheme,
  tokens,
  openProblems,
  openPerson,
} from './helpers';

// 8. Theme
//
// The app used to have NO dark theme, yet the screenshots came out dark: the
// browser darkens a light page with its own algorithm. For this tool that is
// not cosmetic — colour is the only feedback channel (green = droppable,
// yellow = warning, red = blocked), and the browser's darkening flattens the
// three into each other. These tests measure what is actually painted.

test.describe('8. Tema', () => {
  // The theme is in ONE place since 2026-11-16 (Sadeleşme): Ayarlar → Görünüm.
  test('tema düğmesi çalışıyor ve tercih sayfa yenilenince duruyor', async ({ page }) => {
    await open(page);
    await expect(page.getByRole('button', { name: 'Koyu tema' })).toHaveCount(0);
    await darkTheme(page);
    await openSettings(page, 'Görünüm');
    await expect(
      page
        .getByRole('group', { name: 'Tema', exact: true })
        .getByRole('button', { name: 'Koyu renk' }),
    ).toHaveAttribute('aria-pressed', 'true');

    await reopen(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await setTheme(page, 'light');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await reopen(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  // The default is LIGHT and it does not follow the machine. Measured against a
  // machine that says otherwise, because a preference the code no longer reads
  // is exactly the kind of thing that disappears without a test noticing.
  test.describe('sistem koyu isterken', () => {
    test.use({ colorScheme: 'dark' });

    test('kayıt yokken sayfa yine de AÇIK açılıyor', async ({ page }) => {
      await open(page);
      expect(
        await page.evaluate(() => window.matchMedia('(prefers-color-scheme: dark)').matches),
      ).toBe(true);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

      // …and a deliberate choice still sticks, so "ignore the machine" has not
      // become "ignore the reader".
      await darkTheme(page);
      await reopen(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    });
  });

  // The theme has to be on <html> BEFORE the first paint, and the module script
  // cannot promise that: it is deferred, so on a slow machine the browser paints
  // the light background once and flips. Measured before this test existed: at
  // 4x CPU throttling the dark profile's first frame was rgb(207, 216, 228) in
  // 8 of 9 opens. A classic <script> in <head> blocks parsing, so "before the
  // first paint" stops being a race.
  //
  // What is pinned is the ORDER, not a millisecond: document.readyState is
  // 'loading' only while the document is still being parsed. If the attribute
  // is ever set from the deferred module again, readyState reads 'interactive'
  // here and this goes red — a timing assertion would just get flaky.
  test('tema ilk boyamadan ÖNCE yazılıyor, ertelenmiş modülden değil', async ({ page }) => {
    // Record when data-theme first appears. The observer only READS the DOM; it
    // never touches localStorage, which is what pitfall 108 is about.
    await page.addInitScript(`(() => {
      window.__temaAni = null;
      new MutationObserver((records, obs) => {
        const h = document.documentElement;
        if (h !== null && h.hasAttribute('data-theme')) {
          window.__temaAni = { hazir: document.readyState, kok: document.getElementById('root') === null };
          obs.disconnect();
        }
      }).observe(document, { attributes: true, subtree: true });
    })();`);

    await open(page);
    await darkTheme(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await reopen(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    const an = await page.evaluate(
      () => (window as unknown as { __temaAni: { hazir: string; kok: boolean } | null }).__temaAni,
    );
    expect(an, 'data-theme hiç kurulmadı').not.toBeNull();
    // 'loading' means the parser has not reached </body> yet, so nothing the
    // page will show has been laid out, let alone painted.
    expect(an!.hazir, 'tema belge ayrıştırılırken değil, sonrasında yazılıyor').toBe('loading');
    // …and it happens in <head>: #root is written further down in <body>.
    expect(an!.kok, 'tema <head> geçildikten sonra yazılıyor').toBe(true);
  });

  // Both themes, because the light one regressed too: --ok was 4.19:1 on its own
  // background and the "x" on a closed cell was 4.20:1.
  for (const theme of ['light', 'dark'] as const) {
    test(`${theme} temada durum renkleri ayırt edilebiliyor ve metin AA geçiyor`, async ({
      page,
    }) => {
      await open(page);
      if (theme === 'dark') await darkTheme(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      const t = await tokens(page, [
        '--ok',
        '--ok-bg',
        '--warn',
        '--warn-bg',
        '--bad',
        '--bad-bg',
        '--text',
        '--paper',
        '--muted',
        '--closed',
        '--accent',
        '--accent-bg',
      ]);

      // The page must really be the theme it claims, not a browser-darkened one.
      // The dark ceiling came down from 0.1 to 0.02 on 2026-08-27: the reader
      // asked for blacker blacks, every plane moved a full step, and a
      // threshold left at 0.1 would have let the whole change be undone
      // without a word. Measured .0174 before, .0096 after.
      const paperLuminance = relativeLuminance(rgb(t['--paper']!));
      if (theme === 'dark') {
        expect(paperLuminance, `koyu kâğıt parlaklığı ${paperLuminance}`).toBeLessThan(0.02);
      } else {
        expect(paperLuminance).toBeGreaterThan(0.9);
      }

      // Tellable apart from each other, and from a closed cell
      expect(deltaE(t['--ok-bg']!, t['--warn-bg']!)).toBeGreaterThan(14);
      expect(deltaE(t['--warn-bg']!, t['--bad-bg']!)).toBeGreaterThan(14);
      expect(deltaE(t['--ok-bg']!, t['--bad-bg']!)).toBeGreaterThan(14);
      expect(deltaE(t['--closed']!, t['--paper']!)).toBeGreaterThan(12);

      // Readable (WCAG AA)
      for (const [fg, bg] of [
        ['--ok', '--ok-bg'],
        ['--warn', '--warn-bg'],
        ['--bad', '--bad-bg'],
        ['--text', '--paper'],
        ['--muted', '--paper'],
        ['--muted', '--closed'],
        ['--accent', '--accent-bg'],
      ] as const) {
        expect(contrast(t[fg]!, t[bg]!), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }

      // A HIGHER FLOOR for the one pair that was quietly the worst, added
      // 2026-08-27 and red in the dark theme the day before it was written.
      //
      // The muted ink on a closed hour is the small print of the grid: it is
      // where "why can this not be used" is written, in the smallest type on
      // screen, for a reader who has trouble seeing. The light theme has held
      // 5.09 since the palette was searched; the dark theme was at 4.69 and
      // passed because the shared floor is 4.5. It is 5.71 now.
      expect(
        contrast(t['--muted']!, t['--closed']!),
        'kapalı saatteki soluk yazı — ızgaranın en küçük puntosu',
      ).toBeGreaterThanOrEqual(5);

      // A state WRITTEN AS TEXT holds the rows' 7:1 (DESIGN, Erişilebilirlik;
      // TODO E1): the badge on its own ground, "Sil" in a row on both stripes
      // and under the pointer, the split picker's reason on its popover. The
      // bare --ok/--warn/--bad stay at the AA floor above: they are the edges,
      // dots and rules of the same states, not their words.
      const ink = await tokens(page, [
        '--ok-ink',
        '--warn-ink',
        '--bad-ink',
        '--zebra',
        '--raised',
      ]);
      const all = { ...t, ...ink };
      for (const [fg, bg] of [
        ['--ok-ink', '--ok-bg'],
        ['--warn-ink', '--warn-bg'],
        ['--warn-ink', '--raised'],
        ['--bad-ink', '--bad-bg'],
        ['--bad-ink', '--paper'],
        ['--bad-ink', '--zebra'],
      ] as const) {
        expect(contrast(all[fg]!, all[bg]!), `${fg} on ${bg}`).toBeGreaterThanOrEqual(7);
      }
    });
  }

  // The seven section colours. They are the newest thing on screen that is a
  // COLOUR and not a state, so they are the likeliest to muddy the one channel
  // this tool cannot afford to lose: green = droppable, yellow = warning,
  // red = blocked. Nothing here is asserted about how they look; all three
  // constraints are measured off the real computed values.
  for (const theme of ['light', 'dark'] as const) {
    test(`${theme} temada sekme renkleri işlevsel renklere karışmıyor`, async ({ page }) => {
      await open(page);
      if (theme === 'dark') await darkTheme(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      const SECTIONS = [
        '--sec-setup',
        '--sec-availability',
        '--sec-lessons',
        '--sec-program',
        '--sec-check',
        '--sec-print',
        '--sec-settings',
      ];
      const t = await tokens(page, [...SECTIONS, '--ok', '--warn', '--bad', '--paper']);

      for (const name of SECTIONS) {
        // Readable where it is drawn: the lit tab's label is this colour on --paper.
        expect(contrast(t[name]!, t['--paper']!), `${name} on --paper`).toBeGreaterThanOrEqual(4.5);

        // And never mistakable for a state. The threshold is 32: below it two
        // colours of the same lightness start reading as the same hue family,
        // which is exactly the failure this test exists to catch.
        for (const fn of ['--ok', '--warn', '--bad'] as const) {
          expect(deltaE(t[name]!, t[fn]!), `${name} vs ${fn}`).toBeGreaterThan(32);
        }
      }

      // The section colour is a GROUND now, not only a rule: it fills the lit
      // tab, and since `data-section` moved to the app root it fills a pressed
      // filter chip too. Whatever --on-accent is, it has to survive on all seven.
      const ink = await tokens(page, ['--on-accent']);
      for (const name of SECTIONS) {
        expect(
          contrast(ink['--on-accent']!, t[name]!),
          `--on-accent on ${name}`,
        ).toBeGreaterThanOrEqual(4.5);
      }

      // Seven sections have to be seven identities, or the colour says nothing.
      // The seventh was the hard one: the wheel was already full (see the note
      // beside the tokens in styles.css), and every free arc but one landed in
      // a functional colour's family or in a neighbouring section's.
      for (let i = 0; i < SECTIONS.length; i++) {
        for (let j = i + 1; j < SECTIONS.length; j++) {
          expect(
            deltaE(t[SECTIONS[i]!]!, t[SECTIONS[j]!]!),
            `${SECTIONS[i]} vs ${SECTIONS[j]}`,
          ).toBeGreaterThan(12);
        }
      }
    });

    // The drop highlight used to share --ok-bg/--warn-bg/--bad-bg with the
    // reason bar and with a warned cell. Those are RESTING colours and were
    // tinted accordingly: measured at dE 16.1 from --paper in the light theme,
    // which across 78 columns is not a highlight, it is a rumour. Their own
    // three tokens are stronger, and this test is what keeps them so.
    test(`${theme} temada bırakma vurgusu kâğıttan gerçekten ayrılıyor`, async ({ page }) => {
      await open(page);
      if (theme === 'dark') await darkTheme(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      const t = await tokens(page, [
        '--drop-ok-bg',
        '--drop-warn-bg',
        '--drop-bad-bg',
        '--ok-bg',
        '--warn-bg',
        '--bad-bg',
        '--ok',
        '--warn',
        '--bad',
        '--paper',
      ]);

      for (const [drop, resting, edge] of [
        ['--drop-ok-bg', '--ok-bg', '--ok'],
        ['--drop-warn-bg', '--warn-bg', '--warn'],
        ['--drop-bad-bg', '--bad-bg', '--bad'],
      ] as const) {
        // Visible at a glance against the paper it sits on...
        expect(deltaE(t[drop]!, t['--paper']!), `${drop} vs --paper`).toBeGreaterThan(28);
        // ...and louder than the resting colour it replaced, which is the
        // whole reason the extra token exists.
        expect(deltaE(t[drop]!, t['--paper']!), `${drop} louder than ${resting}`).toBeGreaterThan(
          deltaE(t[resting]!, t['--paper']!),
        );
        // The 3px outline is the second half of the signal, and it has to
        // survive on the ground it is drawn on. WCAG 1.4.11 asks 3:1 of a
        // non-text indicator; measured here 4.1 light / 5.0 dark.
        //
        // This assertion used to read `contrast(--on-color, drop)` on the
        // grounds that "the cell may hold a lesson card, and a card writes in
        // --on-color". That was wrong about the DOM and went red the moment
        // the dark drop grounds were darkened in the C round: a `.card` is a
        // button that fills its cell and carries its OWN palette background,
        // so --on-color never lands on --drop-*-bg. What is actually drawn on
        // that ground is the outline, so that is what is measured. The card's
        // own legibility is proved where it really happens — palette.test.ts,
        // and the card test further down this file.
        expect(contrast(t[edge]!, t[drop]!), `${edge} on ${drop}`).toBeGreaterThanOrEqual(3);
      }

      // Three states, three colours — still.
      expect(deltaE(t['--drop-ok-bg']!, t['--drop-warn-bg']!)).toBeGreaterThan(20);
      expect(deltaE(t['--drop-warn-bg']!, t['--drop-bad-bg']!)).toBeGreaterThan(20);
      expect(deltaE(t['--drop-ok-bg']!, t['--drop-bad-bg']!)).toBeGreaterThan(20);
    });

    test(`${theme} temada satır önizlemesi okunuyor ama imleci bastırmıyor`, async ({ page }) => {
      await open(page);
      if (theme === 'dark') await darkTheme(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      const t = await tokens(page, [
        '--can-ok-bg',
        '--can-warn-bg',
        '--can-no-bg',
        '--drop-ok-bg',
        '--drop-warn-bg',
        '--drop-bad-bg',
        '--paper',
        '--band',
      ]);

      const pairs = [
        ['--can-ok-bg', '--drop-ok-bg'],
        ['--can-warn-bg', '--drop-warn-bg'],
        ['--can-no-bg', '--drop-bad-bg'],
      ] as const;

      for (const [weak, strong] of pairs) {
        // Readable as a state rather than as a grouping: the day band sits at
        // dE ~2.5 from the paper and must never be confused with this.
        expect(deltaE(t[weak]!, t['--paper']!), `${weak} vs --paper`).toBeGreaterThan(9);
        expect(deltaE(t[weak]!, t['--band']!), `${weak} vs --band`).toBeGreaterThan(9);
        // ...and quieter than the cell under the cursor, or the second layer
        // would be shouting over the first.
        expect(
          deltaE(t[weak]!, t['--paper']!),
          `${weak} ${strong} kadar yüksek sesli`,
        ).toBeLessThan(deltaE(t[strong]!, t['--paper']!));
        // The two layers of one colour still have to be told apart.
        expect(deltaE(t[weak]!, t[strong]!), `${weak} vs ${strong}`).toBeGreaterThan(10);
      }

      // And the row's three answers are three answers. This is the number that
      // matters most: "buraya olur" against "buraya olmaz", read across 78
      // columns at a glance, is the whole point of painting the row at all.
      expect(deltaE(t['--can-ok-bg']!, t['--can-no-bg']!), 'olur/olmaz ayrımı').toBeGreaterThan(18);
      expect(deltaE(t['--can-ok-bg']!, t['--can-warn-bg']!)).toBeGreaterThan(14);
      expect(deltaE(t['--can-warn-bg']!, t['--can-no-bg']!)).toBeGreaterThan(14);
    });
  }

  test('koyu temada sürükleme geri bildirimi hâlâ üç ayrı renk', async ({ page }) => {
    await open(page);
    await darkTheme(page);
    // The offer stands over the school's own data, not over Görünüm (K1).
    await openSettings(page, 'Zil ve günler');
    await page.getByRole('button', { name: /Örnek okulu yükle/ }).click();
    await answerDialog(page);
    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await expect(page.locator('table.grid')).toBeVisible();

    // The card text sits on the teacher palette, which does NOT flip with the
    // theme — so its ink must not flip either, or the cell becomes unreadable.
    const card = page.locator('.pool-card').first();
    const ink = await card.evaluate((el) => {
      const own = getComputedStyle(el);
      const sub = el.querySelector('.card-bottom');
      return {
        background: own.backgroundColor,
        color: own.color,
        subColor: sub === null ? own.color : getComputedStyle(sub).color,
      };
    });
    expect(contrast(ink.color, ink.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ink.subColor, ink.background)).toBeGreaterThanOrEqual(4.5);

    const t = await tokens(page, ['--ok-bg', '--bad-bg', '--closed']);
    expect(deltaE(t['--ok-bg']!, t['--closed']!)).toBeGreaterThan(15);
    expect(deltaE(t['--bad-bg']!, t['--closed']!)).toBeGreaterThan(15);
  });

  test('koyu temada bile kâğıda açık basılıyor', async ({ page }) => {
    await openWithSample(page);
    await darkTheme(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page
      .locator('.tabstrip')
      .getByRole('button', { name: 'Yazdır ve gönder', exact: true })
      .click();

    await page.emulateMedia({ media: 'print' });
    const printed = await tokens(page, ['--paper', '--text']);
    // White paper, dark ink — regardless of what the screen is set to
    expect(relativeLuminance(rgb(printed['--paper']!))).toBeGreaterThan(0.9);
    expect(relativeLuminance(rgb(printed['--text']!))).toBeLessThan(0.1);

    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(relativeLuminance(rgb(bodyBg))).toBeGreaterThan(0.9);
    await page.emulateMedia({ media: 'screen' });
  });
});

// ---------------------------------------------------------------------------
// 14. Colour palette
//
// The palette used to be twelve CSS variables and colours repeated: with 25
// teachers, three of them shared a colour with someone else and the pool card
// no longer pointed at one row. It is now 36 hex values in src/palette.ts and
// every teacher gets one nobody else has. That claim is measured HERE, on the
// real thing, because a unit test can only prove the array is fine — not that
// the array is what the browser paints.

test.describe('14. Renk paleti', () => {
  test('25 öğretmenin hiçbiri bir başkasıyla aynı renkte değil', async ({ page }) => {
    await openWithSample(page);
    await openSetup(page, 'Öğretmenler');

    // The dot before each name in the teacher list is that teacher's
    // colour, the one per-teacher swatch on the list since 2026-11-16 (K5).
    const colors = await page
      .locator('table.list tbody tr .person-open .row-dot')
      .evaluateAll((list) => list.map((el) => getComputedStyle(el).backgroundColor));

    expect(colors.length).toBeGreaterThanOrEqual(25);
    expect(new Set(colors).size, `${colors.length} öğretmen, tekrar eden renk var`).toBe(
      colors.length,
    );
  });

  test('paletteki her renk kartın iki yazısını da AA taşıyor', async ({ page }) => {
    await openWithSample(page);

    const samples = await page.locator('.pool-card').evaluateAll((cards) =>
      cards.map((el) => {
        const own = getComputedStyle(el);
        const sub = el.querySelector('.card-bottom');
        return {
          background: own.backgroundColor,
          color: own.color,
          subColor: sub === null ? own.color : getComputedStyle(sub).color,
        };
      }),
    );

    expect(samples.length).toBeGreaterThan(5);
    for (const s of samples) {
      expect(contrast(s.color, s.background)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(s.subColor, s.background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('renkler birbirinden gerçekten ayırt ediliyor', async ({ page }) => {
    await openWithSample(page);
    const colors = await page
      .locator('.pool-card')
      .evaluateAll((cards) => cards.map((el) => getComputedStyle(el).backgroundColor));

    const unique = [...new Set(colors)];
    expect(unique.length).toBeGreaterThan(12); // the old palette's whole range

    let worst = Infinity;
    for (let i = 0; i < unique.length; i++) {
      for (let j = i + 1; j < unique.length; j++) {
        worst = Math.min(worst, deltaE(unique[i]!, unique[j]!));
      }
    }
    expect(worst).toBeGreaterThanOrEqual(15);
  });

  test('her sınıfın da kendi rengi var ve satır başında görünüyor', async ({ page }) => {
    await openWithSample(page);
    await openSetup(page, 'Sınıflar');
    const swatches = await page
      .locator('table.list tbody tr .person-open .row-dot')
      .evaluateAll((list) => list.map((el) => getComputedStyle(el).backgroundColor));
    expect(swatches.length).toBeGreaterThanOrEqual(15);
    expect(new Set(swatches).size, 'iki sınıf aynı renkte').toBe(swatches.length);

    // The class colour is a MARK, not the cell fill: it shows on the row head.
    await page.getByRole('button', { name: 'Program', exact: true }).click();
    await page.getByRole('button', { name: 'Sınıf görünümü' }).click();
    const dots = await page
      .locator('tbody .row-head .row-dot')
      .evaluateAll((list) => list.map((el) => getComputedStyle(el).backgroundColor));
    expect(dots.length).toBe(swatches.length);
    expect(new Set(dots).size).toBe(dots.length);
  });

  test('hücreler her iki görünümde de ÖĞRETMEN renginde kalıyor', async ({ page }) => {
    // The decision behind the class colour: it marks the row, it never repaints
    // the grid. A cell keeps saying which teacher is in it.
    await openWithSample(page);
    await dragAndDrop(page);

    const teacherViewCell = await page
      .locator('table.grid .card')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);

    await page.getByRole('button', { name: 'Sınıf görünümü' }).click();
    const classViewCell = await page
      .locator('table.grid .card')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);

    expect(classViewCell).toBe(teacherViewCell);
  });

  test('palet iki temada ve kâğıtta AYNI', async ({ page }) => {
    await openWithSample(page);
    const read = () =>
      page
        .locator('.pool-card')
        .evaluateAll((cards) => cards.map((el) => getComputedStyle(el).backgroundColor));

    const light = await read();
    await darkTheme(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await read()).toEqual(light);

    // Still dark on screen; the paper must show the very same pastels.
    await page.emulateMedia({ media: 'print' });
    expect(await read()).toEqual(light);
    await page.emulateMedia({ media: 'screen' });
  });
});

// ---------------------------------------------------------------------------
// 19. Icons, the lunch separator and the closed-hour mark
//
// Three things that only exist as pixels. jsdom has no layout and no computed
// font size, so none of this can be checked anywhere but here.

test.describe('19. Simgeler, ayraç ve çarpı', () => {
  test('iki görünüm simgesi birbirine benzemiyor', async ({ page }) => {
    await openWithSample(page);

    const shapes = async (name: string) =>
      page
        .getByRole('button', { name })
        .locator('svg *')
        .evaluateAll((list) =>
          list.map((el) =>
            [
              el.tagName,
              el.getAttribute('d') ?? '',
              el.getAttribute('cx') ?? '',
              el.getAttribute('cy') ?? '',
              el.getAttribute('r') ?? '',
            ].join(':'),
          ),
        );

    const teacher = await shapes('Öğretmen görünümü');
    const student = await shapes('Sınıf görünümü');

    expect(teacher.length).toBeGreaterThan(0);
    expect(student.length).toBeGreaterThan(0);
    // Not one variation on the other: no shape is shared between them.
    expect(teacher.filter((x) => student.includes(x))).toEqual([]);

    // Both are drawn big enough to be recognised at all.
    for (const name of ['Öğretmen görünümü', 'Sınıf görünümü']) {
      const box = (await page.getByRole('button', { name }).locator('svg').boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(16);
    }
  });

  test('seçili görünüm işaretli (zemin ve alt çizgi), diğeri değil', async ({ page }) => {
    await openWithSample(page);
    const teacher = page.getByRole('button', { name: 'Öğretmen görünümü' });
    const klass = page.getByRole('button', { name: 'Sınıf görünümü' });

    await expect(teacher).toHaveAttribute('aria-pressed', 'true');
    await expect(klass).toHaveAttribute('aria-pressed', 'false');

    // It was an OPACITY difference until 2026-08-27: `.view-switch` faded the
    // position you were not in to 0.7. That box is gone — every group on every
    // strip is a `.ribbon-group` now, and one pair of buttons carrying a second
    // signal that no other pair has is a thing to learn rather than a thing to
    // read. What says which one you are on is what says it on all seven strips:
    // the pressed control wears the section's colour.
    const ink = async (l: typeof teacher) =>
      l.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { bg: cs.backgroundColor, fg: cs.color, opacity: cs.opacity };
      });
    const on = await ink(teacher);
    const off = await ink(klass);
    expect(on.bg).not.toBe(off.bg);
    expect(on.bg).not.toBe('rgba(0, 0, 0, 0)');
    // ...and neither of them is dimmed, which is the part that changed.
    expect(on.opacity).toBe('1');
    expect(off.opacity).toBe('1');
  });

  test('öğle arası ayracı hücreden belirgin biçimde ince', async ({ page }) => {
    await openWithSample(page);

    const separator = (await page.locator('table.grid tbody .break-col').first().boundingBox())!;
    const cell = (await page.locator('table.grid td[data-day="0"]').first().boundingBox())!;

    expect(separator.width).toBeLessThanOrEqual(8);
    expect(separator.width).toBeLessThan(cell.width / 3);
    // Still a real column with its own edges, not a hairline that goes unseen.
    // 2, not 4, since 2026-11-16 (K6): the fitted grid is the only layout and
    // its separator is .1875rem (2.4px at %100), the width it hands to lessons.
    expect(separator.width).toBeGreaterThanOrEqual(2);
  });

  test('kapalı saatin çarpısı büyüdü ve hâlâ okunuyor', async ({ page }) => {
    await openWithSample(page);

    const mark = page.locator('table.grid td.unavailable').first();
    // The cross is painted by the stylesheet since 2026-11-16 (pitfall 222);
    // what is read is the cell's name, and the paint is sized from its font.
    await expect(mark).toHaveAttribute('aria-label', /müsait değil|kapalı/);
    expect(await mark.evaluate((el) => el.textContent)).toBe('');
    const style = await mark.evaluate((el) => {
      const own = getComputedStyle(el);
      // What "as big as the text beside it" measures to right now. Asked of a
      // probe and not of a `.card`, because the grid is EMPTY here — the
      // sample loads a school, not a timetable — and a comparison against a
      // card that does not exist is a test that passes by accident when it
      // does.
      const probe = document.createElement('span');
      probe.style.fontSize = 'var(--fs-base)';
      el.appendChild(probe);
      const beside = parseFloat(getComputedStyle(probe).fontSize);
      probe.remove();
      return {
        size: parseFloat(own.fontSize),
        color: own.color,
        background: own.backgroundColor,
        backgroundImage: own.backgroundImage,
        weight: own.fontWeight,
        beside,
      };
    });
    // 15 was the number when the root was 16px; it is 15.0 on a 14px root and
    // was failing on the third decimal. The contract was never a px value — it
    // is "the mark is the size of the text in the cell next to it, not dirt on
    // the hatch at 11px" — so that is what is asserted, and it survives the
    // next time the root moves.
    expect(style.beside, 'gövde puntosu ölçülemedi').toBeGreaterThan(0);
    expect(style.size).toBeGreaterThanOrEqual(style.beside);
    expect(
      style.size,
      `çarpı ${style.size}px — 11px "kirlilik" eşiğine geri dönmüş`,
    ).toBeGreaterThan(13);

    // Bigger must not mean fainter: the hatch sits on --closed.
    const t = await tokens(page, ['--closed']);
    expect(contrast(style.color, t['--closed']!)).toBeGreaterThanOrEqual(4.5);
    expect(style.backgroundImage).toContain('repeating-linear-gradient');
    // Two strokes on top of the hatch, in the cell's own ink.
    expect(style.backgroundImage.match(/(?<!repeating-)linear-gradient/g)?.length).toBe(2);

    // Availability keeps its big red cross: there the screen only says open
    // or closed. Program does NOT share it any more (2026-11-15): on this grid
    // red means "refused", and a column of red crosses out-shouted the lessons.
    // Its mark is the quiet ink, never red, and still the size of the text
    // beside it (asserted above). The hatch is the state on both tables.
    // On the person's page since K1 (2026-11-16); the sample's first teacher
    // has a closed day.
    await openSetup(page, 'Öğretmenler');
    const sheet = await openPerson(page, 0);
    const avail = await sheet
      .locator('table.availability td.closed')
      .first()
      .evaluate((el) => {
        const own = getComputedStyle(el);
        return {
          size: parseFloat(own.fontSize),
          color: own.color,
          weight: own.fontWeight,
          backgroundImage: own.backgroundImage,
        };
      });
    expect(avail.size).toBeGreaterThanOrEqual(15);
    expect(style.size, 'Program çarpısı Müsaitlik kadar bağırıyor').toBeLessThan(avail.size);
    expect(style.color, 'Program çarpısı kırmızı: orada kırmızı "reddedildi" demek').not.toBe(
      avail.color,
    );
    expect(avail.backgroundImage).toContain('repeating-linear-gradient');
  });
});

test.describe('11. Görsel cila', () => {
  test('başlık altındaki sütunla aynı hizada', async ({ page }) => {
    await openWithSample(page);
    await openSettings(page, 'Zil ve günler');

    // The bell preview centres its cells; its headings used to be left-aligned,
    // so the day names sat visibly off their own column.
    const head = page.locator('table.bell-preview thead th').nth(1);
    const cell = page.locator('table.bell-preview tbody tr').first().locator('td').first();
    const [a, b] = [await head.boundingBox(), await cell.boundingBox()];
    const centre = (box: { x: number; width: number }) => box.x + box.width / 2;
    expect(Math.abs(centre(a!) - centre(b!))).toBeLessThanOrEqual(1);
  });

  test('klavyeyle gezerken nerede olduğun belli', async ({ page }) => {
    await open(page);
    // Past "İçeriğe geç" (KS27) to the first section button.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    const focus = await page.evaluate(() => {
      const el = document.activeElement;
      if (el === null) return null;
      const s = getComputedStyle(el);
      return { tag: el.tagName, style: s.outlineStyle, width: s.outlineWidth };
    });
    expect(focus).not.toBeNull();
    expect(focus!.tag).toBe('BUTTON');
    expect(focus!.style).not.toBe('none');
    expect(parseFloat(focus!.width)).toBeGreaterThan(0);
  });

  test('tehlikeli düğme beklemeden tehlikeli görünüyor', async ({ page }) => {
    await open(page);
    await openSettings(page, 'Hakkında');
    const [danger, plain] = await Promise.all([
      page
        .getByRole('button', { name: 'Her şeyi sil' })
        .evaluate((el) => getComputedStyle(el).color),
      page
        .getByRole('button', { name: 'Kaydet', exact: true })
        .evaluate((el) => getComputedStyle(el).color),
    ]);
    // Not identical to a plain button until the pointer is already on it
    expect(danger).not.toBe(plain);
    // In its state's ink, the row-readable one (TODO E1), not the bare --bad.
    const bad = await tokens(page, ['--bad-ink']);
    expect(danger).toBe(bad['--bad-ink']);
  });
});

// The 4px rule of section colour along the very top of the bar (until
// 2026-11-16; the test below now checks that it is gone).
//
// The reader asked whether it is weaker in the light theme — "en üstteki
// şeridin üstündeki renk şeridi açık temada biraz daha az gözüküyor gibi …
// eğer bana öyle geldiyse boş verebilirsin" — so it was MEASURED rather than
// adjusted by eye, and the measurement said no. Against the top stop of the
// bar's own gradient, on 2026-08-27:
//
//   light   Kurulum 6.92 · Müsaitlik 7.26 · Program 7.31 ·
//           Kontrol 5.53 · Yazdır 7.05 · Ayarlar 7.26
//   dark    Kurulum 4.66 · Müsaitlik 4.65 · Program 4.28 ·
//           Kontrol 5.84 · Yazdır 5.28 · Ayarlar 4.49
//
// So it is the stronger of the two in five sections out of six, and nothing was
// changed. What is worth keeping is the FLOOR: this rule is how the bar says
// which room you are in before any label does, and WCAG 1.4.11 asks 3:1 of a
// non-text element that carries meaning. 3.5 leaves a little room under the
// weakest measured value without leaving room for a regression.
//
// The mix is PAINTED and the pixel read back: Chromium keeps
// `color-mix(in oklab, …)` in oklab, and reading it as a string gave numbers
// that looked plausible and were wrong by a factor of three — the parser took
// the lightness for a red channel and called every backdrop black.
test.describe('80. Bölüm şeridi', () => {
  // GONE since 2026-11-16 (Sadeleşme, DECISIONS "K1–K8"): one neutral lit tab
  // on every section, no colour strip along the bar. Colour is for data and
  // state. What is measured is that every section's lit tab looks the SAME,
  // and that its label reads on it.
  const SECTIONS = [
    'Program',
    'Öğretmenler',
    'Sınıflar',
    'Yazdır ve gönder',
    'Okul bilgileri',
  ] as const;

  for (const theme of ['light', 'dark'] as const) {
    test(`seçili sekme ${theme} temada her bölümde aynı ve okunuyor`, async ({ page }) => {
      await open(page);
      await page.evaluate((th) => localStorage.setItem('ders-programi-tema', th), theme);
      await reopen(page);
      const seen = new Set<string>();
      for (const section of SECTIONS) {
        await page.locator('.tabstrip').getByRole('button', { name: section, exact: true }).click();
        // Off the tab and past its colour transition: a hovered tab is not
        // the lit tab's resting look.
        await page.mouse.move(960, 700);
        await page.waitForTimeout(400);
        const m = await page.locator('.tab[aria-current="true"]').evaluate((el) => {
          const cs = getComputedStyle(el);
          const bar = getComputedStyle(document.querySelector('.topbar')!, '::before');
          return { bg: cs.backgroundColor, fg: cs.color, strip: bar.display };
        });
        seen.add(m.bg);
        expect(m.strip, `${section}: renk şeridi geri gelmiş`).toBe('none');
        expect(contrast(m.fg, m.bg), `${theme} ${section}`).toBeGreaterThanOrEqual(7);
      }
      expect(seen.size, 'seçili sekme bölüme göre renk değiştiriyor').toBe(1);
    });
  }
});

// 93. Zebra rows
//
// The reader asked for it in his own words: rows in a list one after another
// on slightly different grounds, the same in every list, without losing any
// contrast. One rule paints every second row of `table.list` and `table.stat`
// with one token, and three things can quietly undo it, which is what this
// measures rather than claims: the rule being gone, the hover rule losing to
// it (both are (0,2,3), so only their ORDER decides), and the token pointing
// at the wrong colour. Read off the painted rows, not off the stylesheet.
test.describe('93. Listelerde zebra', () => {
  const ground = (row: import('@playwright/test').Locator) =>
    row.evaluate((el) => getComputedStyle(el).backgroundColor);

  for (const theme of ['light', 'dark'] as const) {
    test(`${theme} temada çift satır zebrada, üstüne gelinen satır halka alıyor ve zebrada kalıyor`, async ({
      page,
    }) => {
      await openWithSample(page);
      if (theme === 'dark') await darkTheme(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      const t = await tokens(page, [
        '--zebra',
        '--paper',
        '--paper-sunk',
        '--bg',
        '--text',
        '--muted',
        '--line',
        '--border-strong',
      ]);

      // The token itself: darker than the paper in light, LIGHTER in dark (the
      // dark recess is darker than its paper), by the same load in both.
      expect(t['--zebra']).toBe(theme === 'light' ? 'rgb(236, 240, 246)' : 'rgb(32, 36, 43)');
      // Seen at once (ΔE 6.31 / 5.58), and never as loud as a state.
      expect(deltaE(t['--zebra']!, t['--paper']!), 'zebra ile kâğıt ΔE').toBeGreaterThanOrEqual(5);
      expect(contrast(t['--zebra']!, t['--paper']!), 'zebra ile kâğıt oranı').toBeLessThan(1.2);
      // A list row's ink holds 7:1 on both stripes (DESIGN, Erişilebilirlik).
      for (const ink of ['--text', '--muted'] as const) {
        for (const ground of ['--zebra', '--paper'] as const) {
          expect(contrast(t[ink]!, t[ground]!), `${ink} on ${ground}`).toBeGreaterThanOrEqual(7);
        }
      }

      // table.list: the first row keeps the panel's paper, the second is zebra.
      // Derslikler: the one Okul list whose rows still hold boxes since
      // 2026-11-16 (K5), and the fields are measured below.
      await openSetup(page, 'Derslikler');
      const rows = mainList(page).locator('tbody tr');
      await expect(rows).toHaveCount(8);
      expect(await ground(rows.nth(0))).toBe('rgba(0, 0, 0, 0)');
      expect(await ground(rows.nth(1))).toBe(t['--zebra']);
      expect(await ground(rows.nth(2))).toBe('rgba(0, 0, 0, 0)');

      // The ink actually painted on a zebra row, not the token's promise.
      const no = await rows
        .nth(1)
        .locator('td.row-no')
        .evaluate((el) => getComputedStyle(el).color);
      expect(contrast(no, t['--zebra']!), 'sıra numarası zebrada').toBeGreaterThanOrEqual(4.5);

      // The fields on a zebra row stay paper, with an edge of their own: a
      // recess the same colour as the row it sits in is not a box any more.
      const fields = await rows
        .nth(1)
        .locator('input[type="text"], input[type="number"], select')
        .evaluateAll((els) =>
          els.map((el) => {
            const s = getComputedStyle(el);
            return {
              background: s.backgroundColor,
              style: s.borderTopStyle,
              width: parseFloat(s.borderTopWidth),
              edge: s.borderTopColor,
            };
          }),
        );
      expect(fields.length).toBeGreaterThan(0);
      for (const f of fields) {
        expect(f.background, 'girdi zebrada kâğıt zeminli').toBe(t['--paper']);
        expect(f.style).toBe('solid');
        expect(f.width).toBeGreaterThanOrEqual(1);
        // A control's edge, 3:1 on the row (WCAG 1.4.11), since 2026-11-15.
        expect(f.edge, 'girdinin kenarı').toBe(t['--border-strong']);
      }

      // The row under the pointer gets a ring and keeps its stripe: a ground
      // of its own took the row's ink down with it.
      const ring = (row: import('@playwright/test').Locator) =>
        row.evaluate((el) => getComputedStyle(el).outlineStyle);
      await rows.nth(1).locator('td.row-no').hover();
      await expect.poll(() => ring(rows.nth(1))).toBe('solid');
      expect(await ground(rows.nth(1))).toBe(t['--zebra']);
      await page.mouse.move(0, 0);
      await expect.poll(() => ring(rows.nth(1))).toBe('none');

      // table.stat: the same rule, the same token. The week's own table is
      // one row since the wording pass, so a load table (Daha fazla).
      const problems = await openProblems(page);
      await problems.locator('.more-menu').click();
      await page.getByRole('menuitemradio', { name: 'Öğretmen yükleri' }).click();
      const stat = page.getByRole('dialog').locator('.stat-scroll table.stat > tbody > tr');
      expect(await stat.count()).toBeGreaterThanOrEqual(2);
      expect(await ground(stat.nth(0))).toBe('rgba(0, 0, 0, 0)');
      expect(await ground(stat.nth(1))).toBe(t['--zebra']);
      await stat.nth(1).hover();
      await expect.poll(() => ring(stat.nth(1))).toBe('solid');
      expect(await ground(stat.nth(1))).toBe(t['--zebra']);
      await page.mouse.move(0, 0);
      await page.keyboard.press('Escape');

      // The split picker was the one control in a list on the browser's own
      // grey (4.53 in the dark theme, by a hair). On a zebra row it is paper
      // like the fields beside it, and its text clears AA on its own ground.
      await openLessons(page, 'all');
      const pick = page.locator('table.list tbody tr:nth-child(even) .split-pick').first();
      await expect(pick).toBeVisible();
      const p = await pick.evaluate((el) => {
        const s = getComputedStyle(el);
        return { ink: s.color, background: s.backgroundColor, edge: s.borderTopColor };
      });
      expect(p.background, 'dağılım düğmesi zebrada kâğıt zeminli').toBe(t['--paper']);
      expect(p.edge).toBe(t['--border-strong']);
      expect(contrast(p.ink, p.background), 'dağılım düğmesinin yazısı').toBeGreaterThanOrEqual(
        4.5,
      );
    });
  }
});
