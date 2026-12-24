// The weigh (tools/weigh.mjs, the kit's `bundle` check): the sums and the judgement, pure; and the tool itself on
// two small built pages, where a file asked before the first frame counts toward it and one asked after does not,
// and a limit crossed ends 1 by the page's name; the later mark is waited for by the page's own frames and beats,
// and a page that stops drawing is given up by name of the reason.
// The three runs of the tool open a headless browser: run this file under the lock,
// `flock /tmp/heavy.lock node --test tests/tools-weigh.test.mjs`.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { MB, askedBy, isText, judgePage, sumOf, weighFile } from '../tools/lib/weigh.mjs';

const folder = mkdtempSync(join(tmpdir(), 'weigh-fixture-'));
after(() => rmSync(folder, { recursive: true, force: true }));

test('a file\'s weight: a text kind is judged by gzip level 9 of the file alone, every other kind as written; both are kept', () => {
  for (const name of ['a.js', 'a.mjs', 'a.css', 'index.html', 'sets/a.json', 'a.svg', 'a.txt', 'a.js.map']) assert.ok(isText(name), name);
  for (const name of ['a.png', 'a.woff2', 'a.wasm', 'a.bin', 'a.jpg', 'noext']) assert.ok(!isText(name), name);
  const text = weighFile('a.json', Buffer.from('a'.repeat(10000)));
  assert.equal(text.written, 10000);
  assert.ok(text.gzip < 100);
  assert.equal(text.sent, text.gzip);
  const picture = weighFile('a.png', Buffer.from('a'.repeat(10000)));
  assert.equal(picture.gzip, text.gzip);
  assert.equal(picture.sent, 10000);
});

const file = (name, written, gzip) => ({ name, written, gzip, sent: isText(name) ? gzip : written });

test('the sum: a file asked twice is weighed once, and the five that send most are named', () => {
  const sum = sumOf([file('a.js', 100, 40), file('b.png', 300, 290), file('a.js', 100, 40), file('c.json', 50, 20)]);
  assert.deepEqual({ files: sum.files, written: sum.written, gzip: sum.gzip, sent: sum.sent }, { files: 3, written: 450, gzip: 350, sent: 360 });
  assert.deepEqual(sum.largest.map((one) => one.name), ['b.png', 'a.js', 'c.json']);
});

test('what a page asked up to a mark: a request begun after it is not counted, a HEAD brings no body, no mark gives null', () => {
  const weights = new Map([file('index.html', 600, 380), file('a.json', 1000, 300), file('b.png', 5000, 4990), file('late.json', 9000, 2000)].map((one) => [one.name, one]));
  const requests = [
    { name: 'index.html', method: 'GET', at: 10 }, { name: 'a.json', method: 'GET', at: 20 }, { name: 'index.html', method: 'HEAD', at: 25 },
    { name: 'b.png', method: 'GET', at: 31 }, { name: 'late.json', method: 'GET', at: 90 },
  ];
  const first = askedBy(requests, weights, 30);
  assert.deepEqual({ requests: first.requests, files: first.files, written: first.written, sent: first.sent }, { requests: 3, files: 2, written: 1600, sent: 680 });
  const later = askedBy(requests, weights, 50);
  assert.deepEqual({ requests: later.requests, files: later.files, sent: later.sent }, { requests: 4, files: 3, sent: 5680 });
  assert.equal(askedBy(requests, weights, null), null);
});

