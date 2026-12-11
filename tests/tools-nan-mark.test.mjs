// node --test tests/tools-nan-mark.test.mjs
// The last pass's mark for a not-a-number, as tests/no-magenta.mjs looks for it (tools/lib/nan-mark.mjs; the lead's
// ruling of 7:55 PM MT, Dec 10, 2026, way B: the test follows the product). On Dec 10 the product's build began to
// write a float's zeros lean, the mark shipped as `vec3(1.,0.,1.)`, and the test, which asked for `1.0`, found no
// mark and failed on its own guard. Here, with no browser and no build: the two patterns accept each number as the
// source writes it and as the lean step writes it and nothing wider; the source holds both; the product's own lean
// step, run on the source, leaves both to be found; and the test reads the patterns from the one module.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { PRODUCT_TEXT, leanShaders } from '../tools/lib/lean.mjs';
import { NAN_FIRST_SOURCE, NAN_MARK_SOURCE, nanFirst, nanMark, nanMarkIn } from '../tools/lib/nan-mark.mjs';
import { sourceFiles } from '../tools/lib/strict.mjs';

const POST = 'src/world/light/post.ts';
const BEFORE = 'if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = ';
const LEAN_BEFORE = 'if(!(c.r==c.r&&c.g==c.g&&c.b==c.b))c=';

test('the mark is found with each number as the source writes it and as the lean step writes it, and with nothing wider', () => {
  const yes = ['vec3(1.0, 0.0, 1.0)', 'vec3(1.,0.,1.)', 'vec3(1.0,0.,1.)', 'vec3(1., 0.0, 1.0)', 'vec3( 1. , 0. , 1. )'];
  const no = ['vec3(1,0,1)', 'vec3(1.00,0.0,1.0)', 'vec3(1.0,.0,1.0)', 'vec3(1.0,0.00,1.0)', 'vec3(01.0,0.0,1.0)', 'vec3(1.,0.,1.5)', 'vec3(1.e0,0.,1.)', 'vec3(1.0f,0.0,1.0)', 'vec3(0.0,1.0,0.0)', 'vec3(1.,0.,1.,1.)', 'vec4(1.,0.,1.)'];
  for (const colour of yes) for (const before of [BEFORE, LEAN_BEFORE]) assert.ok(nanMark().test(`${before}${colour};`), `${before}${colour}`);
  for (const colour of no) for (const before of [BEFORE, LEAN_BEFORE]) assert.ok(!nanMark().test(`${before}${colour};`), `${before}${colour}`);
  // The colour alone is no mark: the test changes the colour only where the not-a-number is asked about.
  assert.ok(!nanMark().test('c = vec3(1.0, 0.0, 1.0);'));
  // Group 1 is everything before the colour, as the test's own swap to green needs it.
  assert.equal(`${LEAN_BEFORE}vec3(1.,0.,1.);`.replace(nanMark(), '$1vec3(0.0, 1.0, 0.0)'), `${LEAN_BEFORE}vec3(0.0, 1.0, 0.0);`);
  assert.equal(`${BEFORE}vec3(1.0, 0.0, 1.0);`.replace(nanMark(), '$1vec3(0.0, 1.0, 0.0)'), `${BEFORE}vec3(0.0, 1.0, 0.0);`);
});

test('the first line of the last pass is found as written and lean, and group 1 is the line whole', () => {
  for (const line of ['vec3 c = texture2D(uTex, vUv).rgb * uExposure;', 'vec3 c=texture2D(uTex,vUv).rgb*uExposure;']) {
    assert.ok(nanFirst().test(line), line);
    assert.equal(line.replace(nanFirst(), '$1 X'), `${line} X`);
  }
  assert.ok(!nanFirst().test('vec3 c = texture2D(uTex, vUv).rgb;'));
  assert.ok(!nanFirst().test('vec3 d = texture2D(uTex, vUv).rgb * uExposure;'));
});

