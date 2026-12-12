// The methods of three that nothing names (the lead's ruling D588 of Dec 11, 2026, 7:03 PM MT, row 2: the lean rows
// the coverage read of 16 pages pointed at).
//
// WHY: the bundler leaves out a function of three that nothing reads, but never a method of a class nor a function
// written on `this`: it cannot know what a name on an object reaches. The coverage read of main 9a6f5cf5 found
// 45,059 B as sent of three that never ran on 16 pages, most of it such methods (`fromJSON`, `computeTangents`,
// `copyTextureToTexture`, a vector's `ceil`).
//
// THE RULE is by the name alone, and is read from the tree at every build; no list is kept by hand. A piece is
//   - a method, getter or setter of a class of three (not its constructor, not a name in brackets),
//   - a statement `this.name = function ...` or `this.name = someName;` in a body,
//   - a function declared inside another's body,
//   - a class or a function declared at the top of a file (the bundler would drop one that nothing reads; here it is
//     known to leave, so what it alone names can leave with it),
// and it leaves when its name is written NOWHERE else: not in any file of src/, tools/, tests/ or lab/ (as a word of
// the whole text, notes and strings too: the film and the tests ask the page for things by name), and not in three's
// own two files outside the pieces that leave with it (as a name of the code or as a word of a string: a name put
// together at run time from a string's words stays). Pieces that only name each other leave together. So nothing that
// stays can ask for a piece that left, whatever page, size, level or hour is drawn: this is not a reading of what
// ran. The names the language or the browser itself calls stay (`KEPT`).
//
// WHAT IT IS NOT: a count of what ran. A method that never ran but is named by code that stays, stays.
//
// THE PROOFS: tests/tools-three-methods.test.mjs (the rule, on small texts and on three's own files); the build
// fails where a name that left is still written in three's text as the build hands it over; tools/compile.mjs on
// 16 pages (a missing method is a page error at once); tests/build-lean.mjs (both builds draw the same stills).
// BUILD_THREE_METHODS=0 ships three with them.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseAst } from 'rolldown/parseAst';

/** The two files of three the product reads, by their last names (node_modules may be a link). */
export const THREE_FILES = ['/three/build/three.core.js', '/three/build/three.module.js'];
/** Names the language or the browser calls itself: never taken, whoever names them. */
export const KEPT = new Set(['constructor', 'toString', 'toJSON', 'valueOf', 'toLocaleString', 'then', 'catch', 'finally', 'next', 'return', 'throw', 'handleEvent', 'length', 'name', 'prototype']);
/** The folders whose every word is a name in use. */
export const NAMING_FOLDERS = ['src', 'tools', 'tests', 'lab'];

const WORD = /[A-Za-z_$][\w$]*/g;

/** Every word of the files under `folders` of `root` (.ts, .tsx, .mjs, .js, .json, .html): the names the tree uses. */
export function namedWords(root, folders = NAMING_FOLDERS, self = '/tools/lib/three-methods.mjs') {
  const words = new Set();
  const walk = (folder) => {
    let names;
    try { names = readdirSync(folder); } catch { return; }
    for (const name of names) {
      if (name === 'node_modules' || name.startsWith('.')) continue;
      const path = join(folder, name);
      const stat = statSync(path);
      if (stat.isDirectory()) walk(path);
      else if (/\.(?:tsx?|mjs|js|json|html)$/.test(name) && stat.size < 4_000_000 && !path.replace(/\\/g, '/').endsWith(self)) {
        for (const found of readFileSync(path, 'utf8').matchAll(WORD)) words.add(found[0]);
      }
    }
  };
  for (const folder of folders) walk(join(root, folder));
  return words;
}

/**
 * The pieces of one text and where each name is written. `pieces`: `{ name, start, end, form, parent }`, `parent` the
 * piece it stands in or -1. `uses`: a name to the list of piece numbers it is written in, each the innermost (-1:
 * outside every piece). A piece's own name where it is declared is no use of it. `lists`: the lists of names a file
 * hands out or takes in (`export { A, B }`, `import { A } from`), each `{ start, end, names: [{ name, start, end }] }`:
 * a name in such a list is no use of it either (a class nothing else names leaves, and its name leaves the lists).
 */
