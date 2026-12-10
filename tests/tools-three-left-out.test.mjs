// Five parts of three's renderer that a visitor's page ships without (tools/lib/three-left-out.mjs; the lead's
// ruling of Dec 9, 2026, 8:03 PM MT). By reading alone, no page and no build: each line the step swaps is in three's
// text exactly once and nothing else of the text changes; each stand-in answers every name three's own text asks of
// the part, does nothing while the part is not used and stops by the part's name where it would be; no file of the
// app outside the film names a word of a part; and the step fails where its lines and the library part. That the
// built page draws the same pixels with the parts gone is read on the page (npm run determinism and the units'
// stills against the tree before the step), not here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { LEFT_OUT, THREE_FILE, THREE_PINNED } from '../tools/lib/three-chunks.mjs';
import { THREE_LEFT_OUT, THREE_NUMBERS, leaveOut, partsNamed, threeLeftOut } from '../tools/lib/three-left-out.mjs';

const threePath = join(ROOT, 'node_modules', THREE_FILE);
const three = readFileSync(threePath, 'utf8');
const core = readFileSync(join(ROOT, 'node_modules/three/build/three.core.js'), 'utf8');
const filesUnder = (folder) => readdirSync(folder).sort().flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? filesUnder(path) : [path];
});
const page = filesUnder(join(ROOT, 'src')).filter((file) => /\.tsx?$/.test(file)).map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), text: readFileSync(file, 'utf8') })).filter((file) => !file.path.startsWith('src/film/'));

/** A stand-in as the object it makes: the text right of its `=`, read as an expression. */
const made = (part) => new Function(`return ( ${part.standIn.slice(part.standIn.indexOf('=') + 1).replace(/;$/, '')} );`)();
/** The name the renderer's code holds each part by. */
const HELD = { xr: 'xr', environments: 'environments', shadowMap: 'shadowMap', uniformsGroups: 'uniformsGroups', morphtargets: 'morphtargets' };
/** The class behind each part, whose own body is not the renderer asking the part for a thing. */
const CLASS = { xr: 'class WebXRManager ', environments: 'function WebGLEnvironments(', shadowMap: 'function WebGLShadowMap(', uniformsGroups: 'function WebGLUniformsGroups(', morphtargets: 'function WebGLMorphtargets(' };
/** three's text without the body of a class or a function that begins a line: from its head to the `}` that closes it at the line's start. */
const without = (text, head) => {
  const from = text.indexOf(`\n${head}`);
  assert.ok(from >= 0, `three has no ${head}`);
  const close = text.indexOf('\n}\n', from);
  assert.ok(close > from, `${head} does not close`);
  return text.slice(0, from) + text.slice(close + 3);
};

test('three is the version the lines were read against', () => {
  assert.equal(JSON.parse(readFileSync(join(ROOT, 'node_modules/three/package.json'), 'utf8')).version, THREE_PINNED);
});

test('the parts are the five the ruling names', () => {
  assert.deepEqual(THREE_LEFT_OUT.map((part) => part.name), ['xr', 'environments', 'shadowMap', 'uniformsGroups', 'morphtargets']);
});

test('each line is in three exactly once, and the step changes those five lines and nothing else', () => {
  for (const part of THREE_LEFT_OUT) assert.equal(three.split(part.line).length - 1, 1, `the line that makes ${part.name}`);
  const out = leaveOut(three);
  assert.deepEqual(out.swapped, THREE_LEFT_OUT.map((part) => part.name));
  const before = three.split('\n'), after = out.text.split('\n');
  assert.equal(after.length, before.length);
  const changed = before.map((line, at) => (line === after[at] ? null : at)).filter((at) => at !== null);
  assert.equal(changed.length, 5);
  for (const at of changed) {
    const part = THREE_LEFT_OUT.find((one) => before[at].includes(one.line));
    assert.ok(part, `line ${at + 1} of three changed and is no part's: ${before[at]}`);
    assert.equal(after[at], before[at].replace(part.line, part.standIn));
    assert.equal(before[at].trim(), part.line, 'the line is the whole statement');
  }
});

