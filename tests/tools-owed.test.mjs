// node --test tests/tools-owed.test.mjs
// A live script the gate owes only where the head's changed paths touch what it proves (tools/lib/owed.mjs; the lead's ruling
// of Dec 8, 2026, 9:36 AM MT). The first is tests/opening-tap.mjs (a tap or a key in the opening, and under the cover): owed
// where a path under src/app/ (the preloader is src/app/preloader.ts) or index.html changed since the merge-base of the head
// with the tree's ref, one named setting of the gate. The gate's line says the base and the count of changed paths; a script
// not owed is printed NOT OWED with its reason and is never counted as a pass; and where nothing is told by the paths (the base
// cannot be read, or no path is changed) the script is RUN.
// No browser here: the trees are small git folders of this file's own making.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { after, test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';

const lib = () => import(pathToFileURL(join(ROOT, 'tools', 'lib', 'owed.mjs')).href);
const folder = mkdtempSync(join(tmpdir(), 'owed-'));
after(() => rmSync(folder, { recursive: true, force: true }));
const REF = 'origin/lead/tree34';
const TAP = 'tests/opening-tap.mjs';

/** A small tree: one commit that the tree's ref names, and a way to commit paths on top of it. */
function tree(name) {
  const top = join(folder, name);
  mkdirSync(top);
  const git = (...words) => execFileSync('git', ['-C', top, '-c', 'user.name=test', '-c', 'user.email=test@example.com', ...words], { encoding: 'utf8' }).trim();
  const write = (path, text) => { mkdirSync(join(top, path, '..'), { recursive: true }); writeFileSync(join(top, path), text); };
  const commit = (paths, words) => { for (const path of paths) write(path, `// ${words}\n`); git('add', '.'); git('commit', '-q', '-m', words); return git('rev-parse', 'HEAD'); };
  git('init', '-q');
  const base = commit(['src/app/main.tsx', 'src/app/preloader.ts', 'src/world/a.ts', 'index.html', 'tools/x.mjs'], 'the tree');
  git('update-ref', `refs/remotes/${REF}`, 'HEAD');
  return { top, git, write, commit, base };
}
const only = (lines) => { assert.equal(lines.length, 1); return lines[0]; };

test('the setting: one script, the tree\'s ref, and the paths that owe it', async () => {
  const { GATE_BASE_REF, OWED_BY_PATHS } = await lib();
  assert.equal(GATE_BASE_REF, REF);
  assert.deepEqual(OWED_BY_PATHS.map((script) => script.file), [TAP]);
  assert.ok(existsSync(join(ROOT, TAP)), `${TAP} is not on this tree`);
});

test('a head that touches src/app/main.tsx owes the opening\'s tap, and the line says the base and the count of changed paths', async () => {
  const { owedNow } = await lib();
  const made = tree('touches');
  made.commit(['src/app/main.tsx', 'src/world/a.ts'], 'a change of the app');
  const line = only(owedNow(made.top));
  assert.equal(line.file, TAP);
  assert.equal(line.owed, true);
  assert.equal(line.note, `owed: 1 of 2 paths changed since ${made.base.slice(0, 8)} (the merge-base with ${REF}) is under src/app/ or index.html (src/app/main.tsx)`);
});

test('a head that touches neither src/app/ nor index.html does not owe it, and says why', async () => {
  const { owedNow } = await lib();
  const made = tree('touches-not');
  made.commit(['src/world/a.ts', 'tools/x.mjs', 'src/application.ts'], 'a change of the world');
  const line = only(owedNow(made.top));
  assert.equal(line.owed, false);
  assert.equal(line.note, `none of 3 paths changed since ${made.base.slice(0, 8)} (the merge-base with ${REF}) is under src/app/ or index.html`);
});

test('index.html and the preloader owe it, and a change not yet committed counts as the head\'s', async () => {
  const { owedNow } = await lib();
  const made = tree('cover');
  made.commit(['index.html', 'src/app/preloader.ts', 'src/world/a.ts'], 'the cover');
  assert.equal(only(owedNow(made.top)).note, `owed: 2 of 3 paths changed since ${made.base.slice(0, 8)} (the merge-base with ${REF}) are under src/app/ or index.html (index.html, src/app/preloader.ts)`);
  const loose = tree('loose');
  loose.commit(['src/world/a.ts'], 'a change of the world');
  assert.equal(only(owedNow(loose.top)).owed, false);
  loose.write('src/app/new.ts', '// not yet added\n');
  assert.equal(only(owedNow(loose.top)).note, `owed: 1 of 2 paths changed since ${loose.base.slice(0, 8)} (the merge-base with ${REF}) is under src/app/ or index.html (src/app/new.ts)`);
});

