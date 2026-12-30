// The shaders' own names, shipped short (the lead's order of Dec 11, 2026, 5:35 PM MT, D538 (3), row F of the bytes).
//
// WHAT IS CHANGED, in the product's build alone: a name that is written ONLY in shader text, and declared there
// (`float name`, `vec3 name(`, `varying vec2 name`), is written as two letters wherever it stands in shader text.
// One name, one short name, in every text of the tree: a varying is the same word in its two shaders, a function
// the same in every text that calls it.
//
// WHAT IS SHADER TEXT HERE: the text of a template literal of a file under src/ that tools/lib/lean.mjs reads as
// shader text (`shaderKind`), between its `${...}`. Nothing else: a string in quotes is the program's, whatever
// it holds, and so is a template literal with no mark of a shader.
//
// A NAME IS NEVER CHANGED where any of these is so (each is a way the name could reach a reader this step cannot see):
// - it is written anywhere else in src/: in the program's own code, in a string in quotes, in a note, in a template
//   literal that is not shader text. So every uniform and attribute the program sets by its name stays, and every
//   name a text is put together from at run time;
// - it is written anywhere in three's own source (node_modules/three/src): the names three declares for a
//   material, the names of its chunks, GLSL's own words as three's shaders use them;
// - it is declared `uniform` or `attribute`, or `in` at a statement of its own: a name the card is asked for;
// - it stands on a line of the preprocessor anywhere (`#define`, `#ifdef`, `#include`);
// - it stands after a dot anywhere (a field, a swizzle);
// - it touches a `${...}` anywhere, or begins or ends as a word that does (`${name}Fade`: what the hole holds is not
//   known here, so no name that ends `Fade` is changed);
// - it is in a word or a pattern a file searches a text for (`searchedIn` of tools/lib/lean.mjs);
// - it is one or two letters long, or begins `gl_`, or is a word GLSL keeps;
// - it is a guard's name (`safePow`, `safeAtan`, ...): strict's reading of the built text (`scanBuilt` of
//   tools/lib/strict.mjs) knows the one place a bare call belongs by that name.
// The short names are two letters that are no word of any shader text, of the program's code or of three's source.
//
// THE PROOFS are not here: a name changed wrongly fails a link (tools/compile.mjs reads every program of 16 pages)
// or draws another picture (tests/build-lean.mjs draws both builds). tools/compile.mjs counts a piece of src/ as
// reached by putting both the piece and the driver's text through `renameWords` with this tree's names.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { searchedIn, shaderKind } from './lean.mjs';

const TYPES = 'float|int|uint|bool|void|[ibu]?vec[234]|mat[234](?:x[234])?|sampler2D|samplerCube|sampler3D|sampler2DArray|sampler2DShadow';
/** A guard function's name, as tools/lib/strict.mjs reads it (`withoutGuards`). */
const GUARD = /^safe[A-Z]/;
const PRECISION = '(?:(?:lowp|mediump|highp)\\s+)?';
const DECLARED = new RegExp(`\\b(?:${TYPES})\\s+([A-Za-z_]\\w*)`, 'g');
const ASKED = [
  new RegExp(`\\b(?:uniform|attribute)\\s+${PRECISION}(?:${TYPES})\\s+([A-Za-z_]\\w*)`, 'g'),
  new RegExp(`\\bin\\s+${PRECISION}(?:${TYPES})\\s+([A-Za-z_]\\w*)\\s*;`, 'g'),
];
/** Two-letter words GLSL keeps for itself. */
const KEPT_SHORT = new Set(['if', 'do', 'in']);
const FIRST = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SECOND = `${FIRST}0123456789`;

const walkAll = (node, visit) => {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const one of node) walkAll(one, visit);
    return;
  }
  if (typeof node.type === 'string') visit(node);
  for (const key of Object.keys(node)) if (key !== 'type') walkAll(node[key], visit);
};
const langOf = (path) => (path.endsWith('.tsx') ? 'tsx' : 'ts');

/**
 * The words of a text, each `{ word, start, end, dot }`: a letter or `_`, then letters, digits and `_`. What follows a
 * backslash is an escape and no word's start (`\nfloat` is the word `float`); a number takes the letters that touch
 * it (`1e5`, `1.0f`, `0x1F`). `dot`: a dot stands right before the word. Written to run in a page too: it reads
 * nothing but its argument.
 */
