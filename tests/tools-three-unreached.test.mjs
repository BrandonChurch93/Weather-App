// three's animation classes, which a visitor's page ships without (tools/lib/three-unreached.mjs; the lead's ruling
// of Dec 9, 2026, 12:36 PM MT). By reading alone, no page and no build: the writes the step takes out of three's
// text are the 24 it says and nothing else, no file of the app outside the film names an animation class, and the
// step fails where its list and the library part. That the built page draws the same pixels with the classes gone
// is read on the page (npm run determinism and the units' stills against the tree before the step), not here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { THREE_PINNED } from '../tools/lib/three-chunks.mjs';
import { BEHIND, BEHIND_WRITTEN, unreachedTexts } from '../tools/lib/three-unreached.mjs';
import { ANIMATION_WORDS, BUILT_WORDS, JSON_FOUND, JSON_KEPT, JSON_METHODS, JSON_WORDS, RAY_BUILT, RAY_METHODS, RAY_WORDS, THREE_CORE_FILE, WRITES, dropAnimationWrites, dropRaycast, dropToJson, threeUnreached } from '../tools/lib/three-unreached.mjs';

const three = readFileSync(join(ROOT, 'node_modules', THREE_CORE_FILE), 'utf8');
const filesUnder = (folder) => readdirSync(folder).sort().flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? filesUnder(path) : [path];
});
const page = filesUnder(join(ROOT, 'src')).filter((file) => /\.tsx?$/.test(file)).map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), text: readFileSync(file, 'utf8') })).filter((file) => !file.path.startsWith('src/film/'));

test('three is the version the writes were read against', () => {
  assert.equal(JSON.parse(readFileSync(join(ROOT, 'node_modules/three/package.json'), 'utf8')).version, THREE_PINNED);
});

test('the step takes the 24 writes on the animation classes out of three, and nothing else', () => {
  const made = dropAnimationWrites(three);
  assert.equal(made.writes, WRITES);
  assert.equal(WRITES, 24);
  // The same by another road, line by line: a line that is a write on a track's prototype or the one on the binding
  // leaves; a table on the binding's prototype leaves from its name to the line that closes it; every other line of
  // three stays, in its place. What is left must be the step's text to the letter.
  const kept = [];
  let table = false, lines = 0, tables = 0;
  for (const line of three.split('\n')) {
    if (table) { if (/^[\]}];$/.test(line)) table = false; else assert.match(line, /^(?:\t.*)?$/, `a line inside a table is not the table's: ${line}`); continue; }
    if (/^PropertyBinding\.prototype\.\w+ = [[{]$/.test(line)) { table = true; tables += 1; continue; }
    if (/^(?:\w*KeyframeTrack\.prototype\.\w+ = [^;]+;|PropertyBinding\.Composite = Composite;)$/.test(line)) { lines += 1; continue; }
    kept.push(line);
  }
  assert.equal(table, false);
  assert.deepEqual([lines, tables], [20, 4]);
  assert.ok(kept.join('\n') === made.text, 'the step took something else out of three, or left a write in');
  // No write on them is left at the file's top level: nothing but their own declarations, the classes that use
  // them and the file's list of exports names them there.
  assert.doesNotMatch(made.text, /^\w*KeyframeTrack\.[\w.]+ = /m);
  assert.doesNotMatch(made.text, /^PropertyBinding\.[\w.]+ = /m);
  // The classes themselves stand as before: a build that does name one (the film's) is not handed the step.
  for (const name of ['KeyframeTrack', 'PropertyBinding', 'Interpolant', 'Composite']) assert.ok(made.text.includes(`\nclass ${name} {`), `class ${name} left three's text`);
});

test('no file of the app outside the film names an animation class of three', () => {
  const named = page.filter((file) => ANIMATION_WORDS.test(file.text)).map((file) => `${file.path}: ${ANIMATION_WORDS.exec(file.text)[0]}`);
  assert.deepEqual(named, []);
});

