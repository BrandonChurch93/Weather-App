// THE BUILD'S MARK (tools/lib/build-mark.mjs, through `openCapture` of tools/lib/browser.mjs; the lead's order of Dec 8, 2026,
// 9:12 AM MT): the capture says, beside each still it saves, which build the page was served: the dist's folder, index.html
// and every script as the page received them, the page's own code hash, and the tree's commit only where the folder says it.
// A dist built again under a run is told: the page that got the old one says the folder no longer holds what it got, and
// the page that got the new one says it is not the first page's build.
// The other savers of stills (the lead's ruling of 9:24 AM MT): the judged pictures of tools/lib/draw.mjs carry the mark in each
// record and end their run by one that is not whole; tools/framing.mjs is served no build (it stages from the tree's own files),
// so it says the tree's mark, writes it beside framing.json and puts its line into each sheet's label.
// Every test here but the first two and the tree's mark opens a headless browser: run this file under the lock,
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
import * as marks from '../tools/lib/build-mark.mjs';

const { CODE_FILES, folderMark, labelOf, markLine, treeCodeHash, treeMark } = marks;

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
const appJs = (code, config) => `window.drawn = { ready: Promise.resolve(), frame: async () => {}, pixelHash: () => '${'ab'.repeat(32)}', info: () => ({ name: 'fixture', hashes: { code: '${code}', config: '${config}' }, versions: {}, format: { pixelWidth: 64, pixelHeight: 64 }, tier: 'final', samples: 1, mode: 'capture', dataMode: 'showcase', kind: 'clear', place: 'x', frame: 0, worldTime: '', motionTime: 0, standIns: 0, standInNames: [], world: { view: 'world', last: { calls: 1 } } }) };\n`;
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
  const label = read(record, '--label');
  assert.equal(label.status, 0, label.stderr + label.stdout);
  assert.equal(label.stdout, `code ${CODE.slice(0, 12)}, commit ${tree.head.slice(0, 8)}\n`);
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

