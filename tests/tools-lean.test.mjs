// The shaders' text as the product ships it (tools/lib/lean.mjs; fault 122, the lead's order of Dec 6, 2026,
// 4:56 PM MT): what is taken out of shader text, what is never touched, and that the words a shader is searched
// for at run time are read from the code and kept whole. The pictures' side of the proof is tests/build-lean.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { scanSource, sourceFiles } from '../tools/lib/strict.mjs';
import { parseAst } from 'rolldown/parseAst';
import { PARTS_ROWS_STATE, PARTS_SHIPPED, holdsShaderText, leanPartsText, leanPieces, leanSource, searchedIn, searchedOf, shaderKind } from '../tools/lib/lean.mjs';

const lean = (text, searched = []) => leanPieces([text], searched)[0];

test('lean: notes, the spaces at a line\'s two ends and empty lines go; the code stays', () => {
  const text = '\n  precision highp float; // the first note\n\n  // a line that is only a note\n  uniform float uTime;   \n\n\n  void main(){\n    gl_FragColor = vec4(1.0); /* a note in a line */ gl_FragColor.a = 1.0;\n  }\n';
  assert.equal(lean(text), '\nprecision highp float;\nuniform float uTime;\nvoid main(){\ngl_FragColor = vec4(1.0);   gl_FragColor.a = 1.0;\n}\n');
});

test('lean: no line of the preprocessor is joined to another line, and a piece keeps its first and last line end', () => {
  const text = '\n\n  #define A 1\n\n  /* a note\n     over two lines */\n  #define B 2\n  // note\n  #ifdef A\n    float a = 1.0;\n  #endif\n\n';
  const out = lean(text);
  assert.equal(out, '\n#define A 1\n#define B 2\n#ifdef A\nfloat a = 1.0;\n#endif\n');
  for (const line of out.split('\n')) assert.ok(!line.includes('#') || line.startsWith('#'), line);
  // A part joined to another at run time: `a + b`, where b opens with a line end and a `#` line.
  assert.ok(lean('\n#define C 3\n').startsWith('\n#'));
  assert.ok(lean('float x = 1.0;\n').endsWith('\n'));
  // A block note between two words leaves a space, and one that held a line end leaves a line end.
  assert.equal(lean('float/* a */x = 1.0;\n#define D 4 /* over\n two */\n#define E 5\n'), 'float x = 1.0;\n#define D 4\n#define E 5\n');
});

test('lean: a note that runs into a ${...} or to the literal\'s end is left, and the lines it stands on are left wholly', () => {
  assert.deepEqual(leanPieces(['\n  float a = 1.0; // taps: ', ' of them, never code\n  float b = 2.0; // gone\n']), ['\n  float a = 1.0; // taps: ', ' of them, never code\nfloat b = 2.0;\n']);
  assert.deepEqual(leanPieces(['\n  float a = 1.0; /* open ', ' still open ', ' closed */ float b = 2.0; // gone\n  float c;\n']), ['\n  float a = 1.0; /* open ', ' still open ', ' closed */ float b = 2.0; // gone\nfloat c;\n']);
  assert.equal(lean('\n  float a = 1.0; // to the end, no line end'), '\n  float a = 1.0; // to the end, no line end');
  // The spaces beside a ${...} stay: they may part two words.
  assert.deepEqual(leanPieces(['\n  float ', ' = 1.0;\n  vec3 ', ';\n']), ['\nfloat ', ' = 1.0;\nvec3 ', ';\n']);
});

test('lean: an address is never a note, and a line with a backslash and the one after it are left', () => {
  assert.equal(lean('\n  float a = 1.0;\n  see https://api.weather.gov/points/39.7,-105.0   \n  float b = 2.0;\n'), '\nfloat a = 1.0;\n  see https://api.weather.gov/points/39.7,-105.0   \nfloat b = 2.0;\n');
  assert.equal(lean('\n  #define LONG(a) \\\\\n     (a + 1.0) // kept\n  float c; // gone\n'), '\n  #define LONG(a) \\\\\n     (a + 1.0) // kept\nfloat c;\n');
});

test('lean: at rest after one pass', () => {
  const text = '\n  // a\n  float a = 1.0; // b\n\n  /* c\n d */\n  #define E 1\n\n';
  assert.equal(lean(lean(text)), lean(text));
});

