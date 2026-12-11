// Two more things the lean step takes out of shader text in the product's build, each under its own option
// (tools/lib/lean.mjs; the lead's ruling of Dec 10, 2026, 9:00 AM MT, after the byte hunt on tree 37): A NUMBER'S
// ZEROS (`zeros`: `0.5` is `.5`, `1.0` is `1.`) and THE LINE END AFTER `;`, `{` AND `}` (`ends`).
//
// By reading alone, no page and no build: what each takes and what each never does, that a caller who names
// neither option gets the text it got before, and that every file of the app under the product's three options
// keeps every word, number and mark of its shader text in its order and every line of the preprocessor whole.
// That the built page draws the same pixels is read on the page, not here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROOT } from '../tools/lib/facts.mjs';
import { sourceFiles } from '../tools/lib/strict.mjs';
import { leanPieces, leanShaders, leanSource } from '../tools/lib/lean.mjs';

const one = (text, options, searched = []) => leanPieces([text], searched, options)[0];
const BOTH = { marks: true, zeros: true, ends: true };

// A text as its words, numbers and marks in their order, its notes and its spaces aside; a number is told by its
// value and by whether it is a float, so `0.5` and `.5` are one and `1.0` and `1` are two.
const MARKS = /[A-Za-z_]\w*|\d+\.?\d*(?:[eE][+-]?\d+)?[uUfF]?|\.\d+(?:[eE][+-]?\d+)?|\+\+|--|<<=?|>>=?|[<>=!]=|&&|\|\||\^\^|[-+*/%&|^]=|\S/g;
const tokens = (text) => {
  const bare = text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, '');
  return (bare.match(MARKS) ?? []).map((token) => (/^[\d.]/.test(token) && /\d/.test(token) ? `${/[.eE]/.test(token) ? 'float' : 'int'} ${Number.parseFloat(token)}` : token));
};
const hashLines = (text) => text.split('\n').map((line) => line.trim()).filter((line) => line.startsWith('#'));

test('a caller who names neither option gets the text it got before', () => {
  const text = '\nvoid main() {\n  float a = 0.50;\n  if (a > 1.0) {\n    a = 00.5;\n  }\n}\n';
  assert.equal(one(text, {}), '\nvoid main() {\nfloat a = 0.50;\nif (a > 1.0) {\na = 00.5;\n}\n}\n');
  assert.equal(one(text, { marks: true }), '\nvoid main(){\nfloat a=0.50;\nif(a>1.0){\na=00.5;\n}\n}\n');
  assert.equal(one(text, { marks: true, zeros: false, ends: false }), one(text, { marks: true }));
  // Each option alone does its own thing and not the other's, with the spaces beside marks or without them.
  assert.equal(one(text, { zeros: true }), '\nvoid main() {\nfloat a = .5;\nif (a > 1.) {\na = .5;\n}\n}\n');
  assert.equal(one(text, { ends: true }), '\nvoid main() {float a = 0.50;if (a > 1.0) {a = 00.5;}}\n');
  assert.equal(one(text, BOTH), '\nvoid main(){float a=.5;if(a>1.){a=.5;}}\n');
});

test('zeros: the zeros before a float\'s dot and those that end it go, and the number read is the same', () => {
  assert.equal(one('\nfloat a = 0.5 + 1.0 * 0.0 - 10.50 + 100.0 + 0.05 + 3.14;\n', { zeros: true }), '\nfloat a = .5 + 1. * 0. - 10.5 + 100. + .05 + 3.14;\n');
  assert.equal(one('\nvec3 c = vec3(0.0, 1.00, 0.250) / 2.0;\n', { marks: true, zeros: true }), '\nvec3 c=vec3(0.,1.,.25)/2.;\n');
  for (const number of ['0.5', '1.0', '0.0', '00.0', '10.50', '100.0', '0.05', '3.14', '0.001000', '255.0', '6.28318530718', '0.0000001', '16777216.0']) {
    const out = one(`\nfloat a = ${number};\n`, { zeros: true }).slice('\nfloat a = '.length, -2);
    assert.match(out, /^(?:\d+\.\d*|\.\d+)$/, `${number} is written ${out}: no longer a float`);
    assert.ok(out.length <= number.length, number);
    assert.ok(Object.is(Math.fround(Number(out)), Math.fround(Number(number))) && Object.is(Number(out), Number(number)), `${number} is written ${out}`);
  }
});

