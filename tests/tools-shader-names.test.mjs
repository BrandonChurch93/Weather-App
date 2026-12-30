// The shaders' own names shipped short (tools/lib/shader-names.mjs; D538 (3), row F): which names are changed, which
// never, that one name is one short name in every text, and that the compile read's count (tools/compile.mjs
// `REACHED`) finds a piece of src/ in the driver's text whether the build shipped the names short or as written.
// No browser: the page's function is read out of the tool's own text and run on a window of one set.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { leanZeros } from '../tools/lib/lean.mjs';
import { namedSource, renameWords, shaderNames, shaderPiecesOf, treeNames, wordsOf } from '../tools/lib/shader-names.mjs';
import { scanBuilt } from '../tools/lib/strict.mjs';
import { ROOT } from '../tools/lib/facts.mjs';
import { shaderPieces, sourceFiles } from '../tools/lib/strict.mjs';

const VERTEX = [
  'export const VERT = /* glsl */ `',
  '  uniform float uLift;',
  '  attribute vec3 aSeed;',
  '  varying vec2 vPlateUv;',
  '  varying float vShade;',
  '  #define SOFTNESS 0.25',
  '  float liftOfSeed(vec3 seedPoint) { return seedPoint.y * uLift + SOFTNESS; }',
  '  void main() {',
  '    float riseAmount = liftOfSeed(aSeed);',
  '    vPlateUv = uv;',
  '    vShade = riseAmount;',
  '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0.0, riseAmount, 0.0), 1.0);',
  '  }',
  '`;',
].join('\n');
const FRAGMENT = [
  'const PART = "vec3(1.0)";',
  'export const FRAG = /* glsl */ `',
  '  precision highp float;',
  '  varying vec2 vPlateUv;',
  '  varying float vShade;',
  '  float edgeFade(vec2 platePoint) { return smoothstep(0.0, 0.25, platePoint.x); }',
  '  vec3 tintOf${PART}Glow;',
  '  void main() {',
  '    float fogDepth = edgeFade(vPlateUv) * vShade;',
  '    vec3 warmGlow = ${PART} * fogDepth;',
  '    gl_FragColor = vec4(warmGlow, fogDepth);',
  '  }',
  '`;',
  "export const KEY = 'vShade';",
  'export const label = `not a shader: fogDepth of ${KEY}`;',
].join('\n');
const FILES = [{ path: 'src/a.ts', source: VERTEX }, { path: 'src/b.ts', source: FRAGMENT }];
const THREE = new Set(['uv', 'position', 'projectionMatrix', 'modelViewMatrix', 'smoothstep', 'main', 'seedPoint']);

test('shader names: a name declared and written in shader text alone is changed; each other rule keeps its name', () => {
  const { names, kept } = shaderNames(FILES, THREE);
  // Changed: a function, a local, a parameter, a varying that no code names.
  for (const word of ['liftOfSeed', 'riseAmount', 'vPlateUv', 'edgeFade', 'platePoint']) assert.ok(word in names, `${word} is changed`);
  // Kept: asked of the card by name; on a # line; written in three's source; written in the program's code (a
  // string in quotes, a template that is no shader); beside a ${...}; ending as a word that begins beside one
  // (`${PART}Glow` may be any name that ends `Glow`); GLSL's own.
  for (const word of ['uLift', 'aSeed', 'SOFTNESS', 'seedPoint', 'vShade', 'fogDepth', 'tintOf', 'Glow', 'warmGlow', 'main', 'gl_Position', 'gl_FragColor', 'uv', 'position']) assert.ok(!(word in names), `${word} stays`);
  assert.equal(Object.keys(names).length, 5);
  assert.equal(kept['begins or ends as a word beside a ${...}'], 1);
  assert.ok(kept['written outside shader text'] >= 2);
  assert.ok(kept['written in three\'s source'] >= 1);
});