export function piecesOf(code) {
  const pieces = [];
  const lists = [];
  const uses = new Map();
  const use = (name, at) => { const list = uses.get(name); if (list) list.push(at); else uses.set(name, [at]); };
  const words = (text, at) => { for (const found of String(text).matchAll(WORD)) use(found[0], at); };
  const walk = (node, at, inBody, inFunction) => {
    if (!node || typeof node.type !== 'string') return;
    let inside = at;
    let skip = null; // the node of this piece's own declared name
    let piece = null;
    if (node.type === 'MethodDefinition' && !node.computed && node.key.type === 'Identifier' && node.kind !== 'constructor') {
      piece = { name: node.key.name, form: node.kind === 'method' ? 'method' : node.kind };
      skip = node.key;
    } else if (inBody && node.type === 'ExpressionStatement' && node.expression.type === 'AssignmentExpression' && node.expression.operator === '='
      && node.expression.left.type === 'MemberExpression' && !node.expression.left.computed && node.expression.left.object.type === 'ThisExpression'
      && node.expression.left.property.type === 'Identifier'
      && ['FunctionExpression', 'ArrowFunctionExpression', 'Identifier'].includes(node.expression.right.type)) {
      piece = { name: node.expression.left.property.name, form: 'written on this' };
      skip = node.expression.left.property;
    } else if (inBody && node.type === 'FunctionDeclaration' && node.id) {
      piece = { name: node.id.name, form: inFunction ? 'function' : 'top' };
      skip = node.id;
    } else if (inBody && !inFunction && node.type === 'ClassDeclaration' && node.id) {
      piece = { name: node.id.name, form: 'top' };
      skip = node.id;
    }
    if (piece) { inside = pieces.length; pieces.push({ ...piece, start: node.start, end: node.end, parent: at }); }
    if ((node.type === 'ExportNamedDeclaration' && !node.declaration) || node.type === 'ImportDeclaration') {
      const names = [];
      for (const one of node.specifiers ?? []) {
        const [a, b] = one.type === 'ExportSpecifier' ? [one.local, one.exported] : one.type === 'ImportSpecifier' ? [one.imported, one.local] : [null, null];
        const nameOf = (side) => (side?.type === 'Identifier' ? side.name : null);
        if (a && b && nameOf(a) !== null && nameOf(a) === nameOf(b)) names.push({ name: a.name, start: one.start, end: one.end });
        else { names.push({ name: null, start: one.start, end: one.end }); walk(one, at, false, inFunction); } // under another name: both stay in use
      }
      if (names.length > 0) lists.push({ start: names[0].start, end: names[names.length - 1].end, names });
      return;
    }
    if (node.type === 'Identifier') use(node.name, at);
    else if (node.type === 'Literal' && typeof node.value === 'string') words(node.value, at);
    else if (node.type === 'TemplateElement') words(node.value.raw, at);
    const deeper = inFunction || /Function/.test(node.type) || node.type === 'MethodDefinition' || node.type === 'ClassDeclaration' || node.type === 'ClassExpression';
    for (const key of Object.keys(node)) {
      if (key === 'type' || key === 'start' || key === 'end') continue;
      const value = node[key];
      const body = key === 'body' && (node.type === 'BlockStatement' || node.type === 'Program');
      if (Array.isArray(value)) { for (const one of value) if (one !== skip) walk(one, inside, body, deeper); }
      else if (value && typeof value === 'object' && value !== skip) walk(value, inside, false, deeper);
    }
  };
  walk(parseAst(code, { lang: 'js' }), -1, false, false);
  return { pieces, uses, lists };
}

/** Whether a piece leaves: its own name is in `gone`, or it stands in a piece that leaves. */
const leaves = (pieces, at, gone) => at !== -1 && (gone.has(pieces[at].name) || leaves(pieces, pieces[at].parent, gone));

/**
 * The names that leave: of the pieces of `texts` (three's files as read), each name that `named` (the tree's words)
 * does not hold, `KEPT` does not hold, and that is written only inside pieces that leave too. `read`: what
 * `piecesOf` found of each text, in order.
 */
export function unnamed(texts, named) {
  const read = texts.map(piecesOf);
  const gone = new Set();
  for (const { pieces } of read) for (const piece of pieces) if (!named.has(piece.name) && !KEPT.has(piece.name)) gone.add(piece.name);
  for (let changed = true; changed;) {
    changed = false;
    for (const name of [...gone]) {
      const stays = read.some(({ pieces, uses }) => (uses.get(name) ?? []).some((at) => !leaves(pieces, at, gone)));
      if (stays) { gone.delete(name); changed = true; }
    }
  }
  return { gone, read };
}