test('the base is the merge-base, not the ref\'s tip: what the tree took in after the head branched is not the head\'s', async () => {
  const { owedNow } = await lib();
  const made = tree('moved');
  made.git('checkout', '-q', '-b', 'seat');
  made.commit(['src/world/a.ts'], 'a change of the world');
  made.git('checkout', '-q', '-b', 'joined', made.base);
  const tip = made.commit(['src/app/main.tsx'], 'another seat\'s change of the app');
  made.git('update-ref', `refs/remotes/${REF}`, tip);
  made.git('checkout', '-q', 'seat');
  const line = only(owedNow(made.top));
  assert.equal(line.owed, false);
  assert.equal(line.note, `none of 1 paths changed since ${made.base.slice(0, 8)} (the merge-base with ${REF}) is under src/app/ or index.html`);
  // The head takes the tree in: the base is then the tree's tip, and the head's own paths are still the only ones counted.
  made.git('merge', '-q', '--no-ff', '-m', 'the tree', tip);
  assert.equal(only(owedNow(made.top)).note, `none of 1 paths changed since ${tip.slice(0, 8)} (the merge-base with ${REF}) is under src/app/ or index.html`);
});

test('where the paths tell nothing the script is RUN: no base to read, or no path changed (the tree\'s own tip)', async () => {
  const { owedNow } = await lib();
  const made = tree('nothing');
  const own = only(owedNow(made.top));
  assert.equal(own.owed, true);
  assert.equal(own.note, `owed: no path is changed since ${made.base.slice(0, 8)} (the merge-base with ${REF}): the head is the tree's own or behind it and its paths tell nothing, so it is run`);
  const other = only(owedNow(made.top, 'origin/lead/none'));
  assert.equal(other.owed, true);
  assert.equal(other.note, 'owed: the base could not be read (origin/lead/none is no commit of this tree), so it is run');
  const bare = join(folder, 'no-tree');
  mkdirSync(bare);
  assert.equal(only(owedNow(bare)).note, `owed: the base could not be read (${REF} is no commit of this tree), so it is run`);
});

test('a script not owed is no pass: the gate\'s count line counts it apart, and is as it was where none is', async () => {
  const { gateCountLine } = await lib();
  const state = (name, count) => Array.from({ length: count }, () => ({ state: name }));
  assert.equal(gateCountLine(2, [...state('PASS', 20), ...state('FAIL', 1), ...state('BY HAND', 2)]), 'Phase 2 gate: 20 pass, 1 fail, 2 by hand');
  assert.equal(gateCountLine(2, [...state('PASS', 20), ...state('BY HAND', 2), ...state('NOT OWED', 1)]), 'Phase 2 gate: 20 pass, 0 fail, 2 by hand, 1 not owed');
});

