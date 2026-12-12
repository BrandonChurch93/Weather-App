// The two more kinds of note the product's build takes out of shader text (tools/lib/lean.mjs, `leanQuoted` and
// `lineStartNames`; the lead's ruling of Dec 9, 2026, 8:03 PM MT): a note in a string in quotes that is shader
// text, and a note that runs into a `${NAME}` whose text is known to begin with a line end. By reading alone, no
// page and no build. That the built page draws the same pixels without them is read on the page (the units' stills
// against the tree before the step, npm run determinism, tests/build-lean.mjs), not here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROOT } from '../tools/lib/facts.mjs';
import { leanPieces, leanQuoted, leanShaders, leanSource, lineStartNames, searchedIn } from '../tools/lib/lean.mjs';
import { sourceFiles } from '../tools/lib/strict.mjs';

const files = sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }));
const langOf = (path) => (path.endsWith('.tsx') ? 'tsx' : 'ts');
/** A string as a file writes it: `q` for the quote, so the tests below can be read. */
const R = String.raw;

test('quoted: a note goes from its // to the next line end written in the string, with the spaces before it', () => {
  assert.equal(leanQuoted(R`'  a = 1.0; // under the water: not drawn\n'`), R`'  a = 1.0;\n'`);
  assert.equal(leanQuoted(R`"  a = 1.0;\t // a note\n  b = 2.0; // another\n"`), R`"  a = 1.0;\n  b = 2.0;\n"`);
  assert.equal(leanQuoted(R`'  gl_FragColor.a *= cut; // the sea\'s image: soft by the blend\n'`), R`'  gl_FragColor.a *= cut;\n'`);
  // A line that is a note alone, inside the string: the line stays, empty.
  assert.equal(leanQuoted(R`'\n  // A thick clear rim reads as a tube.\n  if(!isSlab){ a = b; }'`), R`'\n\n  if(!isSlab){ a = b; }'`);
});

test('quoted: at the string\'s own start the spaces before a note stay, since what stands before them is not known here', () => {
  assert.equal(leanQuoted(R`'    // The vapour comes in over a share of the radius.\n    if(w > 0.0) a = b;\n'`), R`'    \n    if(w > 0.0) a = b;\n'`);
  assert.equal(leanQuoted(R`'// a note first\nfloat a;\n'`), R`'\nfloat a;\n'`);
});

test('quoted: a note that runs to the string\'s end is left, and an address is never a note', () => {
  const tail = R`'  a = 1.0; // to the end'`;
  assert.equal(leanQuoted(tail), tail);
  assert.equal(leanQuoted(R`'  a = 1.0; // gone\n  b = 2.0; // stays'`), R`'  a = 1.0;\n  b = 2.0; // stays'`);
  const address = R`'  // see https://example.invalid/a\n  float a;\n'`;
  assert.equal(leanQuoted(R`'  float a; // see https://example.invalid/a\n'`), R`'  float a;\n'`, 'an address inside a note goes with the note');
  assert.equal(leanQuoted(R`'  url = http://example.invalid/a\n'`), R`'  url = http://example.invalid/a\n'`);
  assert.equal(leanQuoted(address), R`'  \n  float a;\n'`);
});

test('quoted: a searched word that is the note, or stands on it, holds it', () => {
  const rim = R`'  // LOBE_RIM\n'`;
  assert.equal(leanQuoted(rim, ['  // LOBE_RIM\n']), rim);
  // The word's own spaces may stand in the text before the string: the note alone is still the word's.
  assert.equal(leanQuoted(R`'// LOBE_RIM\n  float a;\n'`, ['  // LOBE_RIM\n']), R`'// LOBE_RIM\n  float a;\n'`);
  assert.equal(leanQuoted(R`'  a = 1.0; // MILK_SOFT\n  b = 2.0; // gone\n'`, ['    // MILK_SOFT\n']), R`'  a = 1.0; // MILK_SOFT\n  b = 2.0;\n'`);
  assert.equal(leanQuoted(R`'  a = 1.0; // the lit rim\n'`, ['// the lit']), R`'  a = 1.0; // the lit rim\n'`);
  assert.equal(leanQuoted(R`'  a = 1.0; // the lit rim\n'`, ['a = 1.0;']), R`'  a = 1.0;\n'`, 'a word the note does not touch holds nothing');
  assert.equal(leanQuoted(R`'  a = 1.0; // the lit rim\n'`, ['1.0; //']), R`'  a = 1.0; // the lit rim\n'`);
});

test('quoted: a string with a block note, a backslash of the shader\'s own or an escape not read is left', () => {
  for (const held of [R`'  a = 1.0; /* b */ // c\n'`, R`'  a = 1.0; // c */ d\n'`, R`'  a = 1.0; // \u0041\n'`, R`'  a = 1.0; // c\r\n'`, R`'  a = 1.0; // c\x41\n'`]) assert.equal(leanQuoted(held), held);
  // A continued line of the preprocessor, and the line after it.
  assert.equal(leanQuoted(R`'#define A \\ // one\n  b // two\n  float c; // three\n'`), R`'#define A \\ // one\n  b // two\n  float c;\n'`);
});