test('lean: only a template literal that reads as shader text is touched', () => {
  assert.equal(shaderKind('\n  void main(){ gl_FragColor = vec4(1.0); }\n'), 'whole');
  assert.equal(shaderKind('\n  float a = uTime * 2.0;\n'), 'part');
  assert.equal(shaderKind('\n  one line of words // and a note\n   and another\n'), null);
  const source = [
    'const QUOTED = \'  float q = 1.0; // a note in quotes stays\\n\';',
    'const WORDS = `',
    '   The forecast comes from https://api.weather.gov/ // and this stays',
    '',
    '   as written`;',
    'const PART = `',
    '    float a = 1.0; // gone',
    '',
    '    ${QUOTED}',
    '`;',
    'export const ALL = [QUOTED, WORDS, PART];',
  ].join('\n');
  const out = leanSource(source, 'ts');
  assert.ok(out !== null);
  assert.equal(out.literals, 1);
  assert.ok(out.code.includes('const QUOTED = \'  float q = 1.0; // a note in quotes stays\\n\';'));
  assert.ok(out.code.includes('const WORDS = `\n   The forecast comes from https://api.weather.gov/ // and this stays\n\n   as written`;'));
  assert.ok(out.code.includes('const PART = `\nfloat a = 1.0;\n${QUOTED}\n`;'));
  assert.equal(leanSource('export const a = `no shader here // at all`;', 'ts'), null);
  assert.equal(holdsShaderText(source, 'ts'), true);
  assert.equal(holdsShaderText('export const a = `words`;', 'ts'), false);
});

test('lean: the words a shader is searched for are read from the code', () => {
  const source = [
    'const MARK = \'  // MARK\\n\';',
    'const HEAD = \'    if(a > 0.0 || \';',
    'const TAIL = \'b > 0.0){\';',
    'const BODY = `',
    '  // MARK',
    '    if(a > 0.0 || b > 0.0){ float c = 1.0; }',
    '`;',
    'export function made(text: string, other: string): string {',
    '  for (const words of [HEAD, TAIL]) if (text.split(words).length !== 2) throw new Error(\'not there\');',
    '  return BODY.replace(MARK, \'\').replace(HEAD + TAIL, \'{\').replace(`uniform float uLoop;\\n`, \'\').replace(/float\\s+c/, \'float d\').replace(other, \'\');',
    '}',
  ].join('\n');
  const found = searchedOf(source, 'ts');
  assert.deepEqual([...found.words].sort(), ['  // MARK\n', '    if(a > 0.0 || ', '    if(a > 0.0 || b > 0.0){', 'b > 0.0){', 'uniform float uLoop;\n'].sort());
  assert.deepEqual(found.patterns, ['/float\\s+c/']);
  assert.equal(found.unread.length, 1);
  assert.equal(found.unread[0].line, 10);
  // Only files that hold shader text are read for their searches.
  assert.deepEqual(searchedIn([{ path: 'a.ts', source }, { path: 'b.ts', source: 'export const x = \'a-b\'.replace(\'-\', \'_\');' }]).words.sort(), found.words.sort());
});

test('lean: a line a searched word stands on over anything taken out is left wholly as it is', () => {
  const text = '\n  float a = 1.0; // gone\n  // MARK\n    // DEEPER\n  float b = 2.0;\n    if(a > 0.0){\n      b = 3.0; // gone too\n    }\n';
  // The mark's own leading spaces and its note stay; every other line is made lean.
  assert.equal(lean(text, ['  // MARK\n']), '\nfloat a = 1.0;\n  // MARK\nfloat b = 2.0;\nif(a > 0.0){\nb = 3.0;\n}\n');
  // Words over two lines keep both lines; words inside a line's code hold nothing.
  assert.equal(lean(text, ['    if(a > 0.0){\n      b = 3.0;', 'float b']), '\nfloat a = 1.0;\nfloat b = 2.0;\n    if(a > 0.0){\n      b = 3.0; // gone too\n}\n');
  // Words that stand inside a note keep that note (a `replace` takes the first place the words stand).
  assert.equal(lean('\n  float a = 1.0; // was: b = 3.0;\n  b = 3.0;\n', ['b = 3.0;']), '\n  float a = 1.0; // was: b = 3.0;\nb = 3.0;\n');
  // A word of spaces or line ends alone holds nothing.
  assert.equal(lean('\n  float a = 1.0;\n\n  float b;\n', ['\n', '  ']), '\nfloat a = 1.0;\nfloat b;\n');
});

