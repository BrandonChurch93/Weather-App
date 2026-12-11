// The compile read's count of the shader texts of src/ against a build whose numbers have lost their zeros
// (tools/compile.mjs, tools/lib/strict.mjs `shaderPieces`, tools/lib/lean.mjs `leanZeros`,
// the script `KEEP_TEXTS` in tools/compile.mjs). No browser: the page's script is read out of the tool's own text
// (the tool is a program, not a module: tests/tools-strict-nets.test.mjs reads it the same way) and runs here on a
// driver made of one function.
//   node --test tests/tools-compile-zeros.test.mjs
// 1. `leanZeros` writes a number as the build's own pass writes it (`leanPieces` with `zeros`), on the same text.
// 2. A piece of src/ that holds "0.0" is found in the driver's text of a build made lean, and was not found by
//    the search as written (the fault of Dec 11, 2026: 50 texts NOT REACHED on the dry tip 9456cdc0).
// 3. The same piece is found in a build that left the zeros in.
// 4. A text that is not there is still not found: the spelling gives nothing else away.
// 5. A number cut by a `${...}` is left out of the search at the piece's end, whatever the `${...}` holds.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { PRODUCT_TEXT, leanPieces, leanZeros } from '../tools/lib/lean.mjs';
import { shaderPieces } from '../tools/lib/strict.mjs';

/** The page's script as tools/compile.mjs writes it: the one template `KEEP_TEXTS`, filled in with `leanZeros`. */
const TOOL = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'compile.mjs'), 'utf8');
const written = /\nconst KEEP_TEXTS = `([\s\S]*?)`;\n/.exec(TOOL);
assert.ok(written, 'tools/compile.mjs holds its script as the one template KEEP_TEXTS');
const KEEP_TEXTS = new Function('leanZeros', `return \`${written[1]}\`;`)(leanZeros);

const folder = mkdtempSync(join(tmpdir(), 'compile-zeros-'));
after(() => rmSync(folder, { recursive: true, force: true }));

/** The page's script on a driver of one function: what it keeps of the texts handed in. */
function kept(texts) {
  const handed = [];
  class Context { shaderSource(shader, text) { handed.push(text); } }
  const window = { WebGL2RenderingContext: Context };
  vm.runInNewContext(KEEP_TEXTS, { window });
  const gl = new Context();
  for (const text of texts) gl.shaderSource({}, text);
  assert.deepEqual(handed, texts, 'the driver is handed the text as it came, to the letter');
  return { asWritten: [...window.__shaderTexts], zeroless: [...window.__shaderTextsZeroless] };
}

/** The shader of src/ the test reads: a sky's colour, with "0.0" in it, and a piece put in. */
const BODY = [
  '  precision highp float;',
  '  uniform vec3 uHorizon; // the horizon',
  '  vec3 skyColor(vec3 d) {',
  '    float up = clamp(d.y, 0.0, 1.0);',
  '    return d.y >= 0.0 ? mix(uHorizon, vec3(0.10, 0.50, 1.00), up * 0.25) : uHorizon * 0.0;',
  '  }',
].join('\n');
const MAIN = [
  '  void main() {',
  '    vec3 c = skyColor(normalize(vec3(0.0, 1.0, 0.0)));',
  '    gl_FragColor = vec4(c * 10.50, 1.0);',
  '  }',
].join('\n');
const file = join(folder, 'sky.ts');
writeFileSync(file, `const PANS = 3;\nexport const fragment = \`\n${BODY}\n  uniform vec4 uLobe[\${PANS}];\n${MAIN}\n\`;\n`);
/** The text as the product's build writes it into dist, and as a build that takes nothing writes it. */
const [leanBody, leanMain] = leanPieces([`\n${BODY}\n  uniform vec4 uLobe[`, `];\n${MAIN}\n`], [], PRODUCT_TEXT);
const BUILT_LEAN = `${leanBody}3${leanMain}`;
const BUILT_PLAIN = `\n${BODY}\n  uniform vec4 uLobe[3];\n${MAIN}\n`;

test('leanZeros writes a number as the build\'s own pass writes it', () => {
  assert.equal(leanZeros('a = 0.0; b = 1.0; c = 0.5; d = 10.50; e = 100.0; f = 0.05; g = 00.00;'), 'a = 0.; b = 1.; c = .5; d = 10.5; e = 100.; f = .05; g = 0.;');
  // Never a number with an exponent or a suffix, nor one with a letter, a digit or a dot beside it; never a whole number.
  for (const stays of ['1.0e-3', '1.0f', 'x1.0', 'v.0', '1.0.0', '10', '1.', '.5', 'a.xy']) assert.equal(leanZeros(stays), stays);
  // The build's pass, on a text whose numbers stand clear of the piece's ends: the same letters.
  const text = '\nfloat a = 0.0;\nfloat b = clamp(x, 0.0, 1.0) * 0.50 + 10.0 - 1.0e-3;\nvec3 c = vec3(1.0, 0.0, 1.0);\n';
  const [built] = leanPieces([text], [], { zeros: true });
  assert.equal(built, leanZeros(text));
  assert.notEqual(built, text);
  // It reads nothing outside itself: the page gets its text and nothing more.
  const alone = vm.runInNewContext(`(${leanZeros.toString()})`);
  assert.equal(alone('vec3(1.0, 0.0, 1.0)'), 'vec3(1., 0., 1.)');
});