test('the second part takes 47 of three\'s 52 toJSON methods out, the five of a value stay, and nothing else leaves', () => {
  const made = dropToJson(three);
  assert.deepEqual([made.found, made.methods], [JSON_FOUND, JSON_METHODS]);
  assert.deepEqual([JSON_FOUND, JSON_METHODS, [...JSON_KEPT]], [52, 47, ['Quaternion', 'Color', 'Box3', 'Sphere', 'Plane']]);
  // The same by another road, line by line: a method begins at a line one tab in that names it and ends at the next
  // line that is one tab and a closing brace; it stands in the class whose line came last. Every other line stays.
  const kept = [], owners = [];
  let owner = null, inside = false, drop = false;
  for (const line of three.split('\n')) {
    const named = /^class (\w+)/.exec(line);
    if (named) owner = named[1];
    if (!inside && /^\ttoJSON\([^)]*\) \{$/.test(line)) { inside = true; drop = !JSON_KEPT.includes(owner); owners.push(owner); }
    if (!(inside && drop)) kept.push(line);
    if (inside && line === '\t}') inside = false;
  }
  assert.equal(inside, false);
  assert.equal(owners.length, JSON_FOUND);
  assert.deepEqual(owners.filter((name) => JSON_KEPT.includes(name)), [...JSON_KEPT]);
  assert.ok(kept.join('\n') === made.text, 'the second part took something else out of three, or left a method in');
  // The great ones are among those that left: the scene's objects, the materials, the geometries, the textures.
  for (const name of ['Object3D', 'Material', 'BufferGeometry', 'Texture', 'ShaderMaterial', 'BufferAttribute']) assert.ok(owners.includes(name), `${name} holds no toJSON in three's text`);
  // No method that stays in a class of three calls one that left: every call left in the text stands in a function or a
  // static method of the curves', the extruded geometry's and the animation's own, which the app's build never holds.
  const calls = made.text.split('\n').filter((line) => /\.toJSON\s*\(/.test(line) && !/^\s*(?:\*|\/\/)/.test(line)).map((line) => line.trim());
  assert.deepEqual(calls, [
    'if ( options.extrudePath !== undefined ) data.options.extrudePath = options.extrudePath.toJSON();',
    'json = trackType.toJSON( track );',
    'tracks.push( KeyframeTrack.toJSON( clipTracks[ i ] ) );',
  ]);
  // three's other file, the renderer's, holds no toJSON at all.
  assert.equal(readFileSync(join(ROOT, 'node_modules/three/build/three.module.js'), 'utf8').includes('toJSON'), false);
});

test('no file of the app outside the film calls a toJSON', () => {
  assert.deepEqual(page.filter((file) => JSON_WORDS.test(file.text)).map((file) => file.path), []);
});

test('the third part takes three\'s nine raycast methods out, the empty one of Object3D stays, and nothing else leaves', () => {
  const made = dropRaycast(three);
  assert.deepEqual([made.methods, RAY_METHODS], [9, 9]);
  // The same by another road, line by line: a method begins at a line one tab in that names it and opens a body, and
  // ends at the next line that is one tab and a closing brace; it stands in the class whose line came last.
  const kept = [], owners = [];
  let owner = null, inside = false;
  for (const line of three.split('\n')) {
    const named = /^class (\w+)/.exec(line);
    if (named) owner = named[1];
    const begins = /^\t(raycast|_computeIntersections)\([^)]*\) \{$/.exec(line);
    if (!inside && begins) { inside = true; owners.push(`${owner}.${begins[1]}`); }
    if (!inside) kept.push(line);
    if (inside && line === '\t}') inside = false;
  }
  assert.equal(inside, false);
  assert.deepEqual(owners, ['Sprite.raycast', 'LOD.raycast', 'Mesh.raycast', 'Mesh._computeIntersections', 'SkinnedMesh.raycast', 'InstancedMesh.raycast', 'BatchedMesh.raycast', 'Line.raycast', 'Points.raycast']);
  assert.ok(kept.join('\n') === made.text, 'the third part took something else out of three, or left a method in');
  // Every object still answers the name: Object3D's own, which is empty, stays.
  assert.ok(made.text.includes('\n\traycast( /* raycaster, intersects */ ) {}\n'));
  // The one call of a method that left, in what stays, is the Raycaster's own, in the function it alone reaches.
  const calls = made.text.split('\n').filter((line) => /\.raycast\s*\(|_computeIntersections/.test(line) && !/^\s*(?:\*|\/\/)/.test(line)).map((line) => line.trim());
  assert.deepEqual(calls, ['const result = object.raycast( raycaster, intersects );']);
  const at = made.text.indexOf('const result = object.raycast( raycaster, intersects );');
  const fn = made.text.lastIndexOf('\nfunction ', at);
  assert.match(made.text.slice(fn, fn + 80), /^\nfunction intersect\( object, raycaster, intersects, recursive \)/);
  assert.ok(made.text.lastIndexOf('\nclass Raycaster {', at) > 0 && made.text.lastIndexOf('\nclass ', at) === made.text.lastIndexOf('\nclass Raycaster {', at), 'the function is not the Raycaster\'s own');
  // three's other file, the renderer's, names none of it.
  assert.equal(/raycast|Raycaster|_computeIntersections|intersectObject/.test(readFileSync(join(ROOT, 'node_modules/three/build/three.module.js'), 'utf8').replace(/^export \{[^}]*\}/m, '').replace(/^import \{[^}]*\}/m, '')), false);
});