test('quoted: nothing else of a string is touched, and a string is at rest after one pass', () => {
  const plain = R`'  float a = 1.0;   \n\n   vec3 b ;\n'`;
  assert.equal(leanQuoted(plain), plain);
  for (const one of [R`'  a = 1.0; // x\n'`, R`'\n  // y\n  b;'`, R`'    // z\n  c;\n'`]) assert.equal(leanQuoted(leanQuoted(one)), leanQuoted(one));
});

test('a file: a string in quotes is touched only where it is shader text, by its marks or as the value of a ${...} of shader text', () => {
  const notes = { starts: new Set() };
  const lean = (source) => leanSource(source, 'ts', [], { marks: true, notes })?.code ?? source;
  // By its marks.
  assert.equal(lean(R`export const A = '  float a = 1.0; // gone\n';`), R`export const A = '  float a = 1.0;\n';`);
  // No marks, and the value of nothing: left.
  const words = R`export const A = '  col += b; // stays\n';`;
  assert.equal(lean(words), words);
  // No marks, the value of a ${...} of shader text: by a constant's name, a choice, a joining, a replace's text.
  assert.equal(lean(R`const CUT = '  col += b; // gone\n';` + '\nexport const F = `\nvoid main(){\n${on ? CUT : \'\'}}\n`;'), R`const CUT = '  col += b;\n';` + '\nexport const F = `\nvoid main(){\n${on ? CUT : \'\'}}\n`;');
  assert.equal(lean('export const F = `\nvoid main(){\n${on ? \'  col += b; // gone\\n\' + \'  col *= c; // gone too\\n\' : \'\'}}\n`;'), 'export const F = `\nvoid main(){\n${on ? \'  col += b;\\n\' + \'  col *= c;\\n\' : \'\'}}\n`;');
  assert.equal(lean('export const F = `\nvoid main(){\n${BODY.replace(\'  // HERE\\n\', \'  col += b; // gone\\n\')}}\n`;'), 'export const F = `\nvoid main(){\n${BODY.replace(\'  // HERE\\n\', \'  col += b;\\n\')}}\n`;');
  // The words a text is searched for are the first argument of a call: never a value, never touched.
  const searched = 'export const F = `\nvoid main(){\n${BODY.split(\'  x; // HERE\\n\').join(\'\')}}\n`;';
  assert.equal(lean(searched), searched);
  // An argument of any other call is not a value of the text.
  const call = 'export const F = `\nvoid main(){\n${pick(\'  col += b; // stays\\n\')}}\n`;';
  assert.equal(lean(call), call);
  // A name the file gives twice is not a constant read here.
  const twice = R`const CUT = '  col += b; // stays\n';` + '\nexport const F = (CUT) => `\nvoid main(){\n${CUT}}\n`;';
  assert.equal(lean(twice), twice);
  // Without `notes` (every caller but the product's build) a string in quotes is never touched.
  assert.equal(leanSource(R`export const A = '  float a = 1.0; // stays\n';`, 'ts', [], { marks: true }), null);
});

test('a note that runs into a ${NAME} goes only where NAME is known to begin with a line end', () => {
  const pieces = ['\n  float a = 1.0;\n  // The pans of ice: read with no pans.', '  // The plate of ice.', '  vec3 n = b;\n'];
  // Not known: as before, the note and its line are left, and so is the line it runs on to.
  assert.deepEqual(leanPieces(pieces, [], { marks: true }), ['\nfloat a=1.0;\n  // The pans of ice: read with no pans.', '  // The plate of ice.', '  vec3 n = b;\n']);
  // Known for both: both notes go; the spaces beside a ${...} that follows one stay.
  assert.deepEqual(leanPieces(pieces, [], { marks: true, startsLine: [true, true] }), ['\nfloat a=1.0;\n', '  ', '  vec3 n=b;\n']);
  // Known for the first alone: the second note is left, with the line it runs on to.
  assert.deepEqual(leanPieces(pieces, [], { marks: true, startsLine: [true, false] }), ['\nfloat a=1.0;\n', '  // The plate of ice.', '  vec3 n = b;\n']);
  // A piece is its own text alone (fault 262): the note runs to the piece's very end, and all of it goes.
  assert.deepEqual(leanPieces(['\n  float a;\n  // a note.', '\n  vec3 n;\n'], [], { marks: true, startsLine: [true] }), ['\nfloat a;\n', '\nvec3 n;\n']);
  // An address is never a note, known or not; and a searched word holds its note.
  assert.deepEqual(leanPieces(['\n  float a; http://x.invalid/', '\n'], [], { startsLine: [true] }), ['\n  float a; http://x.invalid/', '\n']);
  assert.deepEqual(leanPieces(['\n  float a;\n  // HERE', '\n'], ['  // HERE'], { startsLine: [true] }), ['\nfloat a;\n  // HERE', '\n']);
});

