// The shaders' text as the product ships it (fault 122, the lead's order of Dec 6, 2026, 4:56 PM MT): the notes,
// the spaces at each line's two ends and the empty lines are taken out of shader text in the product's build only.
// The source, the tests and the dev server never pass through here: the step is a plugin handed to Vite's build by
// tools/build.mjs alone.
//
// WHAT IS SHADER TEXT. A template literal of a file under src/ whose own text (each `${...}` read as a name) either
// reads as a whole shader (the marks the strict check goes by, tools/lib/strict.mjs) or as a PART of one, for the
// shaders put together at run time from parts: a declaration of a GLSL type (`float x =`, `vec3 n;`), a
// constructor (`vec3(`), a `gl_` name or a line of the preprocessor. A string in quotes is never touched (but for the one
// kind of note named below, in the product's build), and a template literal with none of those marks is never touched.
//
// WHAT IS TAKEN OUT, and what never is:
// - a line note (`// ...`) up to its line's end, and a block note (`/* ... */`). A block note on one line leaves one
//   space and one over several lines leaves one line end, so no two words and no two lines are joined by it.
// - the spaces and tabs at a line's start and end, and empty lines. A line end is never taken out where it is the
//   only one between two lines of text, so no `#` line is joined to another line; the first and the last line end
//   of each piece between two `${...}` stay too, since a part may be joined to another at run time.
//   The spaces next to a `${...}`, and next to the literal's own two ends, stay as written in both passes: what a
//   `${...}` holds at run time is not known here (`${TYPE} name` with the space gone is one word).
// - a note that runs into a `${...}`, or to the very end of a literal with no line end, is left as it is: what
//   follows it at run time is not known here.
// - `://` is an address and never a note: its line is left as it is.
// - a line that holds a backslash, and the line after it, are left as they are (an escape of the template or a
//   continued line of the preprocessor).
// - THE WORDS SEARCHED FOR. Some shaders are put together at run time by searching their text for words
//   (`text.replace(WORDS, ...)`, `.split(WORDS)`, `.indexOf(WORDS)`; src/world/glass/shaders.ts, where two of the
//   words are notes with their leading spaces). Every word a file of shader text searches for is read from the
//   code (`searchedOf`), and a line of shader text on which such a word stands over anything that would be taken
//   out is left wholly as it is, with the whole of any note that reaches it.
//
// TWO MORE KINDS OF NOTE (the lead's ruling of Dec 9, 2026, 8:03 PM MT, a lab head on tree 36), in the product's
// build alone (`notes`); the rules above stand as they were for every other caller:
// - A NOTE THAT RUNS INTO A `${NAME}` is taken out where what follows it at run time IS known here: NAME is a name
//   the file imports from another file under src/, that file gives it once as `export const NAME =` and a template with
//   no `${...}` before its first character, and that first character is a line end. The note then ends at the
//   `${NAME}` whatever else is so, and goes as any other. A name the file also gives to anything of its own (a
//   constant, a function, an argument) is not known. (`lineStartNames`.)
// - A NOTE IN A STRING IN QUOTES that is shader text, by the marks above or as the value of a `${...}` of a
//   template literal that is (`quotedOf` says by what roads): from its `//` to the next `\n`
//   written in the string, with the spaces before it where text of the same string stands before them on the line.
//   Never a note that runs to the string's end (what follows at run time is not known), never `://`, never a line
//   that holds a backslash of the shader's own (`\\`) nor the line after it, never where a searched word stands on
//   the note or is the note (`// LOBE_RIM`), and never in a string that holds a block note, or an escape that is
//   not one of `\n`, `\t`, `\'`, `\"`, `\\`. Nothing else of a string in quotes is ever touched: not its spaces, not
//   its line ends. (`leanQuoted`.)
//
// TWO MORE THINGS TAKEN OUT (the lead's ruling of Dec 10, 2026, 9:00 AM MT, after the byte hunt on tree 37), each
// under its own option and in the product's build alone; every other caller gets the text as above:
// - A NUMBER'S ZEROS (`zeros`): the zeros before a float's dot and those that end it (`0.5` is `.5`, `1.0` is `1.`,
//   `10.50` is `10.5`, `0.0` is `0.`). The number read is the same float to the bit: only how it is written changes.
//   Never a number with an exponent or a suffix (`1.0e-3`, `1.0f`), never one with a letter, a digit or a dot right
//   beside it, never one at a piece's two ends (what a `${...}` holds may be the rest of the number), never on a
//   line of the preprocessor, never on a held line, and never where a searched word stands over it.
// - THE LINE END AFTER `;`, `{` AND `}` (`ends`): it goes where the row before it ends on one of the three, so the
//   two rows are two statements whatever follows. Never where either row is a line of the preprocessor (a `#` line
//   stays whole and alone on its line, and so does the row before it: three's own search for an unrolled loop
//   wants the line end between `}` and `#pragma`), never where either is held or empty, never the first nor the
//   last line end of a piece (a part may be joined to another at run time), never where a searched word stands
//   over it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { renderSharedShaders } from './sharedShaderChunk.mjs';
import { liveGLSL } from './glsl-live.mjs';
import { shortLocals } from './glsl-locals.mjs';

const WHOLE = /\b(gl_FragColor|gl_Position|gl_PointSize|gl_FragCoord|void\s+main\s*\(|uniform\s+\w+\s+\w+|varying\s+\w+\s+\w+|texture2D\s*\(|precision\s+(highp|mediump|lowp)\s)|\b(float|vec[234]|mat[234])\s+\w+\s*\([^)]*\)\s*\{/;
const PART = /\b(?:float|int|bool|vec[234]|mat[234])\s+\w+\s*(?:=|;)|^\s*#(?:define|if|ifdef|ifndef|else|elif|endif|include)\b|\bgl_\w+|\b(?:vec[234]|mat[234])\s*\(/m;
/** The marks of shader text that join with no other character into another mark, and the signs that may. */
const MARKS_ALONE = ',;(){}[]?:';
const MARKS_SIGN = '=+-*/<>&|!%^~';
/** The calls that search a text for words: their first argument is what is searched for. */
const SEARCHES = new Set(['replace', 'replaceAll', 'split', 'indexOf', 'lastIndexOf', 'includes', 'startsWith', 'endsWith', 'search', 'match', 'matchAll']);

/** Whether a template literal's own text, each `${...}` read as `_I_`, is shader text: 'whole', 'part' or null. */
export function shaderKind(text) {
  return WHOLE.test(text) ? 'whole' : PART.test(text) ? 'part' : null;
}

const walkAll = (node, visit) => {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const one of node) walkAll(one, visit);
    return;
  }
  if (typeof node.type === 'string' && visit(node) === false) return;
  for (const key of Object.keys(node)) if (key !== 'type') walkAll(node[key], visit);
};

const lineAt = (source, offset) => source.slice(0, offset).split('\n').length;

/** The pieces of a template literal between its `${...}`, as written, and whether its own text is shader text. */
function templatesOf(source, lang) {
  const found = [];
  walkAll(parseAst(source, { lang }), (node) => {
    if (node.type !== 'TemplateLiteral') return true;
    // The parser's piece comes WITH the marks that open and close it: the backtick or the `}` before it, the `${` or
    // the backtick after it. They are the template's, not the shader's: a piece handed on with them had its `}` read
    // as a mark of the shader, and the spaces next to a `${...}` went (fault 262). So a piece is its own text alone,
    // and what is put back in its place is that text alone. (A parser that gives the text alone is read as it gives.)
    const marked = source[node.quasis[0].start] === '`';
    const whole = node.quasis.map((quasi) => source.slice(quasi.start, quasi.end));
    const pieces = node.quasis.map((quasi, index) => {
      const start = quasi.start + (marked ? 1 : 0);
      const end = quasi.end - (marked ? (index === node.quasis.length - 1 ? 1 : 2) : 0);
      return { start, end, text: source.slice(start, end) };
    });
    // What is shader text is told as before, from the pieces as the parser gives them: the mend changes no answer
    // to that question.
    found.push({ start: node.start, pieces, kind: shaderKind(whole.join('_I_')), names: node.expressions.map((one) => (one.type === 'Identifier' ? one.name : null)) });
    return true;
  });
  return found;
}

