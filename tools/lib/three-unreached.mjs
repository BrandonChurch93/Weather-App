// The build step that ships three without its animation classes, which no file of the app names (the lead's ruling
// of Dec 9, 2026, 12:36 PM MT; tests/tools-three-unreached.test.mjs is its proof by reading). A bundler leaves out
// a class nothing names. three's keyframe tracks and its property binding are named by nothing in the app, and are
// shipped all the same, with the interpolants they alone reach: after each class three writes on it once more at
// the file's top level (`KeyframeTrack.prototype.ValueTypeName = ''`, `PropertyBinding.Composite = Composite`, the
// four tables on `PropertyBinding.prototype`), and a write is a thing done, which no build may leave out. The step
// takes those writes out of three's text, in the product's build alone. Then nothing names the classes and the
// bundler leaves them out: the keyframe track and its six kinds, the property binding and its composite, the five
// interpolants.
//
// THE SECOND PART (the lead's word of Dec 9, 2026, 1:28 PM MT: one step a proof): three's `toJSON` methods, which
// write a scene, a material, a geometry or a texture out as JSON for a file, and which nothing in the app calls. A
// method of a class that is kept is kept with it, called or not, so the step takes each one out of three's text: 47
// of the 52 in the file. The five left are the small ones of a value (Quaternion, Color, Box3, Sphere, Plane): the
// language itself calls a `toJSON` when a thing is handed to JSON.stringify, and a value written so reads as before.
// A page that did hand a scene's object, a material, a geometry or a texture to JSON.stringify would get its bare
// fields in place of three's file form; no file of the app's build may name `.toJSON(` (the build fails on it).
//
// THE THIRD PART (the lead's word of Dec 9, 2026, 3:27 PM MT): three's `raycast` methods, which find what a ray
// through the scene meets (picking a thing under a pointer), and the mesh's `_computeIntersections` they call. Only
// three's Raycaster calls them, and no file of the app names a Raycaster, so the bundler already leaves that class
// out; its methods ride on the kept classes all the same (Sprite, LOD, Mesh, SkinnedMesh, InstancedMesh,
// BatchedMesh, Line, Points). The step takes the nine out of three's text; Object3D's own `raycast`, which is empty,
// stays, so every object still answers the name. The build fails where a file of the app names a Raycaster, calls
// `.raycast(` or an `intersectObject`, and where what is built still holds a Raycaster's `intersectObject`.
//
// It FAILS THE BUILD where three is not the version the writes were read against, where the writes found are not
// the 24 read there, where three never passed through it, where a file of the app that the build reads names an
// animation class (it would then be shipped without the writes that make it work), and where a word of them is
// still in what was built. It is handed to the product's build by tools/build.mjs beside the other lean steps and
// under their switch (BUILD_LEAN=0 and BUILD_LEAN=shaders ship three whole): the film's page, the dev server, the
// tests, the lab's pages and the looks' builds never meet it.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { THREE_PINNED } from './three-chunks.mjs';

/** The one file of three the classes stand in, by its last names (node_modules may be a link). */
export const THREE_CORE_FILE = '/three/build/three.core.js';
/** The writes on a keyframe track's prototype and the one on the property binding itself: each a whole line of the file. */
const LINES = /^(?:(?:Boolean|Color|Number|Quaternion|String|Vector)?KeyframeTrack\.prototype\.\w+ = [^;\n]+;|PropertyBinding\.Composite = Composite;)\n/gm;
/** The four tables written on the property binding's prototype: each from its name to the line that closes it. */
const TABLES = ['BindingType', 'Versioning', 'GetterByBindingType', 'SetterByBindingTypeAndVersioning'];
/** How many writes three 0.187.0 holds: 19 lines on the tracks, one on the binding, four tables. */
export const WRITES = 24;
/** What a file of the app may not name while the step runs, and what may not be left in what is built. */
export const ANIMATION_WORDS = /\b(?:Animation(?:Mixer|Clip|Action|ObjectGroup|Utils|Loader)|\w*KeyframeTrack|PropertyBinding|PropertyMixer|\w*Interpolant)\b/;
/** The words three's own classes say of themselves in what is built (their warnings), whatever the build renames. */
export const BUILT_WORDS = /KeyframeTrack|PropertyBinding|Interpolant/;

