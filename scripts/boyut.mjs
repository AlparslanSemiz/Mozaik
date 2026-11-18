// `npm run boyut`'un derlemesi: dist/index.html'in AYNISI, yalnız sürüm
// kaydındaki commit ve tarih sabit (scripts/surum.mjs, OLCUM_COMMIT), ve
// dist-olcum/'a yazılır. size-limit (.size-limit.json) o dosyayı ölçer.
//
// Neden ayrı bir derleme: kısa commit hash'i brotli'yi tek başına ±150 B
// oynatıyordu, ve eşik o hash'e göre geçiyor ya da kalıyordu (WORKLOG
// 2026-11-19). Teslim edilen dist/index.html hash'i taşımaya devam ediyor ve
// bu betik ona dokunmuyor. CI'ın Boyut adımı ve yerel `npm run boyut` aynı yol.

import { build } from 'vite';

process.env.MOZAIK_OLCUM = '1';
await build({ logLevel: 'warn', build: { outDir: 'dist-olcum', emptyOutDir: true } });