test('a line that is gone, or there twice, stops the step by the part\'s name', () => {
  for (const part of THREE_LEFT_OUT) {
    assert.throws(() => leaveOut(three.replace(part.line, '')), new RegExp(`the line that makes ${part.name} is not in its text`));
    assert.throws(() => leaveOut(`${three}\n${part.line}\n`), new RegExp(`the line that makes ${part.name} is in its text more than once`));
  }
});

test('the numbers a stand-in writes are three\'s own', () => {
  for (const [name, value] of Object.entries(THREE_NUMBERS)) assert.ok(core.includes(`\nconst ${name} = ${value};\n`), `three's ${name} is not ${value}`);
  assert.match(THREE_LEFT_OUT.find((part) => part.name === 'environments').standIn, /texture\.mapping !== 300 /);
  assert.match(THREE_LEFT_OUT.find((part) => part.name === 'shadowMap').standIn, /type: 1,/);
  // The shadow map three makes begins as the stand-in does.
  const shadow = three.slice(three.indexOf('\nfunction WebGLShadowMap('), three.indexOf('\n}\n', three.indexOf('\nfunction WebGLShadowMap(')));
  for (const line of ['this.enabled = false;', 'this.autoUpdate = true;', 'this.needsUpdate = false;', 'this.type = PCFShadowMap;']) assert.ok(shadow.includes(line), `three's shadow map no longer begins with ${line}`);
});

test('each stand-in answers every name three asks of the part', () => {
  for (const part of THREE_LEFT_OUT) {
    const object = made(part);
    const outside = without(three, CLASS[part.name]);
    const asked = new Set([...outside.matchAll(new RegExp(`\\b${HELD[part.name]}\\.(\\w+)`, 'g'))].map((found) => found[1]));
    assert.ok(asked.size > 0, `three asks nothing of ${part.name}`);
    for (const name of asked) assert.ok(name in object, `three asks ${HELD[part.name]}.${name}, which the stand-in does not have`);
    for (const name of Object.keys(object)) assert.ok(asked.has(name), `the stand-in of ${part.name} has ${name}, which three never asks`);
  }
});

test('at rest a stand-in does what the part does when it is not used', () => {
  const [xr, environments, shadowMap, uniformsGroups] = THREE_LEFT_OUT.map(made);
  assert.equal(xr.enabled, false);
  assert.equal(xr.isPresenting, false);
  assert.equal(xr.hasDepthSensing(), false);
  assert.equal(xr.getEnvironmentBlendMode(), undefined);
  assert.equal(xr.setAnimationLoop(() => {}), undefined);
  assert.equal(xr.addEventListener('sessionstart', () => {}), undefined);
  assert.equal(xr.dispose(), undefined);
  assert.equal(environments.get(null), null);
  assert.equal(environments.get(undefined), null);
  const plain = { isTexture: true, mapping: THREE_NUMBERS.UVMapping };
  assert.equal(environments.get(plain), plain);
  assert.equal(environments.dispose(), undefined);
  assert.equal(shadowMap.enabled, false);
  assert.equal(shadowMap.type, THREE_NUMBERS.PCFShadowMap);
  assert.equal(shadowMap.render([], {}, {}), undefined);
  assert.equal(shadowMap.render([{}], {}, {}), undefined, 'while it is not enabled a light is not drawn, as in three');
  assert.equal(uniformsGroups.dispose(), undefined);
});

test('in use a stand-in stops by the part\'s name', () => {
  const [xr, environments, shadowMap, uniformsGroups, morphtargets] = THREE_LEFT_OUT.map(made);
  const stops = (name) => new RegExp(`^three: ${name}\\${LEFT_OUT}$`);
  assert.equal(LEFT_OUT, '.left_out');
  for (const call of [() => xr.getCamera(), () => xr.updateCamera({}), () => xr.getDepthSensingMesh()]) assert.throws(call, { message: stops('xr') });
  // A member a page would start a session by is no bare "is not a function": every name the stand-in does not carry stops by name.
  for (const call of [() => xr.setSession(null), () => xr.getSession(), () => xr.getController(0), () => xr.setReferenceSpaceType('local'), () => xr.anyOther]) assert.throws(call, { message: stops('xr') });
  // What the renderer reads at rest is still read, a write is kept, and a symbol asked of it (a print, a spread) does not stop.
  xr.enabled = false;
  assert.equal(xr.enabled, false);
  assert.equal(xr[Symbol.toPrimitive], undefined);
  assert.deepEqual(Object.keys(xr).slice(0, 3), ['enabled', 'isPresenting', 'cameraAutoUpdate']);
  for (const mapping of [301, 302, 303, 304, 306]) assert.throws(() => environments.get({ isTexture: true, mapping }), { message: stops('environments') });
  shadowMap.enabled = true;
  assert.throws(() => shadowMap.render([{}], {}, {}), { message: stops('shadowMap') });
  assert.equal(shadowMap.render([], {}, {}), undefined);
  assert.throws(() => uniformsGroups.update({}, {}), { message: stops('uniformsGroups') });
  assert.throws(() => uniformsGroups.bind({}, {}), { message: stops('uniformsGroups') });
  assert.throws(() => morphtargets.update({}, {}, {}), { message: stops('morphtargets') });
});

