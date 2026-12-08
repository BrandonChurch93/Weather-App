// How a browser ended, where it ends before the tool closes it (tools/lib/browser-ended.mjs, through `launch` and
// `withApp` of tools/lib/browser.mjs): a browser killed by this test leaves its exit code, signal, lifetime, pages
// opened, the machine's free memory and its last error lines in the log and in the tool's own error; a browser
// the tool closes leaves nothing; a page closed under a tool is told from a browser ended; nothing is tried again.
// Every test here opens a headless browser: run this file under the lock,
// `flock /tmp/heavy.lock node --test tests/tools-browser-ended.test.mjs`.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from '../tools/lib/facts.mjs';

const folder = mkdtempSync(join(tmpdir(), 'browser-ended-'));
after(() => rmSync(folder, { recursive: true, force: true }));
mkdirSync(join(folder, 'dist'));
writeFileSync(join(folder, 'dist', 'index.html'), '<!doctype html><meta charset="utf-8"><title>a page</title>');

// A browser that is killed leaves its profile folder behind in the system's scratch: the tools here are given this
// test's own folder for it, so it goes when the test does.
const scratch = join(folder, 'scratch');
mkdirSync(scratch);
const lib = (name) => pathToFileURL(join(ROOT, 'tools', 'lib', name)).href;
/** A small tool of its own process, with its own log: what it prints, how it ended, and the log it left. */
const tool = (name, body) => {
  const file = join(folder, `${name}.mjs`);
  const log = join(folder, `${name}.log`);
  writeFileSync(file, `import { launch, withApp } from '${lib('browser.mjs')}';\nimport { endedOf, pidOf } from '${lib('browser-ended.mjs')}';\n${body}\n`);
  const done = spawnSync(process.execPath, [file], { cwd: ROOT, encoding: 'utf8', timeout: 120000, env: { ...process.env, WEATHER_DIST: join(folder, 'dist'), WEATHER_ENDED_LOG: log, TMPDIR: scratch } });
  return { status: done.status, out: done.stdout, err: done.stderr, log: existsSync(log) ? readFileSync(log, 'utf8') : null };
};
const blocks = (log) => (log === null ? 0 : log.split('\n').filter((line) => line.startsWith('== ')).length);

test('a browser killed under withApp: the tool ends 1 with its own error and one line of how the browser ended; the log holds the record; nothing is tried again', () => {
  const run = tool('killed', `
    let works = 0;
    await withApp(async ({ browser, origin }) => {
      works += 1;
      console.log('work ' + works);
      const context = await browser.newContext();
      const first = await context.newPage();
      await first.goto(origin + '/index.html');
      await first.close();
      const page = await context.newPage();
      await page.goto(origin + '/index.html');
      console.log('pid known ' + (typeof pidOf(browser) === 'number'));
      process.kill(pidOf(browser), 'SIGKILL');
      for (;;) await page.evaluate(() => document.title);
    });`);
  assert.equal(run.status, 1, run.err + run.out);
  assert.equal(run.out, 'work 1\npid known true\n', 'the work ran once: no retry');
  // The tool's own error, as it was thrown, with the line of the end added to it.
  assert.match(run.err, /page\.evaluate: Target page, context or browser has been closed/);
  const line = /the browser \(pid \d+\) ended before the tool closed it, at .* MT, (\d+\.\d) s after its launch, with 2 pages opened in its life \(1 not closed by the tool\): exit code null, signal SIGKILL; free memory [\d,]+ MB of [\d,]+ MB, [\d,]+ MB available; (its last error line of \d+ kept: .*|it wrote no error line); the record: /;
  assert.match(run.err, line);
  assert.ok(Number(line.exec(run.err)[1]) > 0);
  // The record.
  assert.equal(blocks(run.log), 1, run.log);
  assert.match(run.log, /^== .* MT \(\d{4}-\d\d-\d\dT[\d:.]+Z\) the browser ended before the tool closed it$/m);
  assert.match(run.log, /^tool: .*killed\.mjs$/m);
  assert.match(run.log, /^browser: pid \d+, exit code null, signal SIGKILL$/m);
  assert.match(run.log, /^lifetime: \d+\.\d s from its launch to its end; pages opened in that life: 2 in 1 contexts, 1 not closed by the tool at the end$/m);
  assert.match(run.log, /^memory at that moment: free [\d,]+ MB of [\d,]+ MB; available [\d,]+ MB; this tool's own [\d,]+ MB$/m);
  assert.match(run.log, /^flags: --use-gl=angle /m);
  const kept = /^the browser's error stream, its last (\d+) lines \(at most 40\):$/m.exec(run.log);
  assert.ok(kept && Number(kept[1]) <= 40, run.log);
  assert.equal(run.log.split('\n').filter((one) => one.startsWith('  ')).length, Number(kept[1]), 'as many error lines as the record says');
});

test('a browser killed under launch alone (no withApp): the record is made all the same and is read with endedOf; the tool decides its own end', () => {
  const run = tool('alone', `
    const { browser } = await launch();
    const page = await browser.newPage();
    process.kill(pidOf(browser), 'SIGTERM');
    const threw = await page.evaluate(() => new Promise(() => {})).then(() => null, (error) => error.message.split('\\n')[0]);
    const record = await endedOf(browser);
    console.log(JSON.stringify({ threw, signal: record.signal, exitCode: record.exitCode, known: record.processKnown, pages: record.pagesOpened, contexts: record.contextsOpened, open: record.pagesOpen, seconds: record.seconds > 0, memory: record.memory.free > 0 && record.memory.total > record.memory.free, stderr: record.stderr.length <= 40 }));
    await browser.close().catch(() => {});`);
  assert.equal(run.status, 0, run.err + run.out);
  const said = JSON.parse(run.out);
  assert.match(said.threw, /closed|crashed/);
  // A browser asked to end by SIGTERM may end by the signal or by a code of its own: either is the measure.
  assert.ok(said.signal === 'SIGTERM' || typeof said.exitCode === 'number', run.out);
  assert.deepEqual({ ...said, threw: null, signal: null, exitCode: null }, { threw: null, signal: null, exitCode: null, known: true, pages: 1, contexts: 1, open: 1, seconds: true, memory: true, stderr: true });
  assert.equal(blocks(run.log), 1);
  assert.match(run.err, /ended before the tool closed it/);
});

test('a browser the tool closes leaves no record and no line; and a page closed under a tool, the browser still running, is said to be a page', () => {
  const clean = tool('clean', `
    const title = await withApp(async ({ browser, origin }) => {
      const page = await browser.newPage();
      await page.goto(origin + '/index.html');
      return page.title();
    });
    console.log(title);`);
  assert.equal(clean.status, 0, clean.err + clean.out);
  assert.equal(clean.out, 'a page\n');
  assert.equal(clean.log, null, 'no log is written for a browser the tool closed');
  assert.doesNotMatch(clean.err, /ended before the tool closed it/);

  const page = tool('page', `
    await withApp(async ({ browser, origin }) => {
      const page = await browser.newPage();
      await page.goto(origin + '/index.html');
      setTimeout(() => page.context().close(), 200);
      await page.evaluate(() => new Promise(() => {}));
    });`);
  assert.equal(page.status, 1, page.err + page.out);
  assert.match(page.err, /has been closed/);
  assert.match(page.err, /the browser's own process \(pid \d+\) was still running when this was thrown: a page or its context ended, not the browser, and nothing is written in /);
  assert.equal(page.log, null);
});