export function wordsOf(text) {
  const out = [];
  const n = text.length;
  const letter = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_';
  const digit = (c) => c >= '0' && c <= '9';
  let i = 0;
  while (i < n) {
    const c = text[i];
    if (c === '\\') { i += 2; continue; }
    if (digit(c)) {
      i += 1;
      while (i < n && (letter(text[i]) || digit(text[i]) || text[i] === '.')) i += 1;
      continue;
    }
    if (letter(c)) {
      let j = i + 1;
      while (j < n && (letter(text[j]) || digit(text[j]))) j += 1;
      out.push({ word: text.slice(i, j), start: i, end: j, dot: i > 0 && text[i - 1] === '.' });
      i = j;
      continue;
    }
    i += 1;
  }
  return out;
}

/** A text with each word that `names` holds written as its short name. `names`: an object, word to short name. */
export function renameWords(text, names, words = wordsOf) {
  let out = '';
  let at = 0;
  for (const one of words(text)) {
    const to = Object.prototype.hasOwnProperty.call(names, one.word) ? names[one.word] : null;
    if (to === null) continue;
    out += text.slice(at, one.start) + to;
    at = one.end;
  }
  return at === 0 ? text : out + text.slice(at);
}

/** The pieces of shader text of one source: `{ start, end, before, after }`, the last two whether a `${...}` touches. */
export function shaderPiecesOf(source, lang) {
  const found = [];
  walkAll(parseAst(source, { lang }), (node) => {
    if (node.type !== 'TemplateLiteral') return;
    if (shaderKind(node.quasis.map((quasi) => source.slice(quasi.start, quasi.end)).join('_I_')) === null) return;
    const marked = source[node.quasis[0].start] === '`';
    node.quasis.forEach((quasi, index) => {
      const last = index === node.quasis.length - 1;
      found.push({ start: quasi.start + (marked ? 1 : 0), end: quasi.end - (marked ? (last ? 1 : 2) : 0), before: index > 0, after: !last });
    });
  });
  return found.sort((a, b) => a.start - b.start);
}

/** Every word of three's own source. */
export function threeWords(root) {
  const words = new Set();
  const walk = (folder) => {
    for (const name of readdirSync(folder).sort()) {
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.js')) for (const one of wordsOf(readFileSync(full, 'utf8'))) words.add(one.word);
    }
  };
  walk(join(root, 'node_modules/three/src'));
  return words;
}

/**
 * The names of a tree. `files`: `{ path, source }` of every file of src/ that can hold shader text (tests left out).
 * `three`: every word of three's source. Gives `names` (an object, word to short name, in the order given),
 * `rows` (`{ word, to, times }`) and `kept`, how many declared names stay by each rule.
 */
