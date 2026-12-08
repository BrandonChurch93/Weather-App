// The DRAWN hero's box against the picture's: one still of ours and the approved picture of the same screen, both read by
// the framing finder (./framing-count.mjs), the four sides side by side. Pure but for nothing: pictures in, words out.
import { countPixels, setOf } from './framing-count.mjs';

const SIDES = ['x0', 'x1', 'y0', 'y1'];
const mean = (value) => (Array.isArray(value) ? value.reduce((a, b) => a + b, 0) / value.length : value);
const round = (n) => Math.round(n * 10) / 10;
const signed = (n) => (n > 0 ? `+${n}` : `${n}`);

/** The config's horizon and hero's box of a screen on a layout: `{ horizonY, box }`, as tools/framing.mjs holds them. */
export function heldOf(config, screen, layout) {
  const held = screen.key === 'now' ? config.camera.now[layout] : config.camera.screens[screen.key][layout];
  return { horizonY: held.horizonY === null || held.horizonY === undefined ? null : mean(held.horizonY), box: held.box ?? null };
}

/** The framing tolerance of a box, in px: the config's least, or its share of the box's width. */
export const toleranceOf = (config, box) => Math.max(config.framing.boxPx, config.framing.boxShare * (box.x1 - box.x0));

/** The finder over one picture `{ width, height, data }` at the frame's size: `{ box, how, labelsLeftOut }`, or null where it finds no hero at the config's box. */
export function boxOf(picture, held, config) {
  const counted = countPixels({ data: picture.data, width: picture.width, height: picture.height, seed: held.horizonY, box: held.box, set: setOf(config.framing.horizonPx) });
  if (!counted.box) return null;
  return {
    box: Object.fromEntries(SIDES.map((side) => [side, counted.box[side].at])),
    how: Object.fromEntries(SIDES.map((side) => [side, counted.box[side].why])),
    labelsLeftOut: counted.labels.length,
  };
}

/** Drawn against picture: `{ minus, firm, size }`: each side drawn minus the picture's, whether both hold it firm, and the two boxes' sizes. Null where either is. */
export function against(drawn, picture) {
  if (!drawn || !picture) return null;
  const size = (one) => ({ wide: round(one.box.x1 - one.box.x0), high: round(one.box.y1 - one.box.y0) });
  return {
    minus: Object.fromEntries(SIDES.map((side) => [side, round(drawn.box[side] - picture.box[side])])),
    firm: Object.fromEntries(SIDES.map((side) => [side, drawn.how[side] === 'firm' && picture.how[side] === 'firm'])),
    size: { drawn: size(drawn), picture: size(picture) },
  };
}

/** The one line of a still against its picture. */
export function line({ screen, layout, drawn, picture, held, tolerancePx, mark }) {
  const one = (found) => (found ? `${SIDES.map((side) => `${side} ${found.box[side]}${found.how[side] === 'firm' ? '' : ' (weak)'}`).join(', ')}; ${round(found.box.x1 - found.box.x0)} wide, ${round(found.box.y1 - found.box.y0)} high` : 'no hero found at the config\'s box');
  const both = against(drawn, picture);
  const minus = both ? SIDES.map((side) => `${side} ${signed(both.minus[side])}${both.firm[side] ? '' : ' (weak on one)'}`).join(', ') : 'not measured';
  const box = held.box ? `${held.box.x0}..${held.box.x1} x ${held.box.y0}..${held.box.y1}, tolerance ${round(tolerancePx)}` : 'no box';
  return `${layout} ${String(screen.n).padStart(2, '0')} ${screen.label}: DRAWN ${one(drawn)} | PICTURE ${one(picture)} | DRAWN MINUS PICTURE ${minus} | config ${box} | the still: ${mark}`;
}