test("a tool served no build says the tree's own mark: the code and config as the files stand, the head only where they are clean", () => {
  const tree = makeTree('staged', { repo: true });
  const clean = treeMark(tree.top);
  assert.equal(clean.staged, true);
  assert.equal(clean.dist, null);
  assert.equal(clean.codeHash, CODE);
  assert.equal(clean.configHash, CONFIG);
  assert.equal(clean.commit, tree.head);
  assert.equal(clean.whole, true);
  assert.equal(labelOf(clean), `code ${CODE.slice(0, 12)}, commit ${tree.head.slice(0, 8)}`);
  assert.equal(markLine(clean), `staged from the tree's own files, no build served: code ${CODE.slice(0, 12)}, config ${CONFIG.slice(0, 12)}, of ${tree.top}; commit ${tree.head.slice(0, 8)}`);
  // The reader takes a mark alone (as framing and kinds-sheet write it) and says its label's words.
  const alone = join(folder, 'staged-build.json');
  writeFileSync(alone, `${JSON.stringify(clean)}\n`);
  const label = spawnSync(process.execPath, [join(ROOT, 'tools', 'build-mark.mjs'), alone, '--label'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(label.status, 0, label.stderr + label.stdout);
  assert.equal(label.stdout, `code ${CODE.slice(0, 12)}, commit ${tree.head.slice(0, 8)}\n`);
  writeFileSync(join(tree.top, 'config', 'showcase.json'), '{"sizes":{"desktop":{}}}\n');
  const moved = treeMark(tree.top);
  assert.equal(moved.commit, null);
  assert.equal(moved.tree.head, tree.head);
  assert.equal(moved.tree.why, "1 of the tree's code and config files are not as HEAD has them (git status)");
  assert.notEqual(moved.configHash, CONFIG);
  assert.equal(labelOf(moved), `code ${CODE.slice(0, 12)}, no commit said`);
  // More of the tree that a tool's figures come from: not in the hashes, and a change in it withholds the commit.
  const tools = makeTree('staged-tools', { repo: true });
  mkdirSync(join(tools.top, 'tools'));
  assert.equal(treeMark(tools.top).commit, tools.head, 'tools/ is not asked of a mark that does not name it');
  writeFileSync(join(tools.top, 'tools', 'new.mjs'), '// a tool\n');
  const withTools = treeMark(tools.top, ['tools']);
  assert.equal(withTools.commit, null);
  assert.equal(withTools.codeHash, CODE);
  assert.equal(withTools.tree.why, "1 of the tree's code, config and tools files are not as HEAD has them (git status)");
  const plain = treeMark(makeTree('staged-plain', { repo: false }).top);
  assert.equal(plain.commit, null);
  assert.equal(plain.tree, null);
  assert.equal(plain.codeHash, CODE);
  assert.equal(labelOf(null), "no build's mark");
  assert.equal(labelOf({ codeHash: CODE, commit: null, whole: false }), `code ${CODE.slice(0, 12)}, no commit said, NOT WHOLE`);
});

test("npm run framing -- --all is served no build (it stages from the tree's own files): it says the tree's mark on its first line, writes it beside framing.json, and each sheet's label says it", () => {
  const done = spawnSync(process.execPath, [join(ROOT, 'tools', 'framing.mjs'), '--all'], { cwd: ROOT, encoding: 'utf8', timeout: 400000, maxBuffer: 1 << 26, env: { ...process.env, TMPDIR: scratch } });
  assert.equal(done.status, 0, done.stderr + done.stdout.slice(-2000));
  const lines = done.stdout.split('\n');
  assert.match(lines[0], /^staged from the tree's own files, no build served: code [0-9a-f]{12}, config [0-9a-f]{12}, of /);
  const own = treeMark(ROOT, ['tools']);
  assert.equal(lines[0], markLine(own));
  assert.deepEqual(JSON.parse(readFileSync(join(ROOT, 'out', 'work', 'framing-build.json'), 'utf8')), JSON.parse(JSON.stringify(own)));
  // The label's words are printed from the same line that is drawn into the sheet.
  for (const layout of ['desktop', 'ipad', 'iphone']) {
    const sheet = lines.find((line) => line.startsWith(join(ROOT, 'out', 'work', `framing-${layout}.jpg`)));
    assert.ok(sheet, `no line for framing-${layout}.jpg`);
    assert.ok(sheet.endsWith(`; its label says: staged from ${labelOf(own)}`), sheet);
    // The sheet's page says its own weight and how long it took to load, against the tool's own limit.
    const page = sheet.match(/; its page of (\d+) bytes loaded in ([\d.]+) s \(the limit is 180 s\); its label says: /);
    assert.ok(page, sheet);
    assert.ok(Number(page[1]) < 8e6, `the sheet's page weighs ${page[1]} bytes: it holds whole pictures again`);
    assert.ok(Number(page[2]) < 180, sheet);
  }
});

// The rain's gate 88b, Dec 8, 2026, 12:26 PM MT: `page.setContent: Timeout 30000ms exceeded` at the sheet's page, twice on one
// head. The page held every approved picture of a size whole, as text (Desktop: 16 pictures, 64 MB of files, 86 MB of text in
// one message to the browser), under the browser's own limit of 30 s, on a machine five gates share. Mended in the tool, not
// here: the sheet is built of small copies made where each picture is counted, and its wait is the tool's own.
test("framing's sheet is a page of small copies under the tool's own limit, not every whole picture under the browser's 30 s", () => {
  const text = readFileSync(join(ROOT, 'tools', 'framing.mjs'), 'utf8');
  assert.match(text, /const SHEET_WAIT_MS = 180000;/);
  const sheet = text.slice(text.indexOf('if (all) {'));
  assert.match(sheet, /await page\.setContent\(body, \{ waitUntil: 'load', timeout: SHEET_WAIT_MS \}\)/);
  assert.doesNotMatch(sheet, /pictures\[/, 'the sheet is built of whole pictures');
  assert.match(sheet, /<img src="\$\{thumbs\[/);
});

test('the judged pictures (tools/lib/draw.mjs) carry the mark in each record, and a dist built again between two of their pages ends the run 1', () => {
  const tree = makeTree('draw', { repo: true });
  const out = join(folder, 'drawn');
  mkdirSync(out);
  const body = `
    import { readFileSync } from 'node:fs';
    import { drawFrames } from '${lib('draw.mjs')}';
    const config = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
    const job = (what) => ({ what, draw: { size: '64x64', scale: 1, route: '', query: '', before: [] }, frame: 0, png: ${JSON.stringify(out)} + '/' + what + '.png', record: ${JSON.stringify(out)} + '/' + what + '.json', ownPage: true, extra: {} });
    const say = (line) => {
      console.log(line);
      if (process.env.AGAIN === '1' && /^  one: /.test(line)) {
        writeFileSync(${JSON.stringify(join(tree.dist, 'index.html'))}, ${JSON.stringify(`${INDEX}<!-- built again -->`)});
        writeFileSync(${JSON.stringify(join(tree.dist, 'assets', 'app.js'))}, ${JSON.stringify(appJs('feed'.repeat(16), CONFIG))});
      }
    };
    const result = await drawFrames(config, [job('one'), job('two')], { minutes: 5, fresh: true, say });
    console.log('drawn ' + result.drawn);`;
  const run = tool('draw', tree.dist, body);
  assert.equal(run.status, 0, run.err + run.out);
  assert.match(run.out, /^drawn 2$/m);
  for (const what of ['one', 'two']) {
    const { build } = JSON.parse(readFileSync(join(out, `${what}.json`), 'utf8'));
    assert.ok(build, `${what}.json carries no build's mark`);
    assert.equal(build.dist, tree.dist);
    assert.equal(build.index.sha256, sha256(INDEX));
    assert.equal(build.codeHash, CODE);
    assert.equal(build.commit, tree.head);
    assert.equal(build.whole, true);
  }
  const again = tool('draw-again', tree.dist, body, { AGAIN: '1' });
  assert.equal(again.status, 1, again.err + again.out);
  assert.doesNotMatch(again.out, /^drawn /m);
  assert.match(again.err, /The build's mark is not whole: this page was served another build than the first page of this run: index\.html [0-9a-f]{12} against [0-9a-f]{12}, code feedfeedfeed against /);
  // The record of the page that got the other build is written all the same, and says so.
  const two = JSON.parse(readFileSync(join(out, 'two.json'), 'utf8')).build;
  assert.equal(two.sameAsFirst, false);
  assert.equal(two.whole, false);
});
