// node tests/reduced-stage.mjs   (after `npm run build`; about a minute)
// Reduced motion reaches the drawn page whole (law M10; fault 117, Dec 6, 2026): the runtime tells the stage with every
// frame it stages (`inputOf`, src/capture/drawn.ts), not the world's drawers alone. On the built app in capture, on a
// small frame on purpose:
//   1. the stage is told: in the close view between its two shares the row of small bodies comes as ONE fade (every
//      body `way: 'fade'` at one opacity, glass and vapour whole), where without the ask the bodies form one after another;
//   2. a move changes by a fade of 1 beat with no camera travel and no slide: on every frame of it the camera stands at
//      the new screen's own rest, the objects handed stand where they stand at rest, the move is `reduced-fade`, and one
//      beat after its start the picture is the new screen's own, byte for byte;
//   3. no `lightning.strike` fires: over a whole round of the thunderstorm's schedule none is among the frame's events,
//      where without the ask at least one is.
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';

const config = readJson('config/showcase.json');
const LIMIT_MINUTES = 5;
/** A share of the close view between the row's two ends (`CLOSEUP_BODIES`, src/scenes/closeup.settings.ts: 0.95 and 0.05). */
const CLOSE_SHARE = 0.5;
/** The move read, and the bar it starts on. */
const MOVE = { from: '/now', to: '/week', startedAtBars: 33, lengthBeats: null, reducedMotion: true };
const BEATS_PER_BAR = 4;
const FADE_BEATS = 1;
/** The shares of the fade that are read. */
const SHARES = [0.25, 0.5, 0.75];
/** A round of the kind's schedule, in bars (`SCHEDULE_BARS`, src/motion/clock.ts), read every beat. */
const SCHEDULE_BARS = Number(process.env.SCHEDULE_BARS ?? 8);

const began = Date.now();
const limit = setTimeout(() => { console.log(`OVER THE LIMIT of ${LIMIT_MINUTES} minutes`); process.exit(3); }, LIMIT_MINUTES * 60 * 1000);
let failed = 0;
const check = (ok, text) => { if (!ok) failed += 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${((Date.now() - began) / 1000).toFixed(1)} s]`); };

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, '704x396'));
  const ask = (reduced) => app.page.evaluate((on) => window.drawn.setReducedMotion(on), reduced);
  const objectsAt = (address, bars) => app.page.evaluate(async ([to, t]) => {
    await window.drawn.setAddress(to, null, t);
    return { objects: window.drawn.readout('objects', 0), told: window.drawn.info().world.last?.reducedMotion ?? null };
  }, [address, bars]);

  // 1. The stage is told.
  const close = `/now?diag=closeup&closeup=${CLOSE_SHARE}`;
  await ask(false);
  const formed = (await objectsAt(close, 0)).objects.filter((one) => one.arrival);
  await ask(true);
  const read = await objectsAt(close, 0);
  const faded = read.objects.filter((one) => one.arrival);
  const ways = (list) => [...new Set(list.map((one) => one.arrival.way))].join(', ');
  check(formed.length >= 2 && formed.every((one) => one.arrival.way !== 'fade'), `without the ask ${formed.length} bodies of the close view are arriving, none by a fade (${ways(formed)})`);
  check(read.told === true, 'with the ask the world is handed the word');
  check(faded.length === formed.length && faded.every((one) => one.arrival.way === 'fade' && one.arrival.vapour === 1 && one.arrival.glass === 1), `with the ask the same ${faded.length} bodies come by a fade, glass and vapour whole (${ways(faded)})`);
  check(new Set(faded.map((one) => one.arrival.opacity)).size === 1 && faded[0]?.arrival.opacity > 0 && faded[0]?.arrival.opacity < 1, `as one: every body at one opacity (${faded[0]?.arrival.opacity})`);

  // 2. A move is a fade of 1 beat with no travel and no slide. The ask stands, as on a device that asks: the rest read beside it is under the same word.
  await ask(true);
  const fadeBars = FADE_BEATS / BEATS_PER_BAR;
  const moved = await app.page.evaluate(async ([move, shares, length]) => {
    const places = () => window.drawn.readout('objects', 0).map((one) => [one.id, one.at, one.arrival ? one.arrival.way : null]);
    await window.drawn.setAddress(move.to, null, move.startedAtBars + length);
    const rest = { camera: window.drawn.readout('frame', 0).camera, places: places(), hash: await window.drawn.pixelHash() };
    const out = [];
    for (const share of shares) {
      await window.drawn.setMove(move, null, move.startedAtBars + length * share);
      out.push({ share, name: window.drawn.info().move?.name ?? null, to: window.drawn.info().move?.to ?? null, camera: window.drawn.readout('frame', 0).camera, places: places(), hash: await window.drawn.pixelHash() });
    }
    await window.drawn.setMove(move, null, move.startedAtBars + length);
    const end = { move: window.drawn.info().move, hash: await window.drawn.pixelHash() };
    return { rest, out, end };
  }, [MOVE, SHARES, fadeBars]);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const one of moved.out) {
    check(one.name === 'reduced-fade', `share ${one.share}: the move is the fade (${one.name})`);
    check(same(one.camera, moved.rest.camera), `share ${one.share}: no camera travel, the camera stands at the new screen's rest${same(one.camera, moved.rest.camera) ? '' : ` (${JSON.stringify(one.camera)} and ${JSON.stringify(moved.rest.camera)})`}`);
    check(same(one.places, moved.rest.places), `share ${one.share}: no slide, the ${one.places.length} objects handed stand where they stand at rest`);
    check(one.hash !== moved.rest.hash, `share ${one.share}: the picture is not yet the new screen's (the fade is under way)`);
  }
  check((moved.end.move === null || moved.end.move.share === 1) && moved.end.hash === moved.rest.hash, `1 beat after its start the picture is the new screen's own, byte for byte (${moved.end.hash})`);

  // 3. No lightning strike fires.
  const strikes = (reduced) => app.page.evaluate(async ([on, bars, beats]) => {
    window.drawn.setReducedMotion(on);
    let found = 0;
    let glows = 0;
    for (let beat = 0; beat < bars * beats; beat += 1) {
      await window.drawn.setAddress('/now?kind=thunderstorm', null, beat / beats);
      const events = window.drawn.info().events;
      if (events.some((one) => one.name === 'lightning.strike')) found += 1;
      if (events.some((one) => one.name === 'lightning.glow')) glows += 1;
      // Without the ask the first strike is enough.
      if (!on && found > 0) return { found, glows, read: beat + 1 };
    }
    return { found, glows, read: bars * beats };
  }, [reduced, SCHEDULE_BARS, BEATS_PER_BAR]);
  const plain = await strikes(false);
  const calm = await strikes(true);
  check(plain.found > 0, `without the ask a strike stands within the first ${plain.read} beats of the round`);
  check(calm.found === 0 && calm.read === SCHEDULE_BARS * BEATS_PER_BAR, `with the ask no lightning.strike fires on any of the round's ${calm.read} beats (${calm.found}; a glow on ${calm.glows})`);
  await ask(false);
  check(app.errors.length === 0, `no page error (${app.errors.join(' | ')})`);
  await app.close();
});
clearTimeout(limit);
console.log(failed === 0 ? 'reduced-stage: pass' : `reduced-stage: ${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
