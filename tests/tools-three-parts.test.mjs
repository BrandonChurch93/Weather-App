// Six parts of three's renderer a visitor's page ships as stubs, and three's own shader texts shipped lean
// (tools/lib/three-parts.mjs; the lead's ruling of Dec 10, 2026, 9:00 AM MT). By reading alone, no page and no build:
// each cut is the part it says and nothing else, the stub answers every name the rest of three's text asks of the
// part, nothing the cuts take out is still named by what is left (a cut that left a call to `getDFGLUT` stopped a
// page in the scratch build of that morning), no file of the app outside the film names what a stub stands for, the
// shader texts keep every word, number and mark in its order and every line of the preprocessor whole, and the step
// fails where its list and the library part. That the built page draws the same pixels with the parts gone is read
// on the page (the rests and the moving frames by hash against the tree before the step), not here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { ROOT } from '../tools/lib/facts.mjs';
import { THREE_FILE, THREE_PINNED } from '../tools/lib/three-chunks.mjs';
import { CHUNK_TEXTS, PARTS, TEXT_WORDS, leanChunkTexts, namedIn, partsTexts, stubParts, threeParts } from '../tools/lib/three-parts.mjs';

const three = readFileSync(join(ROOT, 'node_modules', THREE_FILE), 'utf8');
const made = stubParts(three);
const part = (name) => PARTS.find((one) => one.name === name);
/** The text a part's cut takes out of three: from its first line to the line that stays after it. */
const cutOf = (one) => three.slice(three.indexOf(one.from), three.indexOf(one.to, three.indexOf(one.from)));
const lineOf = (words) => three.slice(0, three.indexOf(words)).split('\n').length;
const filesUnder = (folder) => readdirSync(folder).sort().flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? filesUnder(path) : [path];
});
const page = filesUnder(join(ROOT, 'src')).filter((file) => /\.tsx?$/.test(file)).map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), text: readFileSync(file, 'utf8') })).filter((file) => !file.path.startsWith('src/film/'));

test('three is the version the parts were read against', () => {
  assert.equal(JSON.parse(readFileSync(join(ROOT, 'node_modules/three/package.json'), 'utf8')).version, THREE_PINNED);
});

test('each part is found once where it was read, and its cut takes the characters the list says and nothing else', () => {
  assert.deepEqual(PARTS.map((one) => [one.name, lineOf(one.from), lineOf(one.to) - 1]), [
    ['environment maps', 3570, 3792], ['WebXR manager', 13759, 14774], ['shadow map pass', 8880, 9456],
    ['DFG table', 15842, 15881], ['uniforms groups', 15390, 15832], ['morph targets', 4195, 4355],
  ]);
  assert.deepEqual(made.cut, Object.fromEntries(PARTS.map((one) => [one.name, one.chars])));
  // The same by another road: three's text with each cut put back is three's text to the letter.
  let back = made.text;
  for (const one of PARTS) {
    assert.equal(back.split(`${one.put}\n\n`).length, 2, `the stub of the ${one.name} stands once`);
    back = back.replace(`${one.put}\n\n`, () => cutOf(one));
  }
  assert.equal(back, three);
  assert.equal(three.length - made.text.length, PARTS.reduce((sum, one) => sum + one.chars, 0));
});

