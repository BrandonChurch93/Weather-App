// The shader texts of three a visitor's page ships without (tools/lib/three-chunks.mjs; the lead's rulings of Dec 7,
// 2026, 10:13 and 11:03 AM MT). By reading alone, no page: which materials src makes outside the film, which texts
// those and the app's own shaders reach, the list of the kept ones, and that the step fails where its list and the
// library part. That every program still compiles on the built page is read on the page before each gate (the lead's
// rule of the same morning), not here: three reads two texts by hand, and a build that dropped one of them would
// pass every test and compile no program.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from '../tools/lib/facts.mjs';
import { DROPPED_CHUNKS, LEFT_OUT, THREE_FILE, THREE_PINNED, chunkRows, chunkText, dropChunksText, threeChunks } from '../tools/lib/three-chunks.mjs';

/** The texts the product keeps, in the table's own order: 64 of three's 141. A change of this list is a change of what a visitor's page can draw. */
const KEPT = [
  'alphahash_fragment', 'alphahash_pars_fragment', 'alphamap_fragment', 'alphamap_pars_fragment',
  'alphatest_fragment', 'alphatest_pars_fragment', 'aomap_fragment', 'aomap_pars_fragment',
  'batching_pars_vertex', 'batching_vertex', 'begin_vertex', 'beginnormal_vertex', 'clipping_planes_fragment',
  'clipping_planes_pars_fragment', 'clipping_planes_pars_vertex', 'clipping_planes_vertex', 'color_fragment',
  'color_pars_fragment', 'color_pars_vertex', 'color_vertex', 'common', 'defaultnormal_vertex',
  'colorspace_fragment', 'colorspace_pars_fragment', 'envmap_fragment', 'envmap_common_pars_fragment',
  'envmap_pars_fragment', 'envmap_pars_vertex', 'envmap_vertex', 'fog_vertex', 'fog_pars_vertex',
  'fog_fragment', 'fog_pars_fragment', 'lightmap_pars_fragment', 'logdepthbuf_fragment',
  'logdepthbuf_pars_fragment', 'logdepthbuf_pars_vertex', 'logdepthbuf_vertex', 'map_fragment',
  'map_pars_fragment', 'morphinstance_vertex', 'morphcolor_vertex', 'morphnormal_vertex',
  'morphtarget_pars_vertex', 'morphtarget_vertex', 'opaque_fragment', 'premultiplied_alpha_fragment',
  'project_vertex', 'dithering_fragment', 'dithering_pars_fragment', 'skinbase_vertex', 'skinning_pars_vertex',
  'skinning_vertex', 'skinnormal_vertex', 'specularmap_fragment', 'specularmap_pars_fragment',
  'tonemapping_fragment', 'tonemapping_pars_fragment', 'uv_pars_fragment', 'uv_pars_vertex', 'uv_vertex',
  'worldpos_vertex', 'meshbasic_vert', 'meshbasic_frag',
];
/** three's inner materials, which the step leaves out whole: the scene's background, a cube and an equirect map, the depth, the distance and the shadow passes. */
const INNER = ['background', 'backgroundCube', 'cube', 'equirect', 'depth', 'distance', 'shadow'];
/** The two texts three reads by hand, by name, for every program's first lines. */
const BY_HAND = ['colorspace_pars_fragment', 'tonemapping_pars_fragment'];

