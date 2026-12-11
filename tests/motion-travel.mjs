// node tests/motion-travel.mjs
// What travels from the old screen to the new, on the built app in capture (kit/spec/MOTION.md, 9.4; the floor round
// R4's faults 25 and 26): no frame of a move between two screens holds an empty stage. Now to This week: the seven icons
// of the platforms row rise whole, their pillars rise out of the sea beneath them, the plates sink under the water.
// Read from the objects the frame hands the world (`readout('objects')`) and from the renderer's pixels (`pixelHash`).
// Now to an instrument: the reading's glyph is carried to the instrument's middle and clouds into it (the lead's ruling
// D256 i 3). Places to Now and back: the chosen place's weather is handed on every frame read, as one object that ends as
// Now's sculpture, and the chosen dome's glass lifts and clears. Called by tests/motion-move.mjs; run alone it took about 6 minutes
// when it was written and over 9 on the build of Dec 10, 2026 (cut at 540 s with 37 lines ok and none failed).
// Run alone, its limit is a guard against a hang and no expectation of a picture (the lead's rulings of 8:11 and 9:20 PM MT,
// Dec 10, 2026): it is a draw's, set anew at each of the page's calls, every one of which holds one draw
// (tools/lib/step-guard.mjs), with one for the browser's opening and its closing. The run prints the limits it used in
// its count line. Exit 0: every line ok; 1: a line failed; 3: a hang.
import { pathToFileURL } from 'node:url';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { stepGuard } from '../tools/lib/step-guard.mjs';
import { startOfMove } from './motion-start.mjs';

/** Screen to screen is 4 beats, 1 bar (kit/spec/MOTION.md, 9.3). */
const SCREEN_LENGTH_BARS = 1;
/** The bar the move starts on, off zero and on a bar line. */
const STARTED_AT_BARS = 33;
/** The shares of the move that are read: its two ends and three between. */
const SHARES = [0, 0.25, 0.5, 0.75, 1];
const BETWEEN = [1, 2, 3];
/** The days of the platforms row and of This week (kit/spec/SCREENS.md, Now and This week). */
const DAYS = 7;
/** The sea is the stage's y 0. */
const SEA_Y = 0;
/** How near two places may be and still be one, in metres. */
const SAME_PLACE_M = 1e-9;

const moveOf = (from, to) => ({ from, to, startedAtBars: STARTED_AT_BARS, lengthBeats: null, beatsToNextCue: 4, what: 'address' });
const numbered = (objects, pattern) => {
  const found = new Map();
  for (const one of objects) {
    const number = pattern.exec(one.id)?.[1];
    if (number !== undefined) found.set(Number(number), one);
  }
  return found;
};
// An object that is not there has no top and no foot (NaN): every check that reads one then fails, and none throws.
const topOf = (one) => (one ? one.at.position[1] + (one.box[1] * one.at.scale[1]) / 2 : NaN);
const footOf = (one) => (one ? one.at.position[1] - (one.box[1] * one.at.scale[1]) / 2 : NaN);

/** Draws `move` at each of SHARES and at its end drawn alone; gives the objects handed and the pixels' hash of each. */
async function drawnAt(page, move) {
  const frames = [];
  for (const share of SHARES) {
    frames.push(await page.evaluate(async ([m, t]) => {
      await window.drawn.setMove(m, null, t);
      return { hash: await window.drawn.pixelHash(), objects: window.drawn.readout('objects', 0) };
    }, [move, move.startedAtBars + share * SCREEN_LENGTH_BARS]));
  }
  const arrived = await page.evaluate(async ([m, t]) => {
    await window.drawn.setAddress(m.to, null, t);
    return { hash: await window.drawn.pixelHash(), objects: window.drawn.readout('objects', 0) };
  }, [move, move.startedAtBars + SCREEN_LENGTH_BARS]);
  return { frames, arrived };
}

/**
 * One way between Now and This week. `sinks` and `rises` are the patterns of what goes under the sea and what comes
 * out of it (the plates and the pillars, or the other way round going back).
 */
