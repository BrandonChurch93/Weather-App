// node tests/motion-opening-cloud.mjs
// The opening's glass cloud as a staged object (kit/spec/MOTION.md, 9.3; kit/spec/SCREENS.md, R47 and `first-open`),
// on the built app in capture at a small size so that it is quick: what is handed to the world at each beat, read
// from `readout('objects')` beside the pixels. The cloud is the stage's (`openingCloud(input)`, src/scenes/index.ts):
// the showcase kind's own glass, at its place and box, on every route. Saves three instants side by side under
// out/work/motion/; with `--write`, under out/looks/motion/ (the tracked picture: a check run in a gate writes no
// tracked file, the lead's word of Dec 6, 2026, 2:28 PM MT).
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { GATE_OFF, ownHostHeld, ownHostOnly, steps } from './motion-steps.mjs';

/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 6;
const WIDE = 704;
const HIGH = 396;
const format = { name: `${WIDE}x${HIGH}`, query: '', viewport: { width: WIDE, height: HIGH }, scale: 1 };
const { failures, check, lap } = steps(LIMIT_MINUTES);
const work = 'out/work/motion';
/** Where the three instants are saved: the tracked look only where `--write` is given. */
const folder = process.argv.includes('--write') ? 'out/looks/motion' : work;
mkdirSync(folder, { recursive: true });
mkdirSync(work, { recursive: true });
/** The bar the frame is drawn on: the opening's beat is in the address, the weather's time here. */
const BARS = 5;
const CLOUD = 'opening.cloud';
const SCULPTURE = 'now.sculpture';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const config = readJson('config/showcase.json');
const BEAT_MS = config.motion.liveBeatSeconds * 1000;
const NOW = new Date('2026-12-04T19:00:01Z');
/**
 * The first frames of a hand-stepped live page, and one frame of a browser in ms (as tests/live-move.mjs has them).
 * The live opening counts from the second frame a live page draws (`OPENING_COUNTS_AFTER_FRAMES = 1`,
 * src/capture/settings.ts, D197), and a page stepped by hand draws one frame a step: so the first two frames are
 * drawn by two short steps, and the opening counts the long step after them whole. Without them the long step is
 * the page's first frame and the opening stands at beat 0 on it (fault 95: "blue 1, share 0").
 */
