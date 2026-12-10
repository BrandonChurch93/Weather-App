// The build step that ships three without five parts of its renderer that no page of the app reaches (the lead's
// ruling of Dec 9, 2026, 8:03 PM MT, a lab head on tree 36; tests/tools-three-left-out.test.mjs is its proof by
// reading). three's WebGL renderer makes each part once, on one line of its own, whether a page uses it or not:
//   xr            the WebXR manager (a headset's session, its cameras and controllers);
//   environments  the environment maps (a cube or an equirect texture as a scene's background or a material's envMap,
//                 and the PMREM generator that blurs one);
//   shadowMap     the shadow map (the passes that draw what a light sees);
//   uniformsGroups the uniform buffer groups of a material;
//   morphtargets  the morph targets of a geometry.
// A bundler cannot leave out a thing that is made. The step swaps each of those five lines, in three's text and in
// the product's build alone, for a small object of the same name that does what the part does WHILE IT IS NOT USED
// (the renderer still reads `xr.enabled`, `shadowMap.type`, `environments.get( null )` every frame) and STOPS BY
// NAME where a page would use it: `three: <part>.left_out`, the word the dropped shader texts already stop by
// (tools/lib/three-chunks.mjs). Then nothing names the class behind the part and the bundler leaves it out.
//
// It FAILS THE BUILD where three is not the version the lines were read against, where a line is not in three's
// text exactly once, where three never passed through it, where a file of the app that the build reads names a
// word of a part (it would then be shipped with a part that stops), and where a word of a part's own class is still
// in what was built. It is handed to the product's build by tools/build.mjs beside the other lean steps and under
// their switch (BUILD_LEAN=0 and BUILD_LEAN=shaders ship three whole): the film's page, the dev server, the tests,
// the lab's pages and the looks' builds never meet it.
//
// That the built page draws the same pixels with the parts gone is not read here: it is read on the page (npm run
// determinism and the units' stills against the tree before the step).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { LEFT_OUT, THREE_FILE, THREE_PINNED } from './three-chunks.mjs';

/** What a part does where a page would use it: it stops, and says which part. */
const stop = (name) => `throw Error( 'three: ${name}${LEFT_OUT}' )`;

/**
 * The five parts. `line` is the one line of three 0.187.0 that makes the part (read in WebGLRenderer's
 * `initGLContext` and, for xr, in its body); `standIn` takes its place; `words` is what a file of the app may not
 * name while the step runs; `built` is a word three's own class says of itself (a warning's text, a shader's name)
 * that may not be left in what is built, whatever the build renames. The morph targets' class says no word of its
 * own, so it has none: its line and the app's words are its whole guard.
 *
 * Why each stand-in is the part at rest, by three's text:
 * - xr: the renderer reads `xr.enabled`, `xr.isPresenting` and `xr.hasDepthSensing()` each frame, hands its loop to
 *   `xr.setAnimationLoop`, listens for `sessionstart` and `sessionend`, and calls `xr.dispose()`; a material with
 *   transmission asks `getEnvironmentBlendMode()`. With `enabled` false none of the rest (`getCamera`,
 *   `updateCamera`, `getDepthSensingMesh`) is reached. EVERY member the stand-in does not carry stops by name, the
 *   three above and the ones a page would start a session by (`setSession`, `getController` and the like): it is a
 *   Proxy whose one trap reads a name it holds and stops at any other, so none is a bare "is not a function".
 * - environments: `get( texture )` gives null for no texture, as three's does; three's gives a texture back as it
 *   is when its mapping is the plain UV one (300, `UVMapping`), and makes a cube or a PMREM target for the others.
 *   The stand-in stops for the others.
 * - shadowMap: three's own `render` returns at once while `enabled` is false or no light casts; the renderer and
 *   its programs read `enabled`, `autoUpdate`, `needsUpdate` and `type` (1, `PCFShadowMap`, three's default).
 * - uniformsGroups: reached only for a material that has `uniformsGroups`; `dispose` is called with the renderer's.
 * - morphtargets: reached only for a geometry whose `morphAttributes` hold a position, a normal or a colour.
 */
