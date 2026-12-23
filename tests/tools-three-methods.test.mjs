// The methods of three that nothing names (tools/lib/three-methods.mjs; D588 row 2): what leaves by the rule, what
// never does, that pieces which only name each other leave together, and that what the step hands on is whole code
// with no name of a piece that left still written in it. No browser and no build: the rule on small texts, then on
// three's own two files with this tree's words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { ROOT } from '../tools/lib/facts.mjs';
import { KEPT, NAMING_FOLDERS, THREE_FILES, dropUnnamed, namedWords, piecesOf, threeFileOf, threeMethods, unnamed, unnamedTexts } from '../tools/lib/three-methods.mjs';
import { foldThreeFlags, unusedFlags } from '../tools/lib/three-reach.mjs';

test('renderer reachability uses application words, not feature names from build tools or tests', () => {
  const flags = unusedFlags(namedWords(ROOT, ['src']));
  assert.ok(flags.size > 0);
  assert.ok(flags.has('isBatchedMesh'));
  assert.ok(!unusedFlags(new Set(['BatchedMesh'])).has('isBatchedMesh'));
  assert.ok(!unusedFlags(new Set(['MeshPhysicalMaterial'])).has('isMeshStandardMaterial'));
  for (const key of ['isMesh', 'isCamera', 'isTexture', 'isShaderMaterial', 'isWebGLRenderTarget']) {
    assert.ok(!flags.has(key), key);
  }
});

test('the pinned renderer returns a flag-only change when it has no methods to cut', () => {
  const version = JSON.parse(readFileSync(join(ROOT, 'node_modules/three/package.json'), 'utf8')).version;
  assert.equal(version, '0.187.0');
  const plugin = threeMethods(ROOT, THREE_FILES.map((end) => join(ROOT, 'node_modules', end)));
  const id = join(ROOT, 'node_modules/three/build/three.module.js');
  const code = 'if (object.isBatchedMesh === true) drawBatch();';
  assert.deepEqual(plugin.transform.call({ parse: parseAst }, code, id + '?v=1'),
    { code: 'if (void 0 === true) drawBatch();', map: null });
  for (const other of [id.replace('three.module.js', 'three.core.js'), join(ROOT, 'src/three.module.js')]) {
    assert.equal(plugin.transform.call({ parse: parseAst }, code, other), null);
  }
  assert.equal(plugin.transform.call({ parse: parseAst }, 'if (object.isMesh) draw();', id), null);
});

test('nested reads keep their UTF-16 positions and only known renderer locals are folded', () => {
  const code = 'const label = "霧𝄞"; function draw(){ if (object.isBatchedMesh === true) { if (child.isSprite === true) emit(); } }';
  const folded = foldThreeFlags(code, new Set(['isBatchedMesh', 'isSprite']), parseAst);
  assert.equal(folded, code.replace('object.isBatchedMesh', 'void 0').replace('child.isSprite', 'void 0'));
  assert.doesNotThrow(() => parseAst(folded));
});

test('flag folding preserves assignments, destructuring, dynamic receivers and optional chains', () => {
  const flags = new Set(['isSprite']);
  for (const code of [
    'object.isSprite = true;', 'object.isSprite ||= false;', '++object.isSprite;',
    'delete object.isSprite;', '({ key: object.isSprite } = entry);',
    '({ row: { key: object.isSprite } } = entry);', '[object.isSprite] = row;',
    'if (object?.isSprite === true) draw();', 'if (object["isSprite"] === true) draw();',
    'if (external.isSprite === true) draw();', 'if (load().isSprite === true) draw();',
    'if (this.isSprite === true) draw();', 'if (scene.object.isSprite === true) draw();',
    'const label = "object.isSprite"; /* object.isSprite */',
  ]) assert.equal(foldThreeFlags(code, flags, parseAst), code);
});

test('flag folding bails out on an untrusted range and avoids parsing when nothing applies', () => {
  const code = 'if (object.isSprite === true) draw();';
  const flags = new Set(['isSprite']);
  const skip = () => assert.fail('unnecessary parse');
  assert.equal(foldThreeFlags(code, new Set(), skip), code);
  assert.equal(foldThreeFlags('draw();', flags, skip), 'draw();');
  const spaced = 'if (object /* keep */ .isSprite === true) draw();';
  assert.equal(foldThreeFlags(spaced, flags, parseAst), spaced);
  assert.equal(foldThreeFlags(code, flags, () => parseAst(' ' + code)), code);
});

