// The shader guard's reading (kit/03-METHOD.md, 16. Devices and budgets): in
// every piece of shader text under src/, a bare pow, normalize, asin, acos or
// atan; the textures a fragment shader reads; any point drawn. The shader text
// is found in the code's own strings by the parser Vite ships (rolldown), so a
// `.normalize()` of the TypeScript round it is never taken for a shader's.
//
// TWO NETS UNDER THAT READING (the lead's ruling of Dec 10, 2026, 7:55 PM MT, (f)). The reading goes by a string's
// LOOKS (`LOOKS_LIKE_GLSL`: a `main`, a uniform, a typed function), and a piece of shader text that holds none of
// those marks was passed over with its bare calls: a line of statements put into a shader by `${...}` (found Dec 10:
// three bare `normalize(` in one such line and a bare `atan(` in another, src/world/glass/shaders.ts).
//   1. THE STATIC LINE, here (`scanSource`): a string passed over that holds a STATEMENT of shader text is read for
//      bare calls too. Its textures and points are not read: those are counted in a whole shader text.
//   2. THE BUILT TEXT, in tools/compile.mjs: every shader text the built app hands the graphics driver is read for
//      bare calls as it arrives (`scanBuilt`), whatever string of src/ it came from. three's own text arrives with
//      ours; it is let out BY EXACT TEXT ONLY (tools/lib/three-rows.mjs), row by row, and the rows are counted.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { ROOT } from './facts.mjs';
import { leanZeros } from './lean.mjs';

export const GUARDED = ['pow', 'normalize', 'asin', 'acos', 'atan'];
export const MOST_TEXTURES = 16;
export const WARN_TEXTURES = 12;
export const MOST_POINT_PX = 511;

const LOOKS_LIKE_GLSL = /\b(gl_FragColor|gl_Position|gl_PointSize|gl_FragCoord|void\s+main\s*\(|uniform\s+\w+\s+\w+|varying\s+\w+\s+\w+|texture2D\s*\(|precision\s+(highp|mediump|lowp)\s)|\b(float|vec[234]|mat[234])\s+\w+\s*\([^)]*\)\s*\{/;
const BARE = new RegExp(`(?<![\\w.])(${GUARDED.join('|')})\\s*\\(`, 'g');
/** A statement of shader text, widely: a typed name, or a call of one of the language's own functions, and a semicolon after it. */
const STATEMENT = /(\b(vec[234]|mat[234]|float|int|bool)\s+\w+\s*(=|;|,)|\b(clamp|mix|smoothstep|step|dot|cross|exp|length|texture2D|max|min|pow|normalize|fract|floor|abs|sin|cos|atan|asin|acos|sqrt|reflect|refract)\s*\()[\s\S]*;/;
const guardOf = (name) => `safe${name[0].toUpperCase()}${name.slice(1)}`;
const blank = (text) => text.replace(/[^\n]/g, ' ');

/** Comments blanked, every character kept in its place. */
function withoutComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/\/\/[^\n]*/g, blank);
}

/** The bodies of the guard functions themselves (`safePow`, `safeNormalize2`, ...) blanked: the one place a bare call belongs. */
function withoutGuards(text) {
  let out = text;
  const head = /\b(?:float|vec[234])\s+safe[A-Z]\w*\s*\([^)]*\)\s*\{/g;
  for (let found = head.exec(text); found; found = head.exec(text)) {
    let depth = 1;
    let at = found.index + found[0].length;
    while (at < text.length && depth > 0) {
      if (text[at] === '{') depth += 1;
      else if (text[at] === '}') depth -= 1;
      at += 1;
    }
    out = out.slice(0, found.index) + blank(text.slice(found.index, at)) + out.slice(at);
  }
  return out;
}

/** Every string of a parsed file: its text with each `${...}` blanked to `_I_`, and where it starts in the source. */
function stringsOf(source, lang) {
  const found = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const one of node) walk(one);
      return;
    }
    if (node.type === 'TemplateLiteral') {
      let text = source.slice(node.start, node.end);
      for (let i = 0; i + 1 < node.quasis.length; i += 1) {
        // Between two quasis lies `${expression}`: blanked in place, with a name left so `pow(${x}, 2.0)` still reads as a call.
        const from = node.quasis[i].end - node.start;
        const to = node.quasis[i + 1].start - node.start;
        text = text.slice(0, from) + '_I_'.padEnd(to - from, ' ').slice(0, to - from).replace(/ /g, (space, at) => (text[from + at] === '\n' ? '\n' : ' ')) + text.slice(to);
      }
      found.push({ text, start: node.start, interpolations: node.expressions.length });
      walk(node.expressions);
      return;
    }
    if (node.type === 'Literal' && typeof node.value === 'string') {
      found.push({ text: source.slice(node.start, node.end), start: node.start, interpolations: 0 });
      return;
    }
    for (const key of Object.keys(node)) if (key !== 'type') walk(node[key]);
  };
  walk(parseAst(source, { lang }));
  return found;
}

