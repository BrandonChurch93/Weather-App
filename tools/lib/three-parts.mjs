// The build step that ships three's renderer without six parts the app never reaches, and three's own shader texts
// made lean (the lead's ruling of Dec 10, 2026, 9:00 AM MT, after the byte hunt on tree 37; tests/tools-three-parts.test.mjs
// is its proof by reading). The renderer makes each of these parts when it is made, whatever the scene holds, so a
// bundler keeps them: the part is named, and with it everything it alone reaches. The step puts in the part's place,
// in three's text, the smallest thing that answers the same names the rest of the renderer calls on it. Then nothing
// names what stood behind the part, and the bundler leaves it out.
//
// THE SIX PARTS (`PARTS`), and what each stub answers when the renderer asks:
// - the environment maps (WebGLEnvironments, and behind it the PMREM generator and its cube shaders): `get` answers
//   null, as three's own does for a scene with no environment and a material with no envMap; `dispose` does nothing.
// - the WebXR manager (and behind it the depth sensing and the controllers): never enabled, never presenting.
// - the shadow map pass (and behind it the depth and the distance materials): never enabled, and `render` does
//   nothing, as three's own does while it is not enabled.
// - the DFG table of the physical materials: `getDFGLUT` answers null. The basic material's uniforms hold a `dfgLUT`
//   too, so the renderer DOES ask for the table on every program of a basic material; its shaders never read it
//   (their text has no `dfgLUT`), so nothing is handed to the card. A cut that left the call and took the function
//   stopped the page (the scratch build of 8:45 AM that day): the stub answers the name.
// - the uniforms groups (uniform buffer objects): `bind`, `update` and `dispose` do nothing.
// - the morph targets: `update` does nothing.
//
// THREE'S OWN SHADER TEXTS (`leanChunkTexts`): the texts three keeps above its table (`var name = "..."`), made lean
// by the rules the app's own shader text goes by (tools/lib/lean.mjs, `leanPieces`): notes, the spaces at a line's
// two ends, empty lines, the spaces beside marks. A line of the preprocessor stays whole on its own line, so an
// `#include`, a `#pragma unroll_loop_start` and the line before each are where three's own searches look for them.
//
// It FAILS THE BUILD where three is not the version the parts were read against; where a part is not found once in
// three's text, or what a cut takes out is not the count of characters read there; where the shader texts are not
// the 107 read there; where three never passed through it; where a file of the app that the build reads names what
// a stub stands for (`words`: it would then be shipped without the thing that makes it work); and where a word of a
// part that left is still in what was built. It is handed to the product's build by tools/build.mjs beside the other
// lean steps and under their switch (BUILD_LEAN=0 and BUILD_LEAN=shaders ship three whole): the film's page, the dev
// server, the tests, the lab's pages and the looks' builds never meet it.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { leanPieces } from './lean.mjs';
import { THREE_FILE, THREE_PINNED } from './three-chunks.mjs';

