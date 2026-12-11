// No kind draws a not-a-number (O18), on the built app, in a browser:
//   node tests/no-magenta.mjs            (uses dist/; add --build to build first)
//   node tests/no-magenta.mjs --size 393x852 --kinds thunderstorm,snow
// The last pass (src/world/light/post.ts) paints a pixel whose colour is not a number magenta, so that a broken
// pass shows. Here every kind of config/showcase.json is drawn twice at one small size, on Now, at the motion
// time of film frame 600: once as built, and once with that mark's colour changed to green, in the page only
// (the shader's text is changed on its way to the graphics card; the app's files are not touched). Both pictures
// are the same pixels exactly when no pixel took the mark, which is when no not-a-number reached the last pass.
// So the check reads no colour off the picture and cannot mistake a pink sky for a fault.
// It proves itself on every run: a third and fourth page put a not-a-number into a corner on purpose, and those
// two pictures must differ. If they do not, or the mark is no longer found in the shader, the check fails,
// because it would no longer prove anything.
// A record goes to out/work/no-magenta/no-magenta.json.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const word = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at >= 0 && process.argv[at + 1] ? process.argv[at + 1] : fallback;
};
const config = readJson('config/showcase.json');
const ALL = Object.keys(config.kinds);
const KINDS = word('kinds', null) ? word('kinds', '').split(',') : ALL;
for (const kind of KINDS) if (!ALL.includes(kind)) throw new Error(`Not a kind of config/showcase.json: ${kind}`);
const SIZE = word('size', '704x396');
const FRAME = Number(word('frame', '600'));
const OUT = join(ROOT, 'out', 'work', 'no-magenta');
mkdirSync(OUT, { recursive: true });

/**
 * Runs in the page before any of its own scripts. Changes the last pass's text on its way to the card:
 * `green` swaps the mark's magenta for green, `put` writes a not-a-number into a corner of 8 by 8 px.
 * Counts what it changed, so the check knows the text it looks for is still there.
 * The mark is found in both spellings of its numbers: as src/ writes it (`vec3(1.0, 0.0, 1.0)`) and as the product's
 * build writes it since it takes a number's zeros (`vec3(1.,0.,1.)`, tools/lib/lean.mjs; the lead's ruling of Dec 11,
 * 2026, 8:16 AM MT). In spelling only: a shader with neither is still a shader without the mark, and the check fails.
 */
const probe = ({ green, put }) => {
  window.__markSwaps = 0;
  window.__markSeen = 0;
  window.__nanPuts = 0;
  const MARK = /(c\.r\s*==\s*c\.r\s*&&\s*c\.g\s*==\s*c\.g\s*&&\s*c\.b\s*==\s*c\.b\s*\)\s*\)\s*c\s*=\s*)vec3\(\s*1\.0?\s*,\s*0\.0?\s*,\s*1\.0?\s*\)/;
  const FIRST = /(vec3\s+c\s*=\s*texture2D\(\s*uTex\s*,\s*vUv\s*\)\.rgb\s*\*\s*uExposure\s*;)/;
  const original = WebGL2RenderingContext.prototype.shaderSource;
  WebGL2RenderingContext.prototype.shaderSource = function shaderSource(shader, source) {
    let text = String(source);
    if (MARK.test(text)) {
      window.__markSeen += 1;
      if (put && FIRST.test(text)) {
        text = text.replace(FIRST, '$1 if (gl_FragCoord.x < 8.0 && gl_FragCoord.y < 8.0) c = vec3(sqrt(-1.0 - uExposure));');
        window.__nanPuts += 1;
      }
      if (green) {
        text = text.replace(MARK, '$1vec3(0.0, 1.0, 0.0)');
        window.__markSwaps += 1;
      }
    }
    return original.call(this, shader, text);
  };
};

const failures = [];
const record = { size: SIZE, frame: FRAME, kinds: {}, proof: null, seconds: 0 };
const started = Date.now();