async function weekWay(page, check, label, move, sinks, rises, beneath) {
  const ICON = /^(?:now\.plate|week\.pillar)\.(\d+)\.icon$/;
  const { frames, arrived } = await drawnAt(page, move);
  const icons = frames.map((frame) => numbered(frame.objects, ICON));
  const rising = frames.map((frame) => numbered(frame.objects, rises));
  const sinking = frames.map((frame) => numbered(frame.objects, sinks));
  const days = Array.from({ length: DAYS }, (_, i) => i);
  console.log(`     ${label}: at shares ${SHARES.join(', ')}: icons ${icons.map((one) => one.size).join(', ')}; rising ${rising.map((one) => one.size).join(', ')}; sinking ${sinking.map((one) => one.size).join(', ')}; the middle icon stands at y ${icons.map((one) => one.get(3)?.at.position[1].toFixed(3) ?? 'none').join(', ')} m; the middle riser's top at ${rising.map((one) => (one.has(3) ? topOf(one.get(3)).toFixed(3) : 'none')).join(', ')} m`);
  check(icons.every((one) => one.size === DAYS && frames[icons.indexOf(one)].objects.filter((object) => ICON.test(object.id)).length === DAYS), `${label}: the seven icons stand in every frame read, once each`);
  check(icons.every((one) => [...one.values()].every((object) => object.arrival === null)), `${label}: no icon leaves or arrives by vapour: it is carried whole`);
  check(days.every((i) => BETWEEN.every((f) => {
    const [a, b, c] = [icons[0].get(i), icons[f].get(i), icons[SHARES.length - 1].get(i)].map((one) => one?.at.position);
    return a && b && c && [0, 1, 2].every((axis) => (b[axis] - a[axis]) * (b[axis] - c[axis]) <= 0);
  })), `${label}: between, every icon stands between its place on the old screen and its place on the new`);
  check(rising[0].size === 0 && sinking[0].size === DAYS, `${label}: on the first frame the old screen's seven stand and nothing of the new has risen`);
  check(BETWEEN.every((f) => rising[f].size === DAYS && [...rising[f].values()].every((object) => object.arrival === null)), `${label}: between, the seven that rise are there as rigid wholes, with no vapour`);
  check(days.every((i) => BETWEEN.every((f) => topOf(rising[f].get(i)) > (rising[f - 1].has(i) ? topOf(rising[f - 1].get(i)) : SEA_Y - 1) && topOf(rising[f].get(i)) < topOf(rising[SHARES.length - 1].get(i)))), `${label}: each one's top only goes up, out of the sea`);
  check(days.every((i) => BETWEEN.every((f) => {
    const [rise, icon] = [rising[f].get(i), icons[f].get(i)];
    // A pillar stands under its icon all the way (line 1143); a plate comes up at its own place and its icon comes down to it (line 1151: the same, backwards).
    if (!rise || !icon) return false;
    const under = !beneath || (Math.abs(rise.at.position[0] - icon.at.position[0]) < SAME_PLACE_M && Math.abs(rise.at.position[2] - icon.at.position[2]) < SAME_PLACE_M);
    return under && topOf(rise) <= footOf(icon);
  })), `${label}: ${beneath ? 'each one rises beneath its icon and never stands through it' : 'each one rises at its own place and never stands through its icon'}`);
  check(days.every((i) => BETWEEN.every((f) => !sinking[f].has(i) || (sinking[f].get(i).arrival === null && topOf(sinking[f].get(i)) < topOf(sinking[f - 1].get(i))))) && sinking[SHARES.length - 1].size === 0, `${label}: what sinks goes down whole and is gone at the end`);
  check(frames[SHARES.length - 1].hash === arrived.hash, `${label}: its end is the arrived address drawn alone`);
  check(new Set(frames.map((one) => one.hash)).size === SHARES.length, `${label}: its five instants are five pictures`);
  await startOfMove(page, check, move, label);
}

/** Now to This week and back (9.4, "Going back: the same move run the other way"). */
export async function nowAndWeek(page, check) {
  await weekWay(page, check, 'Now to This week', moveOf('/now?size=desktop', '/week?size=desktop'), /^now\.plate\.(\d+)$/, /^week\.pillar\.(\d+)$/, true);
  await weekWay(page, check, 'This week to Now', moveOf('/week?size=desktop', '/now?size=desktop'), /^week\.pillar\.(\d+)$/, /^now\.plate\.(\d+)$/, false);
}

