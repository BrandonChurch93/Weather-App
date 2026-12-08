// The compile read over a set (tools/compile.mjs), proven both ways with no broken shader under src/.
//
// 1. The tool itself, on a built page that is a fixture: a folder with one index.html, served as dist/ is
//    (WEATHER_DIST), that links one good program, or a good one and a broken one, by a word of its address. The
//    tool must end 0 on the good page and 1 on the broken one, with the driver's words in its JSON line.
// 2. The judgement (tools/lib/compile-set.mjs): what fails a run, and the count that says the set is whole.
// 3. The pieces of the shader texts of src/ (tools/lib/strict.mjs, `shaderPieces`), on a file written here.
// Two small browsers, about 4 s; under the heavy lock like every run of `npm run test`.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { CAPTURE_PIXEL_RATIO, EXIT_LIST_STALE, GATE_AIM_SECONDS, LET_OUT, LIVE, ONCE, TAKE_SUBJECT, aimWords, captureFormat, endOf, gateOf, judge, provenWords, sameLinked, setOf, takeOf } from '../tools/lib/compile-set.mjs';
import { shaderPieces } from '../tools/lib/strict.mjs';

const folder = mkdtempSync(join(tmpdir(), 'compile-fixture-'));
after(() => rmSync(folder, { recursive: true, force: true }));

// The fixture's built page: a capture's `window.drawn` (ready, frame, pixelHash), and the programs linked at the frame asked for.
writeFileSync(join(folder, 'index.html'), `<!doctype html><meta charset="utf-8"><canvas id="c" width="8" height="8"></canvas><script>
  const gl = document.getElementById('c').getContext('webgl2');
  const GOOD_VERTEX = '#version 300 es\\n#define SHADER_NAME fixture good\\nin vec2 at;\\nout vec2 shade;\\nvoid main() { shade = at; gl_Position = vec4(at, 0.0, 1.0); }';
  const TWICE_VERTEX = '#version 300 es\\n#define SHADER_NAME fixture twice\\nin vec2 at;\\nout vec2 shade;\\nvoid main() { float turned = 1.0; float turned = 2.0; shade = at * turned; gl_Position = vec4(at, 0.0, 1.0); }';
  const FRAGMENT = '#version 300 es\\nprecision highp float;\\nin vec2 shade;\\nout vec4 colour;\\nvoid main() { colour = vec4(shade, 0.0, 1.0); }';
  const link = (vertex) => {
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
  };
  const which = new URLSearchParams(window.location.search).get('fixture');
  window.drawn = {
    ready: Promise.resolve(true),
    // As the app does: a program is linked when a frame first needs it, not as the page loads.
    frame: async () => { if (which !== 'none') link(GOOD_VERTEX); if (which === 'broken') link(TWICE_VERTEX); },
    pixelHash: async () => '0',
  };
</script>`);

const run = (fixture) => {
  const done = spawnSync(process.execPath, [join(ROOT, 'tools', 'compile.mjs'), '--size', '64x64', '--query', `fixture=${fixture}`, '--frame', '1'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, WEATHER_DIST: folder } });
  return { status: done.status, line: JSON.parse(done.stdout.trim().split('\n').pop()), stderr: done.stderr };
};

test('the tool on a built page of good programs: exit 0, the programs counted, none bad', () => {
  const good = run('good');
  assert.equal(good.status, 0, good.stderr);
  assert.deepEqual(good.line, { size: '64x64', programs: 1, lost: 0, bad: [], errors: [] });
});

test('the tool on a built page with a shader that does not compile: exit 1, the driver\'s words in the line', () => {
  const broken = run('broken');
  assert.equal(broken.status, 1, broken.stderr);
  assert.equal(broken.line.programs, 2);
  assert.equal(broken.line.bad.length, 1);
  assert.match(broken.line.bad[0], /^shader: program 2 of this page \(fixture twice\), the vertex shader did not compile: .*'turned' : redefinition/);
  // The same words are what the page threw: every other capture tool fails on them too.
  assert.equal(broken.line.errors.length, 1);
  assert.ok(broken.line.errors[0].includes(broken.line.bad[0]));
});

