// The frosted stage round the pane that changes size (kit/spec/MOTION.md, 10, The pane that changes size): "The
// frosted stage shows a soft blurred echo of the app's colours, moving as the app moves. A line of light runs round
// the pane's edge once per loop. Slow drifts of light across the frost." First forms, Dec 12, 2026: the stage was one
// still dark picture with a still line round the pane. Each is a function of the frame's bars and of the app's own
// picture of that frame; nothing is kept between frames.
import { FILM_PAGE, LOOK, STAGE } from './settings';

const px = (n: number) => `${Math.round(n * 1000) / 1000}px`;
/** The share of a loop of `per` bars that `bars` has run, 0 to 1. */
const turnOf = (bars: number, per: number) => (((bars / per) % 1) + 1) % 1;

/** The size of the small picture the echo is made of: `STAGE.echo.width` px wide, in the film frame's shape. */
export function echoSize(): { width: number; height: number } {
  const width = STAGE.echo.width;
  return { width, height: Math.max(1, Math.round((width * FILM_PAGE.height) / FILM_PAGE.width)) };
}

/**
 * The echo's style: the small picture laid over the whole frame and past it by twice the blur (so the blur's own
 * fall to nothing lies outside the frame), blurred, dimmed and shown at `share` of its strength (1 on the stage; the
 * frost's own share where the frost comes over the street).
 */
export function echoCss(share: number): string {
  const { blur, strength, light, saturate } = STAGE.echo;
  const past = 2 * blur;
  const shown = Math.max(0, Math.min(1, strength * share));
  return `position:absolute;left:${px(-past)};top:${px(-past)};width:${px(FILM_PAGE.width + 2 * past)};height:${px(FILM_PAGE.height + 2 * past)};filter:blur(${px(blur)}) saturate(${saturate}) brightness(${light});opacity:${shown.toFixed(4)};`;
}

/**
 * The drift: one wide soft band of light crossing the frost from left to right once in `STAGE.drift.bars` bars, off
 * the frame at both ends of its way, so the loop has no jump.
 */
export function driftCss(bars: number): string {
  const { colour, strength, width, bars: per } = STAGE.drift;
  const at = (-width + turnOf(bars, per) * (1 + 2 * width)) * 100;
  const stop = (alpha: number, percent: number) => `rgba(${colour},${alpha}) ${percent.toFixed(3)}%`;
  return `background:linear-gradient(100deg,${stop(0, at - width * 100)},${stop(strength, at)},${stop(0, at + width * 100)});`;
}

/**
 * The line of light on the pane's edge: a ring as wide as `STAGE.line.width` round the pane, its corner the pane's,
 * and on it one run of light, `STAGE.line.share` of the way round, that goes round once in `STAGE.line.bars` bars.
 */
export function lineCss(corner: number, bars: number, shown = 1): string {
  const { colour, share, width, bars: per } = STAGE.line;
  const strength = Math.round(STAGE.line.strength * Math.max(0, Math.min(1, shown)) * 10000) / 10000;
  const from = 360 * turnOf(bars, per);
  const half = (360 * share) / 2;
  const run = `conic-gradient(from ${from.toFixed(3)}deg at 50% 50%,rgba(${colour},${strength}) 0deg,rgba(${colour},0) ${half}deg,rgba(${colour},0) ${360 - half}deg,rgba(${colour},${strength}) 360deg)`;
  const ring = 'linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0)';
  return `border-radius:${px(corner)};padding:${px(width)};background:${run};-webkit-mask:${ring};-webkit-mask-composite:xor;mask:${ring};mask-composite:exclude;`;
}

/**
 * LOOK SWITCH (D2092, 4 b; LAB, look-only): the line of light and the still line of the edge on the pane's four sides
 * apart, each at its own share (`sides`: head, right, foot, left; 0 to 1), the pane's corner square. A side at 0 is
 * not drawn: the line stands on the pane's edge only where that edge is inside the frame, never on the frame's own
 * first or last row or column. The run of light is `lineCss`'s own, shown through four bands in place of its ring.
 */
