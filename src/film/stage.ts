// The frosted stage round the pane that changes size (kit/spec/MOTION.md, 10, The pane that changes size): "The
// frosted stage shows a soft blurred echo of the app's colours, moving as the app moves. A line of light runs round
// the pane's edge once per loop. Slow drifts of light across the frost." First forms, Dec 12, 2026: the stage was one
// still dark picture with a still line round the pane. Each is a function of the frame's bars and of the app's own
// picture of that frame; nothing is kept between frames.
import { FILM_PAGE, STAGE } from './settings';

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

/** The still line on the pane's edge (`STAGE.edge`) at `shown` of its strength: the colour with its alpha times `shown`. */
export function edgeCss(shown = 1): string {
  if (shown >= 1) return STAGE.edge;
  return STAGE.edge.replace(/,\s*([\d.]+)\)$/, (_, alpha: string) => `,${(Number(alpha) * Math.max(0, shown)).toFixed(4)})`);
}