test('zeros: never a number with an exponent or a suffix, nor one with a letter, a digit or a dot beside it', () => {
  for (const row of ['float a = 1.0e-3;', 'float a = 1.0E5;', 'float a = 2.0f;', 'float a = b.0;', 'float a = 1.0.x;', 'float a = v1.0;', 'int a = 10;', 'int a = 0;', 'float a = 1.;', 'float a = .5;', 'float a = 1e3;', 'uint a = 10u;']) {
    assert.equal(one(`\n${row}\n`, { zeros: true }), `\n${row}\n`, row);
  }
});

test('zeros: never on a line of the preprocessor, a held line, at a piece\'s two ends, nor where a searched word stands', () => {
  // A line of the preprocessor stays as written (a `#define`'s text is put where it is named, a `#if` reads ints).
  assert.equal(one('\n#define HALF 0.50\nfloat a = 0.50;\n#if X > 0\nfloat b = 1.0;\n#endif\n', { zeros: true }), '\n#define HALF 0.50\nfloat a = .5;\n#if X > 0\nfloat b = 1.;\n#endif\n');
  // A line that holds a backslash and the line after it are left as they are.
  assert.equal(one('\n#define TWO(x) \\\n  (x * 2.0)\nfloat a = 2.0;\n', { zeros: true }), '\n#define TWO(x) \\\n  (x * 2.0)\nfloat a = 2.;\n');
  // What a `${...}` holds may be the rest of the number: one that touches a piece's end is left.
  assert.deepEqual(leanPieces(['\nfloat a = 1.0 * 0.5', ' + 2.0;\nfloat b = 0.5;\n'], [], { zeros: true }), ['\nfloat a = 1. * 0.5', ' + 2.;\nfloat b = .5;\n']);
  assert.deepEqual(leanPieces(['\nfloat a = 1.0 * ', '0.50', ';\n'], [], { zeros: true }), ['\nfloat a = 1. * ', '0.50', ';\n']);
  // A line on which a searched word stands over what would go is left wholly as it is.
  assert.equal(one('\nfloat a = 0.5;\nfloat b = 0.5;\nfloat c = 1.0;\n', BOTH, ['float b = 0.5;']), '\nfloat a=.5;\nfloat b = 0.5;\nfloat c=1.;\n');
  assert.equal(one('\nfloat a = 0.5;\nfloat b = 0.5;\nfloat c = 1.0;\n', BOTH, ['uTime']), '\nfloat a=.5;float b=.5;float c=1.;\n');
});

test('ends: the line end after `;`, `{` and `}` goes, and no other', () => {
  const text = '\nvoid main() {\n  float a = 1.0;\n  if (a > 0.5) {\n    a = 2.0;\n  }\n  else\n    a = 1.0;\n  a = 4.0;\n}\nfloat f(\n  float x,\n  float y\n) {\n  return x\n    + 1.0;\n}\n';
  assert.equal(one(text, { marks: true, ends: true }), '\nvoid main(){float a=1.0;if(a>0.5){a=2.0;}else\na=1.0;a=4.0;}float f(\nfloat x,\nfloat y\n){return x\n+1.0;}\n');
  // The first and the last line end of a piece stay: a part may be joined to another at run time.
  assert.equal(one('\nfloat a;\n', { ends: true }), '\nfloat a;\n');
  assert.equal(one('float a;\nfloat b;\nfloat c;\nfloat d;', { ends: true }), 'float a;\nfloat b;float c;\nfloat d;');
  assert.deepEqual(leanPieces(['\nfloat a;\nfloat b;\n', ';\nfloat c;\nfloat d;\nfloat e;\n'], [], { ends: true }), ['\nfloat a;float b;\n', ';\nfloat c;float d;float e;\n']);
});

test('ends: a line of the preprocessor stays whole and alone on its line, and so does the row before it', () => {
  const text = '\nvoid main() {\n  float a = 1.0;\n#ifdef X\n  a = 3.0;\n  a = 5.0;\n#endif\n  a = 4.0;\n}\n#pragma unroll_loop_start\nfor ( int i = 0; i < 2; i ++ ) {\n  a += 1.0;\n}\n#pragma unroll_loop_end\nfloat b;\n';
  const out = one(text, { marks: true, ends: true });
  assert.equal(out, '\nvoid main(){float a=1.0;\n#ifdef X\na=3.0;a=5.0;\n#endif\na=4.0;}\n#pragma unroll_loop_start\nfor(int i=0;i<2;i++){a+=1.0;}\n#pragma unroll_loop_end\nfloat b;\n');
  assert.deepEqual(hashLines(out), hashLines(text));
  for (const line of out.split('\n')) assert.ok(!line.includes('#') || line.startsWith('#'), line);
  // Three's own search for a loop to unroll, as three writes it, finds the same loop.
  const loop = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  const found = [...out.matchAll(loop)];
  assert.equal(found.length, 1);
  assert.deepEqual([found[0][1], found[0][2], tokens(found[0][3])], ['0', '2', tokens('a += 1.0;')]);
});

