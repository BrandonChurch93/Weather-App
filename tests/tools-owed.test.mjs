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
  assert.match(text, /say\('NOT OWED'/, 'tools/gate.mjs prints no NOT OWED line');
  assert.match(text, /gateCountLine\(phase, lines\)/, "the gate's count line is not the one that counts a script not owed apart");
  const { owedNow, owedLine } = await lib();
  const done = spawnSync(process.execPath, [join(ROOT, 'tools', 'gate.mjs'), '--phase', '2', '--owed'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  assert.equal(done.status, 0, done.stderr + done.stdout);
  assert.equal(done.stdout, `${owedNow(ROOT).map(owedLine).join('\n')}\n`);
  assert.match(done.stdout, /^(OWED|NOT OWED) +a tap or a key in the opening, and under the cover \(node tests\/opening-tap\.mjs\): /);
  // Another base by word.
  const other = spawnSync(process.execPath, [join(ROOT, 'tools', 'gate.mjs'), '--phase', '2', '--owed', '--base', 'origin/lead/none'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  assert.equal(other.status, 0, other.stderr + other.stdout);
  assert.match(other.stdout, /^OWED +.*: owed: the base could not be read \(origin\/lead\/none is no commit of this tree\), so it is run\n$/);
});
