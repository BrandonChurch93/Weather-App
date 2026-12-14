// node tests/motion-place.mjs
// Place to place on the built app in capture (kit/spec/MOTION.md, 9.2 M11 and 9.3; the floor round R4's fault 4): the place
// the frame hands the world is the place of the instant. On the move's first frame it is the left place's own, so the
// sun and the light do not step and the start of the move is the left address drawn alone; at its end it is the arrived
// place's; between, it glides with the sky. And the camera's heading in a move goes the short way round.
// Called by tests/motion-move.mjs; run alone it takes about 6 and a half minutes (MEASURED Dec 14, 2026: see `LIMIT_MINUTES`).
import { pathToFileURL } from 'node:url';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { startOfMove } from './motion-start.mjs';
import { steps } from './motion-steps.mjs';

/** Place to place is 1 bar (kit/spec/MOTION.md, 9.3); its middle is half of it. */
const PLACE_LENGTH_BARS = 1;
const PLACE_MIDDLE_BARS = PLACE_LENGTH_BARS / 2;
/** The bar the move starts on, off zero and on a bar line. */
const PLACE_STARTED_AT_BARS = 33;
const MOVE = { from: '/now?place=denver-co&size=desktop', to: '/now?place=nampa-id&size=desktop', startedAtBars: PLACE_STARTED_AT_BARS, lengthBeats: null, beatsToNextCue: 4, what: 'address' };
/**
 * The start of the watch case: off the bar line, a quarter of a bar and a little before bar 33, so the start the schedule gives the sunny sculpture's flare on bar 33 falls inside the
 * move and the move holds it off (MEASURED on main 304ddf4d, Desktop: the arrived address alone at bar 33.74 carries `flare` from bar 33 at share 0.74, the move's frame none).
 */
const PLACE_WATCH_STARTED_AT_BARS = 32.74;
const WATCH_MOVE = { ...MOVE, startedAtBars: PLACE_WATCH_STARTED_AT_BARS };

/**
 * A FAIR COMPARE of a move's end with the arrived address drawn alone (the lead's D1592 and D1596 item 5, Dec 14, 2026). kit/spec/MOTION.md, 9.2: "Events are held off during a move
 * and start again on the first beat after it." The arrived address drawn alone is a history with no move, so it may carry an event of the schedule whose start fell inside the move
 * and which the move held off. As tests/motion-start.mjs proves a start and tests/motion-move.mjs the film's two ends: where the schedule's events of the two draws are the same the
 * two pictures are compared as they stand; where they are not, with the schedule held off on both (`setCues([])`, as the film holds it). The page is left with no cues.
 * Returns `{ same, how, heldOff, last, arrived }`: `how` is the words the check's line opens its claim with, `heldOff` the events the arrived address alone carries and the move does not.
 */
export async function endOfMove(page, move, lengthBars, label) {
  const bars = move.startedAtBars + lengthBars;
  const seen = (what, cues) => page.evaluate(async ([w, t, c]) => {
    window.drawn.setCues(c);
    if (typeof w === 'string') await window.drawn.setAddress(w, null, t); else await window.drawn.setMove(w, null, t);
    const drawn = { hash: await window.drawn.pixelHash(), frame: window.drawn.readout('frame', 0), scheduled: window.drawn.info().events.filter((event) => event.by === 'schedule').map((event) => `${event.name} from bar ${event.startBars}`).sort() };
    window.drawn.setCues(null);
    return drawn;
  }, [what, bars, cues]);
  const last = await seen(move, null), arrived = await seen(move.to, null);
  const heldOff = arrived.scheduled.filter((event) => !last.scheduled.includes(event));
  if (arrived.scheduled.join('; ') === last.scheduled.join('; ')) return { same: last.hash === arrived.hash, how: '', heldOff, last, arrived };
  console.log(`     ${label}, bar ${bars}: the schedule's events of the arrived address alone: ${arrived.scheduled.join('; ') || 'none'}; of the move's frame: ${last.scheduled.join('; ') || 'none'}; drawn as they stand the two pictures are ${arrived.hash === last.hash ? 'the same' : 'not the same'}`);
  return { same: (await seen(move.to, [])).hash === (await seen(move, [])).hash, how: 'with the schedule held off on both, ', heldOff, last, arrived };
}

