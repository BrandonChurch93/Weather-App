// The compile read (tools/lib/links.mjs), proven both ways with no broken shader under src/: a fixture page that
// links one good program and two broken ones (a name said twice in a vertex shader, which does not compile; a
// fragment shader that reads what its vertex shader does not write, which compiles and does not link). The
// fixture is served as a capture's page would be, so `openCapture` itself is what is tried: the hook must be in
// the page before a caller's own `init`, a broken program must stand in `errors` with the driver's words and
// which program it was, and a good page must leave `errors` empty.
// The late form (a live page's and the recorder's) is tried the same way: it must ask the driver nothing until
// `readLinks`, find the same faults then, and count a program the page deleted as gone and not failed.
// One small browser, about 3 s; under the heavy lock like every run of `npm run test`.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { launch, openCapture } from '../tools/lib/browser.mjs';
import { LATE_LINK_HOOK, LINK_HOOK, MOST_LOG_CHARS, linkHook, linksFails, linksLine, readLinks } from '../tools/lib/links.mjs';

const GOOD_VERTEX = '#version 300 es\n#define SHADER_NAME fixture good\nin vec2 at;\nout vec2 shade;\nvoid main() { shade = at; gl_Position = vec4(at, 0.0, 1.0); }';
const GOOD_FRAGMENT = '#version 300 es\nprecision highp float;\nin vec2 shade;\nout vec4 colour;\nvoid main() { colour = vec4(shade, 0.0, 1.0); }';
// The rain's fault of Dec 7, 2026: one name said twice.
const TWICE_VERTEX = '#version 300 es\n#define SHADER_NAME fixture twice\nin vec2 at;\nout vec2 shade;\nvoid main() { float turned = 1.0; float turned = 2.0; shade = at * turned; gl_Position = vec4(at, 0.0, 1.0); }';
// Compiles alone; its vertex shader writes no `missing`, so the two do not link.
const UNFED_FRAGMENT = '#version 300 es\nprecision highp float;\nin vec2 shade;\nin vec2 missing;\nout vec4 colour;\nvoid main() { colour = vec4(shade + missing, 0.0, 1.0); }';

/** The fixture's page: `window.drawn.ready` as a capture has it, and the programs its address asks for, linked as the page loads. */
const pageOf = (programs) => `<!doctype html><meta charset="utf-8"><canvas id="c" width="8" height="8"></canvas><script>
  window.hookWasFirst = Boolean(window.__links);
  const gl = document.getElementById('c').getContext('webgl2');
  const link = (vertex, fragment) => {
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return program;
  };
  const made = ${JSON.stringify(programs)}.map(([vertex, fragment]) => link(vertex, fragment));
  window.linkAgain = (vertex, fragment) => { link(vertex, fragment); };
  window.drop = (which) => gl.deleteProgram(made[which]);
  window.drawn = { ready: Promise.resolve(true) };
</script>`;

const PAGES = {
  good: [[GOOD_VERTEX, GOOD_FRAGMENT]],
  broken: [[GOOD_VERTEX, GOOD_FRAGMENT], [TWICE_VERTEX, GOOD_FRAGMENT], [GOOD_VERTEX.replace('fixture good', 'fixture unfed'), UNFED_FRAGMENT]],
};
const server = createServer((request, response) => {
  const name = new URL(request.url, 'http://fixture').searchParams.get('fixture');
  response.writeHead(PAGES[name] ? 200 : 404, { 'Content-Type': 'text/html' });
  response.end(PAGES[name] ? pageOf(PAGES[name]) : 'no such fixture');
});
let origin, browser;
after(async () => {
  try {
    await browser?.close();
  } finally {
    if (server.listening) await new Promise((done) => server.close(done));
  }
});
before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      server.off('error', reject);
      resolve();
    });
  });
  origin = `http://127.0.0.1:${server.address().port}`;
  ({ browser } = await launch());
});

const format = { viewport: { width: 64, height: 64 }, scale: 1, query: '' };
/** Lets the page's microtasks and the browser's word of them arrive: one more trip to the page. */
const settle = (app) => app.page.evaluate(() => new Promise((done) => setTimeout(done, 0)));

