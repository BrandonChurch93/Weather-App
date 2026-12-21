// flock /tmp/heavy.lock node tests/visitor-lifecycle.mjs [origin]
// Existing production build only. One tab, no artifacts, offline weather.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { findBrowser, LAUNCH_FLAGS } from '../tools/lib/browser.mjs';

const origin = new URL(process.argv[2] || 'http://127.0.0.1:4187/').origin;
const browser = await chromium.launch({
  executablePath: findBrowser(), args: LAUNCH_FLAGS, headless: true,
  ignoreDefaultArgs: ['--disable-back-forward-cache'],
});
console.log('Chromium', browser.version(), origin);

function instrument(which) {
  localStorage.setItem('weather.location.v1', JSON.stringify({
    id: 'boise-id', name: 'Boise', state: 'ID', latitude: 43.615, longitude: -116.202,
  }));
  const native = requestAnimationFrame.bind(window), cancel = cancelAnimationFrame.bind(window);
  const pending = new Set(), graphics = new Set();
  let inResume = false;
  const t = window.lifecycle = {
    token: crypto.randomUUID(), events: [], ran: 0, attempts: 0, contexts: 0, losses: 0, restores: 0,
    fences: 0,
    sample: () => {
      let frames = null, diagnosticError = null;
      try { frames = window.drawn?.info?.().framesDrawn ?? null; }
      catch (e) { diagnosticError = e.message; }
      return {
      pending: pending.size, rendering: graphics.size, ran: t.ran, frames, diagnosticError, fences: t.fences,
      light: !!document.querySelector('[data-light-scene]'), lost: t.gl?.isContextLost() ?? null,
      contexts: t.contexts, losses: t.losses, restores: t.restores,
      };
    },
    // Real display turns independent of the instrumented app scheduler.
    turns: async n => { while (n--) await new Promise(resolve => native(resolve)); return t.sample(); },
    hide: hidden => {
      Object.defineProperties(document, {
        hidden: { configurable: true, value: hidden },
        visibilityState: { configurable: true, value: hidden ? 'hidden' : 'visible' },
      });
      inResume = !hidden;
      try { document.dispatchEvent(new Event('visibilitychange')); }
      finally { inResume = false; }
    },
  };
  for (const name of ['pagehide', 'pageshow', 'visibilitychange']) {
    window.addEventListener(name, e => {
      if (e.isTrusted) t.events.push([name, e.persisted ?? document.visibilityState]);
    }, true);
  }
  window.requestAnimationFrame = cb => {
    // Weather deadline polling also uses rAF; isolate work synchronously
    // scheduled by the resume event and its descendants from those timers.
    const id = native(at => {
      pending.delete(id);
      t.ran++;
      inResume = graphics.delete(id);
      try { cb(at); } finally { inResume = false; }
    });
    if (inResume) graphics.add(id);
    pending.add(id);
    return id;
  };
  window.cancelAnimationFrame = id => { pending.delete(id); graphics.delete(id); cancel(id); };
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, options) {
    if (kind !== 'webgl2') return get.call(this, kind, options);
    t.attempts++;
    if (which === 'light') return null;
    // Test-only admission override: keep a real SwiftShader WebGL2 context,
    // not a mock, while suppressing the software GPU rejection. No FPS claim.
    const gl = get.call(this, kind, { ...options, failIfMajorPerformanceCaveat: false });
    if (gl && gl !== t.gl) {
      t.gl = gl;
      t.contexts++;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      t.renderer = gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
      const parameter = gl.getParameter.bind(gl);
      gl.getParameter = key => key === (ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
        ? 'Lifecycle test' : parameter(key);
      t.lose = gl.getExtension('WEBGL_lose_context');
      const fence = gl.fenceSync.bind(gl);
      gl.fenceSync = (...args) => { t.fences++; return fence(...args); };
      this.addEventListener('webglcontextlost', e => { e.preventDefault(); t.losses++; });
      this.addEventListener('webglcontextrestored', () => t.restores++);
      // Exercise the app's own pause guard while native display turns still run.
      queueMicrotask(() => t.hide(true));
    }
    return gl;
  };
}