test('the judgement: a first frame over the limit as a host sends it fails by the page\'s name; over as written and under as sent passes and says so', () => {
  const small = { requests: 3, ...sumOf([file('index.html', 600, 380), file('a.json', 1000, 300)]) };
  const folderSum = sumOf([file('index.html', 600, 380), file('a.json', 1000, 300), file('b.png', 5000, 4990)]);
  const base = { page: 'Now', size: 'iphone', address: '/?data=showcase&size=iphone', folder: folderSum, firstPaintMb: 2.5, loadedMb: 20 };
  const good = judgePage({ ...base, first: small, later: small, laterBy: 'opening' });
  assert.deepEqual(good.fails, []);
  assert.match(good.line, /^weigh iphone Now \(\/\?data=showcase&size=iphone\): to the first frame 3 requests for 2 files, 1,600 B as written, 680 B by gzip, 680 B as a host sends, 0% of perf\.firstPaintMb 2\.5 MB; largest: index\.html 600 B as written, 380 B by gzip; a\.json 1,000 B as written, 300 B by gzip\./);
  assert.match(good.line, /to the opening's end 3 requests for 2 files, .* PRINTED AND NOT JUDGED: this tree has no preloader, the cover's mark waits for the frame's head\./);
  assert.match(good.line, /the whole folder, the most a page can ever ask: 3 files, 6,600 B as written, 5,670 B by gzip, 5,680 B as a host sends, 0% of perf\.loadedMb 20 MB$/);
  // A picture of 3 MB before the first frame: over, by name, with the bytes over.
  const heavy = { requests: 2, ...sumOf([file('index.html', 600, 380), file('pad.png', 3 * MB, 3 * MB)]) };
  const over = judgePage({ ...base, first: heavy, later: heavy, laterBy: 'opening' });
  assert.deepEqual(over.fails, ['iphone Now: what it asks to its first frame is 3,146,108 B as a host sends, over perf.firstPaintMb 2.5 MB (2,621,440 B) by 524,668 B']);
  assert.match(over.line, /OVER perf\.firstPaintMb 2\.5 MB/);
  // A text of 3 MB that a host sends in 3 kB: over as written, under as sent; it passes and says so.
  const words = { requests: 2, ...sumOf([file('index.html', 600, 380), file('pad.txt', 3 * MB, 3000)]) };
  const passes = judgePage({ ...base, first: words, later: words, laterBy: 'opening' });
  assert.deepEqual(passes.fails, []);
  assert.match(passes.line, /0% of perf\.firstPaintMb 2\.5 MB: over it as written and under it as a host sends, which is what is judged, so it passes/);
});

test('the judgement: the cover\'s end is judged against the size\'s loaded limit; the opening\'s end is not; the whole folder is; a call outside and no first frame fail', () => {
  const small = { requests: 2, ...sumOf([file('index.html', 600, 380)]) };
  const big = { requests: 9, ...sumOf([file('index.html', 600, 380), file('land.png', 21 * MB, 21 * MB)]) };
  const base = { page: 'Map', size: 'iphone', address: '/?data=showcase&size=iphone#/map', firstPaintMb: 2.5, loadedMb: 20, first: small };
  assert.deepEqual(judgePage({ ...base, folder: small, later: big, laterBy: 'opening' }).fails, []);
  assert.deepEqual(judgePage({ ...base, folder: small, later: big, laterBy: 'cover' }).fails, ['iphone Map: what it asks to the cover\'s end is 22,020,476 B as a host sends, over perf.loadedMb 20 MB (20,971,520 B) by 1,048,956 B']);
  assert.deepEqual(judgePage({ ...base, folder: big, later: small, laterBy: 'cover' }).fails, ['iphone Map: the whole folder is 22,020,476 B as a host sends, over perf.loadedMb 20 MB (20,971,520 B) by 1,048,956 B']);
  assert.deepEqual(judgePage({ ...base, folder: big, loadedMb: 30, later: small, laterBy: 'cover' }).fails, []);
  // The cover never ended; a call outside; a page that drew nothing.
  assert.deepEqual(judgePage({ ...base, folder: small, later: null, laterBy: 'cover' }).fails, ['iphone Map: the preloader\'s cover did not end with its list met in the time given']);
  assert.deepEqual(judgePage({ ...base, folder: small, later: small, laterBy: 'opening', outside: ['https://api.example/v1'] }).fails, ['iphone Map: the page asked outside its own origin: https://api.example/v1']);
  assert.deepEqual(judgePage({ ...base, folder: small, first: null }).fails, ['iphone Map: no first frame was drawn in the time given, so nothing could be weighed']);
  // The seconds of the marks are printed as this card's, beside each mark, and judged by nothing.
  const timed = judgePage({ ...base, folder: small, later: small, laterBy: 'opening', seconds: { first: 8.168, later: 273.142, laterFrame: 86 } });
  assert.deepEqual(timed.fails, []);
  assert.match(timed.line, /to the first frame \(8\.2 s on this card\) 2 requests/);
  assert.match(timed.line, /to the opening's end \(273\.1 s on this card, frame 86\) 2 requests/);
  // A wait given up says why, in the line; an opening not over fails nothing, a cover not ended fails by the reason.
  const stuck = 'at beat 3.1 of 8, frame 40, 912.0 s: the wall\'s cap of 900 s';
  const open = judgePage({ ...base, folder: small, later: null, laterBy: null, gaveUp: stuck });
  assert.deepEqual(open.fails, []);
  assert.match(open.line, /to the opening's end: the opening was not over \(at beat 3\.1 of 8, frame 40, 912\.0 s: the wall's cap of 900 s\), nothing printed\./);
  assert.deepEqual(judgePage({ ...base, folder: small, later: null, laterBy: 'cover', gaveUp: stuck }).fails, [`iphone Map: the preloader's cover did not end with its list met (${stuck})`]);
  // The second list's end, where it was waited for, is printed.
  assert.match(judgePage({ ...base, folder: small, later: small, laterBy: 'cover', whole: big }).line, /to the second list's end 9 requests for 2 files, .*, printed\./);
});

// The fixture's built page: a live page's `window.drawn.info()`. It asks before.json and its pad, draws its first
// frame, asks after.json, ends its opening, and asks late.json after that (the tool has read by then or has not:
// either way it is in no sum).
// `stuck`: the page draws its first frame and then no other, its opening at beat 1 of 8 for ever.
const page = (pad, stuck = false) => `<!doctype html><meta charset="utf-8"><script>
  const state = { frames: 0, opening: { name: 'opening', beats: 1, lengthBeats: 8 } };
  window.drawn = { info: () => ({ framesDrawn: state.frames, opening: state.opening }) };
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  (async () => {
    const ask = async (path) => (await fetch(path)).arrayBuffer();
    await ask('/sets/before.json'); await ask('/${pad}');
    await wait(300); state.frames = 1; await wait(600);
    await ask('/sets/after.json');
    if (${stuck}) return;
    await wait(300); state.frames = 4; state.opening = null; await wait(600);
    await ask('/sets/late.json');
  })();
</script>`;
const build = (name, pad, bytes, stuck = false) => {
  const dist = join(folder, name);
  mkdirSync(join(dist, 'sets'), { recursive: true });
  writeFileSync(join(dist, 'index.html'), page(pad, stuck));
  for (const set of ['before', 'after', 'late']) writeFileSync(join(dist, 'sets', `${set}.json`), JSON.stringify({ set, rows: Array.from({ length: 200 }, (_, row) => row) }));
  writeFileSync(join(dist, pad), bytes);
  return dist;
};
const run = (name, dist, more = []) => {
  const record = join(folder, `${name}-record`);
  const done = spawnSync(process.execPath, [join(ROOT, 'tools', 'weigh.mjs'), '--only', 'now', '--sizes', 'desktop', '--record', record, '--first-seconds', '60', '--later-seconds', '60', ...more], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, WEATHER_DIST: dist } });
  return { status: done.status, out: done.stdout, stderr: done.stderr, record: done.status === null ? null : JSON.parse(readFileSync(join(record, 'weigh.json'), 'utf8')) };
};

