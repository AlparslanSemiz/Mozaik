// The suggestion search's mutation run: pure/relax/ and its SAT solver, against
// the fast test files that measure them (vite.mutasyon-relax.config.ts, where
// the reason it is a run of its own is written). Everything else is the weekly
// run's own configuration, read from stryker.config.json so the two cannot
// drift. Run by hand, with the lock: `scripts/agir.sh npx stryker run
// stryker.relax.config.mjs`. Not weekly yet: its baseline is TODO RF3's open half.
import base from './stryker.config.json' with { type: 'json' };

const { mutate: _weekly, ...rest } = base;

export default {
  ...rest,
  _comment:
    'Oneri aramasinin mutasyonu: pure/relax/ ve sat.ts, yalniz hizli relax testleriyle. Gerekcesi vite.mutasyon-relax.config.ts ve docs/TESTPLAN.md; geri kalan ayarlar stryker.config.json.',
  vitest: { configFile: 'vite.mutasyon-relax.config.ts' },
  mutate: [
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
  jsonReporter: { fileName: 'test-results/mutasyon-relax/mutation.json' },
  htmlReporter: { fileName: 'test-results/mutasyon-relax/mutation.html' },
  tempDirName: 'scratch/mutasyon-relax-tmp',
};