export function shaderNames(files, three, pin = null) {
  const program = new Set(); // every word written outside shader text
  const texts = [];
  for (const file of files) {
    if (!/\.tsx?$/.test(file.path)) {
      for (const one of wordsOf(file.source)) program.add(one.word);
      continue;
    }
    let at = 0;
    for (const piece of shaderPiecesOf(file.source, langOf(file.path))) {
      if (piece.start < at) continue;
      for (const one of wordsOf(file.source.slice(at, piece.start))) program.add(one.word);
      texts.push({ text: file.source.slice(piece.start, piece.end), before: piece.before, after: piece.after });
      at = piece.end;
    }
    for (const one of wordsOf(file.source.slice(at))) program.add(one.word);
  }
  const searched = searchedIn(files.filter((file) => /\.tsx?$/.test(file.path)));
  const searchedText = [...searched.words, ...searched.patterns.map(String)].join('\n');
  const times = new Map();
  const declared = new Set();
  const held = new Map(); // a word to the first rule that keeps it
  const hold = (word, why) => { if (!held.has(word)) held.set(word, why); };
  const starts = new Set(); // the words that end at a `${...}`: a name may begin so
  const ends = new Set(); // the words that begin at a `${...}`: a name may end so
  for (const { text, before, after } of texts) {
    for (const found of text.matchAll(DECLARED)) declared.add(found[1]);
    for (const asked of ASKED) for (const found of text.matchAll(asked)) hold(found[1], 'asked of the card');
    for (const line of text.split(/\n|\\n/)) if (/^\s*#/.test(line)) for (const one of wordsOf(line)) hold(one.word, 'on a line of the preprocessor');
    for (const one of wordsOf(text)) {
      times.set(one.word, (times.get(one.word) ?? 0) + 1);
      if (one.dot) hold(one.word, 'after a dot');
      if (one.start === 0 && before) { hold(one.word, 'beside a ${...}'); ends.add(one.word); }
      if (one.end === text.length && after) { hold(one.word, 'beside a ${...}'); starts.add(one.word); }
    }
  }
  const kept = {};
  const rows = [];
  for (const word of declared) {
    const why = word.length <= 2 ? 'one or two letters'
      : word.startsWith('gl_') ? 'GLSL\'s own'
        : GUARD.test(word) ? 'a guard\'s name'
        : program.has(word) ? 'written outside shader text'
          : three.has(word) ? 'written in three\'s source'
            : held.get(word)
              ?? (searchedText.includes(word) ? 'searched for'
                : [...starts].some((part) => word.startsWith(part)) || [...ends].some((part) => word.endsWith(part)) ? 'begins or ends as a word beside a ${...}'
                  : null);
    if (why) kept[why] = (kept[why] ?? 0) + 1;
    else rows.push({ word, times: times.get(word) ?? 0 });
  }
  // The most letters saved first, then by the word: the same tree gives the same names.
  rows.sort((a, b) => (b.times * (b.word.length - 2)) - (a.times * (a.word.length - 2)) || (a.word < b.word ? -1 : 1));
  const free = [];
  for (const a of FIRST) {
    for (const b of SECOND) {
      const short = a + b;
      if (!times.has(short) && !program.has(short) && !three.has(short) && !KEPT_SHORT.has(short)) free.push(short);
    }
  }
  // Kept names first (`pin`, word to short name, the names a past build shipped; tools/lib/shader-names-pin.json):
  // a name still changed takes its two letters again where they are still free, so a shader whose own text did not
  // change ships the same text as before and a visitor's browser finds its compiled program again. Then every other
  // name, in the order above, takes the next free two letters that no kept name holds.
  const taken = new Set();
  if (pin) {
    const open = new Set(free);
    for (const row of rows) {
      const to = Object.prototype.hasOwnProperty.call(pin, row.word) ? pin[row.word] : null;
      if (to !== null && open.has(to) && !taken.has(to)) { row.to = to; taken.add(to); }
    }
  }
  const left = free.filter((short) => !taken.has(short));
  let next = 0;
  const named = [];
  for (const row of rows) {
    if (!row.to) {
      if (next >= left.length) continue;
      row.to = left[next];
      next += 1;
    }
    named.push(row);
  }
  const names = {};
  for (const row of named) names[row.word] = row.to;
  return { names, rows: named, kept, texts: texts.length };
}

/** The names a past build shipped (tools/lib/shader-names-pin.json, word to short name); null where there is none. */
export function pinnedNames(root) {
  try {
    return JSON.parse(readFileSync(join(root, 'tools/lib/shader-names-pin.json'), 'utf8'));
  } catch {
    return null;
  }
}

/** A source with its shader text's names short; null where it holds none of them. */
export function namedSource(source, lang, names) {
  let out = '';
  let at = 0;
  let changed = 0;
  let saved = 0;
  for (const piece of shaderPiecesOf(source, lang)) {
    if (piece.start < at) continue;
    const text = source.slice(piece.start, piece.end);
    const named = renameWords(text, names);
    if (named === text) continue;
    out += source.slice(at, piece.start) + named;
    at = piece.end;
    changed += 1;
    saved += text.length - named.length;
  }
  return changed === 0 ? null : { code: out + source.slice(at), pieces: changed, saved };
}

/** The names of this tree, read from its files: what the build ships and what tools/compile.mjs counts by. */
export function treeNames(root, files) {
  return shaderNames(files, threeWords(root), pinnedNames(root));
}

/** The build's step: before the step that makes the shaders' text lean, on the files as written. */
export function shortNames(root, files) {
  const { names, rows, kept } = treeNames(root, files);
  const under = `${root.replace(/\\/g, '/')}/src/`;
  const totals = { files: 0, pieces: 0, saved: 0, names: rows.length, kept };
  return {
    name: 'shader-names',
    enforce: 'pre',
    apply: 'build',
    totals,
    names,
    transform(code, id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      if (!path.startsWith(under) || !/\.tsx?$/.test(path) || /\.(test|d)\.tsx?$/.test(path)) return null;
      const named = namedSource(code, langOf(path), names);
      if (!named) return null;
      totals.files += 1;
      totals.pieces += named.pieces;
      totals.saved += named.saved;
      return { code: named.code, map: null };
    },
  };
}