/**
 * A text without its pieces whose names are in `gone`, and without those names in its lists: `{ text, cut: [{ name,
 * form, text }], left }` (`cut`: the outermost pieces that left, a piece inside one not named again; `left`: names of
 * `gone` still written in the text handed on).
 */
export function dropUnnamed(code, gone) {
  const { pieces, lists } = piecesOf(code);
  const edits = [];
  for (const piece of pieces) if (gone.has(piece.name)) edits.push({ start: piece.start, end: piece.end, put: '', piece });
  for (const list of lists) {
    if (!list.names.some((one) => one.name !== null && gone.has(one.name))) continue;
    edits.push({ start: list.start, end: list.end, put: list.names.filter((one) => one.name === null || !gone.has(one.name)).map((one) => code.slice(one.start, one.end)).join(', ') });
  }
  edits.sort((a, b) => a.start - b.start || b.end - a.end);
  let out = '';
  let at = 0;
  const cut = [];
  for (const edit of edits) {
    if (edit.start < at) continue; // inside a piece that already left
    out += code.slice(at, edit.start) + edit.put;
    at = edit.end;
    if (edit.piece) cut.push({ name: edit.piece.name, form: edit.piece.form, text: code.slice(edit.start, edit.end) });
  }
  const text = at === 0 ? code : out + code.slice(at);
  const after = piecesOf(text);
  const left = [...gone].filter((name) => (after.uses.get(name) ?? []).length > 0);
  return { text, cut, left };
}

/**
 * The very text of each piece that leaves, for the proof that reads the build (tests/build-lean.mjs): `[{ name, form,
 * text, reads }]`, `reads` 'method' where the text is read inside a class and 'statements' where it stands as it is.
 * `root`: the tree; `whole`: three's two files as the disk holds them (the names that leave are decided there);
 * `handed`: the same two as the earlier steps hand them on (the pieces are taken there, so no word is held twice).
 */
export function unnamedTexts(root, whole, handed = whole) {
  const { gone } = unnamed(whole, namedWords(root));
  return handed.flatMap((text) => dropUnnamed(text, gone).cut).map((one) => ({ ...one, reads: ['method', 'get', 'set'].includes(one.form) ? 'method' : 'statements' }));
}

/** The file of three an address is, or null: the last names of the path, whatever follows a `?`. */
export const threeFileOf = (id) => THREE_FILES.find((end) => id.split('?')[0].replace(/\\/g, '/').endsWith(end)) ?? null;

/**
 * The build's step. `root`: the tree; `files`: the two files of three as they stand on the disk, by their paths
 * (read once at the start: the names that leave are decided on three whole, before any other step cut it, so a
 * name another step's cut happened to free is not taken here). Fails the build where a file of three never passed,
 * and where a name that left is still written in what the step hands on.
 */
export function threeMethods(root, paths) {
  const { gone } = unnamed(paths.map((path) => readFileSync(path, 'utf8')), namedWords(root));
  const totals = { names: gone.size, pieces: 0, chars: 0, files: 0, cut: [] };
  return {
    name: 'weather-app:three-methods',
    totals,
    transform(code, id) {
      if (!threeFileOf(id)) return null;
      const lean = dropUnnamed(code, gone);
      if (lean.left.length > 0) this.error(`three: ${lean.left.length} names that left are still written in ${threeFileOf(id)} as the build hands it on (${lean.left.slice(0, 5).join(', ')}): tools/lib/three-methods.mjs`);
      totals.files += 1;
      totals.pieces += lean.cut.length;
      totals.chars += code.length - lean.text.length;
      totals.cut.push(...lean.cut.map((one) => one.name));
      return lean.cut.length === 0 ? null : { code: lean.text, map: null };
    },
    buildEnd() {
      if (totals.files !== THREE_FILES.length) this.error(`three: ${totals.files} of its ${THREE_FILES.length} files passed through the step that leaves its unnamed methods out (tools/lib/three-methods.mjs)`);
    },
    closeBundle() {
      if (totals.pieces > 0) console.log(`lean: ${totals.pieces} methods and functions of three under ${new Set(totals.cut).size} names that no file of src/, tools/, tests/ or lab/ names and nothing left of three calls, left out, ${(totals.chars / 1000).toFixed(1)} kB as written`);
    },
  };
}