test('the names known to begin with a line end: an import of an exported constant that is a template beginning so, given once, and given to nothing of the file\'s own', () => {
  const part = { path: 'src/w/part.ts', source: 'export const A_GLSL = /* glsl */ `\n  float a;\n`;\nexport const B_GLSL = `  float b;\n`;\nexport const C_GLSL = `\n  float c;\n`.slice(1);\nexport const D_GLSL = `${X}\n`;\nconst E_GLSL = `\n  float e;\n`;\nexport let F_GLSL = `\n  float f;\n`;\nexport const G_GLSL = \'\\n  float g;\\n\';\n' };
  const user = (source) => lineStartNames([part, { path: 'src/w/user.ts', source }]).get('src/w/user.ts') ?? new Set();
  const all = "import { A_GLSL, B_GLSL, C_GLSL, D_GLSL, F_GLSL, G_GLSL } from './part';\nexport const S = `\nvoid main(){\n${A_GLSL}}\n`;\n";
  assert.deepEqual([...user(all)], ['A_GLSL']);
  assert.deepEqual([...user("import { A_GLSL } from '../w/part';\nexport const S = `${A_GLSL}`;\n")], ['A_GLSL']);
  // Another name here for the same constant: the name here is the one known.
  assert.deepEqual([...user("import { A_GLSL as PART } from './part';\nexport const S = `${PART}`;\n")], ['PART']);
  // A name the file also gives to a thing of its own (an argument, a constant) is not known.
  assert.deepEqual([...user("import { A_GLSL } from './part';\nexport const S = (A_GLSL: string) => `${A_GLSL}`;\n")], []);
  assert.deepEqual([...user("import { A_GLSL } from './part';\nexport const S = () => { const A_GLSL = 'x'; return `${A_GLSL}`; };\n")], []);
  // A file not among those read, and a package, give nothing.
  assert.deepEqual([...user("import { A_GLSL } from './other';\nimport { Z } from 'three';\nexport const S = `${A_GLSL}${Z}`;\n")], []);
});

test('in this repo: what the two kinds take out is notes alone, the searched words stand as before, and the text is at rest', () => {
  const searched = searchedIn(files);
  assert.equal(searched.unread.length, 0);
  const starts = lineStartNames(files);
  let notes = 0, changed = 0;
  for (const file of files) {
    if (/\.(test|d)\.tsx?$/.test(file.path)) continue;
    const lang = langOf(file.path);
    const before = leanSource(file.source, lang, searched.words, { marks: true })?.code ?? file.source;
    const options = { marks: true, notes: { starts: starts.get(file.path) ?? new Set() } };
    const after = leanSource(file.source, lang, searched.words, options)?.code ?? file.source;
    if (after === before) continue;
    changed += 1;
    // Every searched word stands as many times as before.
    for (const word of searched.words) assert.equal(after.split(word).length, before.split(word).length, `${file.path}: the searched word ${JSON.stringify(word)}`);
    // With every line note taken out of both by one plain rule, and every space and line end, the two are the same
    // text: so nothing but notes, spaces and empty lines went.
    const bare = (text) => text.replace(/(^|[^:])\/\/(?:[^\n`$\\]|\\'|\$(?!\{))*/g, '$1').replace(/[ \t\n]/g, '');
    assert.equal(bare(after), bare(before), `${file.path}: more than notes and spaces went`);
    notes += before.split('//').length - after.split('//').length;
    assert.equal(leanSource(after, lang, searched.words, options), null, `${file.path} is at rest after one pass`);
  }
  // The files and the notes read on tree 36 (d9feae16): 12 in strings in quotes (11 in the glass's shaders, one in
  // its vapour) and 6 in the water's (five that run into a name, and the one the fifth had held on its next line).
  // Dec 11, 2026, restated 18 to 21: the water's shaders hold 9 such notes (MEASURED by file on main a657e867 and on
  // agent/water-curtain-dashes: glass 11, vapour 1, water 9); the three more came with the water's heads of Dec 11.
  // Dec 12, 2026, restated from a count to a floor: the count moved again with the water's heads of the night (MEASURED
  // by file on main 509880a5: glass 11, vapour 1, water 11, 23 in all), and a note a seat writes in a shader is no
  // fault of this step. What each file loses is held above, file by file; here only that the step still finds its
  // notes: no fewer files and no fewer notes than on tree 36.
  assert.ok(changed >= 3, `${changed} files changed`);
  assert.ok(notes >= 18, `${notes} notes taken out`);
});

test('the step in the product\'s build asks for both kinds, and the first step alone for neither', () => {
  const quoted = { path: 'src/w/q.ts', source: R`export const A = '  float a = 1.0; // gone\n';` };
  const root = '/r';
  const full = leanShaders(root, [quoted]);
  assert.equal(full.transform(quoted.source, '/r/src/w/q.ts').code, R`export const A = '  float a = 1.0;\n';`);
  const first = leanShaders(root, [quoted], {});
  assert.equal(first.transform(quoted.source, '/r/src/w/q.ts'), null);
});
