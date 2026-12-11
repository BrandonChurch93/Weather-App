// Fault 262 (the lead's ruling of Dec 9, 2026, 8:34 PM MT): the lean step's second pass (`marks`, the spaces beside
// marks) took out the spaces between a `${...}` and what stands beside it, against its own rule ("the spaces next
// to a `${...}` stay"). The cause: the parser hands each piece of a template WITH the marks that open and close
// it (the backtick, `}` and `${`), and the pass read `}` as a mark of the shader that joins with nothing. So
// `${T} name` was shipped `${T}name`: no fault while T is empty or ends with a line end, a broken shader the day
// it is a word.
//
// Here: the step as a file passes through it (`leanSource`, the parser's pieces), not `leanPieces` handed pieces by
// a test, since the fault lay between the two.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { ROOT } from '../tools/lib/facts.mjs';
import { sourceFiles } from '../tools/lib/strict.mjs';
import { leanPieces, leanSource, searchedIn, shaderKind } from '../tools/lib/lean.mjs';

const tight = (source) => leanSource(source, 'ts', [], { marks: true })?.code ?? source;
/** What the shader's text is at run time: the template of `source` with each `${NAME}` given its value. */
const filled = (source, values) => source.slice(source.indexOf('`') + 1, source.lastIndexOf('`')).replace(/\$\{(\w+)\}/g, (_, name) => values[name]);

test('a `${v} word` keeps its space, so a value that is a word and has no line end is not joined to the next word', () => {
  const source = 'export const S = `\n  uniform float uTime;\n  ${T} name = vec3(1.0);\n  void main(){ gl_FragColor = vec4(name, 1.0); }\n`;\n';
  const out = tight(source);
  assert.ok(out.includes('${T} name=vec3(1.0);'), out);
  assert.ok(!out.includes('${T}name'), out);
  assert.match(filled(out, { T: 'vec3' }), /\nvec3 name=vec3\(1\.0\);\n/);
});

test('a `word ${v}` keeps its space, and so does a sign beside a `${...}`: what the value begins or ends with is not known here', () => {
  const source = 'export const S = `\n  uniform float uTime;\n  float a = uTime - ${X};\n  float b = ${Y} - uTime;\n  return ${Z} ;\n  void main(){ gl_FragColor = vec4(a, b, 0.0, 1.0); }\n`;\n';
  const out = tight(source);
  // `uTime - ${X}` with X = `-1.0` joined would read `--`; `${Y} - uTime` with Y = `uTime-` the same.
  assert.ok(out.includes('float a=uTime- ${X};'), out);
  assert.ok(out.includes('float b= ${Y} -uTime;'), out);
  assert.ok(out.includes('return ${Z} ;'), out);
  assert.match(filled(out, { X: '-1.0', Y: 'uTime -', Z: 'a' }), /float a=uTime- -1\.0;\nfloat b= uTime - -uTime;\nreturn a ;/);
});

test('the spaces beside the marks that open and close the literal stay too: a part may be joined to another at run time', () => {
  const source = 'export const PART = ` float x = 1.0 ;  `;\n';
  assert.equal(tight(source), 'export const PART = ` float x=1.0;  `;\n');
});

test('a literal whose first line is a line of the preprocessor that runs into a `${...}`: the rest of that line is left as written', () => {
  // `#define A ${N} (x)` is not `#define A ${N}(x)`: with N empty the second is a macro of one argument.
  const source = 'export const S = `#define A ${N} (x + 1.0)\n  uniform float uTime;\n  void main(){ gl_FragColor = vec4( A ); }\n`;\n';
  const out = tight(source);
  assert.ok(out.includes('`#define A ${N} (x + 1.0)\n'), out);
  assert.ok(out.includes('gl_FragColor=vec4(A);'), out);
});

test('what the step is handed is the template\'s own text: no piece opens with the backtick or `}`, none ends with `${` or the backtick', () => {
  // The same pieces a test hands `leanPieces` by hand: the two are one reading from here.
  const source = 'export const S = `\n  uniform float uTime;\n  ${T} name ;\n  void main(){ gl_FragColor = vec4(1.0); }\n`;\n';
  const byHand = leanPieces(['\n  uniform float uTime;\n  ', ' name ;\n  void main(){ gl_FragColor = vec4(1.0); }\n'], [], { marks: true });
  assert.equal(tight(source), `export const S = \`${byHand[0]}\${T}${byHand[1]}\`;\n`);
});

test('in this repo no word is joined to a `${...}` on either side, in any template of shader text', () => {
  const files = sourceFiles().map((file) => ({ path: relative(ROOT, file).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }));
  const searched = searchedIn(files);
  const walk = (node, visit) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { for (const one of node) walk(one, visit); return; }
    if (typeof node.type === 'string') visit(node);
    for (const key of Object.keys(node)) if (key !== 'type') walk(node[key], visit);
  };
  let templates = 0; let sides = 0; const joined = [];
  for (const file of files) {
    if (!file.source.includes('`')) continue;
    const lang = file.path.endsWith('.tsx') ? 'tsx' : 'ts';
    const out = leanSource(file.source, lang, searched.words, { marks: true });
    const code = out ? out.code : file.source;
    // The same templates, in order, before and after: the step changes no `${...}` and makes no template.
    const of = (text) => { const found = []; walk(parseAst(text, { lang }), (node) => { if (node.type === 'TemplateLiteral') found.push(node.quasis.map((quasi) => text.slice(quasi.start, quasi.end))); }); return found; };
    const before = of(file.source); const after = of(code);
    assert.equal(after.length, before.length, file.path);
    before.forEach((pieces, t) => {
      if (shaderKind(pieces.join('_I_')) === null) return;
      templates += 1;
      pieces.forEach((piece, i) => {
        const lean = after[t][i];
        const line = file.source.slice(0, file.source.indexOf(piece)).split('\n').length;
        if (i < pieces.length - 1 && /[A-Za-z0-9_.][ \t]+\$\{$/.test(piece)) { sides += 1; if (!/[ \t]\$\{$/.test(lean)) joined.push(`${file.path}:${line}: ${JSON.stringify(lean.slice(-24))}`); }
        if (i > 0 && /^\}[ \t]+[A-Za-z0-9_.]/.test(piece)) { sides += 1; if (!/^\}[ \t]/.test(lean)) joined.push(`${file.path}:${line}: ${JSON.stringify(lean.slice(0, 24))}`); }
      });
    });
  }
  assert.ok(templates >= 100 && sides >= 30, `${templates} templates of shader text, ${sides} sides where a word and a \${...} are parted by spaces alone`);
  assert.deepEqual(joined, [], `${joined.length} of ${sides} sides joined`);
});