export const THREE_LEFT_OUT = Object.freeze([
  {
    name: 'xr',
    line: 'const xr = new WebXRManager( _this, _gl );',
    standIn: `const xr = new Proxy( { enabled: false, isPresenting: false, cameraAutoUpdate: true, dispose() {}, addEventListener() {}, removeEventListener() {}, setAnimationLoop() {}, getEnvironmentBlendMode() {}, hasDepthSensing() { return false; }, getCamera() { ${stop('xr')}; }, updateCamera() { ${stop('xr')}; }, getDepthSensingMesh() { ${stop('xr')}; } }, { get( rest, name ) { if ( name in rest || typeof name !== 'string' ) return rest[ name ]; ${stop('xr')}; } } );`,
    words: /\.xr\b|WebXR/,
    built: /WebXRManager/,
  },
  {
    name: 'environments',
    line: 'environments = new WebGLEnvironments( _this );',
    standIn: `environments = { get( texture ) { if ( texture === null || texture === undefined ) return null; if ( texture.isTexture && texture.mapping !== 300 ) ${stop('environments')}; return texture; }, dispose() {} };`,
    words: /envMap\b|\.environment\b|PMREM|CubeCamera|CubeTexture|WebGLCubeRenderTarget|ReflectionMapping|RefractionMapping/,
    built: /CubemapFromEquirect|SphericalGaussianBlur/,
  },
  {
    name: 'shadowMap',
    line: 'shadowMap = new WebGLShadowMap( _this, objects, capabilities );',
    standIn: `shadowMap = { enabled: false, autoUpdate: true, needsUpdate: false, type: 1, render( lights ) { if ( this.enabled !== false && lights.length > 0 ) ${stop('shadowMap')}; } };`,
    words: /castShadow|shadowMap\b/,
    built: /WebGLShadowMap/,
  },
  {
    name: 'uniformsGroups',
    line: 'uniformsGroups = new WebGLUniformsGroups( _gl, info, capabilities, state );',
    standIn: `uniformsGroups = { update() { ${stop('uniformsGroups')}; }, bind() { ${stop('uniformsGroups')}; }, dispose() {} };`,
    words: /uniformsGroups|UniformsGroup\b/,
    built: /can not be part of an uniforms group/,
  },
  {
    name: 'morphtargets',
    line: 'morphtargets = new WebGLMorphtargets( _gl, capabilities, textures );',
    standIn: `morphtargets = { update() { ${stop('morphtargets')}; } };`,
    words: /morphAttributes|morphTarget/,
    built: null,
  },
]);

/** The two numbers the stand-ins write in place of three's names, and the name each is in three's core file. */
export const THREE_NUMBERS = Object.freeze({ UVMapping: 300, PCFShadowMap: 1 });

/**
 * three's text with each part's line swapped for its stand-in: the text and the names of the parts swapped.
 * Throws where a line is not in the text exactly once.
 */
export function leaveOut(text, parts = THREE_LEFT_OUT) {
  let out = text;
  const swapped = [];
  for (const part of parts) {
    const at = out.indexOf(part.line);
    if (at < 0) throw new Error(`three: the line that makes ${part.name} is not in its text: ${part.line}`);
    if (out.indexOf(part.line, at + 1) >= 0) throw new Error(`three: the line that makes ${part.name} is in its text more than once: ${part.line}`);
    out = out.slice(0, at) + part.standIn + out.slice(at + part.line.length);
    swapped.push(part.name);
  }
  return { text: out, swapped };
}

/** The words of the parts a file's text names: one line for each part named, by the part's name and the word found. */
export function partsNamed(text, parts = THREE_LEFT_OUT) {
  const named = [];
  for (const part of parts) {
    const found = part.words.exec(text);
    if (found) named.push(`${found[0]} (${part.name})`);
  }
  return named;
}

/** The step for Vite's build. `totals` says what it did; a build of the app it never met fails. */
export function threeLeftOut() {
  const totals = { swapped: [], named: [] };
  return {
    name: 'three-left-out',
    enforce: 'pre',
    apply: 'build',
    totals,
    transform(code, id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      if (path.includes('/src/') && !path.includes('/node_modules/')) {
        for (const one of partsNamed(code)) totals.named.push(`${path.slice(path.indexOf('/src/') + 1)} names ${one}`);
        return null;
      }
      if (!path.endsWith(THREE_FILE)) return null;
      const version = JSON.parse(readFileSync(join(dirname(path), '..', 'package.json'), 'utf8')).version;
      if (version !== THREE_PINNED) this.error(`three is ${version}; the lines that make its unreached parts were read against ${THREE_PINNED} (tools/lib/three-left-out.mjs)`);
      let made;
      try { made = leaveOut(code); } catch (error) { this.error(`${error.message} (tools/lib/three-left-out.mjs)`); }
      totals.swapped = made.swapped;
      return { code: made.text, map: null };
    },
    buildEnd(error) {
      if (error) return;
      if (totals.named.length > 0) this.error(`three cannot be shipped without the parts the app does not reach: ${totals.named.join('; ')} (tools/lib/three-left-out.mjs)`);
      if (totals.swapped.length === 0) this.error('three did not pass through the step that leaves its unreached parts out (tools/lib/three-left-out.mjs)');
    },
    generateBundle(_, bundle) {
      for (const [name, chunk] of Object.entries(bundle)) {
        if (chunk.type !== 'chunk') continue;
        for (const part of THREE_LEFT_OUT) {
          const found = part.built ? part.built.exec(chunk.code) : null;
          if (found) this.error(`${name} still holds "${found[0]}": three's ${part.name} is reached by something, and is shipped beside a stand-in that stops (tools/lib/three-left-out.mjs)`);
        }
      }
    },
    closeBundle() {
      if (totals.swapped.length > 0) console.log(`lean: ${totals.swapped.length} parts of three's renderer, which no file of the app reaches, left out (${totals.swapped.join(', ')}): each stops by name, "three: <part>${LEFT_OUT}", where a page would use it`);
    },
  };
}