test('the source of the last pass holds the mark and the first line, each as the patterns read them', () => {
  const source = readFileSync(join(ROOT, POST), 'utf8');
  const marks = source.match(new RegExp(NAN_MARK_SOURCE, 'g')) ?? [];
  const firsts = source.match(new RegExp(NAN_FIRST_SOURCE, 'g')) ?? [];
  assert.ok(marks.length >= 1, `${POST} holds no mark`);
  assert.ok(firsts.length >= marks.length, `${POST}: ${firsts.length} first lines for ${marks.length} marks`);
  for (const mark of marks) assert.ok(mark.endsWith('vec3(1.0, 0.0, 1.0)'), mark);
  assert.deepEqual(nanMarkIn([source, 'no shader here']), { marks: 1, firsts: 1, reads: marks[0] });
  assert.deepEqual(nanMarkIn([]), { marks: 0, firsts: 0, reads: null });
});

test('the product\'s own lean step, run on the source, leaves the mark and the first line to be found', () => {
  const files = sourceFiles().map((file) => ({ path: relative(ROOT, file).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }));
  const post = files.find((file) => file.path === POST);
  assert.ok(post, `${POST} is not among the files the lean step reads`);
  const step = leanShaders(ROOT, files, PRODUCT_TEXT);
  const out = step.transform(post.source, join(ROOT, POST));
  assert.ok(out && out.code !== post.source, 'the lean step left the last pass as written: this test proves nothing of the lean text');
  const marks = out.code.match(new RegExp(NAN_MARK_SOURCE, 'g')) ?? [];
  const firsts = out.code.match(new RegExp(NAN_FIRST_SOURCE, 'g')) ?? [];
  const before = post.source.match(new RegExp(NAN_MARK_SOURCE, 'g')) ?? [];
  assert.equal(marks.length, before.length, `the lean text holds ${marks.length} marks, the source ${before.length}: a step hides the mark from tests/no-magenta.mjs`);
  assert.ok(firsts.length >= marks.length);
  // As the product ships it today: no space, and each number without its last zero. A step that writes it another
  // way fails here first, and the patterns are widened by that form and no more.
  for (const mark of marks) assert.equal(mark, 'c.r==c.r&&c.g==c.g&&c.b==c.b))c=vec3(1.,0.,1.)');
});

test('tests/no-magenta.mjs reads the two patterns from the one module, hands them into the page, and keeps its guard word for word', () => {
  const text = readFileSync(join(ROOT, 'tests', 'no-magenta.mjs'), 'utf8');
  assert.ok(text.includes("import { NAN_FIRST_SOURCE, NAN_MARK_SOURCE } from '../tools/lib/nan-mark.mjs';"));
  assert.ok(text.includes('const MARK = new RegExp(mark);'));
  assert.ok(text.includes('const FIRST = new RegExp(first);'));
  assert.ok(text.includes('JSON.stringify({ ...options, mark: NAN_MARK_SOURCE, first: NAN_FIRST_SOURCE })'));
  // No pattern of its own is left in the file.
  assert.ok(!/const (MARK|FIRST) = \//.test(text));
  // The guard that fails the run when the mark is not seen (the lead: "that guard stays word for word").
  assert.ok(text.includes("if (builtCounts.seen < 1 || greenCounts.swaps < 1) failures.push('The last pass\\'s mark was not found in the shader: the check proves nothing. Mend tests/no-magenta.mjs beside src/world/light/post.ts.');"));
  assert.ok(text.includes("if (builtCounts.puts < 1 || greenCounts.puts < 1) failures.push('The last pass\\'s first line was not found in the shader: the check cannot put its own not-a-number in, so it proves nothing. Mend tests/no-magenta.mjs beside src/world/light/post.ts.');"));
  // What it writes into the page's text is as it was.
  assert.ok(text.includes("text = text.replace(MARK, '$1vec3(0.0, 1.0, 0.0)');"));
  assert.ok(text.includes("text = text.replace(FIRST, '$1 if (gl_FragCoord.x < 8.0 && gl_FragCoord.y < 8.0) c = vec3(sqrt(-1.0 - uExposure));');"));
  // And the quick check of the built text reads the same module.
  const lean = readFileSync(join(ROOT, 'tests', 'build-lean.mjs'), 'utf8');
  assert.ok(lean.includes("import { nanMarkIn } from '../tools/lib/nan-mark.mjs';"));
  assert.ok(lean.includes('nanMarkIn([...strings.lean.keys()])'));
});