test('nothing a cut takes out is still named by what is left of three', () => {
  let gone = 0;
  for (const one of PARTS) {
    for (const found of cutOf(one).matchAll(/^(?:async function|function|class|const|let|var) (\w+)/gm)) {
      if (new RegExp(`^(?:function|class|const|let|var) ${found[1]}\\b`, 'm').test(one.put)) continue;
      gone += 1;
      assert.doesNotMatch(made.text, new RegExp(`\\b${found[1]}\\b`), `${found[1]} left with the ${one.name} and is still named`);
    }
  }
  assert.equal(gone, 2); // the DFG table's `DATA` and `lut`
  // The cut that stopped a page: the function gone, its call left.
  const broken = three.slice(0, three.indexOf(part('DFG table').from)) + three.slice(three.indexOf(part('DFG table').to));
  assert.match(broken, /\bgetDFGLUT\(/);
  assert.doesNotMatch(broken, /function getDFGLUT/);
});

test('each stub answers every name the rest of three asks of the part', () => {
  for (const one of PARTS) {
    const asked = [...new Set([...made.text.matchAll(one.asked)].map((found) => found[1]))];
    assert.ok(asked.length > 0, `nothing asks the ${one.name} for a name`);
    for (const name of asked) assert.ok(one.answers.includes(name), `the stub of the ${one.name} does not answer ${name}`);
    for (const name of one.answers) assert.ok(asked.includes(name), `nothing asks the ${one.name} for ${name}`);
  }
});

test('each stub answers as three\'s own part does for a scene that never uses it', () => {
  class EventDispatcher { addEventListener() {} removeEventListener() {} }
  const PCFShadowMap = 1;
  const run = (one, body) => new Function('EventDispatcher', 'PCFShadowMap', `${one.put}\n${body}`)(EventDispatcher, PCFShadowMap);
  const xr = run(part('WebXR manager'), 'return new WebXRManager();');
  assert.deepEqual([xr.cameraAutoUpdate, xr.enabled, xr.isPresenting, xr.getEnvironmentBlendMode(), xr.hasDepthSensing(), xr.getDepthSensingMesh(), xr.dispose()], [true, false, false, undefined, false, null, undefined]);
  assert.equal(typeof xr.addEventListener, 'function');
  for (const line of ['this.cameraAutoUpdate = true;', 'this.enabled = false;', 'this.isPresenting = false;', 'this.dispose = function () {};']) assert.ok(cutOf(part('WebXR manager')).includes(line), line);
  // Three's own answers none where there is no session.
  assert.match(cutOf(part('WebXR manager')), /this\.getEnvironmentBlendMode = function \(\) \{\s+if \( session !== null \) \{\s+return session\.environmentBlendMode;\s+\}\s+\};/);
  const shadow = run(part('shadow map pass'), 'return new WebGLShadowMap();');
  assert.deepEqual([shadow.enabled, shadow.autoUpdate, shadow.needsUpdate, shadow.type, shadow.render([], {}, {})], [false, true, false, PCFShadowMap, undefined]);
  for (const line of ['this.enabled = false;', 'this.autoUpdate = true;', 'this.needsUpdate = false;', 'this.type = PCFShadowMap;']) assert.ok(cutOf(part('shadow map pass')).includes(line), line);
  // Three's own pass does nothing while it is not enabled: the first thing its `render` asks.
  assert.match(cutOf(part('shadow map pass')), /this\.render = function \( lights, scene, camera \) \{\s+if \( scope\.enabled === false \) return;/);
  const environments = run(part('environment maps'), 'return WebGLEnvironments();');
  assert.deepEqual([environments.get(null), environments.get(undefined, true), environments.dispose()], [null, null, undefined]);
  assert.match(cutOf(part('environment maps')), /function get\( texture, usePMREM = false \) \{\s+if \( texture === null \|\| texture === undefined \) return null;/);
  assert.equal(run(part('DFG table'), 'return getDFGLUT();'), null);
  const groups = run(part('uniforms groups'), 'return WebGLUniformsGroups();');
  assert.deepEqual([groups.bind(), groups.update(), groups.dispose()], [undefined, undefined, undefined]);
  assert.equal(run(part('morph targets'), 'return WebGLMorphtargets();').update(), undefined);
});

test('three with the stubs and the lean texts still reads as a module', () => {
  const lean = leanChunkTexts(made.text);
  assert.doesNotThrow(() => parseAst(lean.text));
  assert.ok(three.includes('import { Matrix3, Vector2, Color,') && /\bPCFShadowMap\b[^;]* from '\.\/three\.core\.js';/.test(three) && /\bEventDispatcher\b[^;]* from '\.\/three\.core\.js';/.test(three));
});

test('no file of the app outside the film names what a stub stands for, and the words find what they should', () => {
  for (const file of page) assert.equal(namedIn(file.text), null, file.path);
  const finds = [
    ['renderer.xr.enabled = true;', 'the WebXR manager (.xr)'], ['const session: XRSession = s;', 'the WebXR manager (XRSession)'],
    ['mesh.castShadow = true;', 'the shadow map pass (castShadow)'], ['renderer.shadowMap.enabled = true;', 'the shadow map pass (.shadowMap)'],
    ['scene.environment = map;', 'the environment maps (.environment)'], ['new MeshBasicMaterial({ envMap: cube });', 'the environment maps (envMap)'],
    ['scene.background = sky;', 'the environment maps (scene.background)'], ["import { Scene } from 'three'; stage.background = sky;", 'the environment maps (.background)'],
    ['const m = new MeshStandardMaterial();', 'the DFG table (MeshStandardMaterial)'], ['new MeshPhysicalMaterial()', 'the DFG table (MeshPhysicalMaterial)'],
    ['material.uniformsGroups = [group];', 'the uniforms groups (uniformsGroups)'], ['geometry.morphAttributes.position = [];', 'the morph targets (morphAttributes)'],
    ['material.onBeforeCompile = (shader) => {};', "three's shader texts (onBeforeCompile)"], ["import { ShaderChunk } from 'three';", "three's shader texts ({ ShaderChunk)"],
    ['const text = THREE.ShaderLib.basic.fragmentShader;', "three's shader texts (ShaderLib.)"],
  ];
  for (const [code, said] of finds) assert.equal(namedIn(code), said, code);
  for (const code of ['look.shadow', 'element.style.background = "red";', '// ShaderChunk/tonemapping_pars_fragment.glsl.js', 'const mixRatio = 1;', 'index.xrange', '#include <common>']) assert.equal(namedIn(code), null, code);
  assert.equal(TEXT_WORDS.test('#include <tonemapping_pars_fragment>'), false);
});

// A shader text as its words, numbers and marks in their order, its notes and its spaces aside; a number is told
// by its value and by whether it is a float, so `0.5` and `.5` are one and `1.0` and `1` are two.
const MARKS = /[A-Za-z_]\w*|\d+\.?\d*(?:[eE][+-]?\d+)?[uUfF]?|\.\d+(?:[eE][+-]?\d+)?|\+\+|--|<<=?|>>=?|[<>=!]=|&&|\|\||\^\^|[-+*/%&|^]=|\S/g;
const tokens = (text) => {
  const bare = text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, '');
  return (bare.match(MARKS) ?? []).map((token) => (/^[\d.]/.test(token) && /\d/.test(token) ? `${/[.eE]/.test(token) ? 'float' : 'int'} ${Number.parseFloat(token)}` : token));
};
const hashLines = (text) => text.replace(/\/\*[\s\S]*?\*\//g, ' ').split('\n').map((line) => line.trim()).filter((line) => line.startsWith('#')).map((line) => line.replace(/\s*\/\/.*$/, ''));
const textsOf = (text) => new Map([...text.slice(0, text.indexOf('\nconst ShaderChunk = {\n')).matchAll(/^var (\w+) = (".*");$/gm)].map((found) => [found[1], JSON.parse(found[2])]));

/** What every way of making three's texts lean must keep. */
function keepsEveryText(options) {
  const lean = leanChunkTexts(three, options);
  assert.equal(lean.texts, CHUNK_TEXTS);
  assert.equal(CHUNK_TEXTS, 107);
  assert.equal(three.length - lean.text.length, lean.chars);
  const before = textsOf(three), after = textsOf(lean.text);
  assert.deepEqual([...after.keys()], [...before.keys()]);
  // Three's own two searches of a shader's text, as three writes them, find the same in each text.
  assert.ok(three.includes('const includePattern = /^[ \\t]*#include +<([\\w\\d./]+)>/gm;'));
  assert.ok(three.includes('const unrollLoopPattern = /#pragma unroll_loop_start\\s+for\\s*\\(\\s*int\\s+i\\s*=\\s*(\\d+)\\s*;\\s*i\\s*<\\s*(\\d+)\\s*;\\s*i\\s*\\+\\+\\s*\\)\\s*{([\\s\\S]+?)}\\s+#pragma unroll_loop_end/g;'));
  const includes = (text) => [...text.matchAll(/^[ \t]*#include +<([\w\d./]+)>/gm)].map((found) => found[1]);
  // (Three puts the counts of lights and clipping planes in before it unrolls a loop: a 2 stands for each here.)
  const loops = (text) => [...text.replace(/\b(?:NUM_[A-Z_]+|UNION_CLIPPING_PLANES)\b/g, '2').matchAll(/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g)].map((found) => tokens(found[3]).join(' '));
  let smaller = 0, included = 0, unrolled = 0;
  for (const [name, text] of before) {
    const made = after.get(name);
    assert.deepEqual(tokens(made), tokens(text), `${name}: a word, a number or a mark is not as it was`);
    assert.deepEqual(hashLines(made), hashLines(text), `${name}: a line of the preprocessor is not as it was`);
    assert.deepEqual(includes(made), includes(text), name);
    assert.deepEqual(loops(made), loops(text), name);
    assert.ok(made.length <= text.length, name);
    if (made.length < text.length) smaller += 1;
    included += includes(text).length;
    unrolled += loops(text).length;
  }
  return { smaller, included, unrolled, chars: lean.chars };
}

test('three\'s shader texts made lean keep every word, number and mark in its order, and every line of the preprocessor whole', () => {
  const kept = keepsEveryText({ marks: true });
  assert.deepEqual([kept.smaller, kept.included, kept.unrolled], [107, 1, 19], JSON.stringify(kept));
  assert.equal(kept.chars, 16730);
  // The telling of a text sees what it should: two words joined, a float made an int, two marks joined.
  assert.notDeepEqual(tokens('float x'), tokens('floatx'));
  assert.notDeepEqual(tokens('a = 1.0;'), tokens('a = 1;'));
  assert.notDeepEqual(tokens('a - -b'), tokens('a--b'));
  assert.deepEqual(tokens('a = 0.50; // note'), tokens('a=.5;'));
});

test('three\'s shader texts under the product\'s other two options (a number\'s zeros, the line end after `;`, `{` and `}`) keep the same', () => {
  const marks = keepsEveryText({ marks: true });
  const zeros = keepsEveryText({ marks: true, zeros: true });
  const ends = keepsEveryText({ marks: true, ends: true });
  const all = keepsEveryText({ marks: true, zeros: true, ends: true });
  for (const kept of [zeros, ends, all]) assert.deepEqual([kept.smaller, kept.included, kept.unrolled], [107, 1, 19], JSON.stringify(kept));
  assert.ok(zeros.chars > marks.chars && ends.chars > marks.chars, JSON.stringify([marks.chars, zeros.chars, ends.chars]));
  assert.equal(all.chars - marks.chars, (zeros.chars - marks.chars) + (ends.chars - marks.chars));
});

test('the step fails where the library and its list part', () => {
  const file = join(ROOT, 'node_modules', THREE_FILE);
  const fails = (code, id) => {
    const step = threeParts();
    let said = null;
    const self = { error(words) { said = words; throw new Error(words); } };
    try { step.transform.call(self, code, id); step.buildEnd.call(self); } catch { /* said */ }
    return said;
  };
  assert.equal(fails(three, file), null);
  assert.match(fails(three.replace('function WebGLShadowMap( renderer, objects, capabilities ) {', 'function WebGLShadowMap( renderer, objects ) {'), file), /the first line of the shadow map pass is not found once/);
  assert.match(fails(three.replace('\tconst morphTextures = new WeakMap();\n', '\tconst morphTextures = new Map();\n'), file), /the cut of the morph targets takes 4255 characters, not the 4259 read in 0\.187\.0/);
  assert.match(fails(three.replace('\nvar worldpos_vertex = "', '\nvar worldpos_vertex = `'), file), /106 shader texts were found above the table, not the 107/);
  assert.match(fails('export const a = 1;', join(ROOT, 'src/app/main.tsx')), /did not pass through the step/);
  const self = { error(words) { throw new Error(words); } };
  const step = threeParts();
  step.transform.call(self, three, file);
  assert.equal(step.transform.call(self, 'renderer.xr.enabled = true;', join(ROOT, 'src/world/pipeline.ts')), null);
  step.transform.call(self, 'mesh.castShadow = true;', join(ROOT, 'src/world/land/index.ts'));
  assert.throws(() => step.buildEnd.call(self), /src\/world\/pipeline\.ts names the WebXR manager \(\.xr\); src\/world\/land\/index\.ts names the shadow map pass \(castShadow\)/);
  assert.throws(() => threeParts().generateBundle.call(self, {}, { 'assets/index.js': { type: 'chunk', code: 'new XRWebGLLayer(e,t)' } }), /still holds XRWebGLLayer: three's WebXR manager/);
  assert.throws(() => threeParts().generateBundle.call(self, {}, { 'assets/index.js': { type: 'chunk', code: 'e.fromEquirectangular(t)' } }), /still holds fromEquirectangular: three's environment maps/);
  assert.doesNotThrow(() => threeParts().generateBundle.call(self, {}, { 'assets/index.js': { type: 'chunk', code: 'x()' }, 'a.css': { type: 'asset', source: 'XRWebGLLayer' } }));
  for (const one of PARTS) if (one.built) for (const word of one.built.source.split('|')) assert.ok(cutOf(one).includes(word) || three.includes(word), word);
  // The step's own text out of three is what the build's line says.
  assert.equal(step.totals.parts, 6);
  assert.equal(step.totals.chars, 62333);
  assert.equal(step.totals.texts, CHUNK_TEXTS);
});

test('the product\'s build hands three to the step beside the other lean steps, before the one that drops its unread texts', () => {
  const build = readFileSync(join(ROOT, 'tools/build.mjs'), 'utf8');
  assert.ok(build.includes("const leanRenderer = leanThree ? (await import('./lib/three-parts.mjs')).threeParts("));
  // The step stands first; the build's other steps of its own kind (the error words, the shader names) may stand between it and `lean`.
  const first = '{ plugins: [...(leanRenderer ? [leanRenderer] : []), ';
  assert.ok(build.includes(first));
  const steps = build.slice(build.indexOf(first) + first.length);
  const at = (text) => { const found = steps.indexOf(text); assert.ok(found >= 0, text); return found; };
  assert.ok(at('lean, ') < at('...(leanThree ? [leanThree] : [])'));
});

// What leaves three BEHIND each stub (`behind`, `partsTexts`): the list the proof of the build reads the missing
// words of three by (tests/build-lean.mjs, the lead's ruling of Dec 10, 2026, 9:18 AM MT). A list wider than the
// truth would let a word go missing unseen, so each name on it is held here to two things by reading: it is one
// declaration at the top of its file, and nothing of three.module.js as the step leaves it names it any more.
const core = readFileSync(join(ROOT, 'node_modules', THREE_FILE.replace('three.module.js', 'three.core.js')), 'utf8');

/** The declarations and statements at the top of a text, each with every name it reads or writes as a name of its own: not a field after a dot, not a key, not a list of imports or exports. `[{ text, used }]`. */
function topsOf(text) {
  const walk = (one, parent, key, used) => {
    if (!one || typeof one !== 'object') return;
    if (Array.isArray(one)) { for (const each of one) walk(each, parent, key, used); return; }
    if (one.type === 'ImportDeclaration' || (one.type === 'ExportNamedDeclaration' && !one.declaration)) return;
    if (one.type === 'Identifier') {
      const field = parent && ((parent.type === 'MemberExpression' && key === 'property' && !parent.computed)
        || ((parent.type === 'Property' || parent.type === 'MethodDefinition' || parent.type === 'PropertyDefinition') && key === 'key' && !parent.computed && !parent.shorthand));
      if (!field) used.add(one.name);
      return;
    }
    for (const name of Object.keys(one)) if (name !== 'type') walk(one[name], one, name, used);
  };
  return parseAst(text, { lang: 'js' }).body.map((node) => {
    const used = new Set();
    walk(node, null, null, used);
    return { text: text.slice(node.start, node.end), used };
  });
}

test('what leaves three behind each stub: each name is one declaration at the top of its file, and the cuts are the parts\' own', () => {
  const texts = partsTexts(three, core);
  const behind = PARTS.flatMap((one) => [...one.behind.module.map((name) => ['module', name]), ...one.behind.core.map((name) => ['core', name])]);
  assert.equal(texts.length, PARTS.length + behind.length);
  assert.deepEqual([PARTS.length, behind.filter(([file]) => file === 'module').length, behind.filter(([file]) => file === 'core').length], [6, 26, 6]);
  assert.equal(new Set(behind.map(([file, name]) => `${file} ${name}`)).size, behind.length, 'a name stands twice on the list');
  for (const one of PARTS) {
    const cut = texts.find((text) => text.part === one.name && text.name === 'the cut');
    assert.equal(cut.text, cutOf(one), one.name);
    assert.equal(cut.text.length, one.chars + one.put.length + 2, one.name);
  }
  for (const [file, name] of behind) {
    const found = texts.filter((text) => text.file === file && text.name === name);
    assert.equal(found.length, 1, name);
    assert.match(found[0].text, new RegExp(`^(?:class|function|const|let|var) ${name.replace(/\$/g, '\\$')}\\b`), name);
    assert.ok((file === 'module' ? three : core).includes(found[0].text), name);
  }
  // A list that names what three does not hold stops the build's proof by its name.
  assert.throws(() => partsTexts(three.replace('class PMREMGenerator {', 'class PMREMGeneratorElse {'), core), /PMREMGenerator, behind the environment maps, is declared 0 times/);
  assert.throws(() => partsTexts(three, core.replace('class CubeCamera extends', 'class CubeCameraElse extends')), /CubeCamera, behind the environment maps, is declared 0 times/);
});

test('nothing of three.module.js as the step leaves it names a declaration that is said to leave behind a stub, and something named each before', () => {
  const names = PARTS.flatMap((one) => [...one.behind.module, ...one.behind.core]);
  const behindTexts = new Set(partsTexts(three, core).filter((text) => text.name !== 'the cut').map((text) => text.text));
  // What is left: three's text with the stubs in, less the declarations behind them that stand in this file.
  const left = topsOf(made.text).filter((top) => !behindTexts.has(top.text));
  assert.equal(topsOf(made.text).length - left.length, PARTS.reduce((sum, one) => sum + one.behind.module.length, 0));
  const used = new Set(left.flatMap((top) => [...top.used]));
  assert.deepEqual(names.filter((name) => used.has(name)), []);
  // Before the stubs each was named by something of three other than itself: the list holds nothing the bundler
  // left out of every build anyway.
  const whole = [...topsOf(three), ...topsOf(core)];
  const own = (name) => new RegExp(`^(?:class|function|const|let|var) ${name.replace(/\$/g, '\\$')}\\b`);
  assert.deepEqual(names.filter((name) => !whole.some((top) => top.used.has(name) && !(behindTexts.has(top.text) && own(name).test(top.text)))), []);
  // Each is named, before the stubs, from inside a cut or from another declaration behind one, and so on up to a cut.
  const cuts = PARTS.map((one) => cutOf(one));
  const reached = new Set();
  for (let grew = true; grew;) {
    grew = false;
    for (const name of names) {
      if (reached.has(name)) continue;
      const by = whole.filter((top) => top.used.has(name) && !own(name).test(top.text));
      if (by.some((top) => cuts.some((cut) => cut.includes(top.text)) || [...reached].some((other) => behindTexts.has(top.text) && own(other).test(top.text)))) { reached.add(name); grew = true; }
    }
  }
  assert.deepEqual(names.filter((name) => !reached.has(name)), []);
  // The reading tells a name from a field and from a word in quotes.
  const usedIn = (text) => [...new Set(topsOf(text).flatMap((top) => [...top.used]))].sort();
  assert.deepEqual(usedIn("const a = b.vertex + c['fragment'] + { vertex: 1 }.vertex + 'fragment';"), ['a', 'b', 'c']);
  assert.deepEqual(usedIn('const a = { vertex }; f(fragment);'), ['a', 'f', 'fragment', 'vertex']);
});