/** A `toJSON` method of a class of three as its file writes it: one tab in, to the line that closes it. */
const TO_JSON = /\n\ttoJSON\([^)\n]*\) \{\n[\s\S]*?\n\t\}\n/g;
/** The classes whose `toJSON` stays: a value's own short form, which JSON.stringify itself may ask for. */
export const JSON_KEPT = Object.freeze(['Quaternion', 'Color', 'Box3', 'Sphere', 'Plane']);
/** How many `toJSON` methods three 0.187.0 holds in its core file, and how many of them leave. */
export const JSON_FOUND = 52;
export const JSON_METHODS = JSON_FOUND - JSON_KEPT.length;
/** What a file of the app may not do while the second part runs. */
export const JSON_WORDS = /\.toJSON\s*\(/;

/** A `raycast` method of a class of three, or the mesh's `_computeIntersections`, as its file writes it: one tab in, to the line that closes it. */
const RAYCAST = /\n\t(?:raycast|_computeIntersections)\([^)\n]*\) \{\n[\s\S]*?\n\t\}\n/g;
/** How many of them three 0.187.0 holds in its core file: eight `raycast` with a body and one `_computeIntersections`. */
export const RAY_METHODS = 9;
/** What a file of the app may not name while the third part runs. */
export const RAY_WORDS = /\bRaycaster\b|\.raycast\s*\(|\bintersectObjects?\b|_computeIntersections/;
/** What may not be left in what is built: a Raycaster's own method, or a call of the method that left. */
export const RAY_BUILT = /\bintersectObjects?\b|_computeIntersections/;

/** three's text without its `raycast` methods that have a body, how many left, and the very text of each (`cut`). */
export function dropRaycast(text) {
  const cut = [];
  const out = text.replace(RAYCAST, (method) => { cut.push(method); return '\n'; });
  return { text: out, methods: cut.length, cut };
}

/** three's text without the `toJSON` methods of every class but the kept ones: the text, how many were found, how many left, and the very text of each that left (`cut`). */
export function dropToJson(text) {
  // Each class of the file by where it begins, so a method is known by the class it stands in.
  const classes = [...text.matchAll(/\nclass (\w+)/g)].map((found) => ({ at: found.index, name: found[1] }));
  const cut = [];
  let found = 0, next = 0, owner = null;
  const out = text.replace(TO_JSON, (method, at) => {
    while (next < classes.length && classes[next].at < at) { owner = classes[next].name; next += 1; }
    found += 1;
    if (owner === null || JSON_KEPT.includes(owner)) return method;
    cut.push(method);
    return '\n';
  });
  return { text: out, found, methods: cut.length, cut };
}

/** three's text without the writes, how many left, and the very text of each (`cut`). Throws where a table is not found once. */
export function dropAnimationWrites(text) {
  const cut = [];
  let out = text.replace(LINES, (line) => { cut.push(line); return ''; });
  for (const name of TABLES) {
    const head = `\nPropertyBinding.prototype.${name} = `;
    const from = out.indexOf(head);
    if (from < 0 || out.indexOf(head, from + 1) >= 0) throw new Error(`three: PropertyBinding.prototype.${name} is not written once`);
    const close = /\n[\]}];\n/.exec(out.slice(from + 1));
    if (!close) throw new Error(`three: the table PropertyBinding.prototype.${name} does not close`);
    cut.push(out.slice(from + 1, from + 1 + close.index + close[0].length));
    out = out.slice(0, from + 1) + out.slice(from + 1 + close.index + close[0].length);
  }
  return { text: out, writes: cut.length, cut };
}

/**
 * The declarations at the top of three's core file that the bundler leaves out of the product once the cuts are
 * made, as read on the build of tree 37 (939550c6), where their words are missing as often as they hold them:
 * those that hold words of their own. The keyframe track, the property binding and the interpolant go with the
 * writes; `convertArray` is the keyframe track's, and `_reservedRe` and `_supportedObjectNames` the property
 * binding's; `ImageUtils` and `serializeImage` wrote an image out for a `toJSON`.
 */
export const BEHIND = Object.freeze(['KeyframeTrack', 'PropertyBinding', 'Interpolant', 'convertArray', '_reservedRe', '_supportedObjectNames', 'ImageUtils', 'serializeImage']);
/** A word of those that the bundler writes otherwise than three does: `_reservedRe`'s pattern, which three joins of three pieces (`'[' + _RESERVED_CHARS_RE + ']'`) and the bundler ships as one. */
export const BEHIND_WRITTEN = Object.freeze([{ name: '_reservedRe', text: '[\\[\\]\\.:\\/]' }]);

/**
 * The very text that leaves three's core file with the three parts of the step: `[{ step, name, text, reads }]`.
 * `step` 'writes', 'toJSON' or 'raycast' for what a cut takes out (`name` its number in the file's order), 'behind'
 * for a declaration of `BEHIND` and 'written' for a word of `BEHIND_WRITTEN`. `reads` says how `text` is read as
 * code: 'statements' as it stands, 'method' inside a class, 'word' as the word itself. For the proof that reads the
 * build (tests/build-lean.mjs): a word of three that is missing from the product may be missing by these and no
 * other. Throws where a declaration is not found once at the top of the file, whole after the cuts.
 */