/**
 * The words one file searches texts for: the first argument of every call of SEARCHES, read through the names the
 * file gives its strings (`const WORDS = '...'`, a joining of such by `+`, a `for (const words of [A, B])`).
 * `words`: the strings found. `patterns`: the patterns (`/.../`) searched for, as written. `unread`: the arguments
 * that could not be read as a string, each `{ line, text }`.
 */
export function searchedOf(source, lang) {
  const tree = parseAst(source, { lang });
  const named = new Map(); // a name to the expressions it is given
  const give = (name, node) => { if (node) named.set(name, [...(named.get(name) ?? []), node]); };
  walkAll(tree, (node) => {
    if (node.type === 'VariableDeclarator' && node.id?.type === 'Identifier') give(node.id.name, node.init);
    if (node.type === 'ForOfStatement' && node.left?.type === 'VariableDeclaration' && node.left.declarations[0]?.id?.type === 'Identifier' && node.right?.type === 'ArrayExpression') {
      for (const one of node.right.elements) give(node.left.declarations[0].id.name, one);
    }
    return true;
  });
  /** Every string an expression can be, or null when it is not read; a pattern is `{ pattern }`. */
  const read = (node, depth = 0) => {
    if (!node || depth > 8) return null;
    if (node.type === 'Literal' && typeof node.value === 'string') return [node.value];
    if (node.type === 'Literal' && node.regex) return [{ pattern: source.slice(node.start, node.end) }];
    if (node.type === 'TemplateLiteral' && node.expressions.length === 0) return [node.quasis[0].value.cooked ?? node.quasis[0].value.raw];
    if (node.type === 'TSAsExpression' || node.type === 'TSNonNullExpression' || node.type === 'ParenthesizedExpression') return read(node.expression, depth + 1);
    if (node.type === 'BinaryExpression' && node.operator === '+') {
      const left = read(node.left, depth + 1);
      const right = read(node.right, depth + 1);
      if (!left || !right || left.some((one) => typeof one !== 'string') || right.some((one) => typeof one !== 'string')) return null;
      return left.flatMap((a) => right.map((b) => a + b));
    }
    if (node.type === 'Identifier' && named.has(node.name)) {
      const all = named.get(node.name).map((one) => read(one, depth + 1));
      return all.some((one) => one === null) ? null : all.flat();
    }
    return null;
  };
  const words = new Set();
  const patterns = new Set();
  const unread = [];
  walkAll(tree, (node) => {
    if (node.type !== 'CallExpression' || node.callee?.type !== 'MemberExpression' || node.callee.computed || !SEARCHES.has(node.callee.property?.name) || node.arguments.length === 0) return true;
    const got = read(node.arguments[0]);
    if (got === null) unread.push({ line: lineAt(source, node.arguments[0].start), text: source.slice(node.callee.property.start, Math.min(node.end, node.arguments[0].end + 1)).slice(0, 90) });
    else for (const one of got) (typeof one === 'string' ? words : patterns).add(typeof one === 'string' ? one : one.pattern);
    return true;
  });
  return { words: [...words], patterns: [...patterns], unread };
}

/** How the product's build makes shader text lean, the app's own and three's: the spaces beside marks, a number's zeros, the line end after `;`, `{` and `}`. tools/build.mjs builds by it and tests/build-lean.mjs reads the build by it. */
export const PRODUCT_TEXT = Object.freeze({ marks: true, zeros: true, ends: true });

/**
 * A NUMBER'S ZEROS, as a way of writing and nothing more: every float of `text` written as the product's build may
 * write it (`0.5` is `.5`, `1.0` is `1.`, `10.50` is `10.5`, `0.0` is `0.`), by the same pattern and the same rule as
 * the pass of `leanPieces` (never a number with an exponent or a suffix, never one with a letter, a digit or a dot
 * right beside it). It knows no held line, no line of the preprocessor and no piece's end: it is NOT what the build
 * does to a text, it is the ONE spelling two texts are put into before one is searched for in the other, so that a
 * search finds a number whether the build took its zeros or left them (the compile read's count of the shader texts
 * of src/, tools/compile.mjs). Give it the text with its white space still in: beside a letter a number is not one.
 * It reads nothing outside itself: tools/compile.mjs hands its text to the page (`leanZeros.toString()`).
 */
export function leanZeros(text) {
  return String(text).replace(/(?<![\w.])(\d+)\.(\d+)(?![\w.])/g, (whole, before, after) => {
    const b = before.replace(/^0+/, ''), a = after.replace(/0+$/, '');
    return `${b === '' && a === '' ? '0' : b}.${a}`;
  });
}

/**
 * The pieces of one template literal between its `${...}`, as written in the source, made lean. The same count of
 * pieces comes back, so the literal's `${...}` stay where they are. `searched`: the words a line may be searched
 * for (never taken apart).
 */