test('shader names: a guard keeps its name, since strict reads the built text for the one place a bare call belongs', () => {
  const source = ['export const FRAG = /* glsl */ `', '  float safeAtan(float y, float x) { return (abs(x) + abs(y)) > 1e-9 ? atan(y, x) : 0.0; }',
    '  float turnOfPoint(vec2 platePoint) { return safeAtan(platePoint.y, platePoint.x); }', '  void main() { gl_FragColor = vec4(turnOfPoint(vec2(1.0))); }', '`;'].join('\n');
  const { names, kept } = shaderNames([{ path: 'src/c.ts', source }], new Set(['main', 'abs', 'atan']));
  assert.ok(!('safeAtan' in names), 'safeAtan stays');
  assert.ok('turnOfPoint' in names && 'platePoint' in names);
  assert.equal(kept['a guard\'s name'], 1);
  // The built text with the names short: strict finds no bare call, the guard's body being the one place for it.
  assert.deepEqual(scanBuilt([namedSource(source, 'ts', names).code], []).fails, []);
  // And with the guard's name short too, as this pass once shipped it, strict fails the page: the reason for the rule.
  assert.equal(scanBuilt([renameWords(source, { ...names, safeAtan: 'qz' })], []).fails.length, 1);
});

test('shader names: each short name is two letters, no word of any text, and no two names share one', () => {
  const { names } = shaderNames(FILES, THREE);
  const short = Object.values(names);
  assert.equal(new Set(short).size, short.length);
  const written = new Set([...wordsOf(VERTEX), ...wordsOf(FRAGMENT)].map((one) => one.word));
  for (const one of short) {
    assert.match(one, /^[A-Za-z][A-Za-z0-9]$/);
    assert.ok(!written.has(one) && !THREE.has(one), `${one} is a word already`);
    assert.ok(!['if', 'do', 'in'].includes(one));
  }
});

test('shader names: a pinned name keeps its two letters where they are still free; any other name takes the next pair no pin holds', () => {
  const plain = shaderNames(FILES, THREE).names;
  // The names a past build shipped (tools/lib/shader-names-pin.json): pinned to themselves, nothing moves.
  assert.deepEqual(shaderNames(FILES, THREE, plain).names, plain);
  // Pinned the other way round, each word keeps the pin's letters, whatever its rank in this tree.
  const words = Object.keys(plain);
  const pin = Object.fromEntries(words.map((word, index) => [word, plain[words[words.length - 1 - index]]]));
  delete pin[words[0]]; // a name the pin does not hold (a new word)
  pin.goneWord = 'zq'; // a word no text declares any more is passed over
  const { names, rows } = shaderNames(FILES, THREE, pin);
  for (const word of words.slice(1)) assert.equal(names[word], pin[word], `${word} keeps its pinned letters`);
  // The new word takes the first free pair that no pinned name holds: here the one pair the pin left.
  assert.equal(names[words[0]], plain[words[words.length - 1]]);
  assert.equal(new Set(Object.values(names)).size, words.length);
  assert.equal(rows.length, words.length);
  assert.ok(!('goneWord' in names));
});

test('shader names: one name is one short name in every text, and the code round the text is left to the letter', () => {
  const { names } = shaderNames(FILES, THREE);
  const a = namedSource(VERTEX, 'ts', names);
  const b = namedSource(FRAGMENT, 'ts', names);
  assert.ok(a && b);
  // The varying is the same word in its two shaders.
  assert.ok(a.code.includes(`varying vec2 ${names.vPlateUv};`) && b.code.includes(`varying vec2 ${names.vPlateUv};`));
  assert.ok(a.code.includes(`${names.vPlateUv} = uv;`) && b.code.includes(`${names.edgeFade}(${names.vPlateUv}) * vShade`));
  // The swizzle after the changed name stays; the kept names stay.
  assert.ok(b.code.includes(`${names.platePoint}.x`));
  assert.ok(a.code.includes('uniform float uLift;') && a.code.includes('attribute vec3 aSeed;') && a.code.includes('#define SOFTNESS 0.25'));
  // Outside the shader text nothing moved.
  assert.ok(b.code.startsWith('const PART = "vec3(1.0)";\nexport const FRAG = /* glsl */ `'));
  assert.ok(b.code.endsWith("export const KEY = 'vShade';\nexport const label = `not a shader: fogDepth of ${KEY}`;"));
  assert.ok(b.code.includes('vec3 tintOf${PART}Glow;'));
  // No long name is left in shader text; a source with none of the names gives null.
  for (const word of Object.keys(names)) assert.ok(!a.code.includes(word) && !b.code.includes(word), word);
  assert.equal(namedSource("export const x = 'riseAmount';", 'ts', names), null);
  assert.equal(a.saved, VERTEX.length - a.code.length);
});