test('ends: never a held line, an empty line\'s neighbour by another road, nor where a searched word stands over it', () => {
  // A line that holds a backslash and the line after it are left as they are, with their line ends.
  assert.equal(one('\nfloat a;\n#define TWO(x) \\\n  (x * 2.0);\nfloat b;\nfloat c;\nfloat d;\n', { ends: true }), '\nfloat a;\n#define TWO(x) \\\n  (x * 2.0);\nfloat b;float c;float d;\n');
  // A searched word that runs over a line end holds both its lines.
  assert.equal(one('\nfloat a;\nfloat b;\nfloat c;\nfloat d;\nfloat e;\n', { ends: true }, ['float b;\nfloat c;']), '\nfloat a;\nfloat b;\nfloat c;\nfloat d;float e;\n');
  // A note goes first; what it leaves is read as the rows that are left.
  assert.equal(one('\nfloat a; // one\n// alone\nfloat b;\n\nfloat c; /* two */\nfloat d;\n', { ends: true }), '\nfloat a;float b;float c;float d;\n');
});

test('through a file: the options reach each template, and what stands between two `${...}` keeps its two ends', () => {
  const source = 'export const S = `\n  uniform float uTime;\n  ${T} name = vec3(1.0);\n  float k = 0.5;\n  void main() {\n    gl_FragColor = vec4(name * k, 1.0);\n  }\n`;\n';
  assert.equal(leanSource(source, 'ts', [], { marks: true }).code, 'export const S = `\nuniform float uTime;\n${T} name=vec3(1.0);\nfloat k=0.5;\nvoid main(){\ngl_FragColor=vec4(name*k,1.0);\n}\n`;\n');
  // The first line end of each piece stays: the row that ends the first piece and the row after the `${T}` keep theirs.
  assert.equal(leanSource(source, 'ts', [], BOTH).code, 'export const S = `\nuniform float uTime;\n${T} name=vec3(1.);\nfloat k=.5;void main(){gl_FragColor=vec4(name*k,1.);}\n`;\n');
});

test('every file of the app under the product\'s options keeps every word, number and mark in its order, and every line of the preprocessor', () => {
  const files = sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }));
  const before = leanShaders(ROOT, files, { marks: true });
  const after = leanShaders(ROOT, files, BOTH);
  let changed = 0, zeros = 0, ends = 0;
  for (const file of files) {
    const id = `${ROOT.replace(/\\/g, '/')}/${file.path}`;
    const was = before.transform(file.source, id)?.code ?? file.source;
    const is = after.transform(file.source, id)?.code ?? file.source;
    if (is === was) continue;
    changed += 1;
    assert.ok(is.length < was.length, file.path);
    assert.deepEqual(tokens(is), tokens(was), `${file.path}: a word, a number or a mark is not as it was`);
    assert.deepEqual(hashLines(is), hashLines(was), `${file.path}: a line of the preprocessor is not as it was`);
    zeros += (was.match(/(?<![\w.])\d+\.\d+(?![\w.])/g) ?? []).length - (is.match(/(?<![\w.])\d+\.\d+(?![\w.])/g) ?? []).length;
    ends += was.split('\n').length - is.split('\n').length;
  }
  // The step does something here: a list of files that no longer reaches it would pass everything above.
  assert.ok(changed >= 20 && zeros >= 500 && ends >= 500, JSON.stringify({ changed, zeros, ends }));
  assert.deepEqual(after.searched.words, before.searched.words);
  // The telling of a text sees what it should: two words joined, a float made an int, two marks joined.
  assert.notDeepEqual(tokens('float x'), tokens('floatx'));
  assert.notDeepEqual(tokens('a = 1.0;'), tokens('a = 1;'));
  assert.notDeepEqual(tokens('a - -b'), tokens('a--b'));
  assert.deepEqual(tokens('a = 0.50; // note'), tokens('a=.5;'));
});