export function leanPieces(pieces, searched = [], { marks = false, startsLine = [], zeros = false, ends: endsOut = false } = {}) {
  const words = searched.filter((word) => word.trim() !== '');
  let open = null; // what note runs on from the piece before: null, 'line' or 'block'
  let hashOpen = false; // whether the piece before ended inside a line of the preprocessor
  return pieces.map((piece, index) => {
    const last = index === pieces.length - 1;
    const hashBefore = hashOpen;
    {
      const cut = piece.lastIndexOf('\n');
      const tail = /^[ \t]*#/.test(piece.slice(cut + 1));
      hashOpen = cut < 0 ? hashBefore || (index === 0 && tail) : tail;
    }
    // Where each line begins, and the lines left as they are whatever is on them.
    const starts = [0];
    for (let at = piece.indexOf('\n'); at >= 0; at = piece.indexOf('\n', at + 1)) starts.push(at + 1);
    const lineOf = (at) => { let low = 0, high = starts.length - 1; while (low < high) { const mid = (low + high + 1) >> 1; if (starts[mid] <= at) low = mid; else high = mid - 1; } return low; };
    const lineEnd = (line) => (line + 1 < starts.length ? starts[line + 1] - 1 : piece.length);
    const held = new Set();
    for (let line = 0; line < starts.length; line += 1) {
      if (piece.slice(starts[line], lineEnd(line)).includes('\\')) { held.add(line); if (line + 1 < starts.length) held.add(line + 1); }
    }
    // The notes of the piece, each `{ from, to, lines, leaves }`; what is open at its start and at its end.
    const notes = [];
    let from = 0;
    let openAfter = null;
    if (open === 'line') {
      const end = piece.indexOf('\n');
      if (end < 0) { openAfter = last ? null : 'line'; from = piece.length; } else from = end;
      for (let line = 0; line <= lineOf(Math.max(0, from - 1)); line += 1) held.add(line);
    } else if (open === 'block') {
      const end = piece.indexOf('*/');
      if (end < 0) { openAfter = last ? null : 'block'; from = piece.length; } else from = end + 2;
      for (let line = 0; line <= lineOf(Math.max(0, from - 1)); line += 1) held.add(line);
    }
    while (from < piece.length) {
      const line = piece.indexOf('//', from);
      const block = piece.indexOf('/*', from);
      if (line < 0 && block < 0) break;
      if (line >= 0 && (block < 0 || line < block)) {
        const end = piece.indexOf('\n', line);
        const to = end < 0 ? piece.length : end;
        if (end < 0 && !last && startsLine[index] === true && !(line > 0 && piece[line - 1] === ':')) {
          // A note that runs into a `${NAME}` known to begin with a line end: it ends there, and goes as any other.
          // (A piece is its own text alone, without the `${` that follows it: the note runs to the piece's end.)
          notes.push({ from: line, to: piece.length, leaves: '' });
          from = piece.length;
          continue;
        } else if ((line > 0 && piece[line - 1] === ':') || end < 0) {
          // An address, or a note to the piece's end (into a `${...}`, or to the literal's end): its line stays.
          held.add(lineOf(line));
          if (end < 0 && !(line > 0 && piece[line - 1] === ':') && !last) openAfter = 'line';
        } else notes.push({ from: line, to, leaves: '' });
        from = to;
      } else {
        const end = piece.indexOf('*/', block + 2);
        if (end < 0) {
          for (let l = lineOf(block); l < starts.length; l += 1) held.add(l);
          if (!last) openAfter = 'block';
          break;
        }
        notes.push({ from: block, to: end + 2, leaves: piece.slice(block, end + 2).includes('\n') ? '\n' : ' ' });
        from = end + 2;
      }
    }
    open = openAfter;
    // Made lean with the held lines kept; then any searched word standing over something taken out holds its
    // lines, and it is made again, until nothing more is held.
    for (;;) {
      // A note that touches a held line stays whole, and holds every line it stands on.
      for (let grew = true; grew;) {
        grew = false;
        for (const note of notes) {
          const a = lineOf(note.from), b = lineOf(Math.max(note.from, note.to - 1));
          let any = false;
          for (let l = a; l <= b; l += 1) any = any || held.has(l);
          if (any) for (let l = a; l <= b; l += 1) if (!held.has(l)) { held.add(l); grew = true; }
        }
      }
      // What stays of each character: true, false, or a character put in its place.
      const stays = new Array(piece.length).fill(true);
      for (const note of notes) {
        if (held.has(lineOf(note.from))) continue;
        for (let at = note.from; at < note.to; at += 1) stays[at] = false;
        if (note.leaves !== '') stays[note.from] = note.leaves;
      }
      // The lines of what is left so far, each as the places of its characters in the piece.
      const rows = [[]];
      for (let at = 0; at < piece.length; at += 1) {
        if (stays[at] === false) continue;
        const char = stays[at] === true ? piece[at] : stays[at];
        if (char === '\n') rows.push([]);
        else rows[rows.length - 1].push(at);
      }
      const ends = []; // the place of the line end after each row but the last
      for (let at = 0; at < piece.length; at += 1) if (stays[at] !== false && (stays[at] === true ? piece[at] : stays[at]) === '\n') ends.push(at);
      const blank = (at) => stays[at] === true ? piece[at] === ' ' || piece[at] === '\t' : stays[at] === ' ';
      rows.forEach((row, r) => {
        const first = r === 0, final = r === rows.length - 1;
        if (row.some((at) => held.has(lineOf(at)))) return;
        // The first row of a piece follows a `${...}` or opens the literal, the last one runs into a `${...}` or
        // closes it: the spaces on that side may part two words, so they stay.
        let a = 0, b = row.length;
        if (!first) while (a < b && blank(row[a])) a += 1;
        if (!final) while (b > a && blank(row[b - 1])) b -= 1;
        for (let i = 0; i < a; i += 1) stays[row[i]] = false;
        for (let i = b; i < row.length; i += 1) stays[row[i]] = false;
        // An empty row between two line ends goes with its own line end; the first and the last row stay.
        if (!first && !final && a === b && !held.has(lineOf(ends[r]))) stays[ends[r]] = false;
        // THE SPACES BESIDE MARKS (the lead's ruling of Dec 6, 2026, 10:37 PM MT), for the product's build alone
        // (`marks`). Inside a row, between two characters that both stay: beside a mark that joins with nothing
        // (MARKS_ALONE) the spaces go; beside one sign (MARKS_SIGN) with a word on the other side they go; between
        // two words, or between two signs (`a - -b`, `x = -y`, `a / *b`: joined they would read as another mark or
        // as a note), one stays. Never on a line of the preprocessor (`#define A (b)` is not `#define A(b)`), nor on
        // the row that follows a `${...}` inside one; the spaces next to a `${...}` stay, as above.
        if (!marks) return;
        const kept = row.filter((at) => stays[at] !== false);
        const firstSeen = kept.find((at) => !blank(at));
        if (firstSeen === undefined || piece[firstSeen] === '#' || (first && hashBefore)) return;
        for (let i = 0; i < kept.length;) {
          if (!blank(kept[i])) { i += 1; continue; }
          let j = i;
          while (j < kept.length && blank(kept[j])) j += 1;
          if (i > 0 && j < kept.length) {
            const left = piece[kept[i - 1]], right = piece[kept[j]];
            const alone = MARKS_ALONE.includes(left) || MARKS_ALONE.includes(right);
            const signs = Number(MARKS_SIGN.includes(left)) + Number(MARKS_SIGN.includes(right));
            const keep = alone || signs === 1 ? 0 : 1;
            for (let k = i + keep; k < j; k += 1) stays[kept[k]] = false;
          }
          i = j;
        }
      });
      // A NUMBER'S ZEROS and THE LINE END AFTER `;`, `{` AND `}` (the lead's ruling of Dec 10, 2026, 9:00 AM MT), for
      // the product's build alone (`zeros`, `ends`), after everything above so both read what is left.
      if (zeros || endsOut) {
        // The rows of what is left now, each as the places of its characters, and the place of the line end after each.
        const rowsNow = [[]]; const endsNow = [];
        for (let at = 0; at < piece.length; at += 1) {
          if (stays[at] === false) continue;
          const char = stays[at] === true ? piece[at] : stays[at];
          if (char === '\n') { endsNow.push(at); rowsNow.push([]); } else rowsNow[rowsNow.length - 1].push(at);
        }
        const info = rowsNow.map((row, r) => {
          const seen = row.filter((at) => !blank(at));
          return { held: row.some((at) => held.has(lineOf(at))), hash: (seen.length > 0 && piece[seen[0]] === '#') || (r === 0 && hashBefore), empty: seen.length === 0, last: seen.length > 0 ? seen[seen.length - 1] : -1 };
        });
        if (zeros) {
          // A NUMBER'S ZEROS: `0.5` is `.5`, `1.0` is `1.`, `0.0` is `0.`. Never on a line of the preprocessor, on a held
          // line, at a piece's two ends (a `${...}` may be the rest of the number), nor with a letter, a digit or a dot beside it.
          const rowOf = new Int32Array(piece.length).fill(-1);
          rowsNow.forEach((row, r) => { for (const at of row) rowOf[at] = r; });
          for (const found of piece.matchAll(/(?<![\w.])(\d+)\.(\d+)(?![\w.])/g)) {
            const a = found.index, z = a + found[0].length;
            if (a === 0 || z === piece.length) continue;
            let whole = true;
            for (let at = a; at < z && whole; at += 1) whole = stays[at] === true && rowOf[at] === rowOf[a];
            if (!whole || rowOf[a] < 0 || info[rowOf[a]].held || info[rowOf[a]].hash) continue;
            const before = found[1].replace(/^0+/, ''), after = found[2].replace(/0+$/, '');
            const keepZero = before === '' && after === '';
            for (let i = 0; i < found[1].length - before.length - (keepZero ? 1 : 0); i += 1) stays[a + i] = false;
            for (let i = 0; i < found[2].length - after.length; i += 1) stays[z - 1 - i] = false;
          }
        }
        if (endsOut) {
          // THE LINE END AFTER `;`, `{` AND `}`: it goes where the row before it ends on one of the three and neither that
          // row nor the next is a line of the preprocessor, is held or is empty. The first and the last line end of a piece stay.
          for (let r = 1; r < endsNow.length - 1; r += 1) {
            const here = info[r], next = info[r + 1];
            if (here.held || next.held || here.hash || next.hash || here.empty || next.empty || held.has(lineOf(endsNow[r]))) continue;
            if (stays[here.last] !== true || !';{}'.includes(piece[here.last])) continue;
            stays[endsNow[r]] = false;
          }
        }
      }
      // A searched word standing over anything taken out or changed holds the lines it stands on.
      let grew = false;
      for (const word of words) {
        for (let at = piece.indexOf(word); at >= 0; at = piece.indexOf(word, at + 1)) {
          let touched = false;
          for (let i = at; i < at + word.length && !touched; i += 1) touched = stays[i] !== true;
          if (!touched) continue;
          for (let l = lineOf(at); l <= lineOf(at + word.length - 1); l += 1) if (!held.has(l)) { held.add(l); grew = true; }
        }
      }
      if (grew) continue;
      let out = '';
      for (let at = 0; at < piece.length; at += 1) if (stays[at] !== false) out += stays[at] === true ? piece[at] : stays[at];
      return out;
    }
  });
}