test('the build made lean has lost the zeros of the piece (else this test proves nothing)', () => {
  assert.ok(BUILT_LEAN.includes('d.y>=0.?'), BUILT_LEAN);
  assert.ok(!BUILT_LEAN.includes('0.0'), BUILT_LEAN);
  assert.ok(BUILT_PLAIN.includes('d.y >= 0.0 ?'));
});

test('a piece of src/ that holds "0.0" is found in the driver\'s text of a build made lean', () => {
  const [text] = shaderPieces(20, [file]);
  assert.equal(text.pieces.length, 2);
  assert.equal(text.zeroless.length, 2);
  assert.ok(text.pieces[0].includes('returnd.y>=0.0?'), 'the piece as written keeps its zeros, for the lines that name it');
  assert.ok(text.zeroless[0].includes('returnd.y>=0.?mix(uHorizon,vec3(.1,.5,1.),up*.25):uHorizon*0.;'), text.zeroless[0]);
  const page = kept([BUILT_LEAN]);
  // The fault: as written, neither piece is in the driver's text.
  for (const piece of text.pieces) assert.ok(!page.asWritten.some((one) => one.includes(piece)), `as written, not found: ${piece}`);
  // The mend: in the one spelling, both are.
  for (const piece of text.zeroless) assert.ok(page.zeroless.some((one) => one.includes(piece)), `not found: ${piece}`);
});

test('the same piece is found in a build that left the zeros in', () => {
  const [text] = shaderPieces(20, [file]);
  const page = kept([BUILT_PLAIN]);
  for (const piece of text.pieces) assert.ok(page.asWritten.some((one) => one.includes(piece)));
  for (const piece of text.zeroless) assert.ok(page.zeroless.some((one) => one.includes(piece)), `not found: ${piece}`);
});

test('a text that is not there is still not found', () => {
  const [text] = shaderPieces(20, [file]);
  // Another number in the same place is another text: 0.25 is not 0.2, 0.0 is not 1.0.
  const other = BUILT_LEAN.replace('up*.25', 'up*.2');
  assert.notEqual(other, BUILT_LEAN);
  assert.ok(!kept([other]).zeroless.some((one) => one.includes(text.zeroless[0])));
  assert.ok(kept([other]).zeroless.some((one) => one.includes(text.zeroless[1])));
  const none = kept(['void main() { gl_FragColor = vec4(1.0); }']);
  for (const piece of text.zeroless) assert.ok(!none.zeroless.some((one) => one.includes(piece)));
  // A note of the driver's text is no part of it.
  const noted = kept([`// ${BUILT_PLAIN.replace(/\n/g, ' ')}\nvoid main() {}`]);
  for (const piece of text.zeroless) assert.ok(!noted.zeroless.some((one) => one.includes(piece)));
});

test('a number cut by a ${...} is left out of the search at the piece\'s end', () => {
  const cut = join(folder, 'cut.ts');
  writeFileSync(cut, 'const LAST = 5;\nexport const fragment = `\n  void main() {\n    float fade = clamp(1.0 - uTime, 0.0, 1.0) * 0.0${LAST};\n    gl_FragColor = vec4(fade, fade, fade, 1.0);\n  }\n`;\n');
  const [text] = shaderPieces(20, [cut]);
  assert.equal(text.pieces[0], 'voidmain(){floatfade=clamp(1.0-uTime,0.0,1.0)*0.0');
  assert.equal(text.zeroless[0], 'voidmain(){floatfade=clamp(1.-uTime,0.,1.)*');
  // What the driver gets: 0.05, which the build leaves (a number at a piece's end) and the spelling writes .05.
  const [a, b] = leanPieces(['\n  void main() {\n    float fade = clamp(1.0 - uTime, 0.0, 1.0) * 0.0', ';\n    gl_FragColor = vec4(fade, fade, fade, 1.0);\n  }\n'], [], PRODUCT_TEXT);
  const page = kept([`${a}5${b}`]);
  for (const piece of text.zeroless) assert.ok(page.zeroless.some((one) => one.includes(piece)), `not found: ${piece}`);
});

test('the shader texts of src/: every text carries its pieces in both spellings, one for one', () => {
  const found = shaderPieces();
  assert.ok(found.length > 0);
  let withNumber = 0;
  for (const text of found) {
    assert.equal(text.zeroless.length, text.pieces.length, text.at);
    text.pieces.forEach((piece, at) => { if (piece !== text.zeroless[at]) withNumber += 1; });
  }
  assert.ok(withNumber > 0, 'no piece of src/ holds a number the build writes leaner: the test reads nothing');
});
