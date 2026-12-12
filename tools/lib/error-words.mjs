// The words of the app's own errors, shipped as a short code (the lead's order of Dec 11, 2026, 5:35 PM MT, D538 (3),
// row E of the bytes: "thrown errors keep a short code").
//
// WHAT IS CHANGED, in the product's build alone: `new Error('words')` and `` new Error(`words ${a} more ${b}`) `` in a
// file of src/, where the one argument is a text as written. The product ships `new Error('E3fa')` and
// `` new Error(`E3fa ${a} ${b}`) ``: the code, then each value the words held, in the words' own order, a space
// between. The tests and a dev page run the source and read the words whole.
//
// WHAT IS NEVER TOUCHED: an error of the app's own classes (ShapeError, AuthoredError, ConfigError, NoWebGL2Error:
// their makers join the words themselves and a reader may ask for their fields); an Error made from a name, a
// call or a sum; any text that is not the one argument of `new Error(`.
//
// THE CODE: `E` and the first letters of the sha256 of the file's path in the repo, a line end, and the argument as
// written (quotes and all); three letters, or as many more as it takes to be the only one in the tree. It does not
// change when the line moves. A code is found again by `npm run error-words -- E3fa` (tools/error-words.mjs), which
// names the file, the line and the words of every error whose letters begin so, in the tree it is run in.
//
// A VISITOR READS THE CODE where the app shows an error's own words: the note of a page that cannot start
// (src/app/main.tsx). "This browser cannot draw the picture." is not an error's words and stands as written.
import { createHash } from 'node:crypto';
import { parseAst } from 'rolldown/parseAst';

export const CODE_LEAST = 3;
const QUOTES = '\'"`';

const walkAll = (node, visit) => {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const one of node) walkAll(one, visit);
    return;
  }
  if (typeof node.type === 'string') visit(node);
  for (const key of Object.keys(node)) if (key !== 'type') walkAll(node[key], visit);
};

export const langOf = (path) => (path.endsWith('.tsx') ? 'tsx' : 'ts');
export const lettersOf = (path, words) => createHash('sha256').update(`${path}\n${words}`).digest('hex');

/** Every `new Error(<a text as written>)` of a source: where its argument stands, its words and its values. */
export function errorsIn(source, path) {
  const found = [];
  walkAll(parseAst(source, { lang: langOf(path) }), (node) => {
    if (node.type !== 'NewExpression' || node.callee?.type !== 'Identifier' || node.callee.name !== 'Error' || node.arguments.length !== 1) return;
    const arg = node.arguments[0];
    const text = arg.type === 'Literal' && typeof arg.value === 'string';
    if (!text && arg.type !== 'TemplateLiteral') return;
    const words = source.slice(arg.start, arg.end);
    // The parser's places are read as places in the text: an argument that does not open and close on one quote is
    // a place read wrong, and the build stops rather than cut a file at a wrong place.
    if (!QUOTES.includes(words[0]) || words.at(-1) !== words[0]) throw new Error(`${path}: the argument of new Error( at ${arg.start} is not read as a text as written: ${words.slice(0, 40)}`);
    const values = text ? [] : arg.expressions.map((one) => source.slice(one.start, one.end));
    found.push({ start: arg.start, end: arg.end, line: source.slice(0, arg.start).split('\n').length, words, values, letters: lettersOf(path, words) });
  });
  return found.sort((a, b) => a.start - b.start);
}

/** The rows of a tree: `files` as `{ path, source }`, path from the repo's root. Each row has its `code`. */
export function errorRows(files) {
  const rows = [];
  for (const file of files) {
    if (!/\.tsx?$/.test(file.path)) continue;
    for (const one of errorsIn(file.source, file.path)) rows.push({ path: file.path, ...one });
  }
  const all = [...new Set(rows.map((row) => row.letters))];
  for (const row of rows) {
    let n = CODE_LEAST;
    while (n < row.letters.length && all.some((other) => other !== row.letters && other.startsWith(row.letters.slice(0, n)))) n += 1;
    row.code = `E${row.letters.slice(0, n)}`;
  }
  return rows;
}

/** What the product ships for one error: the code, then its values. */
export const shippedFor = (row) => (row.values.length === 0 ? `'${row.code}'` : `\`${row.code} ${row.values.map((value) => `\${${value}}`).join(' ')}\``);

/** A source with its errors' words as codes; null where it has none. `codes` is letters to code, of the whole tree. */
export function codedSource(source, path, codes) {
  const errors = errorsIn(source, path).filter((one) => codes.has(one.letters));
  if (errors.length === 0) return null;
  let out = '';
  let at = 0;
  let saved = 0;
  for (const one of errors) {
    const shipped = shippedFor({ ...one, code: codes.get(one.letters) });
    out += source.slice(at, one.start) + shipped;
    at = one.end;
    saved += one.words.length - shipped.length;
  }
  return { code: out + source.slice(at), errors: errors.length, saved };
}

/** The build's step. `files` as for `errorRows`; `root` the repo's folder. */
export function errorWords(root, files) {
  const rows = errorRows(files);
  const codes = new Map(rows.map((row) => [row.letters, row.code]));
  const under = `${root.replace(/\\/g, '/')}/`;
  const totals = { files: 0, errors: 0, saved: 0, rows: rows.length };
  return {
    name: 'error-words',
    enforce: 'pre',
    apply: 'build',
    totals,
    transform(code, id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      if (!path.startsWith(`${under}src/`) || !/\.tsx?$/.test(path) || /\.(test|d)\.tsx?$/.test(path)) return null;
      const coded = codedSource(code, path.slice(under.length), codes);
      if (!coded) return null;
      totals.files += 1;
      totals.errors += coded.errors;
      totals.saved += coded.saved;
      return { code: coded.code, map: null };
    },
  };
}