/** The checks, on a capture page already open at Desktop. */
export async function placeToPlace(page, check) {
  const at = (alone, bars) => page.evaluate(async ([m, t, address]) => {
    if (address) await window.drawn.setAddress(address, null, t);
    else await window.drawn.setMove(m, null, t);
    return { hash: await window.drawn.pixelHash(), frame: window.drawn.readout('frame', 0) };
  }, [MOVE, bars, alone]);
  const left = await at(MOVE.from, MOVE.startedAtBars);
  const first = await at(null, MOVE.startedAtBars);
  const middle = await at(null, MOVE.startedAtBars + PLACE_MIDDLE_BARS);
  const end = await endOfMove(page, MOVE, PLACE_LENGTH_BARS, 'place to place');
  const { last, arrived } = end;
  const told = (one) => `${one.frame.place.id} ${one.frame.place.latDeg.toFixed(4)}, ${one.frame.place.lonDeg.toFixed(4)}`;
  console.log(`     place to place: the place handed to the world: alone ${told(left)}; the move's first frame ${told(first)}; its middle ${told(middle)}; its end ${told(last)}; arrived alone ${told(arrived)}`);
  check(left.frame.place.latDeg !== arrived.frame.place.latDeg && left.frame.place.lonDeg !== arrived.frame.place.lonDeg, 'place to place: the two places stand at two places on the earth');
  check(JSON.stringify(first.frame.place) === JSON.stringify(left.frame.place), "place to place: on the move's first frame the place handed to the world is the left place's own");
  check(JSON.stringify(last.frame.place) === JSON.stringify(arrived.frame.place), "place to place: at its end the place handed is the arrived place's own");
  const between = (a, b, x) => (x - a) * (x - b) < 0;
  check(between(left.frame.place.latDeg, arrived.frame.place.latDeg, middle.frame.place.latDeg) && between(left.frame.place.lonDeg, arrived.frame.place.lonDeg, middle.frame.place.lonDeg), 'place to place: in its middle the place stands between the two (it glides with the sky and does not step)');
  check(end.same, `place to place: ${end.how}its end is the arrived address drawn alone`);
  // The watch on the event itself (D1592: "Keep ONE case that proves an event is held off by a move"): from a start off the bar line the move holds off the start the schedule gives
  // on bar 33; the page opened at the arrived address alone still fires it; and with the schedule held off on both the two ends are one picture.
  const watch = await endOfMove(page, WATCH_MOVE, PLACE_LENGTH_BARS, `place to place from bar ${PLACE_WATCH_STARTED_AT_BARS}`);
  const inside = (event) => { const bar = Number(event.slice(event.lastIndexOf(' ') + 1)); return bar >= WATCH_MOVE.startedAtBars && bar < WATCH_MOVE.startedAtBars + PLACE_LENGTH_BARS; };
  check(watch.heldOff.length > 0 && watch.heldOff.every(inside), `place to place from bar ${PLACE_WATCH_STARTED_AT_BARS}: the event the move holds off still fires on the arrived address opened alone (${watch.heldOff.join('; ') || 'none'}), from a bar inside the move`);
  check(watch.same && watch.how !== '', `place to place from bar ${PLACE_WATCH_STARTED_AT_BARS}: ${watch.how}its end is the arrived address drawn alone`);
  await startOfMove(page, check, MOVE, 'place to place');
}

/** The camera's heading in a move goes the short way round (9.3: no turn the two ends do not ask is drawn). */
const TURN_MOVE = { from: '/now?kind=rainbow&size=desktop', to: '/now?kind=thunderstorm&size=desktop', startedAtBars: PLACE_STARTED_AT_BARS, lengthBeats: null, beatsToNextCue: 4, what: 'address' };
const TURN_SHARES = [0, 0.25, 0.5, 0.75, 1];
const WHOLE_TURN_DEG = 360;
/** How near two headings may be and still be one, in degrees. */
const SAME_HEADING_DEG = 1e-6;
export async function shortWayRound(page, check) {
  const headings = [];
  for (const share of TURN_SHARES) {
    headings.push(await page.evaluate(async ([m, t]) => {
      await window.drawn.setMove(m, null, t);
      return window.drawn.readout('frame', 0).camera.headingDeg;
    }, [TURN_MOVE, TURN_MOVE.startedAtBars + share * PLACE_LENGTH_BARS]));
  }
  const away = (a, b) => Math.min(Math.abs(a - b), WHOLE_TURN_DEG - Math.abs(a - b));
  const first = headings[0];
  const last = headings[headings.length - 1];
  const short = away(first, last);
  console.log(`     the short way round: the camera's heading at shares ${TURN_SHARES.join(', ')} of rainbow to thunderstorm: ${headings.map((one) => one.toFixed(2)).join(', ')} degrees; the two ends are ${short.toFixed(2)} degrees apart`);
  check(short > 0, 'the short way round: the two kinds are seen from two headings');
  check(headings.every((one) => Math.abs(away(one, first) + away(one, last) - short) < SAME_HEADING_DEG), `the short way round: every heading of the move lies in the ${short.toFixed(0)} degrees between its two ends`);
  check(headings.every((one, i) => i === 0 || away(one, first) >= away(headings[i - 1], first)), 'the short way round: the heading only ever goes on toward the arrived one');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  /**
   * The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). 8, not the 6 it was (the lead's
   * D1614 A.3, Dec 14, 2026): the watch case (`PLACE_WATCH_STARTED_AT_BARS`) adds one more move to the run. MEASURED Dec 14, 2026,
   * each file alone in the lock on the build of keeper/joined 0a53ae01d: the file as it stood on main 304ddf4d4 ended in 359 s
   * (every line ok; under its limit of 6 the same file was cut at 360 s in its close, every line ok); this file ended in 379 s
   * (every line ok; under 6 it was cut at 360 s with the short way round unread). Between 5.5 and 8 minutes, so 8.
   */
  const LIMIT_MINUTES = 8;
  const { failures, check } = steps(LIMIT_MINUTES);
  const config = readJson('config/showcase.json');
  await withApp(async ({ browser, origin }) => {
    const app = await openCapture(browser, origin, formatFor(config, 'desktop'));
    await placeToPlace(app.page, check);
    await shortWayRound(app.page, check);
    check(app.errors.length === 0, `no page errors (${app.errors.length})`);
  });
  console.log(failures.length === 0 ? 'motion place: pass' : `motion place: ${failures.length} FAIL`);
  process.exit(failures.length === 0 ? 0 : 1);
}
