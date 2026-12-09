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
  const totals = { writes: 0, named: [] };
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
        return null;
      }
      if (!path.endsWith(THREE_CORE_FILE)) return null;
      const version = JSON.parse(readFileSync(join(dirname(path), '..', 'package.json'), 'utf8')).version;
      if (version !== THREE_PINNED) this.error(`three is ${version}; the writes on its animation classes were read against ${THREE_PINNED} (tools/lib/three-unreached.mjs)`);
      const made = dropAnimationWrites(code);
      if (made.writes !== WRITES) this.error(`three: ${made.writes} writes on the animation classes were found, not the ${WRITES} read in ${THREE_PINNED} (tools/lib/three-unreached.mjs)`);
      totals.writes = made.writes;
      return { code: made.text, map: null };
    },
    buildEnd(error) {
      if (error) return;
      if (totals.named.length > 0) this.error(`three's animation classes cannot be left out: ${totals.named.join('; ')} (tools/lib/three-unreached.mjs)`);
      if (totals.writes === 0) this.error('three did not pass through the step that lets its animation classes go (tools/lib/three-unreached.mjs)');
    },
    generateBundle(_, bundle) {
      for (const [name, chunk] of Object.entries(bundle)) {
        const found = chunk.type === 'chunk' ? BUILT_WORDS.exec(chunk.code) : null;
        if (found) this.error(`${name} still holds ${found[0]}: an animation class of three is reached by something, and is shipped without its writes (tools/lib/three-unreached.mjs)`);
      }
    },
    closeBundle() {
      if (totals.writes > 0) console.log(`lean: three's animation classes, which no file of the app names, left out (${totals.writes} writes on them taken out of three's text)`);
    },
  };
}