test('the gate asks it: `npm run gate -- --phase 2 --owed` prints what this head owes and runs nothing', async () => {
  const text = readFileSync(join(ROOT, 'tools', 'gate.mjs'), 'utf8');
  // Read in the gate's own lines first: a gate that does not know the word would run whole.
  assert.match(text, /from '\.\/lib\/owed\.mjs'/, 'tools/gate.mjs does not read tools/lib/owed.mjs');
  assert.match(text, /flag\('owed'\)/, "tools/gate.mjs does not know `--owed`");
  assert.match(text, /gateCountLine\(phase, lines\)/, "the gate's count line is not the one that counts a script not owed apart");
  const { owedNow, owedLine } = await lib();
  // The tree is read on both sides of the gate's own reading: in a whole gate other tests write files into the tree while
  // this one runs, and a file that lands between two readings changes the count of paths (seen once, Dec 8, 2026: the gate
  // said 43 paths, the reading after it 45). The gate's words must be those of the tree as it stood before or after.
  // LEFT OVER, known: two files landing one each side of the gate's own reading (one after `before` and before the gate
  // reads, another after the gate reads and before `after`) give the gate a count that is neither, and the line turns red
  // for no fault of the head. It is not mended by reading again: a red line stays red and is run alone to say which it was.
  const words = () => `${owedNow(ROOT).map(owedLine).join('\n')}\n`;
  const before = words();
  const done = spawnSync(process.execPath, [join(ROOT, 'tools', 'gate.mjs'), '--phase', '2', '--owed'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  const after = words();
  assert.equal(done.status, 0, done.stderr + done.stdout);
  assert.ok(done.stdout === before || done.stdout === after, `the gate's words are neither the tree's before nor after:\n${done.stdout}\nbefore:\n${before}\nafter:\n${after}`);
  assert.match(done.stdout, /^(OWED|NOT OWED) +a tap or a key in the opening, and under the cover \(node tests\/opening-tap\.mjs\): /);
  // Another base by word.
  const other = spawnSync(process.execPath, [join(ROOT, 'tools', 'gate.mjs'), '--phase', '2', '--owed', '--base', 'origin/lead/none'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  assert.equal(other.status, 0, other.stderr + other.stdout);
  assert.match(other.stdout, /^OWED +.*: owed: the base could not be read \(origin\/lead\/none is no commit of this tree\), so it is run\n$/);
});

// The lines that run an owed script inside Phase 2 are one function, `owedGateLines`, and the gate calls it with its own runner
// (the lead's term of Dec 8, 2026, 9:54 AM MT: they run for real before a take). Here it runs two stand-in scripts for real.
test('the gate\'s lines for an owed script, run for real on stand-ins: PASS with its last line, FAIL with its exit, and the three that run nothing', async () => {
  const { owedGateLines } = await lib();
  const scripts = join(folder, 'stand-ins');
  mkdirSync(join(scripts, 'tests'), { recursive: true });
  writeFileSync(join(scripts, 'tests', 'pass.mjs'), "console.log('ok   a line');\nconsole.log('stand-in: 3 ok, 0 failed');\n");
  writeFileSync(join(scripts, 'tests', 'fail.mjs'), "console.log('stand-in: 2 ok, 1 failed');\nprocess.exit(1);\n");
  const ran = [];
  const doors = {
    there: (file) => existsSync(join(scripts, file)), built: true, noBuild: 'npm run build failed',
    lastLine: (text) => text.trim().split('\n').slice(-1)[0],
    run: (file) => { ran.push(file); const out = spawnSync(process.execPath, [join(scripts, file)], { encoding: 'utf8' }); return { status: out.status, text: out.stdout, seconds: '1 s' }; },
  };
  const owed = (file, isOwed = true) => ({ file, what: 'a stand-in', owed: isOwed, note: isOwed ? 'owed: 1 of 2 paths' : 'none of 2 paths' });
  assert.deepEqual(owedGateLines([owed('tests/pass.mjs'), owed('tests/fail.mjs'), owed('tests/gone.mjs'), owed('tests/pass.mjs', false)], doors), [
    ['PASS', 'a stand-in (node tests/pass.mjs)', 'owed: 1 of 2 paths; stand-in: 3 ok, 0 failed, 1 s'],
    ['FAIL', 'a stand-in (node tests/fail.mjs)', 'owed: 1 of 2 paths; exit 1: stand-in: 2 ok, 1 failed, 1 s'],
    ['FAIL', 'a stand-in (node tests/gone.mjs)', 'owed: 1 of 2 paths; tests/gone.mjs is not on this tree'],
    ['NOT OWED', 'a stand-in (node tests/pass.mjs)', 'none of 2 paths'],
  ]);
  assert.deepEqual(ran, ['tests/pass.mjs', 'tests/fail.mjs']);
  assert.deepEqual(owedGateLines([owed('tests/pass.mjs')], { ...doors, built: false }), [['FAIL', 'a stand-in (node tests/pass.mjs)', 'owed: 1 of 2 paths; not run: npm run build failed']]);
  assert.deepEqual(ran, ['tests/pass.mjs', 'tests/fail.mjs'], 'a script was run with no build');
});

test('the gate runs the owed scripts alone by `--owed --run`, through the same lines as the whole gate, and ends on its count line', async (t) => {
  const text = readFileSync(join(ROOT, 'tools', 'gate.mjs'), 'utf8');
  assert.match(text, /owedGateLines\(/, 'tools/gate.mjs does not make its owed lines by owedGateLines');
  assert.match(text, /flag\('run'\)/, 'tools/gate.mjs does not know `--owed --run`');
  assert.equal((text.match(/ of owedLines\(/g) ?? []).length, 2, 'the door and the whole gate do not share one maker of the owed lines');
  const { owedNow, owedLine } = await lib();
  const now = owedNow(ROOT);
  if (now.some((line) => line.owed)) return t.skip(`this head owes a script (${owedLine(now[0])}): the door would run it whole, under the lock`);
  // This head owes nothing: the door runs through the gate's own lines and runs no script.
  const done = spawnSync(process.execPath, [join(ROOT, 'tools', 'gate.mjs'), '--phase', '2', '--owed', '--run'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  assert.equal(done.status, 0, done.stderr + done.stdout);
  const lines = done.stdout.trim().split('\n');
  // The count of changed paths is not compared: the other files' tests write in the tree while this one runs (found so,
  // 16 against 14, on the first run of the whole set).
  const less = (line) => line.replace(/none of \d+ paths/, 'none of N paths');
  assert.match(lines[0], /^NOT OWED .*: none of \d+ paths changed since /);
  assert.equal(less(lines[0]), less(owedLine(now[0])));
  assert.equal(lines[lines.length - 1], 'Phase 2 gate: 0 pass, 0 fail, 0 by hand, 1 not owed');
});
