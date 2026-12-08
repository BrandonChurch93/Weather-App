// THE BUILD'S MARK (tools/lib/build-mark.mjs, through `openCapture` of tools/lib/browser.mjs; the lead's order of Dec 8, 2026,
// 9:12 AM MT): the capture says, beside each still it saves, which build the page was served: the dist's folder, index.html
// and every script as the page received them, the page's own code hash, and the tree's commit only where the folder says it.
// A dist built again under a run is told: the page that got the old one says the folder no longer holds what it got, and
// the page that got the new one says it is not the first page's build.
// Every test here but the first two opens a headless browser: run this file under the lock,
// `flock /tmp/heavy.lock node --test tests/tools-build-mark.test.mjs`.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from '../tools/lib/facts.mjs';
import { CODE_FILES, folderMark, treeCodeHash } from '../tools/lib/build-mark.mjs';

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const folder = mkdtempSync(join(tmpdir(), 'build-mark-'));
const stillName = `build-mark-test-${process.pid}`;
const stills = join(ROOT, 'out', 'work', 'stills');
after(() => {
  rmSync(folder, { recursive: true, force: true });
  for (const end of ['.png', '.json']) rmSync(join(stills, `${stillName}${end}`), { force: true });
});
const scratch = join(folder, 'scratch');
mkdirSync(scratch);

/** A small tree with a dist of its own: the code's files, a config, and a built page whose own words are `code` and `config`. */
const INDEX = '<!doctype html><meta charset="utf-8"><title>a page</title><script type="module" src="./assets/app.js"></script>';
const appJs = (code, config) => `window.drawn = { ready: Promise.resolve(), frame: async () => {}, pixelHash: () => '${'ab'.repeat(32)}', info: () => ({ name: 'fixture', hashes: { code: '${code}', config: '${config}' }, versions: {}, format: { pixelWidth: 64, pixelHeight: 64 }, tier: 'final', samples: 1, mode: 'capture', dataMode: 'showcase', kind: 'clear', place: 'x', frame: 0, worldTime: '', motionTime: 0, standIns: 0, standInNames: [] }) };\n`;
const TREE_FILES = { 'src/b/c.ts': 'export const c = 3;\n', 'src/a.ts': 'export const a = 1;\n', 'parts/PARTS.json': '{}\n', 'package.json': '{"name":"fixture"}\n', 'index.html': '<!doctype html>\n', 'config/showcase.json': '{"sizes":{}}\n' };
/** vite.config.ts's sum, written out for this tree by hand: src's files in sorted order, then the three, each by its path and its bytes. */
const CODE = (() => {
  const hash = createHash('sha256');
  for (const path of ['src/a.ts', 'src/b/c.ts', 'parts/PARTS.json', 'package.json', 'index.html']) hash.update(`/${path}`).update(TREE_FILES[path]);
  return hash.digest('hex');
})();
const CONFIG = sha256(TREE_FILES['config/showcase.json']);

function makeTree(name, { repo, code = CODE, config = CONFIG }) {
  const top = join(folder, name);
  for (const [path, text] of Object.entries(TREE_FILES)) { mkdirSync(join(top, path, '..'), { recursive: true }); writeFileSync(join(top, path), text); }
  mkdirSync(join(top, 'dist', 'assets'), { recursive: true });
  writeFileSync(join(top, 'dist', 'index.html'), INDEX);
  writeFileSync(join(top, 'dist', 'assets', 'app.js'), appJs(code, config));
  if (repo) {
    writeFileSync(join(top, '.gitignore'), 'dist/\n');
    const git = (...words) => execFileSync('git', ['-C', top, '-c', 'user.name=test', '-c', 'user.email=test@example.com', ...words], { encoding: 'utf8' });
    git('init', '-q'); git('add', '.'); git('commit', '-q', '-m', 'a tree');
    return { top, dist: join(top, 'dist'), head: git('rev-parse', 'HEAD').trim() };
  }
  return { top, dist: join(top, 'dist'), head: null };
}

const lib = (name) => pathToFileURL(join(ROOT, 'tools', 'lib', name)).href;
const FORMAT = "{ name: '64x64', query: '', viewport: { width: 64, height: 64 }, scale: 1 }";
/** A small tool of its own process on one dist: what it prints and how it ended. */
const tool = (name, dist, body, env = {}) => {
  const file = join(folder, `${name}.mjs`);
  writeFileSync(file, `import { writeFileSync } from 'node:fs';\nimport { openCapture, withApp } from '${lib('browser.mjs')}';\nimport { mustBeWhole } from '${lib('build-mark.mjs')}';\nconst FORMAT = ${FORMAT};\n${body}\n`);
  const done = spawnSync(process.execPath, [file], { cwd: ROOT, encoding: 'utf8', timeout: 120000, env: { ...process.env, WEATHER_DIST: dist, TMPDIR: scratch, ...env } });
  return { status: done.status, out: done.stdout, err: done.stderr };
};
const ONE_PAGE = `
  await withApp(async ({ browser, origin }) => {
    const app = await openCapture(browser, origin, FORMAT);
    console.log(JSON.stringify(await app.mark(await app.page.evaluate(() => window.drawn.info()))));
    await app.close();
  });`;