const FIRST_FRAMES = 2;
const FIRST_FRAME_MS = 20;
/** The live app under the device's reduced-motion setting, its clock held: a step is that many beats, and what is then handed to the world. */
async function openLive(browser, origin, address) {
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await ownHostOnly(page, origin);
  await page.clock.install({ time: new Date(NOW.getTime() - 1000) });
  await page.clock.pauseAt(NOW);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/?${GATE_OFF}#${address}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);
  const step = async (beats) => {
    await page.clock.fastForward(beats * BEAT_MS);
    return page.evaluate(() => { const info = window.drawn.info(); return { opening: info.opening, objects: window.drawn.readout('objects', info.motionTime) }; });
  };
  for (let i = 0; i < FIRST_FRAMES; i += 1) await page.clock.fastForward(FIRST_FRAME_MS);
  return { errors, step, close: () => context.close() };
}

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format);
  const draw = (address) => app.page.evaluate(async ([a, t]) => {
    await window.drawn.setAddress(a, null, t);
    const info = window.drawn.info();
    return { hash: await window.drawn.pixelHash(), opening: info.opening, objects: window.drawn.readout('objects', t) };
  }, [address, BARS]);
  const shots = [];
  const shot = async (name) => { const file = join(work, `opening-cloud-${name}.png`); await app.page.screenshot({ path: file }); shots.push(file); };
  const of = (frame, id) => frame.objects.find((one) => one.id === id) ?? null;

  const showcase = of(await draw('/now?kind=rainbow'), SCULPTURE);
  for (const kind of ['rainbow', 'sunny']) {
    const at = (beats, more = '') => draw(`/now?kind=${kind}&opening=${beats}${more}`);
    const alone = await draw(`/now?kind=${kind}`);
    const sculpture = of(alone, SCULPTURE);
    const stays = sculpture.part === 'glass';
    lap(`${kind}: the sculpture's part is ${sculpture.part}, so ${stays ? 'the glass stays' : 'the cloud leaves as it arrives'}`);
    check(of(alone, CLOUD) === null, `${kind}: the address alone stages no cloud of the opening`);

    const before = await at(1.5);
    const cloud = of(before, CLOUD);
    check(cloud !== null && cloud.part === 'glass' && cloud.arrival === null && of(before, SCULPTURE) === null, `${kind}: at 1.5 beats the glass cloud stands whole (part ${cloud?.part}, no arrival) and the sculpture is not staged`);
    check(cloud !== null && same(cloud.at, showcase.at) && same(cloud.box, showcase.box) && (!stays || same(cloud.at, sculpture.at)), `${kind}: the cloud stands where the showcase kind hangs its glass, with that glass's box${stays ? ', which is this kind\'s own sculpture' : ''}`);
    check(before.objects.every((one) => one.id === CLOUD || one.id.startsWith('world.')), `${kind}: beside it only the world's own are staged (${before.objects.map((one) => one.id).join(' ')})`);

    const mid = await at(3);
    if (kind === 'rainbow') await shot(`${kind}-3`);
    const turning = of(mid, SCULPTURE);
    const rest = mid.objects.filter((one) => !one.id.startsWith('world.') && one.id !== CLOUD && one.id !== SCULPTURE);
    check(rest.length > 0 && rest.every((one) => one.arrival && one.arrival.way === 'form' && one.arrival.share === 0.5), `${kind}: at 3 beats the ${rest.length} things of the screen arrive by form, share 0.5`);
    if (stays) {
      check(turning !== null && turning.arrival === null && of(mid, CLOUD) === null, `${kind}: at 3 beats the glass stays: the sculpture is staged with no arrival and no cloud beside it`);
      check(turning !== null && same(turning.at, sculpture.at) && same(turning.box, sculpture.box), `${kind}: with the cloud at the sculpture's own place the turn moves nothing`);
    } else {
      const leaving = of(mid, CLOUD);
      check(leaving !== null && leaving.arrival && leaving.arrival.way === 'unform' && leaving.arrival.share === 0.5 && leaving.arrival.glass === 0 && leaving.arrival.vapour === 1, `${kind}: at 3 beats the cloud leaves by unform (${JSON.stringify(leaving?.arrival)})`);
      check(turning !== null && turning.arrival && turning.arrival.way === 'form' && turning.arrival.share === 0.5, `${kind}: and the sculpture arrives by form (${JSON.stringify(turning?.arrival)})`);
    }
    const after = await at(4);
    check(of(after, CLOUD) === null && of(after, SCULPTURE)?.arrival === null, `${kind}: as beat 4 ends there is no cloud and the sculpture is whole`);

    const bare = await at(6, '&state=first-open');
    if (kind === 'rainbow') await shot(`${kind}-first-open`);
    const long = await at(400, '&state=first-open');
    for (const [name, frame] of [['6', bare], ['400', long]]) {
      const held = of(frame, CLOUD);
      check(frame.opening?.state === 'first-open' && held !== null && held.arrival === null && of(frame, SCULPTURE) === null && same(held.at, cloud.at), `${kind}: first-open at ${name} beats: the cloud stays a cloud, whole, where it stood`);
    }
    const again = await at(6, '&state=first-open');
    check(again.hash === bare.hash, `${kind}: the same instant drawn again, after others, gives the same pixels`);
    check(bare.hash !== after.hash, `${kind}: the picture with the cloud and no data is not the picture with data`);

    // Reduced motion is the device's setting and is never read in capture: the live page, its clock held and stepped.
    const live = await openLive(browser, origin, `/now?kind=${kind}`);
    const reduced = await live.step(0.5);
    const fading = reduced.opening?.sculpture;
    check(reduced.opening?.reducedMotion === true && fading > 0 && fading < 1, `${kind}: reduced motion, live: half a beat after the page's first two frames the fade of 1 beat is under way (beats ${reduced.opening?.beats}, blue ${reduced.opening?.blue}, share ${fading})`);
    const liveSculpture = of(await live.step(4), SCULPTURE);
    if (stays) check(of(reduced, CLOUD) === null && of(reduced, SCULPTURE)?.arrival === null && same(of(reduced, SCULPTURE).box, liveSculpture.box) && same(of(reduced, SCULPTURE).at.scale, liveSculpture.at.scale), `${kind}: reduced motion inside the fade: the kind's own glass stands whole, its own size, with no arrival and no cloud beside it`);
    else check(Math.abs(of(reduced, CLOUD)?.arrival?.opacity - (1 - fading)) < 1e-9 && of(reduced, CLOUD)?.arrival?.glass === 1 && of(reduced, CLOUD)?.arrival?.vapour === 1 && same(of(reduced, CLOUD).box, showcase.box), `${kind}: reduced motion inside the fade: the cloud fades where it stands, whole glass (${JSON.stringify(of(reduced, CLOUD)?.arrival)})`);
    check(live.errors.length === 0, `${kind}: no page error live (${live.errors.join('; ')})`);
    await live.close();
    if (kind === 'rainbow') { await draw(`/now?kind=${kind}`); await shot(`${kind}-alone`); }
  }
  const tonight = await draw('/tonight?kind=rainbow&opening=1.5');
  check(of(tonight, CLOUD)?.arrival === null && same(of(tonight, CLOUD).at, showcase.at), 'a route that is not Now has the cloud too, whole before the turn (Tonight)');
  const tonightTurn = await draw('/tonight?kind=rainbow&opening=3');
  check(of(tonightTurn, CLOUD)?.arrival?.way === 'unform', 'and there it leaves by unform as the screen\'s own arrive');
  check(app.errors.length === 0, `no page error (${app.errors.join('; ')})`);
  await app.close();
  const look = join(folder, `Weather App - Opening glass cloud - three instants - ${WIDE}.jpg`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...shots.flatMap((file) => ['-i', file]), '-filter_complex', `hstack=inputs=${shots.length}`, '-q:v', '3', look]);
  console.log(`${look}: ${Math.round(statSync(look).size / 1000)} kB`);
});
{ const held = ownHostHeld(); check(held.ok, held.text); }
console.log(failures.length === 0 ? 'motion-opening-cloud: pass' : `motion-opening-cloud: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