/** The instruments Now's readings open, with the glyph each reading carries (kit/spec/MOTION.md, 9.4). */
const INSTRUMENTS = { wind: 'wind', humidity: 'drop', pressure: 'gauge', sun: 'sunset' };
/** How near the glyph's middle is to the instrument's on the frame, CSS px, to be at it. */
const AT_THE_MIDDLE_PX = 0.5;
const middleOf = (rect) => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Now to an instrument (9.4; the lead's ruling D256 i 3): the reading's glyph is carried whole to the instrument's middle
 * in beats 1 and 2 and clouds into the instrument in beats 3 and 4, so no frame of the move holds an empty stage.
 */
export async function nowToInstrument(page, check, instrument = 'wind') {
  const label = `Now to ${instrument}`;
  const id = `reading:${instrument}:glyph`;
  const move = moveOf('/now?size=desktop', `/${instrument}?size=desktop`);
  const read = (alone, bars) => page.evaluate(async ([m, t, address, own]) => {
    if (address) await window.drawn.setAddress(address, null, t);
    else await window.drawn.setMove(m, null, t);
    const hash = await window.drawn.pixelHash();
    const objects = window.drawn.readout('objects', 0).filter((one) => one.id.startsWith(own));
    return { hash, icons: window.drawn.readout('face', 0)?.icons ?? [], objects };
  }, [move, bars, alone, `${instrument}.`]);
  const home = await read(move.from, move.startedAtBars);
  const frames = [];
  for (const share of SHARES) frames.push(await read(null, move.startedAtBars + share * SCREEN_LENGTH_BARS));
  const arrived = await read(move.to, move.startedAtBars + SCREEN_LENGTH_BARS);
  const glyphs = frames.map((frame) => frame.icons.filter((one) => one.id === id));
  const own = home.icons.find((one) => one.id === id);
  check(own !== undefined && own.code === INSTRUMENTS[instrument] && own.phase === 1, `${label}: Now's face holds the reading's glyph (${id}, code ${own?.code})`);
  if (!own) return;
  const told = (one) => (one ? `${middleOf(one.rect).x.toFixed(1)}, ${middleOf(one.rect).y.toFixed(1)} px, phase ${one.phase.toFixed(3)}` : 'none');
  console.log(`     ${label}: the glyph at shares ${SHARES.join(', ')}: ${glyphs.map((one) => told(one[0])).join('; ')}; the instrument's own objects handed: ${frames.map((one) => one.objects.length).join(', ')}`);
  check(JSON.stringify(frames[0].icons) === JSON.stringify(home.icons), `${label}: on the move's first frame the icons are Now's own, icon for icon`);
  check(BETWEEN.every((f) => glyphs[f].length === 1 && glyphs[f][0].phase > 0), `${label}: between, the glyph is among the frame's icons once, and something of it stands`);
  check(glyphs[1][0].phase === 1 && glyphs[2][0].phase === 1, `${label}: it is whole on its way and when it reaches the middle (shares 0.25 and 0.5)`);
  check(glyphs[3][0].phase < 1 && frames[3].objects.length > 0 && frames[3].objects.every((one) => one.arrival?.way === 'form'), `${label}: at 0.75 it is clouding and the instrument is forming round it`);
  const [start, quarter, half, late] = [own, glyphs[1][0], glyphs[2][0], glyphs[3][0]].map((one) => middleOf(one.rect));
  // The middle is the instrument's own, seen through each frame's camera, and the camera is on its way too: on the frame the
  // glyph's way is no straight line (the line is proved in stage space, tests/motion-glyph.test.ts). Here: it has left, it is not there yet.
  check(apart(start, quarter) > 1 && apart(quarter, half) > 1 && apart(start, quarter) < apart(start, half), `${label}: at 0.25 it has left its place on Now and has not reached the middle (${apart(start, quarter).toFixed(1)} px gone, ${apart(quarter, half).toFixed(1)} px to go)`);
  check([quarter, half, late].every((one, i) => [glyphs[1][0], glyphs[2][0], glyphs[3][0]][i].rect.width === own.rect.width && [glyphs[1][0], glyphs[2][0], glyphs[3][0]][i].rect.height === own.rect.height), `${label}: it keeps its size`);
  check(glyphs[SHARES.length - 1].length === 0 && JSON.stringify(frames[SHARES.length - 1].icons) === JSON.stringify(arrived.icons), `${label}: at the end no glyph of the move stands: the icons are the instrument's own`);
  check(frames[SHARES.length - 1].hash === arrived.hash, `${label}: its end is the arrived address drawn alone`);
  check(new Set(frames.map((one) => one.hash)).size === SHARES.length, `${label}: its five instants are five pictures`);
  await startOfMove(page, check, move, label);
}

/** The place chosen on Places: one the showcase's list of places holds. */
const CHOSEN_PLACE = 'seattle-wa';
/** The steps of the bar read between Places and Now: its two ends and seven between, the middle among them. */
const BAR_STEPS = 8;
const DOME = /^places\.dome\.(\d+)$/;
const SCULPTURE = 'now.sculpture';

/**
 * Places to Now and back (9.4: "The chosen dome's glass lifts off its plate and clears away while the camera goes from the
 * rest values of Places to those of Now ... The weather that was inside it is the showcase."; "Going back: the same move
 * run the other way"): on every frame read the chosen place's weather is handed once, the dome's own weather on the dome's
 * half of the way and Now's sculpture on the other, and the dome's glass is there lifting and clearing, never clouded.
 */
export async function placesAndNow(page, check) {
  const places = `/places?place=${CHOSEN_PLACE}&size=desktop`;
  const now = `/now?place=${CHOSEN_PLACE}&size=desktop`;
  const rest = await page.evaluate(async ([address, t]) => {
    await window.drawn.setAddress(address, null, t);
    return window.drawn.readout('objects', 0);
  }, [places, STARTED_AT_BARS]);
  const dome = rest.find((one) => DOME.test(one.id) && one.values.place === CHOSEN_PLACE);
  check(dome !== undefined, `Places: one dome stands for the place chosen (${CHOSEN_PLACE}: ${dome?.id ?? `none; the domes are of ${rest.filter((one) => DOME.test(one.id)).map((one) => one.values.place).join(', ')}`})`);
  if (!dome) return;
  const weather = `${dome.id}.weather`;
  for (const [label, from, to, leaving] of [['Places to Now', places, now, true], ['Now to Places', now, places, false]]) {
    const move = moveOf(from, to);
    const frames = [];
    for (let i = 0; i <= BAR_STEPS; i += 1) {
      frames.push(await page.evaluate(async ([m, t]) => {
        await window.drawn.setMove(m, null, t);
        return { hash: await window.drawn.pixelHash(), objects: window.drawn.readout('objects', 0) };
      }, [move, move.startedAtBars + (i / BAR_STEPS) * SCREEN_LENGTH_BARS]));
    }
    const arrived = await page.evaluate(async ([m, t]) => {
      await window.drawn.setAddress(m.to, null, t);
      return { hash: await window.drawn.pixelHash(), objects: window.drawn.readout('objects', 0) };
    }, [move, move.startedAtBars + SCREEN_LENGTH_BARS]);
    const between = frames.slice(1, -1);
    const carried = frames.map((frame) => frame.objects.filter((one) => one.id === weather || one.id === SCULPTURE));
    const glass = frames.map((frame) => frame.objects.find((one) => one.id === dome.id));
    const own = frames.map((frame) => frame.objects.filter((one) => !one.id.startsWith('world.')).length);
    console.log(`     ${label}: at ${BAR_STEPS + 1} instants: the chosen place's weather is handed as ${carried.map((one) => one.map((object) => `${object.id === SCULPTURE ? 'sculpture' : 'dome weather'}${object.arrival ? ` glass ${object.arrival.glass.toFixed(2)}` : ''}`).join('+') || 'none').join('; ')}; the dome's glass at y ${glass.map((one) => (one ? `${one.at.position[1].toFixed(3)}${one.arrival ? ` opacity ${one.arrival.opacity.toFixed(2)}` : ''}` : 'none')).join('; ')}; objects of the two screens handed: ${own.join(', ')}`);
    check(carried.every((one) => one.length === 1), `${label}: the chosen place's weather is handed on every frame read, once`);
    check(carried.every((one) => one.length === 1 && (!one[0].arrival || one[0].arrival.opacity * Math.max(one[0].arrival.glass, one[0].arrival.vapour) > 0)), `${label}: and on every one something of it stands: its glass, or its own vapour`);
    const half = BAR_STEPS / 2;
    // At the half itself it bears the sculpture's name both ways: going back hands at share s what the way there hands at 1 - s.
    check(carried.every((one, i) => i === 0 || i === BAR_STEPS || (one[0]?.id === ((leaving ? i < half : i > half) ? weather : SCULPTURE))), `${label}: it bears the old screen's name to the half of its way and the new screen's from there`);
    const places3 = carried.map((one) => one[0]?.at.position);
    check(places3.every((one) => one !== undefined) && between.every((_, k) => [0, 1, 2].every((axis) => (places3[k + 1][axis] - places3[0][axis]) * (places3[k + 1][axis] - places3[BAR_STEPS][axis]) <= 0)) && Math.hypot(...places3[0].map((n, axis) => n - places3[BAR_STEPS][axis])) > 0.1, `${label}: between, it stands between its place on the old screen and its place on the new`);
    const up = glass.map((one) => (one ? one.at.position[1] - dome.at.position[1] : NaN));
    const seen = glass.map((one) => (one ? one.arrival?.opacity ?? 1 : NaN));
    check(between.every((_, k) => glass[k + 1] && glass[k + 1].arrival?.vapour === 0 && glass[k + 1].arrival?.glass === 1), `${label}: between, the chosen dome's glass is handed clear, never clouded over`);
    // The frames between, in the order from the glass on its plate to the glass gone: the way there as read, the way back backward.
    const lifting = between.map((_, k) => (leaving ? k + 1 : BAR_STEPS - 1 - k));
    check(lifting.every((f, k) => up[f] > (k === 0 ? 0 : up[lifting[k - 1]]) && seen[f] < (k === 0 ? 1 : seen[lifting[k - 1]])), `${label}: ${leaving ? 'it only rises off its plate and only clears' : 'it only comes down to its plate and only fills'}`);
    check(frames[BAR_STEPS].hash === arrived.hash, `${label}: its end is the arrived address drawn alone`);
    check(new Set(frames.map((one) => one.hash)).size === BAR_STEPS + 1, `${label}: its ${BAR_STEPS + 1} instants are ${BAR_STEPS + 1} pictures`);
    // The stills of the middle three instants, where a folder is named for them (TRAVEL_STILLS).
    if (process.env.TRAVEL_STILLS) {
      for (const i of [half - 2, half, half + 2]) {
        await page.evaluate(async ([m, t]) => { await window.drawn.setMove(m, null, t); }, [move, move.startedAtBars + (i / BAR_STEPS) * SCREEN_LENGTH_BARS]);
        await page.screenshot({ path: `${process.env.TRAVEL_STILLS}/${label.replaceAll(' ', '-').toLowerCase()}-${String(Math.round((i / BAR_STEPS) * 100)).padStart(3, '0')}.png` });
      }
    }
    await startOfMove(page, check, move, label);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  /** A single draw over this is a hang (tests/motion-again.mjs holds the same). */
  const DRAW_LIMIT_SECONDS = 90;
  /** The browser, the server and the page's first load, before any draw is asked; and their closing. */
  const OPEN_LIMIT_SECONDS = 180;
  // The lines are those of `steps` (tests/motion-steps.mjs), letter for letter, without its limit over the whole run.
  const began = process.hrtime.bigint();
  const failures = [];
  let checks = 0, calls = 0;
  const sinceS = () => (Number(process.hrtime.bigint() - began) / 1e9).toFixed(1);
  const check = (ok, text) => { checks += 1; if (!ok) failures.push(text); console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${sinceS()} s]`); };
  const guard = stepGuard({ seconds: DRAW_LIMIT_SECONDS, over: (line) => { console.log(`     [${sinceS()} s] ${line}`); process.exit(3); } });
  // The page as the three checks are handed it: each call of `evaluate` is one draw, and a step of the guard.
  const guarded = (page) => new Proxy(page, {
    get(target, name) {
      const value = Reflect.get(target, name);
      if (name === 'evaluate') return (...args) => { calls += 1; guard.step(`draw ${calls}, after ${checks} check lines`); return value.apply(target, args); };
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  const config = readJson('config/showcase.json');
  guard.step('the browser and the page open', OPEN_LIMIT_SECONDS);
  await withApp(async ({ browser, origin }) => {
    const opened = await openCapture(browser, origin, formatFor(config, 'desktop'));
    const app = { page: guarded(opened.page), errors: opened.errors };
    // `TRAVEL_ONLY=week`, `TRAVEL_ONLY=instrument` or `TRAVEL_ONLY=places` runs one of the three.
    const only = process.env.TRAVEL_ONLY ?? null;
    if (only === null || only === 'week') await nowAndWeek(app.page, check);
    if (only === null || only === 'instrument') await nowToInstrument(app.page, check);
    if (only === null || only === 'places') await placesAndNow(app.page, check);
    check(app.errors.length === 0, `no page errors (${app.errors.length})`);
    guard.step('the browser closes', OPEN_LIMIT_SECONDS);
  });
  guard.end();
  console.log(`motion-travel: ${checks} check lines, ${failures.length} failed, in ${sinceS()} s; ${guard.line()}`);
  console.log(failures.length === 0 ? 'motion travel: pass' : `motion travel: ${failures.length} FAIL`);
  process.exit(failures.length === 0 ? 0 : 1);
}