/**
 * The strings in quotes of a file that are shader text, as written: `{ start, end, raw }`. A string is shader text
 * where its own text has the marks, or where it is the VALUE of a `${...}` of a template literal that is shader
 * text: the string itself, or one reached from that `${...}` through `a ? b : c`, `a + b`, `a || b`, `a && b`,
 * brackets, the text put in by `.replace(words, text)`, a template literal's own `${...}`, the name of a constant
 * the file gives once, and a call of such a constant that is an arrow function of one expression. An argument of
 * a call is never a value of the text (the words searched for least of all). Never an attribute
 * of JSX, nor the name of a file imported.
 */
function quotedOf(source, lang) {
  const tree = parseAst(source, { lang });
  const skipped = new Set();
  const given = new Map(); // a name to how many times the file gives it
  const count = (node) => { if (node?.type === 'Identifier') given.set(node.name, (given.get(node.name) ?? 0) + 1); };
  const templates = [];
  walkAll(tree, (node) => {
    if ((node.type === 'JSXAttribute' && node.value?.type === 'Literal') || node.type === 'JSXText') skipped.add((node.value ?? node).start);
    if ((node.type === 'ImportDeclaration' || node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration' || node.type === 'ImportExpression') && node.source) skipped.add(node.source.start);
    if (node.type === 'VariableDeclarator') count(node.id);
    if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') for (const param of node.params ?? []) count(param.type === 'AssignmentPattern' ? param.left : param);
    if (node.type === 'TemplateLiteral' && shaderKind(node.quasis.map((quasi) => source.slice(quasi.start, quasi.end)).join('_I_')) !== null) templates.push(node);
    return true;
  });
  const constants = new Map(); // the constants at the file's top that it gives once
  for (const node of tree.body ?? []) {
    const all = node.type === 'ExportNamedDeclaration' && node.declaration?.type === 'VariableDeclaration' ? node.declaration : node.type === 'VariableDeclaration' ? node : null;
    if (!all || all.kind !== 'const') continue;
    for (const one of all.declarations) if (one.id?.type === 'Identifier' && given.get(one.id.name) === 1 && one.init) constants.set(one.id.name, one.init);
  }
  const values = new Set(); // where each string that is a value of shader text begins
  const reach = (node, depth = 0) => {
    if (!node || depth > 12) return;
    if (node.type === 'Literal' && typeof node.value === 'string') values.add(node.start);
    else if (node.type === 'ConditionalExpression') { reach(node.consequent, depth + 1); reach(node.alternate, depth + 1); }
    else if (node.type === 'BinaryExpression' && node.operator === '+') { reach(node.left, depth + 1); reach(node.right, depth + 1); }
    else if (node.type === 'LogicalExpression') { if (node.operator !== '&&') reach(node.left, depth + 1); reach(node.right, depth + 1); }
    else if (node.type === 'TSAsExpression' || node.type === 'TSNonNullExpression' || node.type === 'ParenthesizedExpression') reach(node.expression, depth + 1);
    else if (node.type === 'Identifier' && constants.has(node.name)) reach(constants.get(node.name), depth + 1);
    else if (node.type === 'TemplateLiteral') for (const one of node.expressions) reach(one, depth + 1);
    else if (node.type === 'ArrowFunctionExpression' && node.expression === true) reach(node.body, depth + 1);
    else if (node.type === 'CallExpression' && node.callee?.type === 'Identifier' && constants.get(node.callee.name)?.type === 'ArrowFunctionExpression') reach(constants.get(node.callee.name), depth + 1);
    else if (node.type === 'CallExpression' && node.callee?.type === 'MemberExpression' && !node.callee.computed) {
      const name = node.callee.property?.name;
      if (name === 'replace' || name === 'replaceAll') { reach(node.callee.object, depth + 1); reach(node.arguments[1], depth + 1); }
      else if (name === 'slice') reach(node.callee.object, depth + 1);
    }
  };
  for (const template of templates) for (const one of template.expressions) reach(one);
  const found = [];
  walkAll(tree, (node) => {
    if (node.type !== 'Literal' || typeof node.value !== 'string' || skipped.has(node.start)) return true;
    const raw = source.slice(node.start, node.end);
    if ((raw[0] === "'" || raw[0] === '"') && raw[raw.length - 1] === raw[0] && raw.includes('//') && (shaderKind(node.value) !== null || values.has(node.start))) found.push({ start: node.start, end: node.end, raw });
    return true;
  });
  return found;
}

/** The escapes a string in quotes may hold and still be read here, each with the character it writes. */
const ESCAPES = { n: '\n', t: '\t', "'": "'", '"': '"', '\\': '\\' };

/**
 * One string in quotes, as written with its quotes, without the line notes of the shader text it holds: each from
 * its `//` to the next `\n` written in it (see the head of this file). The same string comes back where nothing may
 * go. `searched`: the words a text may be searched for.
 */
export function leanQuoted(raw, searched = []) {
  const quote = raw[0];
  const body = raw.slice(1, -1);
  // The string as its units: one character as written, or one escape, each with what it writes.
  const units = [];
  for (let at = 0; at < body.length; at += 1) {
    if (body[at] !== '\\') { units.push({ text: body[at], says: body[at], escape: false }); continue; }
    const says = ESCAPES[body[at + 1]];
    if (says === undefined) return raw;
    units.push({ text: body.slice(at, at + 2), says, escape: true });
    at += 1;
  }
  const says = units.map((unit) => unit.says).join('');
  if (says.includes('/*') || says.includes('*/') || says.includes('\r') || units.some((unit) => !unit.escape && unit.says === '\n')) return raw;
  const words = searched.filter((word) => word.trim() !== '');
  const blank = (unit) => unit.says === ' ' || unit.says === '\t';
  // The lines of the string: the units of each, and whether a line end written in the string closes it.
  const lines = [{ from: 0, to: 0, closed: false }];
  units.forEach((unit, at) => {
    const line = lines[lines.length - 1];
    if (unit.says === '\n') { line.to = at; line.closed = true; lines.push({ from: at + 1, to: at + 1, closed: false }); } else line.to = at + 1;
  });
  const gone = new Array(units.length).fill(false);
  let held = false; // the line after one that holds a backslash of the shader's own
  for (const [index, line] of lines.entries()) {
    const backslash = units.slice(line.from, line.to).some((unit) => unit.says === '\\');
    const skip = held || backslash;
    held = backslash;
    if (skip || !line.closed) continue;
    let note = -1;
    for (let at = line.from; at + 1 < line.to && note < 0; at += 1) if (units[at].says === '/' && units[at + 1].says === '/') note = at;
    if (note < 0 || (note > line.from && units[note - 1].says === ':')) continue;
    // The spaces before the note go with it where text of this string stands before them on the line, or the line
    // began in this string; at the string's own start they stay, since what stands before them is not known here.
    let from = note;
    while (from > line.from && blank(units[from - 1])) from -= 1;
    if (from === line.from && index === 0) from = note;
    // A searched word that stands on what would go, or that the note itself is, holds the note.
    const text = units.slice(note, line.to).map((unit) => unit.says).join('') + '\n';
    const before = units.slice(0, from).map((unit) => unit.says).join('').length;
    const after = units.slice(0, line.to).map((unit) => unit.says).join('').length;
    let wordHere = false;
    for (const word of words) {
      for (let at = says.indexOf(word); at >= 0 && !wordHere; at = says.indexOf(word, at + 1)) wordHere = at < after && at + word.length > before;
      const tail = word.includes('//') ? word.slice(word.indexOf('//')) : null;
      if (tail !== null && (text.startsWith(tail) || tail.startsWith(text))) wordHere = true;
    }
    if (wordHere) continue;
    for (let at = from; at < line.to; at += 1) gone[at] = true;
  }
  if (!gone.includes(true)) return raw;
  return quote + units.filter((_, at) => !gone[at]).map((unit) => unit.text).join('') + quote;
}

/**
 * The strings in quotes of a file whose line notes the build takes out, each as written and as shipped:
 * `[{ raw, lean }]`, with their quotes. `lang`: 'ts' or 'tsx'; `searched`: the words a text may be searched for.
 * For the proof that reads the build (tests/build-lean.mjs): such a string may be missing from the product only
 * where its own lean form stands there.
 */
export function quotedLean(source, lang, searched = []) {
  if (!source.includes('//')) return [];
  return quotedOf(source, lang).map((string) => ({ raw: string.raw, lean: leanQuoted(string.raw, searched) })).filter((one) => one.lean !== one.raw);
}

/**
 * The names each file may take as beginning with a line end: for every file, the names it imports from another
 * file of `files` that gives the name once as `export const NAME =` and a template whose first character, before any
 * `${...}`, is a line end, and that the file gives to nothing of its own. `files`: `[{ path, source }]`, paths
 * from the root with `/`. Comes back as a Map of path to a Set of names.
 */
export function lineStartNames(files) {
  const langOf = (path) => (path.endsWith('.tsx') ? 'tsx' : 'ts');
  const trees = new Map();
  const treeOf = (file) => { if (!trees.has(file.path)) trees.set(file.path, parseAst(file.source, { lang: langOf(file.path) })); return trees.get(file.path); };
  const byPath = new Map(files.map((file) => [file.path, file]));
  // What each file gives: the exported constants that are a template beginning with a line end, each given once.
  const given = new Map();
  const givenOf = (file) => {
    if (given.has(file.path)) return given.get(file.path);
    const names = new Map();
    for (const node of treeOf(file).body ?? []) {
      const all = node.type === 'ExportNamedDeclaration' && node.declaration?.type === 'VariableDeclaration' ? node.declaration : node.type === 'VariableDeclaration' ? node : null;
      if (!all) continue;
      for (const one of all.declarations) {
        if (one.id?.type !== 'Identifier') continue;
        const exported = node.type === 'ExportNamedDeclaration' && all.kind === 'const' && one.init?.type === 'TemplateLiteral';
        const first = exported ? one.init.quasis[0].value.raw[0] : null;
        names.set(one.id.name, names.has(one.id.name) ? false : first === '\n');
      }
    }
    const out = new Set([...names].filter(([, begins]) => begins === true).map(([name]) => name));
    given.set(file.path, out);
    return out;
  };
  const out = new Map();
  for (const file of files) {
    if (!file.source.includes('`') || !file.source.includes('import')) continue;
    const tree = treeOf(file);
    const taken = new Map(); // the name here to how many imports give it, and whether each begins with a line end
    const own = new Set(); // every name the file gives to a thing of its own
    const bind = (node) => {
      if (!node) return;
      if (node.type === 'Identifier') own.add(node.name);
      else if (node.type === 'ObjectPattern') for (const property of node.properties) bind(property.type === 'RestElement' ? property.argument : property.value);
      else if (node.type === 'ArrayPattern') for (const element of node.elements) bind(element);
      else if (node.type === 'RestElement') bind(node.argument);
      else if (node.type === 'AssignmentPattern') bind(node.left);
      else if (node.type === 'TSParameterProperty') bind(node.parameter);
    };
    walkAll(tree, (node) => {
      if (node.type === 'ImportDeclaration') {
        const from = String(node.source.value);
        const folder = file.path.slice(0, file.path.lastIndexOf('/'));
        const parts = `${folder}/${from}`.split('/');
        const flat = [];
        for (const part of parts) { if (part === '.' || part === '') continue; if (part === '..') flat.pop(); else flat.push(part); }
        const target = from.startsWith('.') ? [`${flat.join('/')}.ts`, `${flat.join('/')}.tsx`, `${flat.join('/')}/index.ts`].map((path) => byPath.get(path)).find(Boolean) : null;
        for (const one of node.specifiers ?? []) {
          const begins = Boolean(target) && one.type === 'ImportSpecifier' && one.imported?.type === 'Identifier' && givenOf(target).has(one.imported.name);
          const seen = taken.get(one.local.name);
          taken.set(one.local.name, seen === undefined ? begins : false);
        }
        return false;
      }
      if (node.type === 'VariableDeclarator') bind(node.id);
      if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression' || node.type === 'ClassDeclaration' || node.type === 'ClassExpression') {
        bind(node.id);
        for (const param of node.params ?? []) bind(param);
      }
      if (node.type === 'CatchClause') bind(node.param);
      return true;
    });
    const names = new Set([...taken].filter(([name, begins]) => begins === true && !own.has(name)).map(([name]) => name));
    if (names.size > 0) out.set(file.path, names);
  }
  return out;
}

/** One file's source with its shader text made lean, or null when nothing changes. `lang`: 'ts' or 'tsx'. `options.notes`: `{ starts }`, the names known to begin with a line end (the two more kinds of note). */
export function leanSource(source, lang, searched = [], options = {}) {
  if (!source.includes('`') && !options.notes) return null;
  const edits = [];
  let literals = 0;
  for (const template of templatesOf(source, lang)) {
    if (template.kind === null) continue;
    literals += 1;
    const startsLine = options.notes ? template.names.map((name) => name !== null && options.notes.starts.has(name)) : [];
    const lean = leanPieces(template.pieces.map((piece) => piece.text), searched, { marks: options.marks, startsLine, zeros: options.zeros, ends: options.ends });
    // Only prune whole shader inputs, never a library, a tagged literal or a
    // segment that may acquire callers from the other side of a substitution.
    if (template.pieces.length === 1 && !/\.\s*replace(?:All)?\b/.test(source)) {
      const [piece] = template.pieces;
      const before = source.slice(0, piece.start - 1);
      const after = source.slice(piece.start + piece.text.length + 1);
      if (/(?:^|[,{])\s*(?:vertexShader|fragmentShader)\s*:\s*$/.test(before)
          && /^\s*[,}]/.test(after) && !piece.text.includes('\\')) {
        lean[0] = shortLocals(liveGLSL(lean[0]));
      }
    }
    template.pieces.forEach((piece, index) => {
      if (lean[index] !== piece.text) edits.push({ start: piece.start, end: piece.end, text: lean[index] });
    });
  }
  if (options.notes && source.includes('//')) {
    for (const string of quotedOf(source, lang)) {
      const lean = leanQuoted(string.raw, searched);
      if (lean !== string.raw) edits.push({ start: string.start, end: string.end, text: lean });
    }
  }
  if (edits.length === 0) return null;
  edits.sort((a, b) => b.start - a.start);
  let code = source;
  for (const edit of edits) code = code.slice(0, edit.start) + edit.text + code.slice(edit.end);
  return { code, literals, saved: source.length - code.length };
}

/** Whether a file holds shader text. */
export function holdsShaderText(source, lang) {
  return source.includes('`') && templatesOf(source, lang).some((template) => template.kind !== null);
}

/**
 * The words searched for by every file that holds shader text. `files`: `[{ path, source }]`. A word found in one
 * such file is held in all of them, since a file may search a text another file wrote.
 */
export function searchedIn(files) {
  const words = new Set();
  const patterns = [];
  const unread = [];
  for (const file of files) {
    const lang = file.path.endsWith('.tsx') ? 'tsx' : 'ts';
    if (!holdsShaderText(file.source, lang)) continue;
    const found = searchedOf(file.source, lang);
    for (const word of found.words) words.add(word);
    for (const pattern of found.patterns) patterns.push(`${file.path}: ${pattern}`);
    for (const one of found.unread) unread.push(`${file.path}:${one.line}: ${one.text}`);
  }
  return { words: [...words], patterns, unread };
}

/** The step, for Vite's build: every .ts and .tsx file under src/ before anything else reads it. `files` as for `searchedIn`. */
export function leanShaders(root, files, options = { marks: true }) {
  const totals = { files: 0, literals: 0, saved: 0 };
  const searched = searchedIn(files);
  const under = `${root.replace(/\\/g, '/')}/src/`;
  // The two more kinds of note go with the spaces beside marks: in the product's build, not in the first step alone.
  const starts = options.marks ? lineStartNames(files) : null;
  return {
    name: 'lean-shaders',
    enforce: 'pre',
    apply: 'build',
    renderChunk: renderSharedShaders,
    totals,
    searched,
    transform(code, id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      if (!path.startsWith(under) || !/\.tsx?$/.test(path) || /\.(test|d)\.tsx?$/.test(path)) return null;
      const lean = leanSource(code, path.endsWith('.tsx') ? 'tsx' : 'ts', searched.words, starts ? { ...options, notes: { starts: starts.get(path.slice(under.length - 4)) ?? new Set() } } : options);
      if (!lean) return null;
      totals.files += 1;
      totals.literals += lean.literals;
      totals.saved += lean.saved;
      return { code: lean.code, map: null };
    },
  };
}

/**
 * parts/PARTS.json as the product ships it (fault 122): each row's `name` and `state` and nothing else. The product
 * reads the rows for one thing, the names of the parts that are stand-ins (src/capture/drawn.ts, `STAND_INS`); each
 * row's words (`says`), its unit, its file and its stamp are the repo's and the tests', and rode in the program as
 * 124 kB of text. tests/tools-lean.test.mjs holds the product to those two fields: a new reader of another field
 * fails there, and its field is added to `PARTS_SHIPPED`.
 *
 * THE ROWS SHIPPED (the lead's ruling of Dec 7, 2026, 10:43 AM MT): the stand-in rows alone, in the file's order.
 * The one reader keeps the rows whose state is `PARTS_ROWS_STATE` and drops the rest, so a row of any other state
 * was text the product never read (601 B of the program, compressed, at 139 rows of which 47 were stand-ins).
 * tests/tools-lean.test.mjs holds the reader to that one state: a reader that keeps another fails there.
 */
export const PARTS_SHIPPED = ['name', 'state'];
export const PARTS_ROWS_STATE = 'stand-in';
export function leanPartsText(text) {
  const all = JSON.parse(text);
  if (!Array.isArray(all.parts)) throw new Error('parts/PARTS.json holds no list `parts`');
  return JSON.stringify({ parts: all.parts.filter((row) => row.state === PARTS_ROWS_STATE).map((row) => Object.fromEntries(PARTS_SHIPPED.map((key) => [key, row[key]]))) });
}

/** The step for Vite's build: parts/PARTS.json before anything else reads it. */
export function leanParts(root) {
  const file = `${root.replace(/\\/g, '/')}/parts/PARTS.json`;
  // `files`: how many times the file passed through (FAMILY's line of Dec 11, 2026, 6:24 PM MT, order 278: with the last stand-in row closed the step ships 0 rows, which tools/build.mjs read as the file never seen).
  const totals = { rows: 0, saved: 0, files: 0 };
  return {
    name: 'lean-parts',
    enforce: 'pre',
    apply: 'build',
    totals,
    transform(code, id) {
      if (id.split('?')[0].replace(/\\/g, '/') !== file) return null;
      const lean = leanPartsText(code);
      totals.files += 1;
      totals.rows = JSON.parse(lean).parts.length;
      totals.saved = code.length - lean.length;
      return { code: lean, map: null };
    },
  };
}

/**
 * THE SITE'S WORKER AS THE PRODUCT SHIPS IT (the lead's order of Dec 18, 2026, 1:37 AM MT: a small cut of bytes).
 * public/sw.js is copied into the product whole and counts toward the program (tools/hostcheck.mjs). Its notes are
 * for its readers in the repo. Left out of the product's copy: every line that is a note alone (a line note, or one
 * block note that begins and ends on its line), the spaces at each line's two ends, and its empty lines. Nothing
 * else is touched: a note that follows code on its line stays, and so does every other letter.
 *
 * THE GUARD, held here at every build: the text as written and the lean text are read by the bundler's own reader
 * (`parseAst`) and must be the same program, node for node, the nodes' places aside. A text that cannot be read, or
 * whose lean form reads as another program (a note's mark on a line of its own inside a text of several lines),
 * is shipped as written and the reason is handed back. The file in the repo, the tests (tests/shell-kept.test.ts
 * reads public/sw.js) and the dev server keep the whole text. No test file is added with this step (a new one
 * needs its row in tools/test-units.txt, the test tools' table): the proof runs at every build, on the very text
 * the build ships.
 */
export const WORKER_FILE = 'sw.js';
const programOf = (text) => JSON.stringify(parseAst(text), (key, value) => (key === 'start' || key === 'end' ? undefined : value));
// Only tighten the gaps between tokens. Keep whole strings, regexps and template
// literals verbatim, including comment-looking lines and raw template whitespace.
// Keep line breaks for ASI; no identifier rewriting or expression folding here.
function workerGaps(text) {
  const literals = [];
  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'Literal' || node.type === 'TemplateLiteral') {
      literals.push(node);
      return;
    }
    for (const child of Object.values(node)) visit(child);
  }
  visit(parseAst(text));
  const tighten = (part) => part.replace(/[ \t]*([(),;:{}[\]=!?<>*&|%])[ \t]*/g, '$1');
  let cursor = 0, code = '';
  for (const { start, end } of literals.sort((a, b) => a.start - b.start)) {
    if (start < cursor) continue;
    code += tighten(text.slice(cursor, start)) + text.slice(start, end);
    cursor = end;
  }
  return code + tighten(text.slice(cursor));
}
export function leanWorkerText(text) {
  const noteAlone = (line) => line.startsWith('//') || (line.startsWith('/*') && line.indexOf('*/') === line.length - 2);
  let lean = `${text.split('\n').map((line) => line.trim()).filter((line) => line !== '' && !noteAlone(line)).join('\n')}\n`;
  let why = null;
  try {
    const original = programOf(text);
    if (original !== programOf(lean)) why = 'its lean form reads as another program';
    else {
      const compact = workerGaps(lean);
      if (original === programOf(compact)) lean = compact;
    }
  } catch (error) {
    why = `it cannot be read as a program: ${String(error?.message ?? error).split('\n')[0]}`;
  }
  return why === null ? { code: lean, saved: Buffer.byteLength(text) - Buffer.byteLength(lean), why } : { code: text, saved: 0, why };
}

