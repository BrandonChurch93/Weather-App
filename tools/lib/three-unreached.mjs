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

/** three's text without its `raycast` methods that have a body, and how many left. */
export function dropRaycast(text) {
  let methods = 0;
  const out = text.replace(RAYCAST, () => { methods += 1; return '\n'; });
  return { text: out, methods };
}

/** three's text without the `toJSON` methods of every class but the kept ones: the text, how many were found and how many left. */
export function dropToJson(text) {
  // Each class of the file by where it begins, so a method is known by the class it stands in.
  const classes = [...text.matchAll(/\nclass (\w+)/g)].map((found) => ({ at: found.index, name: found[1] }));
  let found = 0, methods = 0, next = 0, owner = null;
  const out = text.replace(TO_JSON, (method, at) => {
    while (next < classes.length && classes[next].at < at) { owner = classes[next].name; next += 1; }
    found += 1;
    if (owner === null || JSON_KEPT.includes(owner)) return method;
    methods += 1;
    return '\n';
  });
  return { text: out, found, methods };
}

/** three's text without the writes, and how many left. Throws where a table is not found once. */
export function dropAnimationWrites(text) {
  let writes = 0;
  let out = text.replace(LINES, () => { writes += 1; return ''; });
  for (const name of TABLES) {
    const head = `\nPropertyBinding.prototype.${name} = `;
    const from = out.indexOf(head);
    if (from < 0 || out.indexOf(head, from + 1) >= 0) throw new Error(`three: PropertyBinding.prototype.${name} is not written once`);
    const close = /\n[\]}];\n/.exec(out.slice(from + 1));
    if (!close) throw new Error(`three: the table PropertyBinding.prototype.${name} does not close`);
    out = out.slice(0, from + 1) + out.slice(from + 1 + close.index + close[0].length);
    writes += 1;
  }
  return { text: out, writes };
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