const markOf = (run) => { assert.equal(run.status, 0, run.err + run.out); return run.out.trim().split('\n').map((line) => JSON.parse(line)); };

test("the tree's code hash is vite.config.ts's own sum: the same files in the same order, by path and bytes", () => {
  const tree = makeTree('sum', { repo: false });
  assert.equal(treeCodeHash(tree.top), CODE);
  rmSync(join(tree.top, 'parts', 'PARTS.json'));
  assert.equal(treeCodeHash(tree.top), null, 'a tree without one of the files has no code hash');
  // The list here is vite.config.ts's, read from its own line, so a file added to the build's sum fails here.
  const line = /const files = \[(.*)\];/.exec(readFileSync(join(ROOT, 'vite.config.ts'), 'utf8'));
  assert.ok(line, "vite.config.ts's list of the code hash's files is not found");
  const named = [...line[1].matchAll(/join\(ROOT, ((?:'[^']+'(?:, )?)+)\)/g)].map((found) => found[1].replace(/'/g, '').split(', ').join('/'));
  assert.deepEqual(named, CODE_FILES);
});

test("a folder's own mark by reading: its index.html's hash, the scripts it names, its tree's head", () => {
  const tree = makeTree('folder', { repo: true });
  const mark = folderMark(tree.dist);
  assert.equal(mark.index.sha256, sha256(INDEX));
  assert.deepEqual(mark.scripts, [{ path: '/assets/app.js', sha256: sha256(appJs(CODE, CONFIG)) }]);
  assert.equal(mark.tree.head, tree.head);
  assert.equal(folderMark(join(folder, 'nothing')), null);
});

test('a page says the build it was served: the folder, index.html and its script as received, the page\'s own code hash; no commit where the folder is no tree', () => {
  const tree = makeTree('plain', { repo: false });
  const [mark] = markOf(tool('plain', tree.dist, ONE_PAGE));
  assert.equal(mark.dist, tree.dist);
  assert.deepEqual(mark.index, { sha256: sha256(INDEX), bytes: INDEX.length, inFolder: true });
  assert.deepEqual(mark.scripts, [{ path: '/assets/app.js', sha256: sha256(appJs(CODE, CONFIG)), bytes: appJs(CODE, CONFIG).length, inFolder: true }]);
  assert.equal(mark.codeHash, CODE);
  assert.equal(mark.configHash, CONFIG);
  assert.equal(mark.tree, null);
  assert.equal(mark.commit, null);
  assert.equal(mark.sameAsFirst, true);
  assert.equal(mark.whole, true, mark.faults.join(' | '));
});

test("the commit is said only where the folder says it: the tree's files hash to the page's build and are clean against HEAD", () => {
  const tree = makeTree('clean', { repo: true });
  const [mark] = markOf(tool('clean', tree.dist, ONE_PAGE));
  assert.equal(mark.commit, tree.head);
  assert.equal(mark.tree.head, tree.head);
  assert.equal(mark.tree.statusLines, 0);
  assert.equal(mark.tree.why, null);
  assert.equal(mark.whole, true, mark.faults.join(' | '));

  // The tree moved on after its build: a source file changed. The head is the tree's; it is not this build's.
  writeFileSync(join(tree.top, 'src', 'a.ts'), 'export const a = 2;\n');
  const [moved] = markOf(tool('moved', tree.dist, ONE_PAGE));
  assert.equal(moved.commit, null);
  assert.equal(moved.tree.head, tree.head);
  assert.equal(moved.tree.statusLines, 1);
  assert.match(moved.tree.why, /the dist was not built from these files; 1 of the tree's code and config files are not as HEAD has them/);
  assert.equal(moved.whole, true, 'a build with no commit said is still a whole mark');

  // A dist of another build in a clean tree (a dist left from an older head): no commit either.
  const old = makeTree('old', { repo: true, code: 'c0de'.repeat(16) });
  const [left] = markOf(tool('old', old.dist, ONE_PAGE));
  assert.equal(left.commit, null);
  assert.equal(left.tree.statusLines, 0);
  assert.match(left.tree.why, /^the tree's code as it stands hashes to [0-9a-f]{12}, the page's build to c0dec0dec0de: the dist was not built from these files$/);
});

test('a dist built again under a run is told by both pages: the first by the folder, the second by the first', () => {
  const tree = makeTree('again', { repo: false });
  const NEW_INDEX = `${INDEX}<!-- built again -->`;
  const body = `
    await withApp(async ({ browser, origin }) => {
      const one = await openCapture(browser, origin, FORMAT);
      writeFileSync(${JSON.stringify(join(tree.dist, 'index.html'))}, ${JSON.stringify(NEW_INDEX)});
      writeFileSync(${JSON.stringify(join(tree.dist, 'assets', 'app.js'))}, ${JSON.stringify(appJs('feed'.repeat(16), CONFIG))});
      const two = await openCapture(browser, origin, FORMAT);
      const marks = [];
      for (const app of [one, two]) marks.push(await app.mark(await app.page.evaluate(() => window.drawn.info())));
      for (const mark of marks) console.log(JSON.stringify(mark));
      await one.close(); await two.close();
      if (process.env.MUST === '1') mustBeWhole(marks[1]);
    });`;
  const run = tool('again', tree.dist, body);
  const [one, two] = markOf(run);
  assert.equal(one.index.sha256, sha256(INDEX));
  assert.equal(one.index.inFolder, false);
  assert.equal(one.scripts[0].inFolder, false);
  assert.equal(one.sameAsFirst, true);
  assert.equal(one.whole, false);
  assert.equal(one.faults.filter((fault) => /is not what the folder holds now: the dist changed under the run$/.test(fault)).length, 2, one.faults.join(' | '));
  assert.equal(two.index.sha256, sha256(NEW_INDEX));
  assert.equal(two.index.inFolder, true);
  assert.equal(two.codeHash, 'feed'.repeat(16));
  assert.equal(two.sameAsFirst, false);
  assert.equal(two.whole, false);
  assert.deepEqual(two.faults, [`this page was served another build than the first page of this run: index.html ${sha256(NEW_INDEX).slice(0, 12)} against ${sha256(INDEX).slice(0, 12)}, code feedfeedfeed against ${CODE.slice(0, 12)}`]);

  // And the run FAILS by it, loudly, where the tool asks the mark to be whole (the lead's word of 9:17 AM MT): exit 1, the fault on its error stream.
  writeFileSync(join(tree.dist, 'index.html'), INDEX);
  writeFileSync(join(tree.dist, 'assets', 'app.js'), appJs(CODE, CONFIG));
  const must = tool('again-must', tree.dist, body, { MUST: '1' });
  assert.equal(must.status, 1, must.err + must.out);
  assert.match(must.err, /The build's mark is not whole: this page was served another build than the first page of this run: index\.html [0-9a-f]{12} against [0-9a-f]{12}/);
});

test('npm run still writes the mark beside the still and prints its line; npm run build-mark reads it and ends 1 against another folder', () => {
  const tree = makeTree('still', { repo: true });
  const done = spawnSync(process.execPath, [join(ROOT, 'tools', 'still.mjs'), '--size', '64x64', '--out', stillName], { cwd: ROOT, encoding: 'utf8', timeout: 120000, env: { ...process.env, WEATHER_DIST: tree.dist, TMPDIR: scratch } });
  assert.equal(done.status, 0, done.stderr + done.stdout);
  const record = join(stills, `${stillName}.json`);
  assert.ok(existsSync(record));
  const { build } = JSON.parse(readFileSync(record, 'utf8'));
  assert.equal(build.dist, tree.dist);
  assert.equal(build.index.sha256, sha256(INDEX));
  assert.equal(build.commit, tree.head);
  assert.equal(build.whole, true);
  assert.match(done.stdout, new RegExp(`^build: index\\.html ${sha256(INDEX).slice(0, 16)} \\(${INDEX.length} B as received\\), 1 scripts, code ${CODE.slice(0, 12)}, of ${tree.dist.replace(/[.\\/]/g, '\\$&')}; commit ${tree.head.slice(0, 8)}$`, 'm'));

  const read = (...words) => spawnSync(process.execPath, [join(ROOT, 'tools', 'build-mark.mjs'), ...words], { cwd: ROOT, encoding: 'utf8' });
  const same = read(record, '--dist', tree.dist);
  assert.equal(same.status, 0, same.stderr + same.stdout);
  assert.match(same.stdout, new RegExp(`commit ${tree.head.slice(0, 8)}`));
  assert.match(same.stdout, /^the still is of that folder's build: index\.html and 1 of 1 scripts are the same bytes$/m);
  const other = makeTree('other', { repo: false, code: 'c0de'.repeat(16) });
  const differs = read(record, '--dist', other.dist);
  assert.equal(differs.status, 1, differs.stderr + differs.stdout);
  assert.match(differs.stdout, /^the still is NOT of that folder's build: \/assets\/app\.js differs$/m);
  // A record with no mark is no proof of a build.
  const bare = join(folder, 'bare.json');
  writeFileSync(bare, '{"codeHash":"x"}\n');
  const none = read(bare);
  assert.equal(none.status, 1);
  assert.match(none.stdout, /carries no build's mark/);
});