const lineOf = (source, offset) => source.slice(0, offset).split('\n').length;

/** The samplers a piece of shader text declares: [count, how many of them could not be counted exactly]. */
function texturesOf(text) {
  let count = 0;
  let unsure = 0;
  for (const found of text.matchAll(/uniform\s+(?:(?:lowp|mediump|highp)\s+)?[iu]?sampler\w+\s+([^;]+);/g)) {
    for (const name of found[1].split(',')) {
      const many = /\[\s*(\w+)\s*\]/.exec(name);
      if (!many) count += 1;
      else if (/^\d+$/.test(many[1])) count += Number(many[1]);
      else {
        count += 1;
        unsure += 1;
      }
    }
  }
  return [count, unsure];
}

/** One file's findings. `path` is only written into the lines. */
export function scanSource(path, source) {
  const fails = [];
  const warns = [];
  const shaders = [];
  const plain = /\.(glsl|vert|frag)$/.test(path);
  const strings = plain ? [{ text: source, start: 0, interpolations: 0 }] : stringsOf(source, path.endsWith('.tsx') ? 'tsx' : 'ts');
  for (const string of strings) {
    const looks = plain || LOOKS_LIKE_GLSL.test(string.text);
    // The static line: a string that does not look like a shader and holds a statement of shader text is a piece of one.
    if (!looks && !STATEMENT.test(withoutComments(string.text))) continue;
    const text = withoutGuards(withoutComments(string.text));
    const at = (offset) => `${path}:${lineOf(source, string.start + offset)}`;
    for (const found of text.matchAll(BARE)) fails.push(`${at(found.index)}: a bare ${found[1]}( in ${looks ? 'a shader' : 'a piece of shader text (a string of statements, put into a shader where it is named)'}; use the guarded one (${guardOf(found[1])})`);
    if (!looks) continue;
    const fragment = /gl_FragColor|\bout\s+(?:(?:lowp|mediump|highp)\s+)?vec4\b/.test(text);
    if (fragment) {
      const [textures, unsure] = texturesOf(text);
      shaders.push({ at: at(0), textures, interpolations: string.interpolations });
      const more = string.interpolations > 0 || unsure > 0 ? ' at least (text put in by ${...} is not followed)' : '';
      if (textures > MOST_TEXTURES) fails.push(`${at(0)}: a fragment shader reads ${textures} textures${more}; the limit is ${MOST_TEXTURES}`);
      else if (textures > WARN_TEXTURES) warns.push(`${at(0)}: a fragment shader reads ${textures} textures${more}; over ${WARN_TEXTURES}`);
    }
    for (const found of text.matchAll(/gl_PointSize\s*=\s*([^;]+);/g)) {
      const value = found[1].trim();
      const bound = /^(?:min\s*\((?:.*),\s*([\d.]+)\s*\)|clamp\s*\((?:.*),\s*([\d.]+)\s*\)|([\d.]+))$/s.exec(value);
      const most = bound ? Number(bound[1] ?? bound[2] ?? bound[3]) : null;
      if (most === null || most > MOST_POINT_PX) fails.push(`${at(found.index)}: a point that can be larger than ${MOST_POINT_PX} px (gl_PointSize = ${value}); bound it with min(..., ${MOST_POINT_PX}.0)`);
      else warns.push(`${at(found.index)}: a point is drawn (gl_PointSize, at most ${most} px); the plan uses none`);
    }
  }
  if (!plain) {
    for (const found of source.matchAll(/\bPointsMaterial\b|\bnew\s+(?:THREE\.)?Points\s*\(/g)) {
      const where = `${path}:${lineOf(source, found.index)}`;
      if (found[0].includes('PointsMaterial')) fails.push(`${where}: PointsMaterial draws points its own shader does not bound to ${MOST_POINT_PX} px`);
      else warns.push(`${where}: points are drawn; the plan uses none`);
    }
  }
  return { fails, warns, shaders };
}

/**
 * A shader text in ONE FORM whatever build wrote it, for the built text's reading: comments out, the bodies of the
 * guard functions out, a `#` line ended as a statement is, no white space but one space between two words, and a
 * number's bare zeros as the lean build writes them (`1.0` is `1.`, `0.5` is `.5`; tools/lib/lean.mjs). The plain
 * build's text and the lean build's are the same text in this form, and so are three's source and what three hands
 * the driver from it.
 */
export function builtForm(text) {
  return withoutGuards(withoutComments(String(text)))
    .replace(/^[ \t]*#[^\n]*$/gm, ';')
    .replace(/\s+/g, ' ')
    .replace(/ ?([^\w ]) ?/g, '$1')
    .replace(/(?<![\w.])(\d+)\.0+(?![\w.])/g, '$1.')
    .replace(/(?<![\w.])0\.(?=\d)/g, '.')
    .trim();
}

/** The rows of a shader text that hold a bare call: each statement of its one form (cut at `;`, `{` and `}`), with the calls it holds. */
export function bareRows(text) {
  const rows = [];
  for (const statement of builtForm(text).split(/[;{}]/)) {
    const calls = [...statement.matchAll(BARE)].map((found) => found[1]);
    if (calls.length > 0) rows.push({ row: statement.trim(), calls });
  }
  return rows;
}

/**
 * The built text's reading: every bare call in `texts` (the shader texts a page handed the driver, as handed).
 * A row that is one of `threeRows` TO THE LETTER is three's own and is blanked; every other row fails. Returns
 * `{ texts, fails: [{ row, calls, in }], blanked: [{ row, in }] }`, each row once with the count of texts it is in.
 */
export function scanBuilt(texts, threeRows) {
  const own = new Set(threeRows);
  const fails = new Map();
  const blanked = new Map();
  for (const text of texts) {
    const seen = new Set();
    for (const { row, calls } of bareRows(text)) {
      if (seen.has(row)) continue;
      seen.add(row);
      const into = own.has(row) ? blanked : fails;
      const held = into.get(row) ?? { row, calls, in: 0 };
      held.in += 1;
      into.set(row, held);
    }
  }
  return { texts: texts.length, fails: [...fails.values()], blanked: [...blanked.values()].map(({ row, in: count }) => ({ row, in: count })) };
}

/** The lines of a built reading for one page: one for each row that failed. */
export function builtFailLines(page, found, most = 200) {
  return found.fails.map((one) => `${page}: a bare ${[...new Set(one.calls)].join('(, ')}( in a shader text the built app hands the driver (in ${one.in} of the page's ${found.texts} texts), not three's own by its exact text; use the guarded one (${[...new Set(one.calls)].map(guardOf).join(', ')}): "${one.row.length > most ? `${one.row.slice(0, most)}...` : one.row}"`);
}

/**
 * Every piece of shader text under src/, for the compile read's count (tools/compile.mjs): each string strict reads
 * as shader text, where it is, whether it holds a `main`, and its pieces: the text between its `${...}` and its
 * `#include` lines, comments and all white space out, those of `least` characters and more. A piece is the text
 * as it must reach the graphics card whatever is put between the pieces, and however the build made it lean.
 * tools/lib/lean.mjs takes out notes and spaces, and in the product's build a number's zeros too (`0.0` is `0.`,
 * since Dec 10, 2026): so each text also carries `zeroless`, the same pieces one for one with every number written
 * the build's leanest way (`leanZeros`, read before the white space goes: beside a letter a number is not one).
 * The count searches for `zeroless` in the driver's text put the same way, so a number is found whether the build
 * took its zeros or left them; `pieces` stay as written, for the lines that name a piece. The digits and dots that
 * touch a piece's two ends are left out of `zeroless`: what a `${...}` holds may be the rest of the number, and
 * then no one can say here how the whole number is written leanest.
 * `named`: a spelling of names laid on each piece before its numbers and its white space go (the product ships the
 * shaders' own names short, tools/lib/shader-names.mjs); `zeroless` is then in that spelling too, `pieces` never.
 */
export function shaderPieces(least = 32, files = sourceFiles(), named = null) {
  const found = [];
  for (const file of files) {
    const path = relative(ROOT, file);
    const source = readFileSync(file, 'utf8');
    const plain = /\.(glsl|vert|frag)$/.test(path);
    const strings = plain ? [{ text: source, start: 0, interpolations: 0 }] : stringsOf(source, path.endsWith('.tsx') ? 'tsx' : 'ts');
    for (const string of strings) {
      if (!plain && !LOOKS_LIKE_GLSL.test(string.text)) continue;
      // A quoted string's own escapes, and the quotes or backticks round it.
      let text = plain ? string.text : string.text.slice(1, -1);
      if (!plain) text = text.replace(/\\n/g, '\n').replace(/\\t/g, ' ').replace(/\\(['"`$\\])/g, '$1');
      // A piece put in at the end of a note's line (`// the pans: nothing read with no pans.${PANS}   // the plate`) is
      // still a piece put in: the note ends there, and the two texts on its sides are two pieces, not one.
      text = text.replace(/^([^\n]*?\/\/[^\n]*?)(\$\{_I_\s*\})(?=[ \t]*(?:\/\/[^\n]*)?$)/gm, '$1\n$2\n');
      const cut = withoutComments(text).split(/\$\{_I_\s*\}|^[ \t]*#include[^\n]*$/m).filter((piece) => piece.replace(/\s+/g, '').length >= least);
      const pieces = cut.map((piece) => piece.replace(/\s+/g, ''));
      const zeroless = cut.map((piece) => leanZeros((named ? named(piece) : piece).replace(/^[\d.]+/, '').replace(/[\d.]+$/, '')).replace(/\s+/g, ''));
      found.push({ at: `${path}:${lineOf(source, string.start)}`, main: /void\s+main\s*\(/.test(text), fragment: /gl_FragColor|\bout\s+(?:(?:lowp|mediump|highp)\s+)?vec4\b/.test(text), pieces, zeroless });
    }
  }
  return found;
}

/** Every file of src/ that can hold shader text, tests left out. */
export function sourceFiles(folder = join(ROOT, 'src')) {
  const files = [];
  const walk = (at) => {
    for (const name of readdirSync(at).sort()) {
      const full = join(at, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(ts|tsx|glsl|vert|frag)$/.test(name) && !/\.(test|d)\.tsx?$/.test(name)) files.push(full);
    }
  };
  walk(folder);
  return files;
}

export function scanAll() {
  const fails = [];
  const warns = [];
  const shaders = [];
  const files = sourceFiles();
  for (const file of files) {
    const found = scanSource(relative(ROOT, file), readFileSync(file, 'utf8'));
    fails.push(...found.fails);
    warns.push(...found.warns);
    shaders.push(...found.shaders);
  }
  return { files: files.length, fails, warns, shaders };
}
