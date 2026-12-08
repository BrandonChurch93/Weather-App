// node tests/motion-face.mjs [--any]
// The interface's face on the frame (`RuntimeOptions.face`, src/capture/drawn.ts; kit/03-METHOD.md 15; D120, D126, D135):
// every frame handed to the world carries the interface's panels and icon boxes, at rest and in a move. On the built
// app in capture, read by `readout('face')`, which answers what the frame drawn last was handed.
// Desktop `/`, frame 600: the six hour icons and the four reading glyphs stand in the frame, on the rectangles the
// page's own answer gives; the frame is the same drawn twice and after another frame; in a move the face is the
// leaving address's until half of it, then the arriving one's.
// `--any`: a face of any content passes the first step (for a page that hands a face before the screens' icons exist).
import { openCapture, formatFor, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { steps } from './motion-steps.mjs';

/**
 * The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). It is a wait, not a pass
 * limit of a check: 600 s by the lead's ruling of Dec 7, 2026, 3:57 PM MT, after the script used 324 s of 360 s on the
 * build machine (tree c035bead). No check's pass limit is touched.
 */
const LIMIT_MINUTES = 10;
const { failures, check, lap } = steps(LIMIT_MINUTES);
const any = process.argv.includes('--any');
const config = readJson('config/showcase.json');
const format = formatFor(config, 'desktop');
/** The frame the lead's test names, and one before it for the order proof. */
const FRAME = 600;
const FRAME_BEFORE = 300;
/** The ids the screens give Now's icons on Desktop (src/ui/screens/icons.ts): six hours, four readings. */
const HOUR_ICON = /^hour:\d+:icon$/;
const READING_GLYPH = /^reading:[a-z]+:glyph$/;
const HOUR_ICONS = 6;
const READING_GLYPHS = 4;
/** The move looked at: Now to the Map, in steps of a sixteenth of a bar, no more than this many bars. */
const FROM = '/';
const TO = '/map';
const STARTS_AT_BARS = 8;
const STEP_BARS = 1 / 16;
const MOST_BARS = 8;
/** The share of a move at which the face turns (src/capture/settings.ts, FACE_TURNS_AT_SHARE; D120). */
const TURNS_AT = 0.5;

const ids = (face) => [...face.panels.map((one) => `panel ${one.id}`), ...face.icons.map((one) => `icon ${one.id}`)];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

await withApp(async ({ browser, origin }) => {
  const fresh = async (frames) => {
    const app = await openCapture(browser, origin, format);
    const out = [];
    for (const n of frames) {
      out.push(await app.page.evaluate(async (frame) => {
        await window.drawn.frame(frame);
        return { hash: await window.drawn.pixelHash(), face: window.drawn.readout('face'), own: window.drawn.interfacePanels ? window.drawn.interfacePanels() : null, format: window.drawn.info().format };
      }, n));
    }
    return { app, out };
  };
  const first = await fresh([FRAME]);
  const { face, own, hash } = first.out[0];
  check(face !== null, `Desktop ${FROM}, frame ${FRAME}: the page hands a face and the frame carries it`);
  if (face === null) {
    await first.app.close();
    return;
  }
  const wide = format.viewport.width;
  const high = format.viewport.height;
  const inside = (rect) => [rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) && rect.width > 0 && rect.height > 0 && rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= wide && rect.y + rect.height <= high;
  const hours = face.icons.filter((one) => HOUR_ICON.test(one.id));
  const glyphs = face.icons.filter((one) => READING_GLYPH.test(one.id));
  check(any || (hours.length === HOUR_ICONS && glyphs.length === READING_GLYPHS), `the frame carries ${hours.length} hour icons and ${glyphs.length} reading glyphs (${face.panels.length} panels, ${face.icons.length} icons in all)`);
  check([...face.panels, ...face.icons].every((one) => inside(one.rect)), `every rectangle stands inside the ${wide} x ${high} frame`);
  if (own) {
    const byId = new Map([...own.panels, ...own.icons].map((one) => [one.id, one.rect]));
    const held = [...face.panels, ...face.icons].filter((one) => byId.has(one.id));
    check(held.length > 0 && held.every((one) => same(one.rect, byId.get(one.id))), `${held.length} of the face's ${face.panels.length + face.icons.length} boxes are named by the page's own answer and stand on its rectangles`);
  }
  await first.app.close();
  lap('the face at rest');

  // `twice-same` and `any-frame` with the face on the frame.
  const second = await fresh([FRAME]);
  await second.app.close();
  check(second.out[0].hash === hash && same(second.out[0].face, face), `twice-same: frame ${FRAME} on a second fresh page, ${second.out[0].hash} and ${hash}, the face the same`);
  const after = await fresh([FRAME_BEFORE, FRAME]);
  check(after.out[1].hash === hash && same(after.out[1].face, face), `any-frame: frame ${FRAME} after frame ${FRAME_BEFORE} against fresh, ${after.out[1].hash} and ${hash}, the face the same`);
  check(after.out[0].hash !== hash, `frame ${FRAME_BEFORE} is another picture`);
  lap('the two proofs of the frame');

  // In a move: the leaving address's face until half of it, then the arriving one's.
  const moved = await after.app.page.evaluate(async ([from, to, t, step, most]) => {
    const rest = {};
    for (const address of [from, to]) {
      await window.drawn.setAddress(address, null, t);
      rest[address] = window.drawn.readout('face');
    }
    const seen = [];
    for (let bars = t; bars <= t + most; bars += step) {
      await window.drawn.setMove({ from, to, startedAtBars: t }, null, bars);
      const move = window.drawn.info().move;
      if (!move) break;
      seen.push({ bars, share: move.share, name: move.name, face: window.drawn.readout('face') });
    }
    return { rest, seen };
  }, [FROM, TO, STARTS_AT_BARS, STEP_BARS, MOST_BARS]);
  const leaving = ids(moved.rest[FROM]);
  const arriving = ids(moved.rest[TO]);
  check(!same(leaving, arriving), `the two addresses have two faces (${leaving.length} boxes at ${FROM}, ${arriving.length} at ${TO})`);
  const early = moved.seen.filter((one) => one.share < TURNS_AT);
  const late = moved.seen.filter((one) => one.share >= TURNS_AT);
  check(early.length > 0 && early.every((one) => same(ids(one.face), leaving)), `${early.length} frames of ${moved.seen[0]?.name} under share ${TURNS_AT}: the face is the leaving address's`);
  check(late.length > 0 && late.every((one) => same(ids(one.face), arriving)), `${late.length} frames from share ${TURNS_AT} on: the face is the arriving address's`);
  check(after.app.errors.length === 0 && first.app.errors.length === 0, `no page error (${[...first.app.errors, ...after.app.errors].join('; ')})`);
  await after.app.close();
  lap('the face in a move');
});
console.log(failures.length === 0 ? 'motion-face: pass' : `motion-face: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