test('the tool on a built page: a file asked before the first frame counts toward it, one asked after does not; a text over as written and under as sent passes: exit 0', () => {
  const good = run('good', build('good', 'pad.txt', Buffer.from('a'.repeat(3 * MB))));
  assert.equal(good.status, 0, good.stderr + good.out);
  const read = good.record.reads[0];
  assert.deepEqual(read.firstNames, ['GET index.html', 'GET sets/before.json', 'GET pad.txt']);
  assert.equal(read.first.files, 3);
  assert.equal(read.laterBy, 'opening');
  assert.equal(read.later.files, 4);
  assert.ok(read.heard >= 4, 'after.json was heard, and is in neither sum of the first frame');
  assert.ok(read.first.written > 3 * MB && read.first.sent < 10000, JSON.stringify(read.first));
  assert.ok(read.seconds.first > 0 && read.seconds.later > read.seconds.first && read.seconds.laterFrame === 4 && read.gaveUp === null, JSON.stringify(read.seconds));
  assert.match(good.out, /^weigh desktop Now \(\/index\.html\?data=showcase&size=desktop\): to the first frame \(\d+\.\d s on this card\) 3 requests for 3 files, .* over it as written and under it as a host sends, which is what is judged, so it passes/m);
  assert.match(good.out, /to the opening's end \(\d+\.\d s on this card, frame 4\) 4 requests for 4 files, .* PRINTED AND NOT JUDGED/);
  assert.match(good.out, /the whole folder, the most a page can ever ask: 5 files/);
  assert.match(good.out, /0 fail$/m);
});

test('the tool on a built page whose first frame asks 3 MB a host sends as written: exit 1, by the page\'s name', () => {
  const over = run('over', build('over', 'pad.bin', randomBytes(3 * MB)));
  assert.equal(over.status, 1, over.stderr + over.out);
  assert.match(over.out, /^FAIL {2}desktop Now: what it asks to its first frame is [\d,]+ B as a host sends, over perf\.firstPaintMb 2\.5 MB \(2,621,440 B\) by [\d,]+ B$/m);
  assert.equal(over.record.fails.length, 1);
});

test('the tool on a built page that stops drawing with its opening on: the wait is given up by the page\'s own frames, the line says where and why, and the first frame is still judged: exit 0', () => {
  const stuck = run('stuck', build('stuck', 'pad.txt', Buffer.from('a'.repeat(1000)), true), ['--stall-seconds', '2']);
  assert.equal(stuck.status, 0, stuck.stderr + stuck.out);
  const read = stuck.record.reads[0];
  assert.equal(read.first.files, 3);
  assert.equal(read.later, null);
  assert.match(read.gaveUp, /^at beat 1\.0 of 8, frame 1, \d+\.\d s: the page drew no frame for 2 s$/);
  assert.match(stuck.out, /to the opening's end: the opening was not over \(at beat 1\.0 of 8, frame 1, \d+\.\d s: the page drew no frame for 2 s\), nothing printed\./);
  assert.match(stuck.out, /0 fail$/m);
});

// A page with a cover (the lead's ruling of Dec 8, 2026, 8:12 AM MT: kit/03-METHOD.md line 365 names two marks with
// two limits, so where a cover stands the visitor's first paint is the cover's). The fixture puts the cover
// in the markup to guarantee it stands at first paint; then, behind it, a list of
// 3 MB that a host sends as written; then the world's first frame, with which the cover goes; then after.json.
// `head`: what the document asks before it can paint at all.
const coverPage = (head) => `<!doctype html><meta charset="utf-8">${head}<body><div id="pre" style="position:fixed;inset:0;z-index:9;background:#0b1f4a"></div><script>
  const state = { frames: 0, ended: false };
  window.drawn = { info: () => ({ framesDrawn: state.frames, opening: null }), preloader: () => ({ ended: state.ended, coverMet: state.ended }) };
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  (async () => {
    const ask = async (path) => (await fetch(path)).arrayBuffer();
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    await wait(300);
    await ask('/sets/before.json'); await ask('/land.bin');
    await wait(300); state.frames = 1; state.ended = true; document.getElementById('pre').remove(); await wait(600);
    await ask('/sets/after.json');
  })();
</script>`;
const buildCover = (name, head = '', more = {}) => {
  const dist = join(folder, name);
  mkdirSync(join(dist, 'sets'), { recursive: true });
  writeFileSync(join(dist, 'index.html'), coverPage(head));
  for (const set of ['before', 'after']) writeFileSync(join(dist, 'sets', `${set}.json`), JSON.stringify({ set, rows: Array.from({ length: 200 }, (_, row) => row) }));
  writeFileSync(join(dist, 'land.bin'), randomBytes(3 * MB));
  for (const [file, bytes] of Object.entries(more)) writeFileSync(join(dist, file), bytes);
  return dist;
};

test('the cover\'s id the tool looks for is the program\'s own', () => {
  const preloader = readFileSync(join(ROOT, 'src', 'app', 'preloader.ts'), 'utf8');
  const main = readFileSync(join(ROOT, 'src', 'app', 'main.tsx'), 'utf8');
  const weigh = readFileSync(join(ROOT, 'tools', 'weigh.mjs'), 'utf8');
  const own = /export const PRELOADER_ID = '([^']+)'/.exec(preloader)?.[1];
  const tools = /export const COVER_ID = '([^']+)'/.exec(weigh)?.[1];
  assert.ok(own && tools, 'both ids are written as they were');
  assert.equal(tools, own);
  assert.ok(weigh.includes("document.getElementById('${COVER_ID}')"), 'the paint probe looks up the shared cover id');
  // Only live Showcase mounts a cover. An unconditional one would also cover the visitor forecast.
  assert.doesNotMatch(readFileSync(join(ROOT, 'index.html'), 'utf8'), new RegExp(`<[a-z][^>]*\\sid\\s*=\\s*["']?${own}(?=["'\\s>])`, 'i'));
  assert.match(main, /const preloaderRuns = address\.mode === 'live' && frameGateOn && !visitor;/);
  assert.match(main, /preloaderRuns \? mountCover\(document,[^;]+\) : null;/);
  assert.match(preloader, /document\.getElementById\?\.\(PRELOADER_ID\)/);
  assert.match(preloader, /early\?\.querySelector\('b'\)/);
  assert.match(preloader, /early \?\? document\.createElement\('div'\)/);
  assert.match(preloader, /if \(!early\)\s*\{?\s*document\.body\.appendChild\(element\);/);
});