test('shader names: wordsOf reads an escape as no word\'s start and a number with its letters as no word', () => {
  assert.deepEqual(wordsOf('\\nfloat a1 = 1e5 + 1.0f + 0x1F + b.xy;').map((one) => one.word), ['float', 'a1', 'b', 'xy']);
  assert.deepEqual(wordsOf('a.b c').map((one) => one.dot), [false, true, false]);
  assert.equal(renameWords('float longName = longNames + xlongName + longName.x;', { longName: 'qZ' }), 'float qZ = longNames + xlongName + qZ.x;');
  assert.equal(renameWords('nothing here', { longName: 'qZ' }), 'nothing here');
  // A name of the object's own (`constructor`) is no short name.
  assert.equal(renameWords('constructor toString', { longName: 'qZ' }), 'constructor toString');
});

test('shader names: the pieces of a source are its shader templates\' texts between their ${...}', () => {
  const pieces = shaderPiecesOf(FRAGMENT, 'ts');
  assert.equal(pieces.length, 3);
  assert.deepEqual(pieces.map((one) => [one.before, one.after]), [[false, true], [true, true], [true, false]]);
  assert.ok(FRAGMENT.slice(pieces[0].start, pieces[0].end).endsWith('vec3 tintOf'));
  assert.ok(FRAGMENT.slice(pieces[1].start, pieces[1].end).startsWith('Glow;'));
});

// The compile read's count, as tools/compile.mjs writes it for the page: the one template `REACHED`.
const TOOL = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'compile.mjs'), 'utf8');
const written = /\nconst REACHED = `([\s\S]*?)`;\n/.exec(TOOL);
assert.ok(written, 'tools/compile.mjs holds its count as the one template REACHED');
const REACHED = new Function('leanZeros', 'wordsOf', 'renameWords', `return \`${written[1]}\`;`)(leanZeros, wordsOf, renameWords);

/** The count on a page whose driver was handed `texts`: for each list of pieces, which are found. */
function reached(texts, lists, names) {
  const window = { __shaderRaw: new Set(texts) };
  return vm.runInNewContext(`(${REACHED})(${JSON.stringify(lists)}, ${JSON.stringify(names)})`, { window });
}

test('the compile read\'s count: a piece of src/ is found in the driver\'s text with the names short and as written', () => {
  const { names } = shaderNames(FILES, THREE);
  const body = VERTEX.slice(VERTEX.indexOf('`') + 1, VERTEX.lastIndexOf('`'));
  const spelled = (text) => leanZeros(renameWords(text, names)).replace(/\s+/g, '');
  const piece = spelled('float riseAmount = liftOfSeed(aSeed);\n vPlateUv = uv;');
  const asWritten = `#version 300 es\n// a note with liftOfSeed in it\n${body}`;
  const short = `#version 300 es\n${renameWords(body, names)}`;
  assert.notEqual(asWritten, short);
  assert.deepEqual(JSON.parse(JSON.stringify(reached([asWritten], [[piece]], names))), [[true]]);
  assert.deepEqual(JSON.parse(JSON.stringify(reached([short], [[piece]], names))), [[true]]);
  // A text that holds another body is not found; a page with no text finds nothing.
  assert.deepEqual(JSON.parse(JSON.stringify(reached([short.replace('= uv;', '= uv * 2.0;')], [[piece]], names))), [[false]]);
  assert.deepEqual(JSON.parse(JSON.stringify(reached([], [[piece], []], names))), [[false], []]);
});

test('the tree: its names are found, each piece of src/ keeps its count of pieces, and some piece is spelled short', () => {
  const files = sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }));
  const { names, rows } = treeNames(ROOT, files);
  assert.ok(rows.length > 100, `${rows.length} names`);
  assert.equal(new Set(Object.values(names)).size, rows.length);
  // The same tree gives the same names: the build and the compile read each make them for themselves.
  assert.deepEqual(treeNames(ROOT, files).names, names);
  const plainly = shaderPieces();
  const named = shaderPieces(undefined, undefined, (piece) => renameWords(piece, names));
  assert.equal(named.length, plainly.length);
  let shorter = 0;
  named.forEach((text, at) => {
    assert.deepEqual(text.pieces, plainly[at].pieces, text.at);
    assert.equal(text.zeroless.length, plainly[at].zeroless.length, text.at);
    text.zeroless.forEach((piece, index) => { if (piece.length < plainly[at].zeroless[index].length) shorter += 1; });
  });
  assert.ok(shorter > 0, 'no piece of src/ holds a name the build ships short: the count reads nothing new');
  // No uniform, attribute or name of three's is among them.
  for (const word of Object.keys(names)) assert.ok(!/^gl_/.test(word) && word.length > 2, word);
});
