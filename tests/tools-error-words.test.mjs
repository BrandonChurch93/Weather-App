// The errors' words shipped as codes (tools/lib/error-words.mjs; D538 (3), row E): what the step changes, what it
// never touches, and that a code is found again in the tree it was made in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseAst } from 'rolldown/parseAst';
import { CODE_LEAST, codedSource, errorRows, errorsIn, lettersOf, shippedFor } from '../tools/lib/error-words.mjs';
import { ROOT } from '../tools/lib/facts.mjs';
import { sourceFiles } from '../tools/lib/strict.mjs';

const SOURCE = [
  'export function a(n: number, name: string) {',
  "  if (n < 0) throw new Error('A frame number is a whole number from 0.');",
  '  if (n > 9) throw new Error(`the row ${name} has ${n as number} masses, the most is 9`);',
  "  if (n === 5) throw new ShapeError('PLACES', 'no columns');",
  '  if (n === 6) throw new Error(name);',
  "  if (n === 7) throw new Error('with a cause', { cause: name });",
  "  if (n === 8) throw new TypeError('not the app\\'s plain error');",
  "  return 'new Error(\\'words in a text are not an error\\')';",
  '}',
].join('\n');

test('error words: the one text of new Error( is read, with its values in order; no other error and no other text', () => {
  const found = errorsIn(SOURCE, 'src/x.ts');
  assert.deepEqual(found.map((one) => one.words), ["'A frame number is a whole number from 0.'", '`the row ${name} has ${n as number} masses, the most is 9`']);
  assert.deepEqual(found.map((one) => one.values), [[], ['name', 'n as number']]);
  assert.deepEqual(found.map((one) => one.line), [2, 3]);
});

test('error words: the product ships the code, then the values; the rest of the file is as written and still parses', () => {
  const rows = errorRows([{ path: 'src/x.ts', source: SOURCE }]);
  const codes = new Map(rows.map((row) => [row.letters, row.code]));
  const coded = codedSource(SOURCE, 'src/x.ts', codes);
  assert.equal(coded.errors, 2);
  assert.ok(coded.code.includes(`throw new Error('${rows[0].code}');`));
  assert.ok(coded.code.includes(`throw new Error(\`${rows[1].code} \${name} \${n as number}\`);`));
  assert.ok(!coded.code.includes('whole number') && !coded.code.includes('masses'));
  for (const kept of ["new ShapeError('PLACES', 'no columns')", 'new Error(name)', "new Error('with a cause', { cause: name })", "new TypeError('not the app\\'s plain error')", "'new Error(\\'words in a text are not an error\\')'"]) assert.ok(coded.code.includes(kept), kept);
  assert.equal(coded.saved, SOURCE.length - coded.code.length);
  parseAst(coded.code, { lang: 'ts' });
  assert.equal(codedSource("export const a = 1;\nthrow new ShapeError('A', 'b');\n", 'src/y.ts', codes), null);
  // An error the tree's list does not hold (another step changed its words first) is left as written.
  assert.equal(codedSource(SOURCE, 'src/other.ts', codes), null);
});

test('error words: a code is E and the first letters of the path and the words, as many as make it the only one', () => {
  const twins = [{ path: 'src/a.ts', source: "throw new Error('one');\nthrow new Error('one');\nthrow new Error('two');\n" }, { path: 'src/b.ts', source: "throw new Error('one');\n" }];
  const rows = errorRows(twins);
  assert.equal(rows.length, 4);
  // The same words in the same file are one error with one code; the same words in another file are another.
  assert.equal(rows[0].code, rows[1].code);
  assert.notEqual(rows[0].code, rows[3].code);
  for (const row of rows) {
    assert.match(row.code, /^E[0-9a-f]{3,}$/);
    assert.ok(row.code.length - 1 >= CODE_LEAST);
    assert.ok(lettersOf(row.path, row.words).startsWith(row.code.slice(1)));
    assert.ok(rows.every((other) => other.letters === row.letters || !other.letters.startsWith(row.code.slice(1))));
  }
  assert.equal(shippedFor({ code: 'E3fa', values: [] }), "'E3fa'");
  assert.equal(shippedFor({ code: 'E3fa', values: ['a.b', 'c(1)'] }), '`E3fa ${a.b} ${c(1)}`');
});

test('error words: every error of this tree has a code of its own and each file still parses with its codes', () => {
  const files = sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }));
  const rows = errorRows(files);
  assert.ok(rows.length > 50, `${rows.length} errors read`);
  const codes = new Map(rows.map((row) => [row.letters, row.code]));
  const byCode = new Map();
  for (const row of rows) byCode.set(row.code, (byCode.get(row.code) ?? new Set()).add(row.letters));
  for (const [code, letters] of byCode) assert.equal(letters.size, 1, `${code} names ${letters.size} errors`);
  for (const file of files) {
    if (!/\.tsx?$/.test(file.path)) continue;
    const coded = codedSource(file.source, file.path, codes);
    if (coded) parseAst(coded.code, { lang: file.path.endsWith('.tsx') ? 'tsx' : 'ts' });
  }
});

test('error words: the tool finds a code\'s words again, and says so when the tree has none', () => {
  const files = sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }));
  const row = errorRows(files).find((one) => one.path === 'src/core/time.ts');
  const out = execFileSync(process.execPath, ['tools/error-words.mjs', row.code], { cwd: ROOT, encoding: 'utf8' });
  assert.ok(out.includes(`${row.code}  ${row.path}:${row.line}  ${row.words}`), out);
  let code = 0;
  let said = '';
  try { execFileSync(process.execPath, ['tools/error-words.mjs', 'E0000000000'], { cwd: ROOT, encoding: 'utf8' }); } catch (error) { code = error.status; said = String(error.stdout); }
  assert.equal(code, 1);
  assert.ok(said.includes('no error of this tree'));
});