const CORE = [
  'class Point {',
  '  constructor() { this.x = 0; }',
  '  set(x) { this.x = x; return this; }',
  '  ceil() { this.x = Math.ceil(this.x); return this; }',
  '  roundUp() { return this.ceil(); }',
  '  toJSON() { return [this.x]; }',
  '  get half() { return this.x / 2; }',
  '  *[Symbol.iterator]() { yield this.x; }',
  '  fromText(text) { return this.set(Number(text)); }',
  '}',
  'class Loader {',
  '  load(text) { return new Point().fromText(text); }',
  '  parse(text) { return this.load(text); }',
  '}',
  'class Helper extends Point {',
  '  show() { return this.half; }',
  '}',
  'function make() { return new Point().set(1); }',
  'const TABLE = { byName: "call lookUp by its name" };',
  'class Finder { lookUp() { return TABLE; } }',
  'export { Point, Loader, Helper, Finder, make, TABLE as Table };',
].join('\n');
const MODULE = [
  "import { Point, Helper, make } from './core.js';",
  'function Renderer() {',
  '  function draw(point) { return point.set(2); }',
  '  function readBack(point) { return point.x; }',
  '  function unused() { return readBack(make()); }',
  '  this.render = function (point) { return draw(point); };',
  '  this.readPixels = function (point) { return readBack(point); };',
  '  this.copyOut = readBack;',
  '  this.keep = draw;',
  '}',
  'export { Renderer };',
  "export { Point, Helper } from './core.js';",
].join('\n');
/** The tree's words in the small case: the app makes a renderer, renders, and names `keep` and a finder. */
const NAMED = new Set(['Renderer', 'render', 'keep', 'Point', 'set', 'Finder', 'x']);

test('three methods: a piece leaves when its name is written nowhere else; a name in use, a kept name and a name in brackets stay', () => {
  const { gone } = unnamed([CORE, MODULE], NAMED);
  // ceil and roundUp name only each other; Loader, Helper and make are named by nothing that stays, and what they
  // alone name goes with them (fromText, load, parse, show, half).
  for (const name of ['ceil', 'roundUp', 'Loader', 'load', 'parse', 'fromText', 'Helper', 'show', 'half', 'make', 'readPixels', 'copyOut', 'readBack', 'unused']) assert.ok(gone.has(name), `${name} leaves`);
  // set is named by the tree; draw by render, which the tree names; toJSON is the language's; lookUp is a word of a
  // string that stays; Point, Renderer and Finder are the tree's.
  for (const name of ['set', 'draw', 'render', 'keep', 'toJSON', 'lookUp', 'Point', 'Renderer', 'Finder', 'constructor']) assert.ok(!gone.has(name), `${name} stays`);
  assert.ok(KEPT.has('toJSON') && KEPT.has('constructor') && KEPT.has('toString'));
});

test('three methods: what is handed on is whole code, the lists lose the names that left, and no such name is still written', () => {
  const { gone } = unnamed([CORE, MODULE], NAMED);
  const core = dropUnnamed(CORE, gone);
  const module = dropUnnamed(MODULE, gone);
  assert.deepEqual([core.left, module.left], [[], []]);
  parseAst(core.text, { lang: 'js' });
  parseAst(module.text, { lang: 'js' });
  assert.ok(core.text.includes('export { Point, Finder, TABLE as Table };'), core.text.slice(-80));
  assert.ok(module.text.includes("import { Point } from './core.js';") && module.text.includes("export { Point } from './core.js';"));
  assert.ok(!/ceil|roundUp|Loader|Helper|readBack|copyOut|fromText/.test(core.text + module.text));
  assert.ok(core.text.includes('*[Symbol.iterator]()') && core.text.includes('toJSON()') && module.text.includes('this.keep = draw;'));
  // A piece inside a piece that left is not named again: Loader leaves whole, its load and parse within it.
  assert.deepEqual(core.cut.map((one) => `${one.name}:${one.form}`), ['ceil:method', 'roundUp:method', 'half:get', 'fromText:method', 'Loader:top', 'Helper:top', 'make:top']);
  assert.deepEqual(module.cut.map((one) => `${one.name}:${one.form}`), ['readBack:function', 'unused:function', 'readPixels:written on this', 'copyOut:written on this']);
});