test('a page of good programs: every one counted, none bad, the errors list empty', async () => {
  const app = await openCapture(browser, origin, format, 'fixture=good');
  await settle(app);
  const links = await app.links();
  assert.equal(links.programs, 1);
  assert.equal(links.read, 1);
  assert.equal(links.gone, 0);
  assert.equal(links.lost, 0);
  assert.deepEqual(links.bad, []);
  assert.equal(linksLine(links), 'programs: 1 read, 0 gone, 0 failed');
  assert.deepEqual(links.texts.map((text) => text.name), ['fixture good']);
  assert.deepEqual(app.errors, []);
  await app.close();
});

test('a shader that does not compile and a program that does not link are in the errors list, with the driver\'s words', async () => {
  const app = await openCapture(browser, origin, format, 'fixture=broken');
  await settle(app);
  const links = await app.links();
  assert.equal(links.programs, 3);
  assert.deepEqual(links.bad.map((bad) => [bad.program, bad.name, bad.linked]), [[2, 'fixture twice', false], [3, 'fixture unfed', false]]);
  // The name said twice: the vertex shader's own log names it, and the fragment shader is not blamed.
  const twice = links.bad[0];
  assert.deepEqual(twice.shaders.map((shader) => [shader.stage, shader.compiled]), [['vertex', false], ['fragment', true]]);
  assert.match(twice.shaders[0].log, /turned/);
  assert.match(twice.shaders[0].log, /redefinition/);
  // The unfed program: both shaders compile, the link fails and the program's own log says why.
  const unfed = links.bad[1];
  assert.deepEqual(unfed.shaders.map((shader) => shader.compiled), [true, true]);
  assert.ok(unfed.log.length > 0);
  assert.match(unfed.words, /^shader: program 3 of this page \(fixture unfed\), it did not link: /);
  // What every tool and test fails on today: the list of the page's uncaught errors.
  assert.equal(app.errors.length, 2);
  assert.match(app.errors[0], /shader: program 2 of this page \(fixture twice\), the vertex shader did not compile: .*turned.*redefinition/);
  assert.match(app.errors[1], /shader: program 3 of this page \(fixture unfed\), it did not link: /);
  for (const bad of links.bad) for (const text of [bad.log, ...bad.shaders.map((shader) => shader.log)]) assert.ok(text.length <= MOST_LOG_CHARS);
  // A program linked later, at another frame, is read as well.
  await app.page.evaluate(([vertex, fragment]) => window.linkAgain(vertex, fragment), [TWICE_VERTEX, GOOD_FRAGMENT]);
  await settle(app);
  assert.equal((await app.links()).programs, 4);
  assert.equal(app.errors.length, 3);
  // The same pair of texts is one text however often it is linked.
  assert.equal((await app.links()).texts.length, 3);
  await app.close();
});

test('the hook is in the page before a caller\'s own init, and both run before the page\'s code', async () => {
  const app = await openCapture(browser, origin, format, 'fixture=good', '', '(() => { window.initSawHook = Boolean(window.__links); })()');
  assert.deepEqual(await app.page.evaluate(() => [window.initSawHook, window.hookWasFirst]), [true, true]);
  await app.close();
});