test('lean: in this repo every search of shader text is read, and the lean text passes the strict check as the source does', () => {
  const files = sourceFiles().map((file) => ({ path: relative(ROOT, file), source: readFileSync(file, 'utf8') }));
  const searched = searchedIn(files);
  assert.deepEqual(searched.unread, []);
  // A pattern searched for cannot be held whole: none today. One that comes is read by its owner against the rule above.
  assert.deepEqual(searched.patterns, []);
  assert.ok(searched.words.includes('  // LOBE_RIM\n') && searched.words.includes('    // MILK_SOFT\n'));
  let changed = 0;
  let saved = 0;
  for (const file of files) {
    const lang = file.path.endsWith('.tsx') ? 'tsx' : 'ts';
    const out = leanSource(file.source, lang, searched.words);
    if (!out) continue;
    changed += 1;
    saved += out.saved;
    const key = (found) => JSON.stringify([found.fails, found.warns, found.shaders.map((shader) => [shader.textures, shader.interpolations])].map((one) => JSON.stringify(one).replace(/:\d+/g, ':L')));
    assert.equal(key(scanSource(file.path, out.code)), key(scanSource(file.path, file.source)), file.path);
    assert.equal(leanSource(out.code, lang, searched.words), null, `${file.path} is at rest after one pass`);
    // The two marks the glass's hollow is put together by stand as written.
    if (file.path === 'src/world/glass/shaders.ts') assert.ok(out.code.includes('\n  // LOBE_RIM\n') && out.code.includes('\n    // MILK_SOFT\n'));
  }
  assert.ok(changed >= 10 && saved > 100000, `${changed} files, ${saved} characters`);
});

test('lean: the stand-in rows of parts/PARTS.json are shipped with the fields the product reads, each of them and no other row, in order', () => {
  const text = readFileSync(`${ROOT}/parts/PARTS.json`, 'utf8');
  const whole = JSON.parse(text).parts;
  const standIns = whole.filter((row) => row.state === PARTS_ROWS_STATE);
  const shipped = JSON.parse(leanPartsText(text));
  assert.deepEqual(Object.keys(shipped), ['parts']);
  // RESTATED Dec 11, 2026, 6:26 PM MT by FAMILY (order 278; the lead's order D516): the last stand-in row, unbuilt-code-bead, is closed, so the stand-ins may be none (was: more than 0).
  assert.ok(standIns.length < whole.length, `${standIns.length} of ${whole.length} rows are stand-ins`);
  assert.equal(shipped.parts.length, standIns.length);
  shipped.parts.forEach((row, at) => {
    assert.deepEqual(Object.keys(row), PARTS_SHIPPED);
    for (const key of PARTS_SHIPPED) assert.equal(row[key], standIns[at][key]);
  });
  // What the reader makes of the rows is the same from the file whole and from what is shipped.
  assert.deepEqual(shipped.parts.filter((row) => row.state === PARTS_ROWS_STATE).map((row) => row.name), standIns.map((row) => row.name));
  assert.deepEqual(JSON.parse(leanPartsText('{"parts":[{"name":"a","state":"built","says":"x"},{"name":"b","state":"stand-in","says":"y"},{"name":"c","state":"fallback"}]}')), { parts: [{ name: 'b', state: 'stand-in' }] });
  // The words stay in the repo: none of them is in what is shipped.
  const lean = leanPartsText(text);
  // A row not made holds no stamp (it has no file); a made row holds one, and it is not shipped.
  for (const row of whole) {
    if (row.state === 'not-made') assert.equal(row.sha256, null, `${row.name}: a row not made holds a stamp`);
    else assert.ok(/^[0-9a-f]{64}$/.test(row.sha256) && !lean.includes(row.sha256), `${row.name}: its stamp is shipped, or it holds none`);
  }
  assert.ok(lean.length < text.length / 10, `${lean.length} of ${text.length} characters are shipped`);
  assert.throws(() => leanPartsText('{"rows":[]}'), /holds no list/);
});