test('three methods: one more name in the tree keeps its piece and all it names; a piece in a class that leaves goes with the class', () => {
  // The tree names the class and its parse: parse stays, and load and fromText, which it reaches, with it.
  const kept = unnamed([CORE, MODULE], new Set([...NAMED, 'Loader', 'parse'])).gone;
  for (const name of ['Loader', 'parse', 'load', 'fromText']) assert.ok(!kept.has(name), `${name} stays once Loader and parse are named`);
  assert.ok(kept.has('roundUp') && kept.has('Helper'));
  // The tree names parse alone (another class's, say): nothing names Loader, so no Loader is ever made, and its
  // parse leaves inside it with what it alone reaches.
  const { gone } = unnamed([CORE, MODULE], new Set([...NAMED, 'parse']));
  assert.ok(!gone.has('parse') && gone.has('Loader') && gone.has('load') && gone.has('fromText'));
  const core = dropUnnamed(CORE, gone);
  assert.ok(!/parse|Loader|fromText/.test(core.text));
  assert.deepEqual(core.left, []);
  // A name under another name in a list stays in use, both names.
  const aliased = piecesOf('class A {}\nexport { A as B };');
  assert.deepEqual([aliased.uses.get('A'), aliased.uses.get('B')], [[-1], [-1]]);
});

test('three methods: a name that left and is still written in the text handed on is told (the build fails on it)', () => {
  const found = dropUnnamed('class A { one() { return 1; } }\nconst late = (a) => a.one();', new Set(['one']));
  assert.deepEqual(found.left, ['one']);
});

test('three methods: on three\'s own files with this tree\'s words, pieces leave, the rest is whole code, and no kept or named word left', () => {
  const texts = THREE_FILES.map((end) => readFileSync(join(ROOT, 'node_modules', end), 'utf8'));
  const named = namedWords(ROOT);
  const { gone } = unnamed(texts, named);
  assert.ok(gone.size > 0, 'no name of three leaves: the step does nothing');
  for (const name of gone) assert.ok(!named.has(name) && !KEPT.has(name), `${name} is named by the tree or kept`);
  // What the renderer of every page calls stays, and so does what this tree's code names.
  for (const name of ['render', 'setSize', 'dispose', 'clone', 'copy', 'WebGLRenderer', 'Vector3']) assert.ok(!gone.has(name), `${name} stays`);
  let pieces = 0;
  for (const text of texts) {
    const lean = dropUnnamed(text, gone);
    assert.deepEqual(lean.left, []);
    parseAst(lean.text, { lang: 'js' });
    pieces += lean.cut.length;
  }
  assert.equal(unnamedTexts(ROOT, texts).length, pieces);
  assert.ok(unnamedTexts(ROOT, texts).every((one) => ['method', 'statements'].includes(one.reads) && one.text.length > 0));
});

test('three methods: the tree\'s words are every word of src/, tools/, tests/ and lab/, the step\'s own file apart', () => {
  assert.deepEqual(NAMING_FOLDERS, ['src', 'tools', 'tests', 'lab']);
  const named = namedWords(ROOT);
  // A word this very file writes in a note is a name in use: copyTextureToTextureForTheTest.
  assert.ok(named.has('copyTextureToTextureForTheTest'));
  assert.equal(threeFileOf('/x/node_modules/three/build/three.core.js?v=1'), '/three/build/three.core.js');
  assert.equal(threeFileOf('/x/src/world/index.ts'), null);
});

test('three methods: the product\'s build hands the step on under its own switch', () => {
  const tool = readFileSync(join(ROOT, 'tools', 'build.mjs'), 'utf8');
  assert.ok(tool.includes("process.env.BUILD_THREE_METHODS !== '0'"));
  assert.ok(tool.includes('...(leanThree ? [leanThree] : []), ...(leanMethods ? [leanMethods] : []), ...(leanSettings ? [leanSettings] : [])'));
});
