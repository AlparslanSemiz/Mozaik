import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { visualizer } from 'rollup-plugin-visualizer';
import type { PluginOption } from 'vite';
import { surumBilgisi } from './scripts/surum.mjs';
import { sozlukPaketi } from './scripts/sozluk-paket.mjs';
import { kaynakAyiklaEklentisi } from './scripts/kaynak-ayikla.mjs';
import { ikonAnahtarEklentisi } from './scripts/ikon-anahtar.mjs';

// The size report, and it is OFF unless asked for (`npm run analiz`). A plugin
// that runs in every build is a plugin that can change what every build
// produces, and this one has one job: answer "what is the megabyte made of"
// without anybody counting by hand again. The hand count exists — WORKLOG,
// 2026-09-11 — and it took a sourcemap script and an afternoon.
//
// What it does NOT answer, measured the day it was installed: its numbers are
// PRE-MINIFY (`renderedLength`), so they total 1,8 MB against a shipped file of
// just over one. They are shares, not bytes on disk, and they cannot be
// compared with the hand count without lying. Read that way they still say
// something the hand count needed a script for: react-dom is the largest single
// package, the four dictionaries are the largest block of ours, and a
// dependency that arrives tomorrow shows up in one run. For exact bytes in the
// shipped file the sourcemap method is still the only honest one.
const ANALIZ = process.env.ANALIZ === '1';

// Node 25+ defines its own `localStorage` on globalThis, and without
// `--localstorage-file` its value is undefined. Vitest 3's jsdom environment
// does not copy a key the global already has, so jsdom's storage never
// arrives and every storage test fails on a missing object, not on our code.
// The flag turns Node's copy off. Only from 25 up: CI runs Node 22
// (`.nvmrc`), where the global does not exist and the flag is not needed.
const NODE_MAJOR = Number(process.versions.node.split('.')[0]);
const NODE_ARGS = NODE_MAJOR >= 25 ? ['--no-experimental-webstorage'] : [];