test('lean: the product reads parts/PARTS.json in one place, for the fields that are shipped and no other', () => {
  // A new reader of the rows, or a new field read, fails here by name: its field is added to PARTS_SHIPPED.
  const readers = sourceFiles().filter((file) => /['"][^'"`\n]*PARTS\.json['"]/.test(readFileSync(file, 'utf8'))).map((file) => relative(ROOT, file).replace(/\\/g, '/'));
  assert.deepEqual(readers, ['src/capture/drawn.ts']);
  const source = readFileSync(`${ROOT}/src/capture/drawn.ts`, 'utf8');
  const name = /^import (\w+) from '\.\.\/\.\.\/parts\/PARTS\.json';$/m.exec(source)?.[1];
  assert.ok(name, 'src/capture/drawn.ts imports parts/PARTS.json by a name');
  const reads = [];
  const walk = (node, parent, key) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { for (const one of node) walk(one, parent, key); return; }
    if (node.type === 'Identifier' && node.name === name) {
      const notARead = (parent.type === 'MemberExpression' && key === 'property' && !parent.computed) || ((parent.type === 'Property' || parent.type === 'TSPropertySignature') && key === 'key' && !parent.computed) || parent.type === 'ImportDefaultSpecifier';
      if (!notARead) reads.push(parent);
    }
    for (const each of Object.keys(node)) if (each !== 'type') walk(node[each], node, each);
  };
  walk(parseAst(source, { lang: 'ts' }), { type: 'Program' }, 'body');
  assert.equal(reads.length, 1, `the rows are read ${reads.length} times in src/capture/drawn.ts`);
  assert.equal(reads[0].type, 'TSAsExpression', 'the one read says what it reads of a row');
  const said = source.slice(reads[0].typeAnnotation.start, reads[0].typeAnnotation.end);
  const row = /^\{ parts: \{ ([^}]*) \}\[\] \}$/.exec(said);
  assert.ok(row, `the read's type is a list of rows (${said})`);
  const fields = row[1].split(';').map((one) => one.trim().split(':')[0].trim()).filter((one) => one !== '');
  assert.ok(fields.length > 0);
  for (const field of fields) assert.ok(PARTS_SHIPPED.includes(field), `the product reads \`${field}\` of a row, which is not shipped`);
  // The rows shipped are those of one state: the one read keeps the rows of that state and no other, there and then.
  const line = source.split('\n').find((one) => one.includes(`(${name} as `));
  assert.ok(line.includes(`.parts.filter((part) => part.state === '${PARTS_ROWS_STATE}');`), `the one read keeps the rows whose state is ${PARTS_ROWS_STATE} and no other (${line.trim()})`);
});

// THE SPACES BESIDE MARKS (the lead's ruling of Dec 6, 2026, 10:37 PM MT): the second step of the product's build,
// `leanPieces(..., { marks: true })`. The tests above hold the first step as it was.
const tight = (text, searched = []) => leanPieces([text], searched, { marks: true })[0];

test('lean marks: the spaces beside a mark go, one stays between two words and between two signs', () => {
  assert.equal(tight('\n  void main() {\n    gl_FragColor = vec4( a + b , 1.0 ) ;\n    if (x < 1.0 && y >= 2.0) { z = c ? d : e; }\n  }\n'), '\nvoid main(){\ngl_FragColor=vec4(a+b,1.0);\nif(x<1.0&&y>=2.0){z=c?d:e;}\n}\n');
  // Two words keep one space, the first of theirs; a tab counts as a space.
  assert.equal(tight('\n  uniform   highp\tfloat  uTime;\n  return  x;\n  else  y = 1.0;\n'), '\nuniform highp\tfloat uTime;\nreturn x;\nelse y=1.0;\n');
  // Two signs keep one space: joined they would be another mark (`--`, `++`, `=-`) or open a note (`//`, `/*`).
  assert.equal(tight('\n  float a = b - -c + +d;\n  a = -b;\n  a = b * -c;\n  a = b / /* n */ c;\n  a -= - b;\n'), '\nfloat a=b- -c+ +d;\na= -b;\na=b* -c;\na=b/c;\na-= -b;\n');
  assert.equal(tight('\n  x = a - - b;\n  y = i++ + j;\n'), '\nx=a- -b;\ny=i++ +j;\n');
});