await withApp(async ({ browser, origin, version }) => {
  record.browser = version;
  const format = formatFor(config, SIZE);
  const open = async (options) => {
    const app = await openCapture(browser, origin, format, '', `now?kind=${KINDS[0]}`, `(${probe.toString()})(${JSON.stringify(options)})`);
    // The motion time of the film's frame, read off the page itself, so every kind is drawn at one instant.
    const at = await app.page.evaluate(async (n) => { await window.drawn.frame(n); return window.drawn.info().motionTime; }, FRAME);
    return { app, at };
  };
  const draw = (page, kind, at) => page.evaluate(async ([k, bars]) => {
    await window.drawn.setAddress(`/?kind=${k}`, null, bars);
    return window.drawn.pixelHash();
  }, [kind, at]);
  const counts = (page) => page.evaluate(() => ({ seen: window.__markSeen, swaps: window.__markSwaps, puts: window.__nanPuts }));

  // The proof first: with a not-a-number put in on purpose, the two pictures must differ.
  {
    const built = await open({ green: false, put: true });
    const builtHash = await draw(built.app.page, KINDS[0], built.at);
    const builtCounts = await counts(built.app.page);
    await built.app.close();
    const green = await open({ green: true, put: true });
    const greenHash = await draw(green.app.page, KINDS[0], green.at);
    const greenCounts = await counts(green.app.page);
    await green.app.close();
    record.proof = { kind: KINDS[0], built: builtHash, green: greenHash, builtCounts, greenCounts, differ: builtHash !== greenHash };
    if (builtCounts.puts < 1 || greenCounts.puts < 1) failures.push('The last pass\'s first line was not found in the shader: the check cannot put its own not-a-number in, so it proves nothing. Mend tests/no-magenta.mjs beside src/world/light/post.ts.');
    else if (builtHash === greenHash) failures.push('The check\'s own proof failed: a not-a-number put in on purpose did not change the picture with the mark\'s colour.');
  }

  const built = await open({ green: false, put: false });
  const green = await open({ green: true, put: false });
  const builtCounts = await counts(built.app.page);
  const greenCounts = await counts(green.app.page);
  record.counts = { built: builtCounts, green: greenCounts };
  if (builtCounts.seen < 1 || greenCounts.swaps < 1) failures.push('The last pass\'s mark was not found in the shader: the check proves nothing. Mend tests/no-magenta.mjs beside src/world/light/post.ts.');
  if (typeof built.at !== 'number' || built.at !== green.at) failures.push(`The two pages do not stand on one motion time (${built.at}, ${green.at}).`);
  for (const kind of KINDS) {
    const a = await draw(built.app.page, kind, built.at);
    const b = await draw(green.app.page, kind, green.at);
    record.kinds[kind] = { built: a, green: b, same: a === b };
    if (a !== b) failures.push(`kind=${kind}: a not-a-number reaches the last pass (the picture changes with the mark's colour).`);
    console.log(`${a === b ? 'ok  ' : 'FAIL'} ${kind}`);
  }
  for (const page of [built, green]) {
    if (page.app.errors.length > 0) failures.push(`The page threw: ${page.app.errors.join('; ')}`);
    if (page.app.outside.length > 0) failures.push(`The page called outside itself: ${page.app.outside.join(', ')}`);
    await page.app.close();
  }
});

record.seconds = (Date.now() - started) / 1000;
record.failures = failures;
writeFileSync(join(OUT, 'no-magenta.json'), `${JSON.stringify(record, null, 2)}\n`);
const bad = Object.values(record.kinds).filter((kind) => !kind.same).length;
console.log(`no-magenta: ${Object.keys(record.kinds).length} kinds at ${SIZE}, frame ${FRAME}: ${bad} with a not-a-number, proof ${record.proof?.differ ? 'holds' : 'FAILED'}, ${record.seconds.toFixed(1)} s`);
if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL ${failure}`);
  process.exit(1);
}