export function sideLinesCss(bars: number, shown: number, sides: readonly [number, number, number, number]): { line: string; edge: string } {
  const { colour, share, width, bars: per } = STAGE.line;
  const strength = Math.round(STAGE.line.strength * Math.max(0, Math.min(1, shown)) * 10000) / 10000;
  const from = 360 * turnOf(bars, per);
  const half = (360 * share) / 2;
  const run = `conic-gradient(from ${from.toFixed(3)}deg at 50% 50%,rgba(${colour},${strength}) 0deg,rgba(${colour},0) ${half}deg,rgba(${colour},0) ${360 - half}deg,rgba(${colour},${strength}) 360deg)`;
  const [head, right, foot, left] = sides.map((one) => Math.round(Math.max(0, Math.min(1, one)) * 10000) / 10000) as [number, number, number, number];
  // The two sides run the pane's whole height; the head and the foot lie between them, so no corner is drawn twice.
  const bands = (wide: number, ink: (one: number) => string): string => [
    `linear-gradient(${ink(left)} 0 0) 0 0/${px(wide)} 100% no-repeat`,
    `linear-gradient(${ink(right)} 0 0) 100% 0/${px(wide)} 100% no-repeat`,
    `linear-gradient(${ink(head)} 0 0) ${px(wide)} 0/calc(100% - ${px(2 * wide)}) ${px(wide)} no-repeat`,
    `linear-gradient(${ink(foot)} 0 0) ${px(wide)} 100%/calc(100% - ${px(2 * wide)}) ${px(wide)} no-repeat`,
  ].join(',');
  const mask = bands(width, (one) => `rgba(0,0,0,${one})`);
  return { line: `background:${run};-webkit-mask:${mask};mask:${mask};pointer-events:none;`, edge: `background:${bands(1, (one) => edgeCss(one))};pointer-events:none;` };
}

/** The still line on the pane's edge (`STAGE.edge`) at `shown` of its strength: the colour with its alpha times `shown`. */
export function edgeCss(shown = 1): string {
  if (shown >= 1) return STAGE.edge;
  return STAGE.edge.replace(/,\s*([\d.]+)\)$/, (_, alpha: string) => `,${(Number(alpha) * Math.max(0, shown)).toFixed(4)})`);
}

/**
 * The pane's soft edge on the stage (`STAGE.feather`), as a mask of the app's box. `pane` is the pane on the film
 * frame in film px; `perPx` is how many film px one CSS px of the box is; `ownFall` is the fall at the frame's top
 * and foot where a shot asks for its own. Null: no feather is asked for.
 */
export function featherCss(pane: { x: number; y: number; width: number; height: number }, perPx: number, ownFall?: number): string | null {
  // LOOK SWITCH (LAB, look-only): `sidePage` is the fall in the page's own px (it grows with the page), else the stage's film px.
  const side = LOOK.sidePage ? LOOK.sidePage * perPx : STAGE.feather.side;
  const end = STAGE.feather.end;
  if (side <= 0 && end <= 0) return null;
  const within = (n: number, most: number) => Math.max(0, Math.min(most, n));
  const left = within(pane.x, side) / perPx;
  const right = within(FILM_PAGE.width - (pane.x + pane.width), side) / perPx;
  // The frame's top and foot in the box's own px, and how far the pane stands past them.
  // (A pane that ends inside the frame falls from its own top and foot, by the rule of the sides.)
  const top = Math.max(0, -pane.y) / perPx;
  const foot = Math.min(pane.height, FILM_PAGE.height - pane.y) / perPx;
  // A shot's own fall is taken as it is given (the shot knows where its pane stands).
  const over = (ownFall ?? within(Math.abs(pane.y), end)) / perPx;
  const under = (ownFall ?? within(Math.abs(pane.y + pane.height - FILM_PAGE.height), end)) / perPx;
  const wide = pane.width / perPx;
  // A fall with no corner in it: five stops of the smooth step.
  const fall = [0, 0.1563, 0.5, 0.8438, 1];
  const up = (from: number, length: number) => fall.map((alpha, i) => `rgba(0,0,0,${alpha}) ${px(from + (length * i) / 4)}`).join(',');
  const down = (to: number, length: number) => [...fall].reverse().map((alpha, i) => `rgba(0,0,0,${alpha}) ${px(to - length + (length * i) / 4)}`).join(',');
  const across = `linear-gradient(to right,${left > 0 ? up(0, left) : '#000 0px'},${right > 0 ? down(wide, right) : `#000 ${px(wide)}`})`;
  const along = `linear-gradient(to bottom,${over > 0 ? up(top, over) : '#000 0px'},${under > 0 ? down(foot, under) : '#000 100%'})`;
  return `${across},${along}`;
}