test('lean marks: a line of the preprocessor is never touched, nor the row after a ${...} inside one; the spaces beside a ${...} stay', () => {
  assert.equal(tight('\n  #define A (b + c)\n  #define F(x) ( x * 2.0 )\n  #if defined( USE_X ) && ( Y > 1 )\n  float a = F( 1.0 );\n  #endif\n'), '\n#define A (b + c)\n#define F(x) ( x * 2.0 )\n#if defined( USE_X ) && ( Y > 1 )\nfloat a=F(1.0);\n#endif\n');
  assert.deepEqual(leanPieces(['\n  #define ', ' NAME (x + 1.0)\n  float a = ', ' + 1.0 ;\n'], [], { marks: true }), ['\n#define ', ' NAME (x + 1.0)\nfloat a= ', ' +1.0;\n']);
  assert.deepEqual(leanPieces(['\n  #define ', '', ' NAME (x)\n  float a ;\n'], [], { marks: true }), ['\n#define ', '', ' NAME (x)\nfloat a;\n']);
  assert.deepEqual(leanPieces(['\n  float ', ' = 1.0;\n  vec3 ', ' ;\n'], [], { marks: true }), ['\nfloat ', ' =1.0;\nvec3 ', ' ;\n']);
});

test('lean marks: a held line stays as written, a searched word is never taken apart, and the text is at rest after one pass', () => {
  assert.equal(tight('\n  float a = 1.0; // a note\n  vec3 b = vec3( 1.0 );\n', ['a = 1.0']), '\n  float a = 1.0; // a note\nvec3 b=vec3(1.0);\n');
  assert.equal(tight('\n  see https://api.weather.gov/points/39.7, -105.0\n  #define LONG(a) \\\\\n     (a + 1.0)\n  float c = 1.0 ;\n'), '\n  see https://api.weather.gov/points/39.7, -105.0\n  #define LONG(a) \\\\\n     (a + 1.0)\nfloat c=1.0;\n');
  const text = '\n  // a\n  float a = 1.0 - -b; // b\n\n  /* c\n d */\n  #define E ( 1 )\n  vec2 f = vec2( a , b ) ;\n\n';
  assert.equal(tight(tight(text)), tight(text));
});

test('lean marks: in this repo the second step takes out spaces and tabs alone, no `#` line changes, and the text passes the strict check', () => {
  const files = sourceFiles().map((file) => ({ path: relative(ROOT, file), source: readFileSync(file, 'utf8') }));
  const searched = searchedIn(files);
  let changed = 0;
  let saved = 0;
  for (const file of files) {
    const lang = file.path.endsWith('.tsx') ? 'tsx' : 'ts';
    // A file the first step leaves as written may still lose spaces to the second.
    const first = leanSource(file.source, lang, searched.words) ?? { code: file.source };
    const out = leanSource(file.source, lang, searched.words, { marks: true });
    if (!out) { assert.equal(first.code, file.source, file.path); continue; }
    // The same text once every space and tab is out of both: nothing but spaces and tabs went.
    assert.equal(out.code.replace(/[ \t]/g, ''), first.code.replace(/[ \t]/g, ''), file.path);
    // Every line of the preprocessor stands as the first step left it.
    const hashes = (code) => code.split('\n').filter((line) => /^[ \t]*#(define|if|ifdef|ifndef|elif|else|endif|include|undef|extension|version|pragma)\b/.test(line));
    assert.deepEqual(hashes(out.code), hashes(first.code), file.path);
    // No two signs were joined: the marks of two characters are as many as before.
    const joined = (code) => (code.match(/\+\+|--|\/\/|\/\*|\*\/|&&|\|\||[=!<>+\-*/%&|^]=|<<|>>/g) ?? []).length;
    assert.equal(joined(out.code), joined(first.code), file.path);
    for (const word of searched.words) assert.equal(out.code.split(word).length, first.code.split(word).length, `${file.path}: ${JSON.stringify(word)}`);
    const key = (found) => JSON.stringify([found.fails, found.warns, found.shaders.map((shader) => [shader.textures, shader.interpolations])].map((one) => JSON.stringify(one).replace(/:\d+/g, ':L')));
    assert.equal(key(scanSource(file.path, out.code)), key(scanSource(file.path, file.source)), file.path);
    assert.equal(leanSource(out.code, lang, searched.words, { marks: true }), null, `${file.path} is at rest after one pass`);
    if (out.code !== first.code) changed += 1;
    saved += first.code.length - out.code.length;
  }
  assert.ok(changed >= 10 && saved > 10000, `${changed} files, ${saved} characters`);
});