test('the tool on a built page that links nothing: exit 1, since a read of no program proves nothing', () => {
  const none = run('none');
  assert.equal(none.status, 1, none.stderr);
  assert.deepEqual(none.line, { size: '64x64', programs: 0, lost: 0, bad: [], errors: [] });
});

// The judgement, on pages written by hand. Two shader texts of src/: one of two pieces, one of one.
const pieces = [
  { at: 'src/a.ts:1', main: true, pieces: ['first piece', 'second piece'] },
  { at: 'src/b.ts:9', main: false, pieces: ['a chunk'] },
  { at: 'src/c.ts:3', main: false, pieces: [] },
];
const pageOf = (over = {}) => ({ page: 'desktop capture', programs: 2, texts: [{ key: 'k1', name: 'one' }, { key: 'k2', name: 'two' }], bad: [], errors: [], outside: [], reached: [[true, true], [true], []], ...over });

test('the judgement: a whole and good run has no fail, and counts programs, program texts and the texts of src/', () => {
  const whole = judge({ pages: [pageOf(), pageOf({ page: 'iphone capture', programs: 1, texts: [{ key: 'k2', name: 'two' }, { key: 'k3', name: 'three' }], reached: [[false, false], [false], []] })], pieces });
  assert.deepEqual(whole.fails, []);
  assert.deepEqual(whole.told, []);
  assert.deepEqual([whole.programs, whole.failed, whole.texts], [3, 0, 3]);
  // A text with no piece long enough is not counted either way.
  assert.deepEqual(whole.src, { strings: 3, counted: 2, whole: 2, partly: [], never: [] });
});

test('the judgement: a failed program fails once with its page, though the page threw it too', () => {
  const words = 'shader: program 2 of this page (two), the vertex shader did not compile: ERROR';
  const run = judge({ pages: [pageOf({ bad: [{ words }], errors: [`Error: ${words}`, 'TypeError: other'] })], pieces });
  assert.deepEqual(run.fails, [`desktop capture: ${words}`, 'desktop capture: the page threw TypeError: other']);
  assert.equal(run.failed, 1);
});

test('the judgement: a page with no program, and a call outside, fail', () => {
  const run = judge({ pages: [pageOf({ programs: 0, texts: [], outside: ['https://elsewhere.example/x'] })], pieces });
  assert.deepEqual(run.fails, ['desktop capture: no program was linked', 'desktop capture: the page called outside itself: https://elsewhere.example/x']);
});

test('the judgement: a shader text of src/ no page reached fails the whole set, is only told of a part, and passes when entered with a reason', () => {
  const pages = [pageOf({ reached: [[true, false], [false], []] })];
  const whole = judge({ pages, pieces });
  assert.equal(whole.fails.length, 1);
  assert.match(whole.fails[0], /^src\/b\.ts:9: NOT REACHED, a shader text of src\/ none of whose 1 pieces/);
  assert.deepEqual(whole.told, ['src/a.ts:1: 1 of its 2 pieces reached the driver; the others are in a branch no page of the set takes, or are cut out of the text as it is put together: "second piece"']);
  assert.deepEqual(whole.src, { strings: 3, counted: 2, whole: 0, partly: ['src/a.ts:1'], never: ['src/b.ts:9'] });
  const part = judge({ pages, pieces, partial: true });
  assert.deepEqual(part.fails, []);
  assert.equal(part.told.length, 2);
  // Entered by its file and how its first piece starts: the line it stands on may move.
  const entry = { file: 'src/b.ts', starts: 'a chu', why: 'a lab text' };
  const entered = judge({ pages, pieces, notLinked: [entry] });
  assert.deepEqual(entered.fails, []);
  // An entered text is still said on every run, with its reason: a hole named, not hidden.
  assert.equal(entered.told[0], 'src/b.ts:9: NOT LINKED by any page of the set, entered in NOT_LINKED: a lab text');
  // An entry that is reached after all, or that names no text of src/, must be struck.
  assert.deepEqual(judge({ pages: [pageOf()], pieces, notLinked: [entry] }).fails, ['src/b.ts (a chu) is entered in NOT_LINKED and is reached, or is no longer in src/: strike the entry']);
  assert.equal(judge({ pages, pieces, notLinked: [{ file: 'src/b.ts', starts: 'another', why: 'gone' }] }).fails.length, 2);
});

