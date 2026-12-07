// The wait for a page's ready (tools/lib/browser.mjs, `waitReady` and `warmWords`): a capture whose door waits for
// ever must end red inside the limit and name the door, and never hang.
// 1. `warmWords` on reads written here, in the shape the frame gave for `window.drawn.warm()` (src/app/warm.ts).
// 2. `waitReady` on fixture pages: one whose `ready` never comes and whose `warm()` holds a door that says wait,
//    one with no `warm()`, one that never makes `window.drawn`, one whose `ready` fails, and one that is ready.
// One small browser, about 4 s (the red pages wait their 2 s side by side); under the heavy lock like every run of `npm run test`.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { READY_LIMIT_SECONDS, launch, waitReady, warmWords } from '../tools/lib/browser.mjs';

/** A read as the frame's `warm()` gives it: the pipeline met, the door of `cloud` saying more and then wait, `land` not met yet. */
const WAITING = {
  listed: ['pipeline', 'cloud', 'land'], done: 1, ended: false,
  slices: [
    { part: 'pipeline', step: 'empty', said: 'done', seconds: 0.04, heard: null },
    { part: 'cloud', step: 'empty', said: 'more', seconds: 0.05, heard: null },
    { part: 'cloud', step: 'empty', said: 'wait', seconds: 0, heard: null },
    { part: 'cloud', step: 'empty', said: 'wait', seconds: 0, heard: null },
  ],
  longest: { part: 'cloud', seconds: 0.05 }, seconds: 0.09, heard: [], threw: [], leftAtEnd: 0, gaveUp: [], meeting: 'cloud',
  after: { listed: [], done: 0, ended: true, slices: [], longest: null, seconds: 0, heard: [], threw: [], leftAtEnd: 0, gaveUp: [], meeting: null },
  frames: { drawn: 0, room: 0, starved: 0 },
};

test('the doors\' words: the door that waits by its part and its calls, how many of the listed are met, and the ones not met by name', () => {
  assert.equal(warmWords(WAITING), 'the door of cloud said wait or more on its last 3 calls; 1 of 3 listed met; not met: cloud, land');
  // A door that threw is counted done by the page and is not met; one given up says so.
  const threw = { ...WAITING, done: 2, threw: ['cloud'], meeting: 'land', slices: [...WAITING.slices.slice(0, 2), { part: 'cloud', step: 'empty', said: 'done', seconds: 0, heard: 'no such buffer' }, { part: 'land', step: 'empty', said: 'more', seconds: 0.05, heard: null }], gaveUp: ['land'] };
  assert.equal(warmWords(threw), 'the door of land said wait or more on its last 1 calls; 1 of 3 listed met; not met: cloud (threw), land (given up)');
  // Every door met, and the page not ready all the same.
  const met = { ...WAITING, done: 2, listed: ['pipeline', 'cloud'], meeting: null, slices: [...WAITING.slices, { part: 'cloud', step: 'empty', said: 'done', seconds: 0.01, heard: null }] };
  assert.equal(warmWords(met), 'the door met last, of cloud, said done; 2 of 2 listed met; not met: none');
  // More than twelve not met: twelve names and the count of the rest.
  const many = { ...WAITING, listed: ['pipeline', 'cloud', ...Array.from({ length: 14 }, (_, n) => `part-${n}`)] };
  assert.match(warmWords(many), /; 1 of 16 listed met; not met: cloud, part-0, .*part-10 and 3 more$/);
});

test('the doors\' words: a page with no warm() says so, a list not written yet says so, and a shape that is not the frame\'s is given as it is, cut to 400 characters', () => {
  assert.equal(warmWords(undefined), 'the page gives no warm()');
  assert.equal(warmWords({ ...WAITING, listed: [], slices: [] }), 'no list of doors is written yet (warm().listed is empty)');
  assert.equal(warmWords({ doors: 3 }), 'warm() said {"doors":3}');
  assert.equal(warmWords(null), 'warm() said null');
  const long = warmWords({ words: 'x'.repeat(900) });
  assert.equal(long.length, 'warm() said '.length + 400);
});

test('the limit of a page\'s ready is not under 120 s', () => {
  assert.ok(READY_LIMIT_SECONDS >= 120, String(READY_LIMIT_SECONDS));
});

const { browser } = await launch();
after(async () => { await browser.close(); });

/** A fixture page with this script, and how `waitReady` ended on it with a limit of `seconds`: its red line or null, and the seconds it took. */
const tried = async (script, seconds, options = {}) => {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><meta charset="utf-8"><script>${script}</script>`);
  const began = Date.now();
  const red = await waitReady(page, { seconds, ...options }).then(() => null, (error) => String(error.message));
  const took = (Date.now() - began) / 1000;
  await page.close();
  return { red, took };
};

test('a page whose door waits for ever ends red inside the limit and names the door; so does one with no warm(), and one that never makes window.drawn', async () => {
  const [waiting, plain, none, film] = await Promise.all([
    tried(`window.drawn = { ready: new Promise(() => {}), warm: () => (${JSON.stringify(WAITING)}) };`, 2, { what: '/?mode=capture&kind=fog at desktop' }),
    tried('window.drawn = { ready: new Promise(() => {}) };', 2),
    tried('window.nothing = 1;', 2),
    tried('window.drawn = { ready: Promise.resolve() };', 2, { has: 'film' }),
  ]);
  assert.equal(waiting.red, 'the page was not ready in 2 s: the door of cloud said wait or more on its last 3 calls; 1 of 3 listed met; not met: cloud, land. Address: /?mode=capture&kind=fog at desktop');
  assert.equal(plain.red, 'the page was not ready in 2 s: the page gives no warm()');
  assert.equal(none.red, 'the page was not ready in 2 s: it made no window.drawn');
  assert.equal(film.red, 'the page was not ready in 2 s: it made no window.drawn with film()');
  // Inside the limit: the 2 s, and no more than the reading of warm() after them.
  for (const one of [waiting, plain, none, film]) assert.ok(one.took >= 1.9 && one.took < 4, `${one.took} s`);
});

test('a page that is ready passes at once, late or early; a page whose ready fails throws the page\'s own error, with no wait for the limit', async () => {
  const [early, late, failed] = await Promise.all([
    tried('window.drawn = { ready: Promise.resolve() };', 30),
    tried('setTimeout(() => { window.drawn = { ready: new Promise((done) => setTimeout(done, 300)), film: () => 1 }; }, 300);', 30, { has: 'film' }),
    tried('const failed = Promise.reject(new Error("no WebGL 2 on this card")); failed.catch(() => {}); window.drawn = { ready: failed };', 30),
  ]);
  assert.equal(early.red, null);
  assert.equal(late.red, null);
  assert.ok(late.took >= 0.5 && late.took < 5, `${late.took} s`);
  assert.match(failed.red, /no WebGL 2 on this card/);
  assert.ok(failed.took < 5, `${failed.took} s`);
});