// Cikti TEK bir dist/index.html olmali: babama giden sey o dosya, baska hicbir sey degil.
// Cift tiklayinca, internet olmadan, sunucu olmadan calisir.
export default defineConfig({
  base: './',
  // The site target keeps its extra files (manifest, service worker, icons)
  // in site/. Not one byte of them may land next to dist/index.html: that
  // build is ONE file and the claim has to stay checkable with ls.
  publicDir: false,
  plugins: [
    // Build only: the four dictionaries' Turkish keys written once, and the call sites
    // read them from there (scripts/sozluk-paket.mjs).
    sozlukPaketi(),
    // Build only: index.html's comments and the source-template guard (scripts/kaynak-ayikla.mjs).
    kaynakAyiklaEklentisi(),
    // Build only: lucide's random per-path React keys (scripts/ikon-anahtar.mjs).
    ikonAnahtarEklentisi(),
    react(),
    viteSingleFile(),
    ...(ANALIZ
      ? [
          // The cast is the one kind that earns its place: the plugin ships
          // its own copy of rollup's types and Vite ships another, and under
          // `exactOptionalPropertyTypes` the two disagree about whether an
          // output directory can be undefined. Nothing about OUR types is
          // being silenced — `tsc` reported it, which is how it was found.
          visualizer({
            filename: 'test-results/demet/analiz.html',
            template: 'treemap',
            gzipSize: true,
            brotliSize: true,
            // The numbers that matter here are the ones in the file my father
            // double-clicks, so the report is built from the emitted chunk
            // rather than from the module graph.
            emitFile: false,
          }) as PluginOption,
        ]
      : []),
  ],
  // Which build this is, pressed in at build time. BOTH configs define it:
  // a number that only one of the four routes carries is worse than no
  // number, because the route without it looks like an old one.
  define: { __SURUM__: JSON.stringify(surumBilgisi()) },
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    // Tek dosyada modulepreload linki yok; polyfill'i birakmak dosyaya
    // hic calismayacak bir fetch() cagrisi koyuyor. "Internet gerekmez"
    // iddiasi grep ile dogrulanabilir kalsin.
    modulePreload: { polyfill: false },
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 100_000_000,
    reportCompressedSize: false,
  },
  test: {
    globals: true,
    environment: 'node',
    // For the default `forks` pool. Stryker's runner forces `threads`,
    // so a local `npm run mutasyon` on Node 25+ still lacks jsdom's storage;
    // `haftalik.yml` runs it on Node 22, where nothing is missing.
    // Vitest 4: pool options are top-level (the 3.x `poolOptions.forks`).
    execArgv: NODE_ARGS,
    include: ['src/**/*.test.{ts,tsx}'],
    // Vitest hands every stylesheet over as an empty string, `?raw` included,
    // unless it is named here. `preferences.test.ts` reads the order of the
    // motion rules out of this one (pitfall 58), and read empty it would have
    // passed or failed on nothing. Only main.tsx imports it, and no unit test
    // loads main.tsx.
    css: { include: [/src\/styles\.css/] },
    // Coverage is a MAP, not a gate: `npm run kapsam`, never `kontrol`. There
    // is no threshold on purpose — a percentage with nothing behind it invites
    // tests written to raise it, and the measure of a test in this repository
    // is mutation (TESTPLAN). The two answer different halves of one question:
    // coverage says "this line never ran", mutation says "it ran and nothing
    // measured it", and they are only comparable over the same set of files —
    // hence the list below is the pure core, the same one `stryker.config.json`
    // mutates, and after it the suggestion search, the one
    // `stryker.relax.config.mjs` mutates (RF3). For those, coverage is the full
    // suite's and mutation only the fast relax files', so a line covered here
    // can still be one that run never reaches.
    coverage: {
      provider: 'v8',
      reportsDirectory: 'test-results/kapsam',
      reporter: ['text', 'html'],
      include: [
        'src/pure/constraints/occupancy.ts',
        'src/pure/constraints/engine.ts',
        'src/pure/constraints/blocks.ts',
        'src/pure/constraints/placing.ts',
        'src/pure/constraints/drop.ts',
        'src/pure/constraints/closed.ts',
        'src/pure/constraints/sanitize.ts',
        'src/pure/constraints/pins.ts',
        'src/pure/constraints/rules.ts',
        'src/leaf/model/blocks.ts',
        'src/pure/io/parseState.ts',
        'src/pure/undo/undo.ts',
        'src/pure/io/library.ts',
        'src/pure/feasibility/levels.ts',
        'src/pure/feasibility/naming.ts',
        'src/pure/feasibility/hole.ts',
        'src/pure/feasibility/capacity.ts',
        'src/pure/feasibility/advice.ts',
        'src/pure/feasibility/report.ts',
        'src/pure/feasibility/health.ts',
        'src/pure/entities/identity.ts',
        'src/pure/entities/defaults.ts',
        'src/pure/entities/subjects.ts',
        'src/pure/entities/roster.ts',
        'src/pure/entities/lessons.ts',
        'src/pure/entities/settings.ts',
        'src/pure/entities/availability.ts',
        'src/pure/entities/rows.ts',
        'src/pure/entities/counting.ts',
        'src/pure/entities/deleting.ts',
        'src/pure/entities/inspect.ts',
        'src/pure/entities/answers.ts',
        'src/pure/entities/relations.ts',
        'src/pure/solver/solver.ts',
        'src/pure/relax/sat.ts',
        'src/pure/relax/model.ts',
        'src/pure/relax/search.ts',
        'src/pure/relax/verify.ts',
        'src/pure/relax/reading.ts',
        'src/pure/relax/options.ts',
        'src/pure/relax/questions.ts',
        'src/pure/relax/sentences.ts',
        'src/pure/relax/diff.ts',
        'src/pure/relax/cpModel.ts',
        'src/pure/relax/cpsat.ts',
        'src/pure/relax/protoReader.ts',
      ],
    },
  },
});