test('graphics level probe loads on demand and rechecks runtime ownership', () => {
  const main = readFileSync(join(ROOT, 'src/app/main.tsx'), 'utf8');
  assert.doesNotMatch(main, /\b(?:from|import)\s*['"]\.\/levelProbe(?:\.ts)?['"]/);
  const start = main.indexOf('const probeLevel = async');
  const end = main.indexOf("if (address.mode === 'probe')", start);
  assert.ok(start >= 0 && end > start, 'expected a dedicated level probe before diagnostic mode');
  const body = main.slice(start, end);
  const load = body.indexOf("await import('./levelProbe')");
  const listener = body.indexOf("document.addEventListener('visibilitychange'");
  const render = body.indexOf('runLevelProbe(live.renderer');
  assert.ok(load > 0 && listener > load && render > listener, 'load the probe before observing or drawing');
  assert.match(body.slice(0, load), /if \(!ownsRuntime\(\)\) return;/);
  assert.match(body.slice(load, listener), /\.catch\(\(\) => null\);[\s\S]*if \(!ownsRuntime\(\) \|\| probe === null\) return;/);
});

test('early Showcase opening covers only gated presentations, before the app module', () => {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(script && script.index < html.indexOf('<script type="module"'));
  const run = new Function('document', 'location', script[1]);
  function element(tagName) {
    return {
      tagName, style: {}, children: [],
      appendChild(child) { this.children.push(child); return child; },
    };
  }
  for (const [address, covered] of [
    ['', false], ['?data=live', false], ['#/now', false],
    ['?kind=not-weather', false], ['?time=24:00', false], ['?time=7:30', false],
    ['?time=00:00', true], ['?time=23:59', true], ['?kind=rain', true],
    ['?recorded=20261206T0001Z', true], ['?data=showcase', true],
    ['?data=showcase&gate=off', false], ['?data=showcase&gate=wait', true],
    ['?data=showcase&mode=capture', false], ['?data=showcase&mode=probe', false],
    ['?data=showcase&mode=autopilot', false],
    ['?data=showcase#/now?data=live', false], ['?data=live#/now?data=showcase', true],
    ['?kind=rain#/now?gate=off', false], ['?time=12:00#/now?time=25:00', false],
  ]) {
    const body = element('body');
    run({ body, createElement: element }, new URL(address, 'https://example.org/'));
    assert.equal(body.children.length, Number(covered), address);
    if (!covered) continue;
    const [layer] = body.children;
    assert.equal(layer.id, 'pre', address);
    assert.equal(layer.children.length, 1, address);
    assert.equal(layer.children[0].tagName, 'b', address);
  }
});

test('the judgement of a page with a cover: the first paint is the cover\'s, judged against the first paint\'s limit; what is asked behind it to the world\'s first frame is judged against the loaded limit and printed as its own line', () => {
  const paint = { requests: 1, ...sumOf([file('index.html', 600, 380)]) };
  const land = { requests: 3, ...sumOf([file('index.html', 600, 380), file('land.png', 3 * MB, 3 * MB)]) };
  const base = { page: 'Map', size: 'iphone', address: '/?data=showcase&size=iphone#/map', firstPaintMb: 2.5, loadedMb: 20, folder: land, laterBy: 'cover', later: land, cover: true };
  const good = judgePage({ ...base, paint, first: land, seconds: { paint: 0.12, first: 25.7, later: 25.7, laterFrame: 1 } });
  assert.deepEqual(good.fails, []);
  assert.match(good.line, /^weigh iphone Map \(\/\?data=showcase&size=iphone#\/map\): to the first paint \(the cover's, 0\.1 s on this card\) 1 requests for 1 files, 600 B as written, 380 B by gzip, 380 B as a host sends, 0% of perf\.firstPaintMb 2\.5 MB; largest: index\.html 600 B as written, 380 B by gzip\. behind the cover, to the world's first frame \(25\.7 s on this card\) 3 requests for 2 files, 3,146,328 B as written, 3,146,108 B by gzip, 3,146,108 B as a host sends, 15% of perf\.loadedMb 20 MB; largest: /);
  assert.match(good.line, /to the cover's end \(the preloader's list met\) \(25\.7 s on this card, frame 1\) 3 requests for 2 files/);
  assert.equal(good.behind, 'weigh iphone Map behind the cover: 3,146,108 B as a host sends (3,146,328 B as written) asked before the world\'s first frame, 1.20 times perf.firstPaintMb 2.5 MB; of it 3,145,728 B as a host sends (3,145,728 B as written) in 1 files asked after the cover\'s paint. Printed beside the first paint, not judged by its limit: what judges it is perf.loadedMb 20 MB');
  // The cover's own paint over the limit fails by the page's name; the list behind it over the loaded limit fails too.
  const heavy = { requests: 2, ...sumOf([file('index.html', 600, 380), file('pad.png', 3 * MB, 3 * MB)]) };
  assert.deepEqual(judgePage({ ...base, paint: heavy, first: heavy, later: heavy }).fails, ['iphone Map: what it asks to its first paint (the cover\'s) is 3,146,108 B as a host sends, over perf.firstPaintMb 2.5 MB (2,621,440 B) by 524,668 B']);
  assert.deepEqual(judgePage({ ...base, loadedMb: 2, folder: paint, paint, first: land, later: paint }).fails, ['iphone Map: what it asks behind the cover to the world\'s first frame is 3,146,108 B as a host sends, over perf.loadedMb 2 MB (2,097,152 B) by 1,048,956 B']);
  // A cover whose paint was not read is weighed by nothing: it fails, by name. No cover: the mark is the world's first frame, as before, and no line of its own.
  assert.deepEqual(judgePage({ ...base, paint: null, first: land }).fails, ['iphone Map: the cover stood and its first paint could not be read, so the first paint could not be weighed']);
  const bare = judgePage({ ...base, cover: false, paint: null, first: land });
  assert.deepEqual(bare.fails, ['iphone Map: what it asks to its first frame is 3,146,108 B as a host sends, over perf.firstPaintMb 2.5 MB (2,621,440 B) by 524,668 B']);
  assert.equal(bare.behind, null);
});

test('the tool on a built page with a cover and 3 MB behind it: the first paint is the cover\'s (the document alone), the 3 MB are behind the cover and printed as their own line: exit 0', () => {
  const cover = run('cover', buildCover('cover'));
  assert.equal(cover.status, 0, cover.stderr + cover.out);
  const read = cover.record.reads[0];
  assert.equal(read.cover, true);
  assert.deepEqual(read.paintNames, ['GET index.html']);
  assert.equal(read.paint.files, 1);
  assert.deepEqual(read.firstNames, ['GET index.html', 'GET sets/before.json', 'GET land.bin']);
  assert.ok(read.first.sent > 3 * MB, JSON.stringify(read.first));
  assert.equal(read.laterBy, 'cover');
  assert.ok(read.seconds.paint > 0 && read.seconds.paint < read.seconds.first, JSON.stringify(read.seconds));
  assert.match(cover.out, /^weigh desktop Now \(\/index\.html\?data=showcase&size=desktop\): to the first paint \(the cover's, \d+\.\d s on this card\) 1 requests for 1 files, .* 0% of perf\.firstPaintMb 2\.5 MB; largest: index\.html/m);
  assert.match(cover.out, /behind the cover, to the world's first frame \(\d+\.\d s on this card\) 3 requests for 3 files, .* 8% of perf\.loadedMb 40 MB/);
  assert.match(cover.out, /^weigh desktop Now behind the cover: [\d,]+ B as a host sends \([\d,]+ B as written\) asked before the world's first frame, 1\.20 times perf\.firstPaintMb 2\.5 MB; of it [\d,]+ B as a host sends \([\d,]+ B as written\) in 2 files asked after the cover's paint\./m);
  assert.match(cover.out, /the first paint \(the cover's where a page has one, the world's first frame where it has none\) against perf\.firstPaintMb 2\.5 MB, .*; 0 fail$/m);
});

test('the tool on a built page whose cover cannot be painted before 3 MB have come: exit 1, by the page\'s name and the first paint\'s limit', () => {
  const over = run('cover-over', buildCover('cover-over', '<link rel="stylesheet" href="/pad.css">', { 'pad.css': randomBytes(3 * MB).toString('base64') }));
  assert.equal(over.status, 1, over.stderr + over.out);
  assert.deepEqual(over.record.reads[0].paintNames, ['GET index.html', 'GET pad.css']);
  assert.match(over.out, /^FAIL {2}desktop Now: what it asks to its first paint \(the cover's\) is [\d,]+ B as a host sends, over perf\.firstPaintMb 2\.5 MB \(2,621,440 B\) by [\d,]+ B$/m);
  assert.equal(over.record.fails.length, 1);
});