// Inspect the actual ESM import, including in worktrees with linked or hoisted dependencies.
const threeURL = import.meta.resolve('three');
const threePath = fileURLToPath(threeURL);
const three = readFileSync(threePath, 'utf8');
const filesUnder = (folder) => readdirSync(folder).sort().flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? filesUnder(path) : [path];
});
const source = filesUnder(join(ROOT, 'src')).filter((file) => /\.tsx?$/.test(file)).map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), text: readFileSync(file, 'utf8') }));
const page = source.filter((file) => !file.path.startsWith('src/film/'));
const film = source.filter((file) => file.path.startsWith('src/film/'));
/** Every material of three a list of files makes, with the files that make it. */
const made = (files) => {
  const found = new Map();
  for (const file of files) for (const hit of file.text.matchAll(/\bnew\s+(?:THREE\.)?(\w*Material)\b/g)) found.set(hit[1], [...new Set([...(found.get(hit[1]) ?? []), file.path])]);
  return found;
};
const includesOf = (text) => [...text.matchAll(/#include +<([\w.]+)>/g)].map((hit) => hit[1]);
const { rows } = chunkRows(three);
const names = rows.map((row) => row.name);
const holderOf = new Map(rows.map((row) => [row.name, row.holder]));
const dropped = new Set(DROPPED_CHUNKS);
/** Every text a list of texts reaches by its includes, themselves among them. */
const reach = (from) => {
  const seen = new Set();
  const go = (name) => {
    if (seen.has(name)) return;
    seen.add(name);
    assert.ok(holderOf.has(name), `${name} is included and is no row of three's table`);
    includesOf(chunkText(three, holderOf.get(name))).forEach(go);
  };
  from.forEach(go);
  return seen;
};
/** three's materials by the pair of shaders each is drawn with, as its own table `ShaderLib` writes them. */
const pairs = (() => {
  const from = three.indexOf('\nconst ShaderLib = {\n'), to = three.indexOf('\n};', from), found = new Map();
  let name = '';
  for (const line of three.slice(from, to).split('\n')) {
    const head = /^\t(\w+): \{$/.exec(line), text = /ShaderChunk\.(\w+)/.exec(line);
    if (head) name = head[1];
    if (text && name) found.set(name, [...(found.get(name) ?? []), text[1]]);
  }
  return found;
})();

test('three is the version the list was read against, pinned', () => {
  assert.equal(JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).dependencies.three, THREE_PINNED);
  assert.ok(threePath.replace(/\\/g, '/').endsWith(THREE_FILE), threePath);
  assert.equal(JSON.parse(readFileSync(new URL('../package.json', threeURL), 'utf8')).version, THREE_PINNED);
  assert.equal(names.length, 141);
});

test('the kept texts are the pinned list, and the dropped ones are every other row of the table', () => {
  assert.deepEqual(names.filter((name) => !dropped.has(name)), KEPT);
  assert.equal(KEPT.length + DROPPED_CHUNKS.length, names.length);
  assert.equal(new Set(DROPPED_CHUNKS).size, DROPPED_CHUNKS.length);
  assert.deepEqual(DROPPED_CHUNKS.filter((name) => !holderOf.has(name)), []);
});

// The opening's blue behind the glass (src/world/stage/opening.ts, on main since Dec 11, 2026) is a basic material too:
// it is drawn with the same basic pair, every text of which is kept (the test after this one), so it names no new text.
test('a visitor\'s page makes shader materials of its own and, in the stand-ins\' file and the opening\'s alone, the basic material; in the stand-ins\' alone, the line material', () => {
  const found = made(page);
  assert.deepEqual([...found.keys()].sort(), ['LineBasicMaterial', 'MeshBasicMaterial', 'RawShaderMaterial', 'ShaderMaterial']);
  assert.deepEqual([...found.get('MeshBasicMaterial')].sort(), ['src/world/stage/opening.ts', 'src/world/standin/index.ts']);
  assert.deepEqual(found.get('LineBasicMaterial'), ['src/world/standin/index.ts']);
  // A sprite or a set of points made with no material is given three's own, whose texts are dropped.
  for (const file of page) assert.equal(/\bnew\s+(?:THREE\.)?(Sprite|Points)\s*\(/.test(file.text), false, `${file.path} makes a sprite or points`);
});

test('both of those are drawn with three\'s basic pair, and every text that pair reaches is kept', () => {
  // three's own table of which pair a material is drawn with (`shaderIDs`).
  for (const material of ['MeshBasicMaterial', 'LineBasicMaterial']) assert.match(three, new RegExp(`\\b${material}: 'basic'`));
  const reached = reach(pairs.get('basic'));
  assert.ok(reached.size > 20, `the basic pair reaches ${reached.size} texts`);
  assert.deepEqual([...reached].filter((name) => dropped.has(name)), []);
});

test('three\'s inner materials are left out whole, both shaders of each, and no file of a visitor\'s page asks three for one', () => {
  for (const inner of INNER) {
    assert.equal((pairs.get(inner) ?? []).length, 2, inner);
    assert.deepEqual(pairs.get(inner).filter((name) => !dropped.has(name)), [], inner);
  }
  // What makes three draw with one: a scene's background or environment, a shadow, a depth or a distance material, a cube map or its camera.
  // A DOM element's inline CSS background does not invoke the scene background pass.
  const asks = /(?<!\.style)\.background\b|\.environment\b|\benvMap\b|\bshadowMap\b|\bcastShadow\b|\breceiveShadow\b|\bcustomDepthMaterial\b|\bcustomDistanceMaterial\b|\bMeshDepthMaterial\b|\bMeshDistanceMaterial\b|\bShadowMaterial\b|CubeRenderTarget\b|\bCubeCamera\b|\bPMREMGenerator\b/;
  assert.equal(asks.test('element.style.background = color;'), false);
  assert.equal(asks.test('element.style.background = color; scene.background = sky;'), true);
  assert.equal(asks.test('style.background = sky;'), true);
  for (const file of page) assert.equal(asks.test(file.text), false, `${file.path} asks three for an inner material`);
});

test('every text the app\'s own shaders include is kept', () => {
  const asked = [...new Set(page.flatMap((file) => includesOf(file.text)))].sort();
  assert.deepEqual(asked, ['common', 'tonemapping_pars_fragment']);
  assert.deepEqual([...reach(asked)].filter((name) => dropped.has(name)), []);
});

test('the two texts three reads by hand are the only two, and both are kept', () => {
  // By hand: `ShaderChunk[ 'name' ]`, put in front of every program's fragment shader. Nothing includes the first of
  // them, so a list made by following includes alone would drop it.
  assert.deepEqual([...new Set([...three.matchAll(/ShaderChunk\[ '(\w+)' \]/g)].map((hit) => hit[1]))].sort(), BY_HAND);
  assert.deepEqual(BY_HAND.filter((name) => dropped.has(name)), []);
  // Every other reading by a name not written there: the one place that resolves an include.
  assert.deepEqual([...three.matchAll(/ShaderChunk\[ ?([^'\]]+?) ?\]/g)].map((hit) => hit[1]), ['include']);
  // Past the materials' table three names a text three times: the physical material's pair and the cube's vertex
  // shader (its cube maps' own passes). All three are dropped and stop by name: no page makes one.
  const past = three.slice(three.indexOf('\n};', three.indexOf('\nconst ShaderLib = {\n')));
  assert.deepEqual([...new Set([...past.matchAll(/ShaderChunk\.(\w+)/g)].map((hit) => hit[1]))].sort(), ['cube_vert', 'meshphysical_frag', 'meshphysical_vert']);
  for (const name of ['cube_vert', 'meshphysical_frag', 'meshphysical_vert']) assert.equal(dropped.has(name), true, name);
});

test('nothing unreached is still shipped: the kept list is what the basic material, the app\'s shaders and three\'s own hand reach', () => {
  const kept = reach([...pairs.get('basic'), 'common', ...BY_HAND]);
  assert.deepEqual(names.filter((name) => kept.has(name)), KEPT);
});

test('the step takes the named rows\' texts out of the table and nothing else', () => {
  const lean = dropChunksText(three);
  assert.equal(lean.dropped, DROPPED_CHUNKS.length);
  const after = chunkRows(lean.text).rows;
  assert.deepEqual(after.filter((row) => row.holder !== null).map((row) => row.name), KEPT);
  // An included text's row is gone; a material's own shader's row stays, without its text (the next test).
  assert.deepEqual(after.filter((row) => row.holder === null).map((row) => row.name), rows.filter((row) => dropped.has(row.name) && row.own).map((row) => row.name));
  for (const row of rows.filter((one) => dropped.has(one.name))) assert.equal(lean.text.includes(`: ${row.holder},`) || lean.text.includes(`: ${row.holder}\n`), false, `${row.name}'s text is still read by the table`);
  assert.equal(three.length - lean.text.length, rows.filter((row) => dropped.has(row.name)).reduce((sum, row) => sum + (row.own ? row.holder.length - `"#include <${row.name}${LEFT_OUT}>"`.length : row.line.length + 1), 0));
  // Outside the table the library is as written.
  const head = three.indexOf('\nconst ShaderChunk = {\n'), end = three.indexOf('\n};', head);
  assert.equal(lean.text.slice(0, head), three.slice(0, head));
  assert.equal(lean.text.slice(lean.text.indexOf('\n};', head)), three.slice(end));
  assert.ok(lean.chars > 60000, `the dropped texts are ${lean.chars} characters`);
});

test('a page that asked for a text left out would stop by the text\'s name: three\'s own throw, never a draw without it', () => {
  // three resolves an include in one place, and throws by the name where the table has no such row.
  const pattern = /\nconst includePattern = (\/.+\/)gm;\n/.exec(three);
  assert.ok(pattern, 'three\'s pattern of an include is not found as written');
  const include = new RegExp(pattern[1].slice(1, -1), 'm');
  const replacer = three.slice(three.indexOf('\nfunction includeReplacer( match, include ) {'), three.indexOf('\nfunction includeReplacer( match, include ) {') + 400).replace(/\s+/g, ' ');
  assert.ok(replacer.includes("const string = ShaderChunk[ include ]; if ( string === undefined ) { throw new Error( 'THREE.WebGLProgram: Can not resolve #include <' + include + '>' ); }"), replacer);
  // So a shader that includes a dropped text stops there. A material whose own two shaders are dropped is handed one
  // line each that three reads as an include of a name no row has: the same throw, which says the shader's name.
  const lean = dropChunksText(three), after = chunkRows(lean.text).rows, names = new Set(after.map((row) => row.name));
  const stops = after.filter((row) => row.holder === null);
  assert.equal(stops.length, 32);
  for (const row of stops) {
    assert.equal(row.own, true);
    const text = JSON.parse(/: (".+"),?$/.exec(row.line)[1]), read = include.exec(text);
    assert.ok(read && read[0] === text, `${row.name}: three does not read ${text} as an include`);
    assert.equal(read[1], `${row.name}${LEFT_OUT}`);
    assert.equal(names.has(read[1]), false);
  }
  // Every material three draws with a dropped pair is one of those, both of its shaders: none is left half.
  for (const [name, pair] of pairs) {
    const out = pair.filter((text) => dropped.has(text));
    assert.ok(out.length === 0 || out.length === pair.length, `${name} would be left with one of its two shaders`);
    for (const text of out) assert.ok(stops.some((row) => row.name === text), `${name}'s ${text} would be read as nothing`);
  }
  // The step does not run twice over one library.
  assert.throws(() => dropChunksText(lean.text), /already left out/);
});

test('the step fails on a name that is no row, on a name said twice, on a kept text that includes a dropped one and on a library with no table', () => {
  assert.throws(() => dropChunksText(three, ['no_such_text']), /no row of the shader table is named no_such_text/);
  assert.throws(() => dropChunksText(three, ['points_vert', 'points_vert']), /named twice/);
  assert.throws(() => dropChunksText(three, ['common']), /includes common, which the list drops/);
  assert.throws(() => dropChunksText('const nothing = 1;'), /not in the library once/);
});

test('in a build the step changes three\'s one file, leaves every other, and fails a build three never passed through', () => {
  const step = threeChunks(), fail = { error: (word) => { throw new Error(word); } };
  assert.equal(step.apply, 'build');
  assert.equal(step.transform.call(fail, 'const a = 1;', join(ROOT, 'src', 'app', 'main.tsx')), null);
  assert.throws(() => step.buildEnd.call(fail), /did not pass through/);
  const lean = step.transform.call(fail, three, `${threePath}?v=1`);
  assert.deepEqual(chunkRows(lean.code).rows.filter((row) => row.holder !== null).map((row) => row.name), KEPT);
  assert.equal(step.totals.dropped, DROPPED_CHUNKS.length);
  step.buildEnd.call(fail);
});

test('the product\'s build alone is handed the step, under the lean steps\' switch; the config every other build reads does not name it', () => {
  const build = readFileSync(join(ROOT, 'tools', 'build.mjs'), 'utf8');
  assert.equal(build.split('three-chunks.mjs').length - 1, 1);
  assert.ok(build.includes('...(leanSky ? [leanSky, (await import(\'./lib/three-chunks.mjs\')).threeChunks()] : [])'));
  for (const file of ['vite.config.ts', 'tools/film.mjs', 'scripts/land/look.mjs', 'lab/glass/shoot.mjs']) assert.equal(readFileSync(join(ROOT, file), 'utf8').includes('three-chunks'), false, file);
  // Why the film must never meet it: its phone is a standard material.
  assert.ok([...made(film).keys()].includes('MeshStandardMaterial'));
});
