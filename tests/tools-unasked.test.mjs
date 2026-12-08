// node --test tests/tools-unasked.test.mjs
// The cover for what the build's mark does not prove, public/ and data/ (the lead's ruling of Dec 8, 2026, 9:46 AM MT):
// THE SHIPPED FOLDER'S FILES THAT NO PAGE RECEIVED, listed by path (`npm run unasked`, tools/unasked.mjs). Its first case:
// 7,889,778 B in 43 files of public/land/fine that no line of src names, copied whole into the folder that ships.
//   - every server of the dist (`serveDist` of tools/lib/browser.mjs, so every tool and every keeper's script that opens the
//     app) notes the files it sent, and its process writes them when it ends as a file of its own in the log beside the
//     build's tree, the folder out/work/asked/: paths only, no body is read; whole or nothing; a run that ends red is
//     entered with its exit code; processes that end together share nothing, so none drops another's lines;
//   - the log is one build's (its index.html's hash): a dist built again begins it again;
//   - the tool reads the folder and the log and lists what was never sent. Files meant to be asked outside a walk are one
//     named list, each with its reason in a word (`ASKED_OUTSIDE_A_WALK`); the rest are printed by path;
//   - a list is a verdict only where the log holds the whole walk (`WALK`): exit 0 none unasked, 1 some, 3 no whole walk yet.
// The third and fourth tests open a headless browser: run this file under the lock.
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { after, test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';

const href = (name) => pathToFileURL(join(ROOT, 'tools', 'lib', name)).href;
const lib = () => import(href('asked.mjs'));
const folder = mkdtempSync(join(tmpdir(), 'unasked-'));
after(() => rmSync(folder, { recursive: true, force: true }));

const INDEX = '<!doctype html><meta charset="utf-8"><title>a page</title><script type="module" src="./assets/app.js"></script>';
const APP = "window.drawn = { ready: Promise.resolve(), frame: async () => {}, pixelHash: () => '', info: () => ({ name: 'fixture', hashes: { code: 'c', config: 'd' }, versions: {}, format: { pixelWidth: 64, pixelHeight: 64 }, standIns: 0, standInNames: [] }) };\nawait fetch('./land/land.json');\n";
/** A small tree with a build: what a page asks (index.html, its script, land/land.json), and what none does. */
const FILES = {
  'index.html': INDEX, 'assets/app.js': APP, 'land/land.json': '{}\n', 'assets/extra.json': '{"asked":"by hand"}\n',
  'land/fine/a.bin': 'a'.repeat(700), 'land/fine/b.bin': 'b'.repeat(300), 'licences/engine.txt': 'a licence\n', 'fonts/LICENSE.txt': 'a licence\n',
};
function build(name, { repo = true } = {}) {
  const top = join(folder, name);
  for (const [path, text] of Object.entries(FILES)) { mkdirSync(join(top, 'dist', path, '..'), { recursive: true }); writeFileSync(join(top, 'dist', path), text); }
  writeFileSync(join(top, 'package.json'), '{"name":"fixture"}\n');
  if (repo) {
    writeFileSync(join(top, '.gitignore'), 'dist/\nout/\n');
    const git = (...words) => execFileSync('git', ['-C', top, '-c', 'user.name=test', '-c', 'user.email=test@example.com', ...words], { encoding: 'utf8' });
    git('init', '-q'); git('add', '.'); git('commit', '-q', '-m', 'a tree');
  }
  return { top, dist: join(top, 'dist'), log: join(top, 'out', 'work', 'asked') };
}
/** A small tool of its own process on one dist: one page, and one more ask by hand where `extra` is given. */
const page = (name, dist, env = {}) => {
  const file = join(folder, `${name}.mjs`);
  writeFileSync(file, `import { openCapture, withApp } from '${href('browser.mjs')}';
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, { name: '64x64', query: '', viewport: { width: 64, height: 64 }, scale: 1 });
  if (process.env.EXTRA) await app.page.evaluate((path) => fetch(path).then((answer) => answer.text()), process.env.EXTRA);
  await app.close();
});
if (process.env.ENDS) process.exitCode = Number(process.env.ENDS);\n`);
  const done = spawnSync(process.execPath, [file, ...(env.WORDS ? env.WORDS.split(' ') : [])], { cwd: ROOT, encoding: 'utf8', timeout: 120000, env: { ...process.env, WEATHER_DIST: dist, WEATHER_ASKED: '', ...env } });
  assert.equal(done.status, Number(env.ENDS ?? 0), done.stderr + done.stdout);
};
const cli = (...words) => spawnSync(process.execPath, [join(ROOT, 'tools', 'unasked.mjs'), ...words], { cwd: ROOT, encoding: 'utf8' });

test('what was never asked: the folder\'s files less the log\'s, the listed by their reason and the rest bare, by path with their bytes', async () => {
  const { folderFiles, unaskedOf } = await lib();
  const made = build('pure', { repo: false });
  const files = folderFiles(made.dist);
  assert.deepEqual(files.map((file) => file.path), Object.keys(FILES).sort());
  assert.equal(files.find((file) => file.path === 'land/fine/a.bin').bytes, 700);
  const list = [{ match: /^(licences\/|fonts\/LICENSE\.txt$)/, why: 'licence' }];
  const read = unaskedOf(files, new Set(['index.html', 'assets/app.js', 'land/land.json']), list);
  assert.deepEqual(read.asked, { files: 3, bytes: INDEX.length + APP.length + 3 });
  assert.deepEqual(read.listed, [{ path: 'fonts/LICENSE.txt', bytes: 10, why: 'licence' }, { path: 'licences/engine.txt', bytes: 10, why: 'licence' }]);
  assert.deepEqual(read.bare, [{ path: 'assets/extra.json', bytes: 20 }, { path: 'land/fine/a.bin', bytes: 700 }, { path: 'land/fine/b.bin', bytes: 300 }]);
});

test('a file of the folder is named by where it came from, as the build\'s own lists of the shipped sets say it, and the list is read against that', async () => {
  const { folderFiles, sourcesOf, unaskedOf } = await lib();
  const made = build('sources', { repo: false });
  // The build's own list of a shipped set, as vite writes it: the path from the repo's root, and the file beside the list.
  writeFileSync(join(made.dist, 'assets', 'shippedList-AbCd1234.js'), 'var e={"data/showcase/kinds/snow/manifest.json":new URL(`extra.json`,import.meta.url).href,"data/showcase/day/manifest.json":new URL("gone-1.json",import.meta.url).href};export{e as default};\n');
  const sources = sourcesOf(made.dist);
  assert.deepEqual([...sources], [['assets/extra.json', 'data/showcase/kinds/snow/manifest.json'], ['assets/gone-1.json', 'data/showcase/day/manifest.json']]);
  const read = unaskedOf(folderFiles(made.dist), new Set(), [{ match: /^data\/showcase\/kinds\//, why: 'kind' }], sources);
  assert.deepEqual(read.listed, [{ path: 'assets/extra.json', bytes: 20, why: 'kind', from: 'data/showcase/kinds/snow/manifest.json' }]);
  assert.equal(read.bare.some((file) => file.path === 'assets/extra.json'), false);
  // A folder with no such list names nothing.
  assert.equal(sourcesOf(build('sources-none', { repo: false }).dist).size, 0);
});

test('the named list of files asked outside a walk is short, and each has its reason in a word', async () => {
  const { ASKED_OUTSIDE_A_WALK, WALK } = await lib();
  assert.equal(WALK, 'tests/every-address.mjs --world');
  assert.ok(ASKED_OUTSIDE_A_WALK.length > 0 && ASKED_OUTSIDE_A_WALK.length <= 8, `${ASKED_OUTSIDE_A_WALK.length} rows`);
  for (const row of ASKED_OUTSIDE_A_WALK) {
    assert.ok(row.match instanceof RegExp);
    assert.match(row.why, /^[a-z]+$/, `the reason of ${row.match} is not one word`);
    assert.ok(row.note && row.note.length > 20, `${row.match} does not say what asks for it`);
  }
  // Each row by a file of its own, as the build's lists name it; and what is on no list: the case that began it, the
  // font's record, the day's storm cell (no page asked it when the cell was opened), and the files of the day every walk asks.
  assert.deepEqual(ASKED_OUTSIDE_A_WALK.map((row) => row.why), ['kind', 'hour', 'licence', 'visitor']);
  const why = (path) => ASKED_OUTSIDE_A_WALK.find((row) => row.match.test(path))?.why ?? null;
  assert.equal(why('data/showcase/kinds/snow/forecast/denver-co.json'), 'kind');
  assert.equal(why('data/showcase/day/fields/forecast/2026061818/temp-f09.png'), 'hour');
  assert.equal(why('fonts/LICENSE.txt'), 'licence');
  assert.equal(why('licences/astronomy-engine.txt'), 'licence');
  assert.equal(why('land/first.png'), 'visitor');
  for (const path of ['land/fine/3-4.png', 'land/fine/n40w106.png', 'fonts/InterVariable.record.json', 'data/showcase/day/fields/storms/kffc-sv-0142/20260619T0136Z.json', 'data/showcase/day/manifest.json', 'data/showcase/day/fields/forecast/2026061818/meta.json', 'data/showcase/day/fields/storms/index.json', 'data/showcase/day/fields/now/2026061902/temp.png', 'land/relief.png', 'index.html']) {
    assert.equal(why(path), null, `${path} is on the list`);
  }
});

test('every server of the dist notes what it sent, paths only, in the log beside the build\'s tree; a second run adds to it; a dist built again begins it again', async () => {
  const { readAsked } = await lib();
  const made = build('log');
  page('log-one', made.dist);
  const one = readAsked(made.log);
  assert.deepEqual(one.asked, ['assets/app.js', 'index.html', 'land/land.json']);
  assert.equal(one.dist, made.dist);
  assert.equal(Object.values(one.runs).reduce((sum, count) => sum + count, 0), 1);
  page('log-two', made.dist, { EXTRA: './assets/extra.json', WORDS: '--world' });
  const two = readAsked(made.log);
  assert.deepEqual(two.asked, ['assets/app.js', 'assets/extra.json', 'index.html', 'land/land.json']);
  assert.equal(Object.keys(two.runs).length, 2);
  assert.ok(Object.keys(two.runs).some((name) => name.endsWith('log-two.mjs --world')), Object.keys(two.runs).join(' | '));
  // A file asked that the folder does not hold is answered with the app's page, as the host will do: it is told apart.
  page('log-missing', made.dist, { EXTRA: './assets/gone.json' });
  assert.deepEqual(readAsked(made.log).missing, ['assets/gone.json']);
  // A run that ends red is entered under its own words with its exit code: a walk that failed is not the whole walk.
  page('log-red', made.dist, { WORDS: '--world', ENDS: '7' });
  const red = Object.keys(readAsked(made.log).runs);
  assert.ok(red.some((name) => name.endsWith('log-red.mjs --world (exit 7)')), red.join(' | '));
  // Another build in the same folder: the log is that build's alone.
  writeFileSync(join(made.dist, 'index.html'), `${INDEX}<!-- built again -->`);
  page('log-again', made.dist);
  const again = readAsked(made.log);
  assert.deepEqual(again.asked, ['assets/app.js', 'index.html', 'land/land.json']);
  assert.equal(Object.keys(again.runs).length, 1);
  assert.deepEqual(again.missing, []);
  // A dist that is no tree's build has no log, unless one is named.
  const plain = build('log-plain', { repo: false });
  page('log-plain', plain.dist);
  assert.equal(existsSync(plain.log), false);
  const named = join(folder, 'named');
  page('log-named', plain.dist, { WEATHER_ASKED: named });
  assert.deepEqual(readAsked(named).asked, ['assets/app.js', 'index.html', 'land/land.json']);
});

test('processes of one tree that end together each keep their own lines: every one\'s paths and its run are in the log', async () => {
  // As two chains of a gate do. Twelve processes, no browser, wait for one instant and then note a path of their own.
  const { readAsked } = await lib();
  const made = build('together', { repo: false });
  const log = join(folder, 'together-log');
  const file = join(folder, 'together.mjs');
  writeFileSync(file, `import { noteAsked } from '${href('asked.mjs')}';
const [dist, log, name, at] = process.argv.slice(2);
while (Date.now() < Number(at)) {}
process.once('exit', () => noteAsked(dist, new Set(['index.html', \`assets/\${name}.json\`]), new Set([\`gone/\${name}.json\`]), { log, run: \`run \${name}\` }));\n`);
  const names = Array.from({ length: 12 }, (_, at) => `p${at}`);
  for (const round of [1, 2, 3]) {
    const at = Date.now() + 1500;
    const ends = await Promise.all(names.map((name) => new Promise((done) => {
      spawn(process.execPath, [file, made.dist, log, `${name}-${round}`, String(at)], { stdio: 'ignore' }).on('exit', done);
    })));
    assert.deepEqual(ends, names.map(() => 0));
  }
  const read = readAsked(log);
  const all = [1, 2, 3].flatMap((round) => names.map((name) => `${name}-${round}`));
  assert.deepEqual(Object.keys(read.runs).sort(), all.map((name) => `run ${name}`).sort());
  assert.deepEqual(read.asked, ['index.html', ...all.map((name) => `assets/${name}.json`)].sort());
  assert.deepEqual(read.missing, all.map((name) => `gone/${name}.json`).sort());
  // Whole or nothing: no part of a write is left beside the log.
  const beside = readdirSync(existsSync(log) && statSync(log).isDirectory() ? log : folder).filter((name) => name.includes('.part'));
  assert.deepEqual(beside, []);
});

test('npm run unasked lists the files no page received, by path; exit 3 until the log holds the whole walk, then 1, and 0 when none is left', async () => {
  const { WALK, readAsked } = await lib();
  const made = build('cli');
  const none = cli('--dist', made.dist);
  assert.equal(none.status, 2, none.stderr + none.stdout);
  assert.match(none.stderr, /no log of what this build's pages asked/);
  page('cli-one', made.dist);
  const soFar = cli('--dist', made.dist);
  assert.equal(soFar.status, 3, soFar.stderr + soFar.stdout);
  assert.match(soFar.stdout, /^asked: 3 of 8 files, \d+ of \d+ B$/m);
  assert.match(soFar.stdout, /^NOT ASKED, on no list: 3 files, 1020 B$/m);
  assert.match(soFar.stdout, /^  land\/fine\/a\.bin 700 B$/m);
  assert.match(soFar.stdout, /^  land\/fine\/b\.bin 300 B$/m);
  assert.match(soFar.stdout, /^  assets\/extra\.json 20 B$/m);
  assert.match(soFar.stdout, /^not asked, and listed as asked outside a walk: 2 files, 20 B \(licence 2\)$/m);
  assert.doesNotMatch(soFar.stdout, /^  licences\//m);
  assert.match(soFar.stdout, new RegExp(`^NO VERDICT: the log holds no run of the whole walk \\(${WALK.replace(/[.]/g, '\\.')}\\); the list is of the runs so far$`, 'm'));
  // The whole walk in the log (written here by hand: the walk is the keeper's and long): the list is a verdict.
  const log = readAsked(made.log);
  writeFileSync(join(made.log, 'by-hand.json'), `${JSON.stringify({ dist: log.dist, index: log.index, at: Date.now(), run: WALK, asked: [], missing: [] })}\n`);
  const verdict = cli('--dist', made.dist);
  assert.equal(verdict.status, 1, verdict.stderr + verdict.stdout);
  assert.match(verdict.stdout, /^unasked: 3 files, 1020 B, that no page of the whole walk received and no list names$/m);
  // The same files on the list or gone: 0.
  rmSync(join(made.dist, 'land', 'fine'), { recursive: true });
  rmSync(join(made.dist, 'assets', 'extra.json'));
  const clean = cli('--dist', made.dist);
  assert.equal(clean.status, 0, clean.stderr + clean.stdout);
  assert.match(clean.stdout, /^unasked: none; every file of the folder was received by a page of the whole walk or is on the list$/m);
  // A log of another build than the folder's is not read as this build's.
  writeFileSync(join(made.dist, 'index.html'), `${INDEX}<!-- built again -->`);
  const other = cli('--dist', made.dist);
  assert.equal(other.status, 2, other.stderr + other.stdout);
  assert.match(other.stderr, /the log is of another build/);
});