async function check(which) {
  const context = await browser.newContext({
    viewport: { width: 360, height: 680 }, deviceScaleFactor: 0.5, serviceWorkers: 'block',
  });
  const errors = [];
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(9000);
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(instrument, which);
    await page.route('**/*', route => new URL(route.request().url()).origin === origin
      ? route.continue() : route.abort('internetdisconnected'));
    await page.goto(origin + '/?place=boise-id', { waitUntil: 'domcontentloaded' });
    const nav = page.locator('[data-visitor-nav]');
    await nav.waitFor({ state: 'visible' });
    await page.waitForFunction(() => lifecycle.attempts > 0);
    const turns = n => page.evaluate(n => lifecycle.turns(n), n);
    async function navigate() {
      for (const route of ['forecast', 'now']) {
        await nav.locator('[data-control="tab:' + route + '"]').click();
        await page.locator('[data-light-route="' + route + '"]').waitFor({ state: 'visible' });
      }
    }
    if (which === 'light') {
      const before = await turns(4);
      assert.equal(before.light, true);
      assert.equal(before.contexts, 0);
      const token = await page.evaluate(() => lifecycle.token);
      // A reload is not a successful BFCache restoration.
      await page.route('**/lifecycle-away', route => route.fulfill({ contentType: 'text/html', body: '<title>Away</title>' }));
      await page.goto(origin + '/lifecycle-away', { waitUntil: 'load' });
      await page.evaluate(() => history.back());
      await nav.waitFor({ state: 'visible' });
      const restored = await page.evaluate(() => ({
        token: lifecycle.token, events: lifecycle.events,
        miss: performance.getEntriesByType('navigation')[0]?.notRestoredReasons?.toJSON(),
      }));
      console.log('trusted BFCache', restored.events, restored.miss);
      assert.equal(restored.token, token, 'history returned a new document');
      for (const [name, value] of [['pagehide', true], ['visibilitychange', 'hidden'],
        ['visibilitychange', 'visible'], ['pageshow', true]]) {
        assert(restored.events.some(([n, v]) => n === name && v === value), 'missing ' + name + ':' + value);
      }
      await navigate();
    } else {
      const gpu = await page.evaluate(() => ({
        renderer: lifecycle.renderer, supported: !!lifecycle.lose, engine: !!document.querySelector('canvas[data-engine]'),
      }));
      console.log(which, gpu);
      assert(gpu.supported && gpu.engine, 'no real WebGL2 runtime with context loss support');
      const hidden = await turns(4), still = await turns(4);
      console.log('hidden', still);
      assert.equal(still.frames, 0);
      assert.equal(still.frames, hidden.frames);
      if (which === 'loss') {
        assert.equal(await page.evaluate(() => { lifecycle.hide(false); return lifecycle.sample().rendering; }), 1);
        await page.waitForFunction(() => {
          if (!(lifecycle.sample().frames > 0)) return false;
          lifecycle.hide(true);
          return true;
        }, null, { timeout: 30000 });
        const resumed = await page.evaluate(() => lifecycle.sample());
        console.log('resumed', resumed);
        assert.equal(resumed.lost, false);
        assert(resumed.fences > 0);
        const stopped = await turns(4);
        assert.equal(stopped.frames, resumed.frames);
        assert.equal(stopped.rendering, 0);
        await page.evaluate(() => lifecycle.lose.loseContext());
        await page.waitForFunction(() => lifecycle.losses === 1 && lifecycle.gl.isContextLost());
        await page.evaluate(() => { lifecycle.hide(false); lifecycle.lose.restoreContext(); });
        await page.waitForFunction(() => lifecycle.restores === 1 && !lifecycle.gl.isContextLost());
        await navigate();
        const after = await turns(4);
        console.log('after native restore', after);
        assert.equal(after.contexts, 1);
        assert.equal(after.fences, stopped.fences, 'old world resumed');
        assert.equal(after.lost, false);
        assert.equal(after.losses, 1);
        assert.equal(after.restores, 1);
        assert.equal(after.light, true);
        assert.equal(after.rendering, 0);
        console.log('PASS native loss, restore and fallback navigation');
        assert.equal(after.diagnosticError, null, 'stale window.drawn.info() throws after disposal');
        return;
      }
    }
    // Synchronous event injection keeps the document inspectable after terminal
    // exit. Queue one normal turn first; teardown should cancel, not just ignore it.
    const exit = await page.evaluate(() => {
      if (lifecycle.gl) lifecycle.hide(false);
      const before = lifecycle.sample();
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false }));
      return { before, after: lifecycle.sample() };
    });
    const settled = await turns(5);
    console.log(which, 'terminal pagehide', exit, settled);
    if (which === 'disposal') {
      assert.equal(exit.before.rendering, 1, 'no scheduled frame to cancel');
      assert.equal(settled.lost, true, 'terminal pagehide retained WebGL context');
    }
    assert.equal(exit.after.pending, 0, 'uncancelled frame');
    assert.equal(settled.pending, 0);
    assert.equal(settled.ran, exit.after.ran, 'scheduled work after exit');
    assert.equal(settled.diagnosticError, null);
  } finally {
    if (errors.length) console.error(which, 'page errors', errors);
    await context.close();
    assert.deepEqual(errors, []);
  }
}

try {
  const scenarios = ['light', 'disposal', 'loss'];
  if (process.argv[3]) assert(scenarios.includes(process.argv[3]));
  for (const which of process.argv[3] ? [process.argv[3]] : scenarios) {
    try { await check(which); console.log('PASS', which); }
    catch (e) { process.exitCode = 1; console.error('FAIL', which, e.message); }
  }
} finally { await browser.close(); }