test('no file of the app outside the film names a word of a part', () => {
  assert.ok(page.length > 100);
  const named = page.flatMap((file) => partsNamed(file.text).map((one) => `${file.path} names ${one}`));
  assert.deepEqual(named, []);
  // And the words do find what they are for.
  assert.deepEqual(partsNamed('renderer.xr.enabled = true;'), ['.xr (xr)']);
  assert.deepEqual(partsNamed('scene.environment = map; mesh.castShadow = true;'), ['.environment (environments)', 'castShadow (shadowMap)']);
  assert.deepEqual(partsNamed('material.uniformsGroups = [g]; geometry.morphAttributes.position = [];'), ['uniformsGroups (uniformsGroups)', 'morphAttributes (morphtargets)']);
  assert.deepEqual(partsNamed('const environment = 1; const shadowMapped = 2;'), []);
});

test('the word each class says of itself is in three, so a class still shipped is found', () => {
  for (const part of THREE_LEFT_OUT) {
    if (part.built === null) { assert.equal(part.name, 'morphtargets'); continue; }
    assert.match(three, part.built, `three no longer says the word of ${part.name}`);
    assert.doesNotMatch(leaveOut(three).text.split('\n').filter((line) => THREE_LEFT_OUT.some((one) => line.includes(one.standIn))).join('\n'), part.built);
  }
});

test('the step in a build: three is swapped, a file of the app that names a part fails it, and a build it never met fails', () => {
  const stop = { error(message) { throw new Error(message); } };
  const step = threeLeftOut();
  assert.equal(step.apply, 'build');
  assert.equal(step.transform.call(stop, 'export const a = 1;', join(ROOT, 'src/world/a.ts')), null);
  assert.equal(step.transform.call(stop, 'export const a = 1;', join(ROOT, 'node_modules/three/build/three.core.js')), null);
  assert.throws(() => step.buildEnd.call(stop), /three did not pass through the step/);
  const out = step.transform.call(stop, three, `${threePath}?v=1`);
  assert.equal(out.code, leaveOut(three).text);
  assert.equal(step.totals.swapped.length, 5);
  assert.equal(step.buildEnd.call(stop), undefined);
  assert.throws(() => step.transform.call(stop, three.replace('const xr = new WebXRManager( _this, _gl );', ''), threePath), /the line that makes xr is not in its text/);
  step.transform.call(stop, 'renderer.shadowMap.enabled = true;', join(ROOT, 'src/world/b.ts'));
  assert.throws(() => step.buildEnd.call(stop), /src\/world\/b\.ts names shadowMap \(shadowMap\)/);
  assert.throws(() => step.generateBundle.call(stop, {}, { 'assets/a.js': { type: 'chunk', code: 'warn("WebXRManager: Cannot change")' } }), /assets\/a\.js still holds "WebXRManager"/);
  assert.equal(step.generateBundle.call(stop, {}, { 'assets/a.js': { type: 'chunk', code: 'a()' }, 'a.png': { type: 'asset' } }), undefined);
});

test('the product\'s build hands the step on, under the switch of the other lean steps', () => {
  const build = readFileSync(join(ROOT, 'tools/build.mjs'), 'utf8');
  assert.match(build, /const leanParts3 = leanSky \? \(await import\('\.\/lib\/three-left-out\.mjs'\)\)\.threeLeftOut\(\) : null;/);
  assert.ok(build.includes('...(leanParts3 ? [leanParts3] : []), ...(leanThree ? [leanThree] : [])] } : {}) });'));
});