test('a page that takes the hook by its own line, without the throw: the list holds the fault, the errors do not', async () => {
  const context = await browser.newContext({ viewport: format.viewport });
  await context.addInitScript(linkHook({ raise: false }));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/?fixture=broken`);
  await page.evaluate(() => new Promise((done) => setTimeout(done, 0)));
  const links = await readLinks(page);
  assert.equal(links.bad.length, 2);
  assert.deepEqual(errors, []);
  await context.close();
});

test('a page without the hook has no list, and the hook put in twice counts once', async () => {
  const bare = await browser.newContext({ viewport: format.viewport });
  const barePage = await bare.newPage();
  await barePage.goto(`${origin}/?fixture=good`);
  assert.equal(await readLinks(barePage), null);
  await bare.close();
  const twice = await browser.newContext({ viewport: format.viewport });
  await twice.addInitScript(LINK_HOOK);
  await twice.addInitScript(LINK_HOOK);
  const page = await twice.newPage();
  await page.goto(`${origin}/?fixture=good`);
  assert.equal((await readLinks(page)).programs, 1);
  await twice.close();
});

/** Runs after the hook: counts every question put to the driver about a shader or a program. */
const COUNT_QUESTIONS = `(() => {
  window.questions = 0;
  for (const name of ['getProgramParameter', 'getShaderParameter', 'getShaderInfoLog', 'getProgramInfoLog', 'getAttachedShaders', 'getShaderSource', 'isProgram', 'isContextLost']) {
    const own = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function counted(...all) { window.questions += 1; return own.apply(this, all); };
  }
})()`;

/** A page with a hook of its own line and the count of questions, as a live proof would open it. */
const openOwn = async (hook, fixture) => {
  const context = await browser.newContext({ viewport: format.viewport });
  await context.addInitScript(hook);
  await context.addInitScript(COUNT_QUESTIONS);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/?fixture=${fixture}`);
  await page.evaluate(() => new Promise((done) => setTimeout(done, 0)));
  return { context, page, errors };
};

test('the late form asks the driver nothing until the read, and the read finds the same faults', async () => {
  const own = await openOwn(LATE_LINK_HOOK, 'broken');
  // Three programs linked and noted; not one question put to the driver, and nothing known of them yet.
  assert.equal(await own.page.evaluate(() => window.questions), 0);
  assert.deepEqual(await own.page.evaluate(() => [window.__links.programs, window.__links.read, window.__links.bad.length]), [3, 0, 0]);
  const links = await readLinks(own.page);
  assert.ok(await own.page.evaluate(() => window.questions) > 0);
  assert.deepEqual([links.programs, links.read, links.gone, links.lost], [3, 3, 0, 0]);
  assert.deepEqual(links.bad.map((bad) => [bad.program, bad.name]), [[2, 'fixture twice'], [3, 'fixture unfed']]);
  assert.match(links.bad[0].words, /shader: program 2 of this page \(fixture twice\), the vertex shader did not compile: .*turned.*redefinition/);
  assert.equal(linksLine(links), 'programs: 3 read, 0 gone, 2 failed');
  assert.deepEqual(linksFails(links), links.bad.map((bad) => bad.words));
  // The late form throws nothing into the page: the proof reads the list.
  await own.page.evaluate(() => new Promise((done) => setTimeout(done, 0)));
  assert.deepEqual(own.errors, []);
  // A second read asks of no program twice; a program linked after it is read by the next.
  assert.deepEqual((await readLinks(own.page)).read, 3);
  await own.page.evaluate(([vertex, fragment]) => window.linkAgain(vertex, fragment), [GOOD_VERTEX, GOOD_FRAGMENT]);
  const again = await readLinks(own.page);
  assert.deepEqual([again.programs, again.read, again.bad.length, again.texts.length], [4, 4, 2, 3]);
  await own.context.close();
});

test('the late form on a good page: all read, none failed; a program deleted before the read is gone, not failed', async () => {
  const good = await openOwn(LATE_LINK_HOOK, 'good');
  const links = await readLinks(good.page);
  assert.equal(linksLine(links), 'programs: 1 read, 0 gone, 0 failed');
  assert.deepEqual(linksFails(links), []);
  await good.context.close();
  // The broken page deletes its first broken program before the proof's end: one fault is left to read.
  const own = await openOwn(LATE_LINK_HOOK, 'broken');
  await own.page.evaluate(() => window.drop(1));
  const left = await readLinks(own.page);
  assert.deepEqual([left.programs, left.read, left.gone], [3, 2, 1]);
  assert.deepEqual(left.bad.map((bad) => bad.name), ['fixture unfed']);
  assert.equal(linksLine(left), 'programs: 2 read, 1 gone, 1 failed');
  await own.context.close();
});

test('the plain form asks at the link: the questions are put before any read', async () => {
  const own = await openOwn(linkHook({ raise: false }), 'good');
  assert.ok(await own.page.evaluate(() => window.questions) > 0);
  assert.equal(await own.page.evaluate(() => window.__links.read), 1);
  assert.equal(linksLine(null), 'programs: the page did not take the hook');
  await own.context.close();
});