/**
 * THE SUN'S AND THE MOON'S LIBRARY AS THE PRODUCT SHIPS IT (the lead's ruling of Dec 6, 2026, 10:37 PM MT).
 * `astronomy-engine` carries the series of seven planets and Pluto's table of states; the app asks it for the Sun
 * and the Moon alone (src/data/astro/index.ts), and neither reads them: the Sun's place is the Earth's series
 * turned round, the Moon has its own. In the product's build those eight tables are emptied (each becomes `null`,
 * so a call that reached one would throw and never answer with a wrong number). Earth's series, the Moon's,
 * nutation and precession stay whole. The source, the tests and the dev server read the whole library.
 *
 * THE GUARDS, all three held by the build (tools/build.mjs) and by tests/tools-lean.test.mjs:
 * - `astroUse` reads every file under src/: the library is asked for by a plain list of names alone, each one of
 *   `ASTRO_CALLED` (or `Body`, or a type); `Body` is followed by `.Sun` or `.Moon` or stands as a type, is never
 *   handed on by an `export`, and nothing is cast to it. Anything else fails the build.
 * - `leanAstroText` fails when a table is not where it stood, or holds anything but numbers.
 * - tests/astro-lean.test.mjs runs this step's own output beside the whole library: the ten called functions
 *   answer number for number.
 */