export function unreachedTexts(coreText) {
  const writes = dropAnimationWrites(coreText);
  const methods = dropToJson(writes.text);
  const rays = dropRaycast(methods.text);
  const out = [
    ...writes.cut.map((text, at) => ({ step: 'writes', name: String(at + 1), text, reads: 'statements' })),
    ...methods.cut.map((text, at) => ({ step: 'toJSON', name: String(at + 1), text, reads: 'method' })),
    ...rays.cut.map((text, at) => ({ step: 'raycast', name: String(at + 1), text, reads: 'method' })),
  ];
  const tops = new Map();
  for (const node of parseAst(rays.text, { lang: 'js' }).body) {
    const inner = node.declaration ?? node;
    const names = inner.id ? [inner.id.name] : (inner.declarations ?? []).map((one) => one.id.name);
    for (const name of names) tops.set(name, [...(tops.get(name) ?? []), rays.text.slice(node.start, node.end)]);
  }
  for (const name of BEHIND) {
    const texts = tops.get(name) ?? [];
    if (texts.length !== 1) throw new Error(`three: ${name}, behind the unreached parts, is declared ${texts.length} times at the top of three.core.js`);
    out.push({ step: 'behind', name, text: texts[0], reads: 'statements' });
  }
  for (const one of BEHIND_WRITTEN) {
    if (!BEHIND.includes(one.name)) throw new Error(`three: ${one.name} is not on the list of what leaves behind the unreached parts`);
    out.push({ step: 'written', name: one.name, text: one.text, reads: 'word' });
  }
  return out;
}

/** The step for Vite's build. `totals` says what it did; a build of the app it never met fails. */
export function threeUnreached() {
  const totals = { writes: 0, methods: 0, rays: 0, named: [] };
  return {
    name: 'three-unreached',
    enforce: 'pre',
    apply: 'build',
    totals,
    transform(code, id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      if (path.includes('/src/') && !path.includes('/node_modules/')) {
        const found = ANIMATION_WORDS.exec(code);
        if (found) totals.named.push(`${path.slice(path.indexOf('/src/') + 1)} names ${found[0]}`);
        if (JSON_WORDS.test(code)) totals.named.push(`${path.slice(path.indexOf('/src/') + 1)} calls .toJSON(`);
        const ray = RAY_WORDS.exec(code);
        if (ray) totals.named.push(`${path.slice(path.indexOf('/src/') + 1)} names ${ray[0]}`);
        return null;
      }
      if (!path.endsWith(THREE_CORE_FILE)) return null;
      const version = JSON.parse(readFileSync(join(dirname(path), '..', 'package.json'), 'utf8')).version;
      if (version !== THREE_PINNED) this.error(`three is ${version}; the writes on its animation classes were read against ${THREE_PINNED} (tools/lib/three-unreached.mjs)`);
      const made = dropAnimationWrites(code);
      if (made.writes !== WRITES) this.error(`three: ${made.writes} writes on the animation classes were found, not the ${WRITES} read in ${THREE_PINNED} (tools/lib/three-unreached.mjs)`);
      const lean = dropToJson(made.text);
      if (lean.found !== JSON_FOUND || lean.methods !== JSON_METHODS) this.error(`three: ${lean.found} toJSON methods were found and ${lean.methods} would leave, not the ${JSON_FOUND} and ${JSON_METHODS} read in ${THREE_PINNED} (tools/lib/three-unreached.mjs)`);
      const blind = dropRaycast(lean.text);
      if (blind.methods !== RAY_METHODS) this.error(`three: ${blind.methods} raycast methods were found, not the ${RAY_METHODS} read in ${THREE_PINNED} (tools/lib/three-unreached.mjs)`);
      totals.writes = made.writes;
      totals.methods = lean.methods;
      totals.rays = blind.methods;
      return { code: blind.text, map: null };
    },
    buildEnd(error) {
      if (error) return;
      if (totals.named.length > 0) this.error(`three cannot be shipped without what the app does not reach: ${totals.named.join('; ')} (tools/lib/three-unreached.mjs)`);
      if (totals.writes === 0) this.error('three did not pass through the step that lets its animation classes go (tools/lib/three-unreached.mjs)');
    },
    generateBundle(_, bundle) {
      for (const [name, chunk] of Object.entries(bundle)) {
        const found = chunk.type === 'chunk' ? BUILT_WORDS.exec(chunk.code) : null;
        if (found) this.error(`${name} still holds ${found[0]}: an animation class of three is reached by something, and is shipped without its writes (tools/lib/three-unreached.mjs)`);
        const ray = chunk.type === 'chunk' ? RAY_BUILT.exec(chunk.code) : null;
        if (ray) this.error(`${name} still holds ${ray[0]}: three's Raycaster is reached by something, and is shipped without the methods it calls (tools/lib/three-unreached.mjs)`);
      }
    },
    closeBundle() {
      if (totals.writes > 0) console.log(`lean: three's animation classes, which no file of the app names, left out (${totals.writes} writes on them taken out of three's text)`);
      if (totals.methods > 0) console.log(`lean: ${totals.methods} toJSON methods of three, which nothing in the app calls, left out (${JSON_KEPT.length} kept: ${JSON_KEPT.join(', ')})`);
      if (totals.rays > 0) console.log(`lean: ${totals.rays} raycast methods of three, which only its Raycaster calls and no file of the app names, left out`);
    },
  };
}
