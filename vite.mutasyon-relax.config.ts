// The vitest configuration of the suggestion search's own mutation run
// (`stryker.relax.config.mjs`): the weekly configuration, with only the fast
// test files that measure pure/relax/.
//
// Why a run of its own and not two more lines in `stryker.config.json`
// (RF3, 2026-11-19): with relax instrumented every one of its mutants re-runs
// every test that reaches it. On the full suite that includes
// relaxFullCourse.test.ts's slowest case (32 s uninstrumented) and the two
// "Olmaz" cases of relaxLaidOut.test.ts (13 s and 12 s), and instrumented
// code ran more than thirty times slower ("derslik darboğazı", 3,5 s here, past
// its own 120 s in this run's first dry run, 2026-11-19): over four minutes for one case, past its own 240 s ceiling,
// for a few thousand mutants. An estimate, not a run, and the weekly job has
// six hours. The files
// below are the ones that measure the formula and the search on small worlds,
// each under a few seconds: what they leave unmeasured is what the slow files
// measure on the father's data, and a surviving mutant there is to be read
// against those files by hand.
//
// Spread rather than `mergeConfig`: that one concatenates arrays, and the
// base's `include` (every test file) would stay in.
import taban from './vite.mutasyon.config';

export default {
  ...taban,
  test: {
    ...taban.test,
    include: [
      'src/pure/relax/sat.test.ts',
      'src/pure/relax/starts.test.ts',
      'src/pure/relax/relax.test.ts',
      'src/pure/relax/cpModel.test.ts',
      'src/pure/relax/cpsat.test.ts',
    ],
  },
};