export const ASTRO_FILE = 'node_modules/astronomy-engine/esm/astronomy.js';
export const ASTRO_BODIES = ['Sun', 'Moon'];
export const ASTRO_CALLED = ['Equator', 'Horizon', 'Illumination', 'MakeTime', 'MoonPhase', 'Observer', 'SearchAltitude', 'SearchMoonPhase', 'SearchRiseSet', 'SiderealTime'];
export const ASTRO_EMPTIED = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const ASTRO_NAME = /(['"])astronomy-engine\1/g;

/** The place just after the `]` that closes the `[` at `open`; the text between must hold numbers alone. */
function tableEnd(text, open, what) {
  let depth = 0;
  for (let at = open; at < text.length; at += 1) {
    const char = text[at];
    if (char === '[') depth += 1;
    else if (char === ']') { depth -= 1; if (depth === 0) return at + 1; }
    else if (!/[\s\d.eE+\-,]/.test(char)) throw new Error(`astronomy-engine: ${what} holds "${text.slice(at, at + 20)}", not numbers alone: the library is not the one this step was written for`);
  }
  throw new Error(`astronomy-engine: ${what} is never closed`);
}

/** The library's text with the eight tables emptied: `{ code, saved, tables }`. Throws when one is not found. */
export function leanAstroText(text) {
  const cuts = [];
  const head = text.indexOf('\nconst vsop = {\n');
  if (head < 0) throw new Error('astronomy-engine: `const vsop = {` is not in the library');
  const close = text.indexOf('\n};', head);
  for (const name of ASTRO_EMPTIED) {
    const mark = `\n    ${name}: [`;
    const at = text.indexOf(mark, head);
    if (at < 0 || at > close || text.indexOf(mark, at + 1) >= 0) throw new Error(`astronomy-engine: the series of ${name} is not found once inside \`vsop\``);
    const open = at + mark.length - 1;
    cuts.push({ from: open, to: tableEnd(text, open, `the series of ${name}`), name });
  }
  if (!text.slice(head, close).includes('\n    Earth: [')) throw new Error('astronomy-engine: the series of Earth is not inside `vsop`');
  const mark = '\nconst PlutoStateTable = [';
  const at = text.indexOf(mark);
  if (at < 0 || text.indexOf(mark, at + 1) >= 0) throw new Error('astronomy-engine: `const PlutoStateTable = [` is not found once');
  const open = at + mark.length - 1;
  cuts.push({ from: open, to: tableEnd(text, open, 'the table of Pluto\'s states'), name: 'Pluto' });
  cuts.sort((a, b) => a.from - b.from);
  let code = '';
  let last = 0;
  for (const cut of cuts) {
    if (cut.from < last) throw new Error('astronomy-engine: two tables lie over one another');
    code += `${text.slice(last, cut.from)}null`;
    last = cut.to;
  }
  code += text.slice(last);
  return { code, saved: text.length - code.length, tables: cuts.map((cut) => cut.name) };
}

/**
 * What the files under src/ ask of the library, and every way they step outside the ruled use: `{ files, names,
 * faults }`. `files`: `[{ path, source }]`. A fault is one line of text; the build fails on any.
 */
export function astroUse(files) {
  const faults = [];
  const names = new Set();
  const users = [];
  for (const file of files) {
    if (!/\.tsx?$/.test(file.path) || /\.(test|d)\.tsx?$/.test(file.path)) continue;
    const quoted = [...file.source.matchAll(ASTRO_NAME)].length;
    if (quoted === 0) continue;
    users.push(file.path);
    const lineOf = (at) => file.source.slice(0, at).split('\n').length;
    const imports = [...file.source.matchAll(/\bimport\s+(type\s+)?([^;'"]*?)\s*from\s*(['"])astronomy-engine\3/g)];
    if (imports.length !== quoted) faults.push(`${file.path}: the library is named ${quoted} time(s) and asked for by a plain \`import { ... } from\` ${imports.length} time(s): no other way of reaching it is allowed`);
    const spans = [];
    for (const found of imports) {
      spans.push([found.index, found.index + found[0].length]);
      const list = /^\{([\s\S]*)\}$/.exec(found[2].trim());
      if (!list) { faults.push(`${file.path}:${lineOf(found.index)}: the library is asked for whole or by a default name ("${found[2].trim().slice(0, 40)}"): a list of names alone is allowed`); continue; }
      for (const raw of list[1].split(',').map((one) => one.trim()).filter((one) => one !== '')) {
        const typed = Boolean(found[1]) || /^type\s/.test(raw);
        const name = raw.replace(/^type\s+/, '');
        if (/\sas\s/.test(name)) { faults.push(`${file.path}:${lineOf(found.index)}: "${raw}" renames a name of the library`); continue; }
        if (typed) continue;
        if (name === 'Body') continue;
        if (!ASTRO_CALLED.includes(name)) faults.push(`${file.path}:${lineOf(found.index)}: \`${name}\` is not one of the ten functions the emptied library is proven for (${ASTRO_CALLED.join(', ')})`);
        else names.add(name);
      }
    }
    for (const found of file.source.matchAll(/\bBody\b/g)) {
      if (spans.some(([from, to]) => found.index >= from && found.index < to)) continue;
      const before = file.source.slice(Math.max(0, found.index - 40), found.index);
      const after = file.source.slice(found.index + 4, found.index + 40);
      const line = `${file.path}:${lineOf(found.index)}`;
      const member = /^\s*\.\s*(\w+)/.exec(after);
      if (member) { if (!ASTRO_BODIES.includes(member[1])) faults.push(`${line}: \`Body.${member[1]}\`: the product's library answers for ${ASTRO_BODIES.join(' and ')} alone`); continue; }
      if (/^\s*\[/.test(after)) { faults.push(`${line}: \`Body[...]\`: a body is named by \`Body.Sun\` or \`Body.Moon\` alone`); continue; }
      if (/\bas\s+$/.test(before)) { faults.push(`${line}: a value is cast to \`Body\``); continue; }
      if (/\bexport\b[^;\n]*$/.test(before) && !/\bfunction\b|=>|\(/.test(before.slice(before.lastIndexOf('export')))) { faults.push(`${line}: \`Body\` is handed on by an export`); continue; }
      if (!/:\s*$/.test(before)) faults.push(`${line}: \`Body\` stands neither before \`.Sun\` or \`.Moon\` nor as a type after a colon`);
    }
  }
  return { files: users, names: [...names].sort(), faults };
}

/** The step for Vite's build: the library's one file before anything else reads it. */
export function leanAstro() {
  // By the file's last names, not under the root: node_modules may be a link to a folder elsewhere.
  const file = `/${ASTRO_FILE}`;
  const totals = { tables: 0, saved: 0 };
  return {
    name: 'lean-astro',
    enforce: 'pre',
    apply: 'build',
    totals,
    transform(code, id) {
      if (!id.split('?')[0].replace(/\\/g, '/').endsWith(file)) return null;
      const lean = leanAstroText(code);
      totals.tables = lean.tables.length;
      totals.saved = lean.saved;
      return { code: lean.code, map: null };
    },
  };
}

/**
 * THE LIBRARY'S NOTICE IN THE PRODUCT (fault 167; kit/spec/DATA.md line 1330, "the licence text ships with the
 * app"; the lead's ruling of Dec 6, 2026, 11:15 PM MT). The library is under the MIT licence, whose words ask that
 * its notice stand in every copy. The product carries it as a text file beside the program, the way the font's
 * licence ships beside the font, and not as a comment inside the program.
 *
 * The text is the library's OWN head comment, read by the build from the very file the product is built from
 * (`ASTRO_FILE`), so it cannot drift from the installed version: from the line of "Astronomy library for
 * JavaScript" through the last "SOFTWARE.", whole, as it stands there. One line of ours stands above it: the
 * package's name and version, and that the copy shipped is changed where the build emptied its tables.
 *
 * `astroNotice` throws when the comment is not found whole; the build fails by it, and fails when the product does
 * not hold the file with that text (tools/build.mjs). tests/tools-lean.test.mjs holds both.
 */
export const ASTRO_NOTICE_FILE = 'licences/astronomy-engine.txt';
const ASTRO_NOTICE_FIRST = 'Astronomy library for JavaScript';
const ASTRO_NOTICE_LAST = 'SOFTWARE.';

/** The library's head comment from its first line of words through the last "SOFTWARE.", letter for letter. Throws when it is not whole. */
export function astroNotice(text) {
  const fail = (what) => { throw new Error(`astronomy-engine: its notice is not whole: ${what}; the product may not ship the library without it`); };
  const open = text.indexOf('/*');
  if (open < 0 || text.slice(0, open).trim() !== '') fail('the file does not begin with a comment');
  const close = text.indexOf('*/', open);
  if (close < 0) fail('the head comment is never closed');
  const comment = text.slice(open, close);
  const first = comment.indexOf(ASTRO_NOTICE_FIRST);
  if (first < 0) fail(`the words "${ASTRO_NOTICE_FIRST}" are not in the head comment`);
  const last = comment.lastIndexOf(ASTRO_NOTICE_LAST);
  if (last < first) fail(`the word "${ASTRO_NOTICE_LAST}" does not end the head comment`);
  // From the start of the first line, so every line keeps the indent it has in the library.
  const notice = comment.slice(comment.lastIndexOf('\n', first) + 1, last + ASTRO_NOTICE_LAST.length);
  if (!notice.includes('MIT License')) fail('the words "MIT License" are missing');
  if (!/^\s*Copyright \(c\) \S.*$/m.test(notice)) fail('no "Copyright (c)" line');
  const grant = notice.indexOf('Permission is hereby granted');
  if (grant < 0) fail('the words "Permission is hereby granted" are missing');
  if (grant < notice.search(/^\s*Copyright \(c\) /m)) fail('the grant stands before the copyright line');
  if (!notice.includes('The above copyright notice and this permission notice shall be included')) fail('the condition that the notice be included is missing');
  if (!notice.includes('THE SOFTWARE IS PROVIDED "AS IS"')) fail('the words THE SOFTWARE IS PROVIDED "AS IS" are missing');
  return notice;
}

/** Our one line above the notice: the package and its version, and whether the copy shipped is changed. */
export function astroNoticeHead(version, changed) {
  return changed
    ? `astronomy-engine ${version}, shipped with this app as a changed copy: the tables of seven planets and of Pluto are emptied. Its notice follows as it stands in the library.`
    : `astronomy-engine ${version}, shipped with this app. Its notice follows as it stands in the library.`;
}

/** The file's whole text: our line, an empty line, the library's notice, a last line end. */
export function astroNoticeText(library, version, changed) {
  return `${astroNoticeHead(version, changed)}\n\n${astroNotice(library)}\n`;
}

/**
 * Writes the notice into a built product (`dist`), from the library under `root`. `changed`: whether the build
 * emptied the library's tables. Gives the file's path within the product and its bytes. Throws when the library's
 * comment is not whole or its version cannot be read.
 */
export function shipAstroNotice(root, dist, changed) {
  const library = readFileSync(join(root, ASTRO_FILE), 'utf8');
  const version = JSON.parse(readFileSync(join(root, 'node_modules/astronomy-engine/package.json'), 'utf8')).version;
  if (typeof version !== 'string' || version === '') throw new Error('astronomy-engine: its package states no version');
  const text = astroNoticeText(library, version, changed);
  const file = join(dist, ASTRO_NOTICE_FILE);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  return { file: ASTRO_NOTICE_FILE, bytes: Buffer.byteLength(text), version };
}

/** What is wrong with the notice a product holds, one line each; none where it holds the library's own, whole. */
export function astroNoticeProblems(root, dist) {
  const file = join(dist, ASTRO_NOTICE_FILE);
  if (!existsSync(file)) return [`${ASTRO_NOTICE_FILE} is missing: the product ships astronomy-engine without its notice`];
  let notice;
  try { notice = astroNotice(readFileSync(join(root, ASTRO_FILE), 'utf8')); } catch (error) { return [error.message]; }
  const held = readFileSync(file, 'utf8');
  const at = held.indexOf('\n\n');
  if (at < 0 || held.slice(at + 2) !== `${notice}\n`) return [`${ASTRO_NOTICE_FILE} does not hold the library's notice letter for letter`];
  if (!held.startsWith('astronomy-engine ')) return [`${ASTRO_NOTICE_FILE} does not begin with the package's name and version`];
  return [];
}
