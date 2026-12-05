// node tests/motion-place.mjs
// Place to place on the built app in capture (kit/spec/MOTION.md, 9.2 M11 and 9.3; the floor round R4's fault 4): the place
// the frame hands the world is the place of the instant. On the move's first frame it is the left place's own, so the
// sun and the light do not step and the start of the move is the left address drawn alone; at its end it is the arrived
// place's; between, it glides with the sky. And the camera's heading in a move goes the short way round.
// Called by tests/motion-move.mjs; run alone it takes about 3 minutes.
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
  const last = await at(null, MOVE.startedAtBars + PLACE_LENGTH_BARS);
  const arrived = await at(MOVE.to, MOVE.startedAtBars + PLACE_LENGTH_BARS);
  const told = (one) => `${one.frame.place.id} ${one.frame.place.latDeg.toFixed(4)}, ${one.frame.place.lonDeg.toFixed(4)}`;
  console.log(`     place to place: the place handed to the world: alone ${told(left)}; the move's first frame ${told(first)}; its middle ${told(middle)}; its end ${told(last)}; arrived alone ${told(arrived)}`);
  check(left.frame.place.latDeg !== arrived.frame.place.latDeg && left.frame.place.lonDeg !== arrived.frame.place.lonDeg, 'place to place: the two places stand at two places on the earth');
  check(JSON.stringify(first.frame.place) === JSON.stringify(left.frame.place), "place to place: on the move's first frame the place handed to the world is the left place's own");
  check(JSON.stringify(last.frame.place) === JSON.stringify(arrived.frame.place), "place to place: at its end the place handed is the arrived place's own");
  const between = (a, b, x) => (x - a) * (x - b) < 0;
  check(between(left.frame.place.latDeg, arrived.frame.place.latDeg, middle.frame.place.latDeg) && between(left.frame.place.lonDeg, arrived.frame.place.lonDeg, middle.frame.place.lonDeg), 'place to place: in its middle the place stands between the two (it glides with the sky and does not step)');
  check(last.hash === arrived.hash, 'place to place: its end is the arrived address drawn alone');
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
  /** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
  const LIMIT_MINUTES = 6;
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