test('no file of the app outside the film names a Raycaster or calls a raycast', () => {
  assert.deepEqual(page.filter((file) => RAY_WORDS.test(file.text)).map((file) => `${file.path}: ${RAY_WORDS.exec(file.text)[0]}`), []);
  for (const said of ['new THREE.Raycaster()', 'mesh.raycast(ray, hits)', 'ray.intersectObject(mesh)', 'ray.intersectObjects(list)']) assert.ok(RAY_WORDS.test(said), said);
  for (const said of ['.intersectObject(', '.intersectObjects(', 'this._computeIntersections(']) assert.ok(RAY_BUILT.test(said), said);
  assert.equal(RAY_BUILT.test('raycast(){}'), false);
});

test('each part hands out the very text it takes, and three without those texts is the step\'s text', () => {
  const writes = dropAnimationWrites(three);
  const methods = dropToJson(writes.text);
  const rays = dropRaycast(methods.text);
  assert.deepEqual([writes.cut.length, methods.cut.length, rays.cut.length], [WRITES, JSON_METHODS, RAY_METHODS]);
  // Each text stands in the text its part was handed, and that text without them (a method leaves one line end
  // in its place) is to the letter what the part hands on: nothing leaves that is not handed out.
  const without = (text, cut, leaves, inOrder) => {
    let out = text, from = 0;
    for (const one of cut) {
      const at = out.indexOf(one, inOrder ? from : 0);
      assert.ok(at >= 0, `a text handed out does not stand in three: ${one.slice(0, 60)}`);
      out = out.slice(0, at) + leaves + out.slice(at + one.length);
      from = at + leaves.length;
    }
    return out;
  };
  // The 20 lines come in the file's order; the four tables after them, each written once.
  assert.ok(without(without(three, writes.cut.slice(0, 20), '', true), writes.cut.slice(20), '', false) === writes.text, 'three without the writes handed out is not the part\'s text');
  assert.ok(without(writes.text, methods.cut, '\n', true) === methods.text, 'three without the toJSON texts handed out is not the part\'s text');
  assert.ok(without(methods.text, rays.cut, '\n', true) === rays.text, 'three without the raycast texts handed out is not the part\'s text');
  for (const one of methods.cut) assert.match(one, /^\n\ttoJSON\(/);
  for (const one of rays.cut) assert.match(one, /^\n\t(?:raycast|_computeIntersections)\(/);
});

test('the texts handed out for the proof of the build are the cuts, the declarations behind them and the bundler\'s word', () => {
  const texts = unreachedTexts(three);
  const steps = (step) => texts.filter((one) => one.step === step);
  assert.deepEqual(['writes', 'toJSON', 'raycast', 'behind', 'written'].map((step) => steps(step).length), [WRITES, JSON_METHODS, RAY_METHODS, BEHIND.length, BEHIND_WRITTEN.length]);
  assert.equal(texts.length, 89);
  assert.deepEqual(steps('behind').map((one) => one.name), [...BEHIND]);
  // A declaration behind stands whole in three as it is and in three after the cuts, and begins as one.
  const after = dropRaycast(dropToJson(dropAnimationWrites(three).text).text).text;
  for (const one of steps('behind')) {
    assert.ok(three.includes(one.text) && after.includes(one.text), one.name);
    assert.match(one.text, new RegExp(`^(?:class|function|const) ${one.name}\\b`), one.name);
  }
  // The bundler's word is of a declaration on the list, and three writes it of pieces: it does not stand in three.
  for (const one of BEHIND_WRITTEN) {
    assert.ok(BEHIND.includes(one.name));
    assert.ok(!three.includes(one.text), one.text);
  }
  assert.ok(steps('behind').find((one) => one.name === '_reservedRe').text.includes("'[' + _RESERVED_CHARS_RE + ']'"));
  assert.ok(three.includes("const _RESERVED_CHARS_RE = '\\\\[\\\\]\\\\.:\\\\/';"));
  // A name that is not at the file's top is refused.
  assert.throws(() => unreachedTexts(three.replace('\nclass Interpolant {', '\nclass InterpolantElse {')), /Interpolant, behind the unreached parts, is declared 0 times/);
});

test('the words the build is searched for are the ones three\'s classes say of themselves', () => {
  for (const said of ['THREE.KeyframeTrack: ', 'THREE.PropertyBinding: ', 'Interpolant']) assert.ok(three.includes(said) && BUILT_WORDS.test(said), said);
});

test('the step fails where the library and its list part', () => {
  assert.throws(() => dropAnimationWrites(three.replace('\nPropertyBinding.prototype.Versioning = ', '\nPropertyBinding.prototype.Versions = ')), /Versioning is not written once/);
  const fails = (code, id) => {
    const step = threeUnreached();
    let said = null;
    const self = { error(words) { said = words; throw new Error(words); } };
    try { step.transform.call(self, code, id); step.buildEnd.call(self); } catch { /* said */ }
    return said;
  };
  const file = join(ROOT, 'node_modules', THREE_CORE_FILE);
  assert.equal(fails(three, file), null);
  assert.match(fails(three.replace("StringKeyframeTrack.prototype.ValueTypeName = 'string';\n", ''), file), /23 writes on the animation classes were found, not the 24/);
  assert.match(fails('export const a = 1;', join(ROOT, 'src/app/main.tsx')), /did not pass through the step/);
  const step = threeUnreached();
  const self = { error(words) { throw new Error(words); } };
  step.transform.call(self, three, file);
  step.transform.call(self, "import { AnimationMixer } from 'three';", join(ROOT, 'src/world/pipeline.ts'));
  step.transform.call(self, 'const written = scene.toJSON();', join(ROOT, 'src/world/land/index.ts'));
  assert.throws(() => step.buildEnd.call(self), /src\/world\/pipeline\.ts names AnimationMixer; src\/world\/land\/index\.ts calls \.toJSON\(/);
  assert.match(fails(three.replace('\n\ttoJSON( meta ) {\n', '\n\ttoJson( meta ) {\n'), file), /51 toJSON methods were found and 46 would leave, not the 52 and 47/);
  assert.throws(() => threeUnreached().generateBundle.call(self, {}, { 'assets/index.js': { type: 'chunk', code: 'x("THREE.KeyframeTrack: no")' } }), /still holds KeyframeTrack/);
  assert.match(fails(three.replace('\n\traycast( raycaster, intersects ) {\n', '\n\trayCast( raycaster, intersects ) {\n'), file), /8 raycast methods were found, not the 9/);
  const third = threeUnreached();
  third.transform.call(self, three, file);
  third.transform.call(self, 'const ray = new THREE.Raycaster();', join(ROOT, 'src/ui/controls/ring.tsx'));
  assert.throws(() => third.buildEnd.call(self), /src\/ui\/controls\/ring\.tsx names Raycaster/);
  assert.throws(() => threeUnreached().generateBundle.call(self, {}, { 'assets/index.js': { type: 'chunk', code: 'class R{intersectObject(e){}}' } }), /still holds intersectObject: three's Raycaster is reached/);
});

test('the product\'s build hands three to the step beside the other lean steps', () => {
  const build = readFileSync(join(ROOT, 'tools/build.mjs'), 'utf8');
  assert.ok(build.includes("const leanThree = leanSky ? (await import('./lib/three-unreached.mjs')).threeUnreached() : null;"));
  // Beside the other lean steps: after the sky's, before the one that leaves out three's methods nothing names (the last).
  assert.ok(build.includes('...(leanThree ? [leanThree] : []), ...(leanMethods ? [leanMethods] : [])] } : {}) });'));
});