/** A file of the app that reads three (the words that are only three's where three is read). */
const READS_THREE = /from\s+['"]three['"]/;

/**
 * The parts, each: `from` and `to`, the two lines of three's text the part stands between (`to` stays); `put`, what
 * stands in its place; `chars`, how many characters the cut takes out of three 0.187.0; `asked`, how the rest of
 * three's text asks the part for a name, and `answers`, the names the stub answers (its own, and for the WebXR
 * manager the two it has from EventDispatcher); `words`, what a file of the app may not name while the step runs
 * (`wordsWithThree`: nor these, in a file that reads three); `built`, a word of the part that may not be left in
 * what is built; `behind`, the declarations of three that nothing names once the stub stands and that the bundler
 * then leaves out (`module`: at the top of three.module.js; `core`: at the top of three.core.js), as read on the
 * build of tree 37 (939550c6). `partsTexts` hands out the very text of each, for the proof that reads the build
 * (tests/build-lean.mjs): a word of three that is missing from the product may be missing by these and no other.
 */
export const PARTS = Object.freeze([
  {
    name: 'environment maps',
    from: 'function WebGLEnvironments( renderer ) {',
    to: 'function WebGLExtensions( gl ) {',
    put: 'function WebGLEnvironments() {\n\n\treturn { get: () => null, dispose() {} };\n\n}',
    chars: 4382,
    asked: /\benvironments\.(\w+)/g,
    answers: ['get', 'dispose'],
    words: /\benvMap\w*|\.environment\b|\benvironment(?:Intensity|Rotation)\b|\bscene\.background\b|\bbackground(?:Blurriness|Intensity|Rotation)\b|\bPMREMGenerator\b|\bCubeTexture(?:Loader)?\b|\bWebGLCubeRenderTarget\b|\bCubeCamera\b/,
    wordsWithThree: /\.background\b/,
    built: /fromEquirectangular|_blurMaterial/,
    behind: { module: ['WebGLCubeRenderTarget', 'MIN_SIZE', 'LOD_MIN', 'BLUR_SAMPLES', 'GGX_SAMPLES', 'INTEGRATION_SIZE', 'INTEGRATION_LEVELS', '_origin', '_clearColor', 'PMREMGenerator', '_createRenderTarget', '_getMaterial', '_getGGXMaterial', '_getIntegrationMaterial', '_getBlurMaterial', '_getEquirectMaterial', '_getCubemapMaterial'], core: ['CubeCamera'] },
  },
  {
    name: 'WebXR manager',
    from: 'class WebXRManager extends EventDispatcher {',
    to: 'const _m1 = /*@__PURE__*/ new Matrix4();',
    put: 'class WebXRManager extends EventDispatcher {\n\n\tconstructor() {\n\n\t\tsuper();\n\t\tthis.cameraAutoUpdate = true;\n\t\tthis.enabled = false;\n\t\tthis.isPresenting = false;\n\n\t}\n\n\tgetEnvironmentBlendMode() {}\n\n\tgetCamera() {}\n\n\tupdateCamera() {}\n\n\tsetAnimationLoop() {}\n\n\thasDepthSensing() {\n\n\t\treturn false;\n\n\t}\n\n\tgetDepthSensingMesh() {\n\n\t\treturn null;\n\n\t}\n\n\tdispose() {}\n\n}',
    chars: 24644,
    asked: /\bxr\.(\w+)/g,
    answers: ['cameraAutoUpdate', 'enabled', 'isPresenting', 'getEnvironmentBlendMode', 'getCamera', 'updateCamera', 'setAnimationLoop', 'hasDepthSensing', 'getDepthSensingMesh', 'dispose', 'addEventListener', 'removeEventListener'],
    words: /\.xr\b|\bWebXR\w*|\bXR[A-Z]\w+/,
    wordsWithThree: null,
    built: /XRWebGLLayer|requestReferenceSpace/,
    behind: { module: ['_occlusion_vertex', '_occlusion_fragment', 'WebXRDepthSensing'], core: ['WebXRController', '_moveEvent', 'Group'] },
  },
  {
    name: 'shadow map pass',
    from: 'function WebGLShadowMap( renderer, objects, capabilities ) {',
    to: 'function WebGLState( gl, extensions ) {',
    put: 'function WebGLShadowMap() {\n\n\tthis.enabled = false;\n\n\tthis.autoUpdate = true;\n\tthis.needsUpdate = false;\n\n\tthis.type = PCFShadowMap;\n\n\tthis.render = function () {};\n\n}',
    chars: 15467,
    asked: /\bshadowMap\.(\w+)/g,
    answers: ['enabled', 'autoUpdate', 'needsUpdate', 'type', 'render'],
    words: /\.shadowMap\b|\b(?:cast|receive)Shadow\b|\b(?:Basic|PCF|PCFSoft|VSM)ShadowMap\b|\bShadowMaterial\b/,
    wordsWithThree: null,
    built: null,
    behind: { module: ['vertex', 'fragment', '_cubeDirections', '_cubeUps', '_lightPositionWorld', '_lookTarget'], core: ['MeshDepthMaterial', 'MeshDistanceMaterial'] },
  },
  {
    name: 'DFG table',
    from: 'const DATA = new Uint16Array( [',
    to: '/**\n * This renderer uses WebGL 2 to display scenes.',
    put: 'function getDFGLUT() {\n\n\treturn null;\n\n}',
    chars: 4475,
    asked: /\b(getDFGLUT)\(/g,
    answers: ['getDFGLUT'],
    words: /\bMesh(?:Standard|Physical)Material\b|\bdfgLUT\b/,
    wordsWithThree: null,
    built: null,
    behind: { module: [], core: [] },
  },
  {
    name: 'uniforms groups',
    from: 'function WebGLUniformsGroups( gl, info, capabilities, state ) {',
    to: '/**\n * Precomputed DFG LUT for physically based specular lighting',
    put: 'function WebGLUniformsGroups() {\n\n\treturn { bind() {}, update() {}, dispose() {} };\n\n}',
    chars: 9106,
    asked: /\buniformsGroups\.(\w+)/g,
    answers: ['bind', 'update', 'dispose'],
    words: /\buniformsGroups\b|\bUniformsGroup\b/,
    wordsWithThree: null,
    built: null,
    behind: { module: [], core: [] },
  },
  {
    name: 'morph targets',
    from: 'function WebGLMorphtargets( gl, capabilities, textures ) {',
    to: 'function WebGLObjects( gl, geometries, attributes, bindingStates, info ) {',
    put: 'function WebGLMorphtargets() {\n\n\treturn { update() {} };\n\n}',
    chars: 4259,
    asked: /\bmorphtargets\.(\w+)/g,
    answers: ['update'],
    words: /\bmorphAttributes\b|\bmorphTarget\w*|\bupdateMorphTargets\b/,
    wordsWithThree: null,
    built: null,
    behind: { module: [], core: [] },
  },
]);

/** What a file of the app may not do while three's own shader texts are shipped lean: search them, or take one by name. */
export const TEXT_WORDS = /\bonBeforeCompile\b|\bShader(?:Chunk|Lib)\s*[.[]|[{,]\s*Shader(?:Chunk|Lib)\b/;
/** How many shader texts three 0.187.0 keeps above its table. */
export const CHUNK_TEXTS = 107;
const TABLE = '\nconst ShaderChunk = {\n';
const TEXT_ROW = /^var (\w+) = (".*");$/gm;

/** The first thing a file of the app names that a stub stands for, as `the <part>: <word>`, or null. */
export function namedIn(code) {
  for (const part of PARTS) {
    const found = part.words.exec(code) ?? (part.wordsWithThree && READS_THREE.test(code) ? part.wordsWithThree.exec(code) : null);
    if (found) return `the ${part.name} (${found[0]})`;
  }
  const text = TEXT_WORDS.exec(code);
  return text ? `three's shader texts (${text[0].trim()})` : null;
}

/** three's text with each part's stub in its place: `{ text, cut }`, `cut` the characters each part's cut took out, by name. Throws where a part is not found once. */
export function stubParts(text) {
  let out = text;
  const cut = {};
  for (const part of PARTS) {
    const from = out.indexOf(part.from);
    if (from < 0 || out.indexOf(part.from, from + 1) >= 0) throw new Error(`three: the first line of the ${part.name} is not found once`);
    const to = out.indexOf(part.to, from + part.from.length);
    if (to < 0) throw new Error(`three: the line after the ${part.name} is not found`);
    const put = `${part.put}\n\n`;
    cut[part.name] = to - from - put.length;
    out = out.slice(0, from) + put + out.slice(to);
  }
  return { text: out, cut };
}

/** The declarations at the top of a file of three, by name: `{ name: [text, ...] }` (a name declared twice has two texts). */
function declared(text) {
  const found = new Map();
  for (const node of parseAst(text, { lang: 'js' }).body) {
    const inner = node.declaration ?? node;
    const names = inner.id ? [inner.id.name] : (inner.declarations ?? []).map((one) => one.id.name);
    for (const name of names) found.set(name, [...(found.get(name) ?? []), text.slice(node.start, node.end)]);
  }
  return found;
}

/**
 * The very text that leaves three with the six parts: `[{ part, name, file, text }]`, for each part what its cut
 * takes out (`name` 'the cut') and each declaration behind it (`behind`). `moduleText`: three.module.js as it stands
 * in the library; `coreText`: three.core.js. Throws where a declaration is not found once at the top of its file.
 */
export function partsTexts(moduleText, coreText) {
  const out = [];
  const tops = { module: declared(moduleText), core: declared(coreText) };
  for (const part of PARTS) {
    const from = moduleText.indexOf(part.from);
    const to = moduleText.indexOf(part.to, from + part.from.length);
    if (from < 0 || to < 0) throw new Error(`three: the ${part.name} is not found`);
    out.push({ part: part.name, name: 'the cut', file: 'module', text: moduleText.slice(from, to) });
    for (const file of ['module', 'core']) {
      for (const name of part.behind[file]) {
        const texts = tops[file].get(name) ?? [];
        if (texts.length !== 1) throw new Error(`three: ${name}, behind the ${part.name}, is declared ${texts.length} times at the top of three.${file}.js`);
        out.push({ part: part.name, name, file, text: texts[0] });
      }
    }
  }
  return out;
}

/** three's text with each shader text above its table made lean: `{ text, texts, chars }`. `options` as `leanPieces` takes them. */
export function leanChunkTexts(text, options = { marks: true }) {
  const end = text.indexOf(TABLE);
  if (end < 0) throw new Error("three: the shaders' table is not found");
  let texts = 0;
  const head = text.slice(0, end).replace(TEXT_ROW, (whole, name, quoted) => {
    texts += 1;
    return `var ${name} = ${JSON.stringify(leanPieces([JSON.parse(quoted)], [], options)[0])};`;
  });
  return { text: head + text.slice(end), texts, chars: end - head.length };
}

/** The step for Vite's build. `totals` says what it did; a build of the app it never met fails. `options`: how three's shader texts are made lean. */
export function threeParts(options = { marks: true }) {
  const totals = { parts: 0, chars: 0, texts: 0, textChars: 0, named: [] };
  return {
    name: 'three-parts',
    enforce: 'pre',
    apply: 'build',
    totals,
    transform(code, id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      if (path.includes('/src/') && !path.includes('/node_modules/')) {
        const found = namedIn(code);
        if (found) totals.named.push(`${path.slice(path.indexOf('/src/') + 1)} names ${found}`);
        return null;
      }
      if (!path.endsWith(THREE_FILE)) return null;
      const version = JSON.parse(readFileSync(join(dirname(path), '..', 'package.json'), 'utf8')).version;
      if (version !== THREE_PINNED) this.error(`three is ${version}; the parts of its renderer were read against ${THREE_PINNED} (tools/lib/three-parts.mjs)`);
      let made;
      try { made = stubParts(code); } catch (error) { this.error(`${error.message} (tools/lib/three-parts.mjs)`); }
      for (const part of PARTS) {
        if (made.cut[part.name] !== part.chars) this.error(`three: the cut of the ${part.name} takes ${made.cut[part.name]} characters, not the ${part.chars} read in ${THREE_PINNED} (tools/lib/three-parts.mjs)`);
      }
      const lean = leanChunkTexts(made.text, options);
      if (lean.texts !== CHUNK_TEXTS) this.error(`three: ${lean.texts} shader texts were found above the table, not the ${CHUNK_TEXTS} read in ${THREE_PINNED} (tools/lib/three-parts.mjs)`);
      totals.parts = PARTS.length;
      totals.chars = Object.values(made.cut).reduce((sum, chars) => sum + chars, 0);
      totals.texts = lean.texts;
      totals.textChars = lean.chars;
      return { code: lean.text, map: null };
    },
    buildEnd(error) {
      if (error) return;
      if (totals.named.length > 0) this.error(`three cannot be shipped without the parts the app does not reach: ${totals.named.join('; ')} (tools/lib/three-parts.mjs)`);
      if (totals.parts === 0) this.error("three did not pass through the step that puts stubs for its renderer's unreached parts (tools/lib/three-parts.mjs)");
    },
    generateBundle(_, bundle) {
      for (const [name, chunk] of Object.entries(bundle)) {
        if (chunk.type !== 'chunk') continue;
        for (const part of PARTS) {
          const found = part.built ? part.built.exec(chunk.code) : null;
          if (found) this.error(`${name} still holds ${found[0]}: three's ${part.name} are reached by something, and are shipped as a stub (tools/lib/three-parts.mjs)`);
        }
      }
    },
    closeBundle() {
      if (totals.parts > 0) console.log(`lean: ${totals.parts} parts of three's renderer the app never reaches shipped as stubs (${PARTS.map((part) => part.name).join(', ')}), ${(totals.chars / 1024).toFixed(1)} kB of three's text out; ${totals.texts} shader texts of three made lean, ${(totals.textChars / 1024).toFixed(1)} kB as written`);
    },
  };
}
