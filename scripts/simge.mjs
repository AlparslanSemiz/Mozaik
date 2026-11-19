// site/icon.svg -> icon-192.png, icon-512.png and icon-maskable-512.png.
//
// No image library: Chromium is already installed for Playwright and renders
// the SVG better than anything we could add as a dependency. The PNGs are
// COMMITTED, so `npm run build:site` never needs a browser.
//
//   node scripts/simge.mjs
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const svg = readFileSync(resolve('site/icon.svg'), 'utf8');

// The maskable one (TODO B7.33). A launcher cuts it to its own shape, as small
// as the centred circle of 80 % of the side, so the indigo has to reach every
// edge (no rounded, transparent corners) and the page has to sit inside that
// circle. The drawing's farthest points from the centre are the page's bottom
// corners and the hooks' tops, about 530 of 1024 units out against the
// circle's 409.6, so everything but the background is drawn at 0.74 around the
// centre. The same picture, not a second drawing: icon.svg stays the source.
const BACKGROUND = '<rect width="1024" height="1024" rx="180" fill="#2e3ba8"/>';
if (!svg.includes(BACKGROUND)) throw new Error('icon.svg: zemin bulunamadı, maskable yazılamaz');
const maskable = svg
  .replace(
    BACKGROUND,
    '<rect width="1024" height="1024" fill="#2e3ba8"/><g transform="translate(512 512) scale(0.74) translate(-512 -512)">',
  )
  .replace('</svg>', '</g></svg>');

const browser = await chromium.launch();

for (const [size, source, out] of [
  [192, svg, 'site/icon-192.png'],
  [512, svg, 'site/icon-512.png'],
  [512, maskable, 'site/icon-maskable-512.png'],
]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>html,body{margin:0;padding:0}svg{display:block;width:${size}px;height:${size}px}</style>${source}`,
  );
  await page.locator('svg').screenshot({ path: out, omitBackground: true });
  console.log('yazıldı:', out);
  await page.close();
}

await browser.close();
