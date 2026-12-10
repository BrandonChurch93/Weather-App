// npm run test: every automated test. `npm run test -- <name>` runs the one
// whose file is tests/<name>.test.ts or tests/<name>.test.mjs, and both where the name has both.
// Two runners, both in Node: vitest (pinned in package.json) for the tests of
// the TypeScript under src/, and Node's own test runner for the plain modules.
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/facts.mjs';
import { runPlainHalf } from './lib/test-build.mjs';
import { noTestLine, testFilesOf } from './lib/test-names.mjs';

const names = process.argv.slice(2).filter((word) => !word.startsWith('-'));
// `--full` adds the slow checks that open every address in a browser (tests/every-address.test.ts).
// They also run when named: `npm run test -- every-address`.
const full = process.argv.includes('--full') || names.includes('every-address') || names.includes('frame-checks');
if (full) process.env.TEST_FULL = '1';
const flags = process.argv.slice(2).filter((word) => word.startsWith('-') && word !== '--full');
const all = readdirSync(join(ROOT, 'tests'));
// A name that has both a `.test.ts` and a `.test.mjs` runs both, each by its runner (tools/lib/test-names.mjs).
const { typed, plain, missing } = testFilesOf(names, all);
if (missing.length > 0) {
  for (const name of missing) console.error(noTestLine(name));
  process.exit(1);
}
let status = 0;
if (typed.length > 0) {
  const run = spawnSync(process.execPath, [join(ROOT, 'node_modules', 'vitest', 'vitest.mjs'), 'run', ...typed.map((file) => `tests/${file}`), ...flags], { cwd: ROOT, stdio: 'inherit' });
  status = status || (run.status ?? 1);
}
// The plain files run side by side in one `node --test`: the app is built once before them for those that need it
// (tools/lib/test-build.mjs says why: two of them each built it, and two builds at once broke each other).
if (plain.length > 0) status = status || runPlainHalf(plain);
process.exit(status);