test('the two sets: a name let out that links a text no kept step links fails by its name; one that links none, or only texts a kept step links, passes', () => {
  const text = (key) => ({ key, name: `text ${key}` });
  const let1 = { name: 'kind haze', date: 'Dec 7, 2026', measure: 'linked no text new on any size' };
  const let2 = { name: 'live low', date: 'Dec 7, 2026', measure: 'the same texts as live high' };
  // A capture that walked three steps: the first linked a and b, the second (let out) none, the third c.
  const capture = (over = {}) => pageOf({ size: 'desktop', programs: 3, texts: [text('a'), text('b'), text('c')], steps: [{ name: 'kind sunny', texts: 2, newTexts: 2 }, { name: 'kind haze', texts: 2, newTexts: 0 }, { name: 'kind rain', texts: 3, newTexts: 1 }], ...over });
  const live = (name, keys, size = 'desktop') => pageOf({ page: `${size} ${name}`, size, programs: keys.length, texts: keys.map(text), steps: [] });
  const good = [capture(), live('live high', ['a', 'd']), live('live low', ['a', 'd'])];
  assert.deepEqual(judge({ pages: good, pieces, letOut: [let1, let2], wholeSet: true }).fails, []);
  // The step let out now links a text of its own: it fails by its name, with the text and the page.
  const grown = capture({ programs: 4, texts: [text('a'), text('b'), text('x'), text('c')], steps: [{ name: 'kind sunny', texts: 2, newTexts: 2 }, { name: 'kind haze', texts: 3, newTexts: 1 }, { name: 'kind rain', texts: 4, newTexts: 1 }] });
  assert.deepEqual(judge({ pages: [grown, good[1], good[2]], pieces, letOut: [let1, let2], wholeSet: true }).fails,
    ['kind haze: LET OUT of the gate\'s set (Dec 7, 2026: linked no text new on any size) and it links 1 text no kept step links (text x; on desktop capture): it goes back into the gate\'s set, strike its line in LET_OUT (tools/lib/compile-set.mjs)']);
  // A text a step let out links first is no fault where a kept step links it on another size.
  const other = pageOf({ page: 'iphone capture', size: 'iphone', programs: 1, texts: [text('x')], steps: [{ name: 'kind sunny', texts: 1, newTexts: 1 }] });
  assert.deepEqual(judge({ pages: [grown, other, good[1], good[2]], pieces, letOut: [let1, let2], wholeSet: true }).fails, []);
  // A live level let out that links a text the kept level does not: by its name.
  const low = judge({ pages: [capture(), live('live high', ['a', 'd']), live('live low', ['a', 'e']), live('live low', ['a', 'f'], 'ipad')], pieces, letOut: [let1, let2], wholeSet: true }).fails;
  assert.equal(low.length, 1);
  assert.match(low[0], /^live low: LET OUT of the gate's set \(Dec 7, 2026: the same texts as live high\) and it links 2 texts no kept step links \(text e, text f; on desktop live low, ipad live low\)/);
  // The whole set walked no step of that name: the line is to be struck. The gate's set walks none of them and says nothing.
  assert.deepEqual(judge({ pages: good, pieces, letOut: [let1, let2, { name: 'kind gone', date: 'd', measure: 'm' }], wholeSet: true }).fails, ['kind gone is entered in LET_OUT and is no step and no live page of the set: strike the entry']);
  assert.deepEqual(judge({ pages: [capture({ texts: [text('a'), text('b'), text('c')], steps: [{ name: 'kind sunny', texts: 2, newTexts: 2 }, { name: 'kind rain', texts: 3, newTexts: 1 }] }), good[1]], pieces, letOut: [let1, let2] }).fails, []);
});

test('the two sets: a run whose only fails are names of the list ends 2 and says THE LIST IS STALE; a failed program ends 1; green ends 0', () => {
  const text = (key) => ({ key, name: `text ${key}` });
  const haze = { name: 'kind haze', date: 'Dec 7, 2026', proven: '3ef31b1e', measure: 'linked no text new on any size' };
  const gone = { name: 'kind gone', date: 'Dec 7, 2026', proven: '3ef31b1e', measure: 'linked no text new on any size' };
  const steps = (grown) => [{ name: 'kind sunny', texts: 1, newTexts: 1 }, { name: 'kind haze', texts: grown ? 2 : 1, newTexts: grown ? 1 : 0 }];
  const capture = (grown, over = {}) => pageOf({ size: 'desktop', programs: 2, texts: grown ? [text('a'), text('x')] : [text('a')], steps: steps(grown), ...over });
  assert.equal(EXIT_LIST_STALE, 2);
  const green = judge({ pages: [capture(false)], pieces, letOut: [haze], wholeSet: true });
  assert.deepEqual(green.stale, []);
  assert.deepEqual(endOf(green), { exit: 0, words: '' });
  // The list alone: a name that links a text of its own, and a name that is no step of the set.
  const list = judge({ pages: [capture(true)], pieces, letOut: [haze, gone], wholeSet: true });
  assert.deepEqual(list.stale, ['kind haze', 'kind gone']);
  assert.equal(list.fails.length, 2);
  assert.deepEqual(endOf(list), { exit: 2, words: '; THE LIST IS STALE: kind haze, kind gone' });
  // A failed program with it: 1, and the list is still named.
  const both = judge({ pages: [capture(true, { bad: [{ words: 'the program did not link' }] })], pieces, letOut: [haze], wholeSet: true });
  assert.deepEqual(endOf(both), { exit: 1, words: '; a program, a page or a text failed, and the list is stale too: kind haze' });
  // A failed program alone: 1, no word of the list.
  const program = judge({ pages: [capture(false, { bad: [{ words: 'the program did not link' }] })], pieces, letOut: [haze], wholeSet: true });
  assert.deepEqual(endOf(program), { exit: 1, words: '' });
});

test('the two sets: each name let out carries the tree it was last proven on, and the line says how many takes this tree stands past it', () => {
  const entry = (name, proven) => ({ name, date: 'Dec 7, 2026', proven, measure: 'm' });
  const two = [entry('kind fog', '3ef31b1e'), entry('kind haze', '3ef31b1e')];
  assert.equal(provenWords(two, () => []), 'the list: 2 names let out; all 2 proven at 3ef31b1e, the take this tree stands on');
  assert.equal(provenWords(two, () => ['36', '37']), 'the list: 2 names let out; all 2 last proven at 3ef31b1e, 2 takes behind this tree (36, 37): UNKNOWN on this tree until the whole set runs on it');
  assert.equal(provenWords(two, () => null), 'the list: 2 names let out; all 2 last proven at 3ef31b1e; the takes since are UNKNOWN here (this history does not hold 3ef31b1e)');
  // Names proven on two trees are told apart, by name.
  const mixed = [...two, entry('warning', 'a98bf4d9')];
  assert.equal(provenWords(mixed, (tree) => (tree === 'a98bf4d9' ? [] : ['36'])),
    'the list: 3 names let out; 2 (kind fog, kind haze) last proven at 3ef31b1e, 1 take behind this tree (36): UNKNOWN on this tree until the whole set runs on it; 1 (warning) proven at a98bf4d9, the take this tree stands on');
  assert.equal(provenWords([{ name: 'kind fog', date: 'd', measure: 'm' }], () => []), 'the list: 1 name let out; all 1 carry no tree: UNKNOWN');
  assert.equal(provenWords([], () => []), 'the list of what is let out is empty');
});

test('a take is read from its subject in both forms the tree holds, and an unnumbered one is no take', () => {
  assert.equal(takeOf('Take (95) into tree 34: the vapour\'s ring'), '95');
  assert.equal(takeOf('Take 96: the tools framing tool finds the hero'), '96');
  assert.equal(takeOf('Take 100: the stage\'s shade end'), '100');
  assert.equal(takeOf('Take the stage\'s gated head: fault 144 (1)'), null);
  assert.equal(takeOf('Merge tree 34 at 460b7dca (take 99) into the tools\' branch'), null);
  assert.equal(takeOf('Takes 3 and 4'), null);
  // git's own search takes the same text (extended): a group and no shorthand class, so the two readers agree.
  assert.ok(!/\\[dws]/.test(TAKE_SUBJECT), TAKE_SUBJECT);
});

test('the two sets: the list of what is let out names steps and live pages of the set, each with its date and its measure, and the gate\'s set is the rest', () => {
  const set = setOf(Object.keys(readJson('config/showcase.json').kinds));
  const names = new Set([...set, ...LIVE].map((one) => one.name));
  assert.ok(LET_OUT.length > 0);
  for (const entry of LET_OUT) {
    assert.ok(names.has(entry.name), entry.name);
    assert.match(entry.date, /^[A-Z][a-z]{2} \d{1,2}, 20\d\d$/, entry.name);
    assert.ok(entry.measure.length > 20, entry.name);
    assert.match(entry.proven, /^[0-9a-f]{8}$/, entry.name);
  }
  assert.equal(new Set(LET_OUT.map((entry) => entry.name)).size, LET_OUT.length);
  assert.equal(gateOf(set).length + gateOf(LIVE).length, set.length + LIVE.length - LET_OUT.length);
  // The gate's set keeps one live level and the page with no word of a level.
  assert.deepEqual(gateOf(LIVE).map((live) => live.name), ['live high', 'live probe']);
  assert.equal(gateOf(set)[0].name, set[0].name);
});

test('the two sets: the gate\'s set says in its last line what its pages took and when that is over the aim; the whole set and a part say nothing of it', () => {
  assert.equal(GATE_AIM_SECONDS, 1200);
  assert.equal(aimWords(1170.4), '; the set\'s pages took 1170 s when drawn, under the aim of 1200 s');
  assert.equal(aimWords(1235.2), '; the set\'s pages took 1235 s when drawn, OVER the aim of 1200 s by 35 s (an aim, not a limit)');
  assert.equal(aimWords(1883, { wholeSet: true }), '');
  assert.equal(aimWords(300, { partial: true }), '');
});

test('the pages opened once: each names a size, a text of src/ it waits for and how long, and is no name of the list of what is let out', () => {
  const pieces = shaderPieces().flatMap((text) => text.pieces);
  const sizes = Object.keys(readJson('config/showcase.json').sizes);
  for (const page of ONCE) {
    assert.ok(sizes.includes(page.size), page.name);
    assert.ok(pieces.some((piece) => piece.includes(page.until)), `${page.name}: no shader text of src/ holds ${page.until}`);
    assert.ok(page.mostSeconds > 0 && page.mostSeconds <= 300, page.name);
    assert.ok(!LET_OUT.some((entry) => entry.name === page.name) && !LIVE.some((live) => live.name === page.name), page.name);
  }
  assert.equal(new Set(ONCE.map((page) => page.name)).size, ONCE.length);
});

test('the set: every kind of the config, the eight screens, the Map\'s layers, Storm, Places, a move, a fade, the close view, a strike; a live page at each level and one with no word', () => {
  const kinds = Object.keys(readJson('config/showcase.json').kinds);
  const set = setOf(kinds);
  assert.equal(kinds.length, 25);
  assert.deepEqual(set.filter((step) => step.group === 'kinds').map((step) => step.address), kinds.map((kind) => `/?kind=${kind}`));
  assert.equal(new Set(set.map((step) => step.name)).size, set.length);
  for (const address of ['/tonight', '/week', '/wind', '/humidity', '/pressure', '/sun', '/moon', '/storm', '/places']) assert.ok(set.some((step) => step.address === address), address);
  for (const layer of ['rain', 'temperature', 'wind', 'cloud']) assert.ok(set.some((step) => step.address === `/map?layer=${layer}&step=6`), layer);
  assert.ok(set.some((step) => step.move && !step.move.reducedMotion) && set.some((step) => step.move?.reducedMotion) && set.some((step) => step.address?.includes('diag=closeup')));
  assert.ok(set.some((step) => step.cue?.name === 'lightning.strike'));
  for (const level of ['high', 'medium', 'low']) assert.ok(LIVE.some((live) => live.query.includes(`level=${level}`)), level);
  // One live page carries no word of a level, so the probe that picks it runs.
  assert.ok(LIVE.some((live) => !live.query.includes('level=')));
});

test('the pieces of a shader text: cut at each ${...} and each #include, comments and white space out, the short ones left', () => {
  const file = join(folder, 'shaders.ts');
  writeFileSync(file, [
    'const COUNT = 4;',
    'export const fragment = /* glsl */ `',
    '  uniform float uAmount; // how much',
    '  varying vec2 vAt;',
    '  #include <common>',
    '  const int STEPS = ${COUNT};',
    '  void main() {',
    '    /* the colour */',
    '    gl_FragColor = vec4(vAt * uAmount, float(STEPS), 1.0);',
    '  }',
    '`;',
    'export const words = \'not a shader at all, only a sentence long enough to be a piece\';',
    'export const short = `uniform float uA;`;',
    '',
  ].join('\n'));
  const found = shaderPieces(20, [file]);
  assert.equal(found.length, 2);
  assert.match(found[0].at, /shaders\.ts:2$/);
  assert.deepEqual([found[0].main, found[0].fragment], [true, true]);
  assert.deepEqual(found[0].pieces, ['uniformfloatuAmount;varyingvec2vAt;', ';voidmain(){gl_FragColor=vec4(vAt*uAmount,float(STEPS),1.0);}']);
  // A text too short to be told from another has no piece, and so is not counted.
  assert.deepEqual([found[1].main, found[1].pieces], [false, []]);
});

test('the pieces of a shader text: a piece put in at the end of a note\'s line cuts the text there, and a template\'s own \\n is a line\'s end', () => {
  const file = join(folder, 'water.ts');
  writeFileSync(file, [
    'const PANS = \'\';',
    'export const fragment = /* glsl */ `',
    '  void main() {',
    '    float hollowAt = 0.0; float ringIn = 0.0; // the dark under a landing',
    '    // The pans of ice: nothing read with no pans.${PANS}    // The plate of ice: the same.',
    '    vec3 r = reflect(d, n); r.y = abs(r.y) + 1e-3;',
    '    // a count of ${PANS} in a note is the note\'s still',
    '    gl_FragColor = vec4(r, hollowAt + ringIn);',
    '  }',
    '`;',
    'export const uniforms = `uniform vec4 uMilkLobe[${PANS}]; uniform vec4 uMilk; uniform vec4 uMilkLook;\\n`;',
    '',
  ].join('\n'));
  const found = shaderPieces(20, [file]);
  assert.deepEqual(found[0].pieces, ['voidmain(){floathollowAt=0.0;floatringIn=0.0;', 'vec3r=reflect(d,n);r.y=abs(r.y)+1e-3;gl_FragColor=vec4(r,hollowAt+ringIn);}']);
  assert.deepEqual(found[1].pieces, ['uniformvec4uMilkLobe[', '];uniformvec4uMilk;uniformvec4uMilkLook;']);
});

test('the shader texts of src/: every text strict counts as a fragment shader with a main is among them', () => {
  const found = shaderPieces();
  assert.ok(found.length > 0);
  // Every text with a main has a piece to be found by: none slips the count for being short.
  assert.deepEqual(found.filter((text) => text.main && text.pieces.length === 0).map((text) => text.at), []);
});

// THE CAPTURE WALK'S PIXELS (the lead's ruling of Dec 8, 2026, 11:25 AM MT: way 2, on its proof). The read asks the
// driver what it said of each program; it reads no pixel. So the walk is drawn at pixel ratio 1, and the proof that
// this loses nothing is `sameLinked`: each page's linked texts the same, to the letter, as at the size's own pixels.
test('the capture walk is opened at pixel ratio 1 whatever the size\'s own, its viewport and query kept; at full pixels it is the size\'s own', () => {
  assert.equal(CAPTURE_PIXEL_RATIO, 1);
  const iphone = { name: 'iphone', query: 'size=iphone', viewport: { width: 390, height: 844 }, scale: 3 };
  assert.deepEqual(captureFormat(iphone), { name: 'iphone', query: 'size=iphone', viewport: { width: 390, height: 844 }, scale: 1 });
  assert.deepEqual(captureFormat(iphone, { fullPixels: true }), iphone);
  assert.equal(iphone.scale, 3, 'the size\'s own format is left as it was');
});

const linkedPage = (page, names, steps = []) => ({ page, programs: names.length, texts: names.map((name, at) => ({ key: `${name}-${at}`, name })), steps });

test('the same linked texts: two runs whose pages hold the same texts (by the hash of their two sources), in any order, are the same', () => {
  const full = [linkedPage('desktop capture', ['sky', 'water', 'water', 'glass'])];
  const one = [{ ...full[0], texts: [...full[0].texts].reverse() }];
  const read = sameLinked(one, full);
  assert.equal(read.same, true);
  assert.deepEqual(read.fails, []);
  assert.deepEqual(read.pages, [{ page: 'desktop capture', texts: 4, textsFull: 4, names: 3, sameKeys: 4 }]);
});

// MEASURED Dec 8, 2026 on the tree at b67b543b: the built app's shaders carry no SHADER_NAME, so every text's name is ''
// and "the same by name and count" says only the count. The text itself is the proof: the hash of its two sources.
test('the same linked texts: the same count of the same names is NOT the same where a text differs to the letter; it fails by its page and the text\'s hash', () => {
  const full = [{ page: 'iphone capture', programs: 2, texts: [{ key: 'fragment:aa vertex:bb', name: '' }, { key: 'fragment:cc vertex:bb', name: '' }], steps: [] }];
  const one = [{ page: 'iphone capture', programs: 2, texts: [{ key: 'fragment:aa vertex:bb', name: '' }, { key: 'fragment:dd vertex:bb', name: '' }], steps: [] }];
  const read = sameLinked(one, full);
  assert.equal(read.same, false);
  assert.deepEqual(read.fails, [
    'iphone capture: a text linked at pixel ratio 1 and not at full pixels: fragment:dd vertex:bb (no name)',
    'iphone capture: a text linked at full pixels and not at pixel ratio 1: fragment:cc vertex:bb (no name)',
  ]);
  assert.deepEqual(read.pages, [{ page: 'iphone capture', texts: 2, textsFull: 2, names: 1, sameKeys: 1 }]);
});

test('the same linked texts: a text linked at full pixels and not at ratio 1 fails by its page and its name, and so does one linked once where twice', () => {
  const full = [linkedPage('ipad capture', ['sky', 'water', 'water', 'bloom'])];
  const read = sameLinked([linkedPage('ipad capture', ['sky', 'water'])], full);
  assert.equal(read.same, false);
  assert.deepEqual(read.fails, [
    'ipad capture: 2 texts at pixel ratio 1, 4 at full pixels',
    'ipad capture: "bloom" linked 0 time(s) at pixel ratio 1, 1 at full pixels',
    'ipad capture: "water" linked 1 time(s) at pixel ratio 1, 2 at full pixels',
    'ipad capture: a text linked at full pixels and not at pixel ratio 1: water-2 (water)',
    'ipad capture: a text linked at full pixels and not at pixel ratio 1: bloom-3 (bloom)',
  ]);
});

test('the same linked texts: a text linked at ratio 1 only fails as well; a page drawn at full pixels and not at ratio 1 fails; one not drawn at full pixels is told, not failed', () => {
  const read = sameLinked([linkedPage('iphone capture', ['sky', 'mist']), linkedPage('iphone live', ['sky'])], [linkedPage('iphone capture', ['sky']), linkedPage('desktop capture', ['sky'])]);
  assert.equal(read.same, false);
  assert.deepEqual(read.fails, [
    'iphone capture: 2 texts at pixel ratio 1, 1 at full pixels',
    'iphone capture: "mist" linked 1 time(s) at pixel ratio 1, 0 at full pixels',
    'iphone capture: a text linked at pixel ratio 1 and not at full pixels: mist-1 (mist)',
    'desktop capture: drawn at full pixels and not at pixel ratio 1',
  ]);
  assert.deepEqual(read.notCompared, ['iphone live']);
});

test('the same linked texts: a step that linked another count at ratio 1 is told by its name, and no page compared is no proof', () => {
  const full = [linkedPage('desktop capture', ['sky', 'water'], [{ name: 'now', programs: 1, texts: 1 }, { name: 'map', programs: 2, texts: 2 }])];
  const one = [linkedPage('desktop capture', ['sky', 'water'], [{ name: 'now', programs: 2, texts: 2 }, { name: 'map', programs: 2, texts: 2 }])];
  const read = sameLinked(one, full);
  assert.equal(read.same, true, 'the page\'s texts are the same by name and count');
  assert.deepEqual(read.told, ['desktop capture: step now linked 2 program(s), 2 text(s) so far at pixel ratio 1; 1 and 1 at full pixels']);
  const none = sameLinked([linkedPage('iphone live', ['sky'])], []);
  assert.equal(none.same, false);
  assert.deepEqual(none.fails, ['no page was drawn both ways: nothing is proven']);
});
