// A world that was lost is an error of the page: the hook and its words, with no browser (tools/lib/drawn-whole.mjs,
// LOST_HOOK, `lostWords`; the lead's YES of Dec 8, 2026, 5:27 PM MT). The real page is tests/world-lost.mjs's.
// 1. `lostWords`: what the close says of what the hook saw, and what it leaves unsaid.
// 2. The hook's text run in a made-up window: a WebGL canvas that loses its context throws LOST_WORDS as an uncaught
//    error from a task of its own, once a loss; a page whose own word says it has no world (the interface view) throws
//    nothing and only counts; a 2D canvas is not listened to; the hook twice is the hook once.
// 3. `openCapture` carries the hook and asks at its close (read in the text of tools/lib/browser.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../tools/lib/facts.mjs';
import { LOST_HOOK, LOST_WORDS, lostWords } from '../tools/lib/drawn-whole.mjs';

const WHOLE = { lost: false, width: 704, height: 396 };
/** What the made-up window's hook gives back, as this file's own objects (the hook's are of another realm). */
const plain = (value) => JSON.parse(JSON.stringify(value));

test('lostWords: a lost context or a buffer of no size on a page that asks for the world is said at the close; nothing else is', () => {
  assert.equal(lostWords(null), null, 'a page without the hook, or gone, is not asked');
  assert.equal(lostWords({ asks: true, canvases: 1, events: 0, thrown: 0, contexts: [WHOLE] }), null);
  assert.equal(lostWords({ asks: true, canvases: 0, events: 0, thrown: 0, contexts: [] }), null, 'a page with no WebGL canvas is a page too');
  assert.equal(lostWords({ asks: true, canvases: 1, events: 0, thrown: 0, contexts: [{ lost: true, width: 0, height: 0 }] }), LOST_WORDS);
  assert.match(LOST_WORDS, /^NOT DRAWN: the WebGL context of the page's canvas was lost/);
  assert.match(lostWords({ asks: true, canvases: 1, events: 0, thrown: 0, contexts: [{ lost: false, width: 0, height: 396 }] }), /^NOT DRAWN: the drawing buffer of the page's canvas has no size \(0 by 396\)/);
  assert.equal(lostWords({ asks: true, canvases: 1, events: 1, thrown: 1, contexts: [{ lost: true, width: 0, height: 0 }] }), null, 'a loss already thrown is said once');
  assert.equal(lostWords({ asks: false, canvases: 1, events: 1, thrown: 0, contexts: [{ lost: true, width: 0, height: 0 }] }), null, 'the interface view is let be');
});

/** A made-up window for the hook: canvases that give a context by kind, and the tasks the hook sets, held to be run. */
function madeUp({ world } = {}) {
  const tasks = [];
  class HTMLCanvasElement {
    constructor() { this.listeners = {}; this.made = {}; }
    getContext(kind) {
      if (kind === 'bitmaprenderer') return null;
      this.made[kind] ??= { kind, lost: false, isContextLost() { return this.lost; }, get drawingBufferWidth() { return this.lost ? 0 : 704; }, get drawingBufferHeight() { return this.lost ? 0 : 396; } };
      return this.made[kind];
    }
    addEventListener(name, listener) { (this.listeners[name] ??= []).push(listener); }
    lose(kind) { this.made[kind].lost = true; for (const listener of this.listeners.webglcontextlost ?? []) listener({ type: 'webglcontextlost' }); }
  }
  const window = { drawn: world === undefined ? undefined : { info: () => ({ world }) } };
  const context = vm.createContext({ window, HTMLCanvasElement, setTimeout: (task) => { tasks.push(task); }, Error, JSON, String, WeakSet });
  const run = () => vm.runInContext(LOST_HOOK, context);
  /** Runs the tasks the hook set; the errors they threw, as words. */
  const thrown = () => tasks.splice(0).map((task) => { try { task(); return null; } catch (error) { return error.message; } }).filter(Boolean);
  return { window, HTMLCanvasElement, run, thrown };
}

test('the hook: a WebGL canvas that loses its context throws the loss as an uncaught error of the page, once a loss', () => {
  const page = madeUp({ world: { view: 'world', last: { calls: 41 } } });
  page.run();
  const canvas = new page.HTMLCanvasElement();
  const gl = canvas.getContext('webgl2', { antialias: false });
  assert.equal(canvas.getContext('webgl2'), gl, 'the page is given its own context, the same one each time');
  assert.equal(canvas.listeners.webglcontextlost.length, 1, 'one listener a canvas, however often the context is asked for');
  assert.deepEqual(plain(page.window.__worldLost.read()), { asks: true, canvases: 1, events: 0, thrown: 0, contexts: [{ lost: false, width: 704, height: 396 }] });
  assert.deepEqual(page.thrown(), [], 'nothing is thrown while the context lives');
  canvas.lose('webgl2');
  assert.deepEqual(page.thrown(), [LOST_WORDS]);
  assert.deepEqual(plain(page.window.__worldLost.read()), { asks: true, canvases: 1, events: 1, thrown: 1, contexts: [{ lost: true, width: 0, height: 0 }] });
});

test('the hook: a page with no `drawn` yet asks for the world; WebGL 1 is listened to; a 2D canvas is not', () => {
  const page = madeUp();
  page.run();
  const flat = new page.HTMLCanvasElement();
  flat.getContext('2d');
  assert.equal(flat.listeners.webglcontextlost, undefined);
  assert.equal(new page.HTMLCanvasElement().getContext('bitmaprenderer'), null, 'a context the canvas does not give stays not given');
  const old = new page.HTMLCanvasElement();
  old.getContext('webgl');
  old.lose('webgl');
  assert.deepEqual(page.thrown(), [LOST_WORDS]);
  assert.equal(page.window.__worldLost.read().canvases, 1);
});

test('the hook: the interface view (the page says it has no world) is let be: the loss is counted and nothing is thrown', () => {
  const page = madeUp({ world: { view: 'interface', built: false, drawn: false } });
  page.run();
  const canvas = new page.HTMLCanvasElement();
  canvas.getContext('webgl2');
  canvas.lose('webgl2');
  assert.deepEqual(page.thrown(), []);
  const read = page.window.__worldLost.read();
  assert.deepEqual({ asks: read.asks, events: read.events, thrown: read.thrown }, { asks: false, events: 1, thrown: 0 });
  assert.equal(lostWords(read), null);
});

test('the hook twice is the hook once', () => {
  const page = madeUp({ world: { view: 'world', last: { calls: 41 } } });
  page.run();
  const first = page.window.__worldLost;
  page.run();
  assert.equal(page.window.__worldLost, first);
  const canvas = new page.HTMLCanvasElement();
  canvas.getContext('webgl2');
  assert.equal(canvas.listeners.webglcontextlost.length, 1);
});

test('openCapture carries the hook before the page\'s own scripts and asks once more at its close', () => {
  const text = readFileSync(join(ROOT, 'tools', 'lib', 'browser.mjs'), 'utf8');
  const open = text.slice(text.indexOf('export async function openCapture'), text.indexOf('export const READY_LIMIT_SECONDS'));
  assert.ok(open.indexOf('addInitScript(LOST_HOOK)') > 0 && open.indexOf('addInitScript(LOST_HOOK)') < open.indexOf('context.newPage()'), 'the hook is added before the page is made');
  assert.match(open, /lostWords\(read\)/);
  assert.ok(open.indexOf('errors.push(why)') < open.indexOf('await context.close()'), 'the close asks before the page goes');
});
