// The test set's one build (the lead's order of Dec 8, 2026, 4:35 PM MT).
// What went wrong: tools/test.mjs hands every plain test file to one `node --test`, which runs the files side by
// side, and two of them (tests/cloud-order.test.mjs, tests/cloud-wisp-loop.test.mjs) each ran `node tools/build.mjs`
// first. Two builds at once write one dist/ and one cache of Vite: one empties the folder the other is copying
// public/ into (ENOENT on public/land/read/tops.png), or both rename the cache's folder (ENOTEMPTY), and a test
// that reads dist/ meanwhile reads half a build. The red came and went with the machine's load.
// The mend: a test that needs the built app calls `buildForTest()`. Run by `npm run test`, the build is made ONCE
// by tools/test.mjs before the plain half, which then says so in the environment (TEST_BUILT_WORD), and no test
// builds. Run alone (`node --test tests/<name>.test.mjs`), the word is absent and the test builds for itself, as
// before. tests/tools-test-build.test.mjs holds that no plain test file runs the build any other way.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './facts.mjs';

/** The environment's word that says dist/ is this tree's build, made by the run that started this test. */
export const TEST_BUILT_WORD = 'WEATHER_TEST_BUILT';

const buildItself = () => execFileSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });

/**
 * Builds the app (dist/) for a test, unless the run that started the test has built it and said so.
 * Returns true when it built. `env` and `run` are the test's own seams.
 */
export function buildForTest({ env = process.env, run = buildItself } = {}) {
  if (env[TEST_BUILT_WORD] === '1') return false;
  run();
  return true;
}

/** Whether a test file's text asks for the built app through `buildForTest`. */
export const asksForBuild = (text) => /\bbuildForTest\s*\(/.test(text);

/** Whether a test file's text runs the build by itself (a child process handed tools/build.mjs), the way that races. */
export const buildsByItself = (text) => /\b(?:execFileSync|execSync|spawnSync|spawn|exec|fork)\s*\((?:(?!\n\s*\n)[\s\S]){0,200}?tools\/build\.mjs/.test(text);

/** Of the plain test files handed in (names under tests/), those that ask for the built app. */
export function filesThatBuild(files, read = (file) => readFileSync(join(ROOT, 'tests', file), 'utf8')) {
  return files.filter((file) => asksForBuild(read(file)));
}

/**
 * The plain half of `npm run test`: the files run side by side in one `node --test`, so the app is built ONCE
 * before them when any of them asks for it, and they are told. Returns the half's exit status.
 * - No file asks: no build, and the word is NOT handed on, whatever the caller's environment holds.
 * - The build ends 0: the word is 1 for the tests, and only then.
 * - The build fails: that is red (its status), and the files that need it are NOT RUN on a dist/ that is not this
 *   tree's; the others run.
 * `spawn`, `env`, `read`, `say` and `warn` are the test's seams (tests/tools-test-build.test.mjs).
 */
export function runPlainHalf(plain, { spawn = spawnSync, env = process.env, read, say = console.log, warn = console.error, flags = [] } = {}) {
  const forTests = { ...env };
  delete forTests[TEST_BUILT_WORD];
  const builders = filesThatBuild(plain, read);
  let status = 0;
  let files = plain;
  if (builders.length > 0) {
    const build = spawn(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'], env: forTests });
    if (build.status === 0) {
      forTests[TEST_BUILT_WORD] = '1';
      say(`npm run test: built once (dist/) for the ${builders.length} plain test file(s) that need the built app: ${builders.join(', ')}`);
    } else {
      status = build.status ?? 1;
      files = plain.filter((file) => !builders.includes(file));
      warn(`npm run test: the build FAILED (exit ${build.status ?? 'none'}); NOT RUN for want of it: ${builders.join(', ')}`);
    }
  }
  if (files.length > 0) {
    const done = spawn(process.execPath, ['--test', ...flags, ...files.map((file) => join('tests', file))], { cwd: ROOT, stdio: 'inherit', env: forTests });
    status = status || (done.status ?? 1);
  }
  return status;
}
