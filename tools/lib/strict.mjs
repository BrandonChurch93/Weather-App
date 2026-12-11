// The shader guard's reading (kit/03-METHOD.md, 16. Devices and budgets): in
// every piece of shader text under src/, a bare pow, normalize, asin, acos or
// atan; the textures a fragment shader reads; any point drawn. The shader text
// is found in the code's own strings by the parser Vite ships (rolldown), so a
// `.normalize()` of the TypeScript round it is never taken for a shader's.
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
    if (!plain && !LOOKS_LIKE_GLSL.test(string.text)) continue;
    const text = withoutGuards(withoutComments(string.text));
    const at = (offset) => `${path}:${lineOf(source, string.start + offset)}`;
    for (const found of text.matchAll(BARE)) fails.push(`${at(found.index)}: a bare ${found[1]}( in a shader; use the guarded one (safe${found[1][0].toUpperCase()}${found[1].slice(1)})`);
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
 */
export function shaderPieces(least = 32, files = sourceFiles()) {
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
      const zeroless = cut.map((piece) => leanZeros(piece.replace(/^[\d.]+/, '').replace(/[\d.]+$/, '')).replace(/\s+/g, ''));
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
