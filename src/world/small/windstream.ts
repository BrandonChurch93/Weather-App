// THE WIND'S STREAMS OF LIGHT (settings: WIND_STREAM; kit/spec/MOTION.md 6.1). A first form, Dec 12, 2026, by the small things'
// builder: lights inside the stage's three glass streams (src/world/stage/streams.ts: its lines are read here, by import, and
// nothing of it is written), running each stream from tail to curl the way the wind blows, a whole number of passes a loop by
// the wind's speed. Pure: the stage's drawer of the figure (src/world/stage/index.ts) is handed the list for each draw.

import type { GlassInnerLight } from '../glass/dress';
import { STREAMS, streamLine } from '../stage/streams';
import { byNight, ownShareOf } from './ownlight';
import { WIND_STREAM } from './settings';

type Point = readonly [number, number];

/** The passes a loop for a wind speed, mph (MOTION 6.1: the steps follow the Beaufort groups, by the whole mph the page writes). With reduced motion, or no speed: 1. */
export function streamPasses(mph: unknown, reduced = false): number {
  if (reduced || typeof mph !== 'number' || !Number.isFinite(mph)) return 1;
  const whole = Math.round(mph);
  let passes = 1;
  for (const step of WIND_STREAM.passes) if (whole >= step.from) passes = step.passes;
  return passes;
}

/** A stream's line by its length: the point at `share` (0 the tail, 1 the curl's inner end) and the line's way there, in shares of the ring's radius. */
export function along(path: readonly Point[], lengths: readonly number[], share: number): { at: Point; way: Point } {
  const total = lengths[lengths.length - 1], want = Math.min(1, Math.max(0, share)) * total;
  let k = 0;
  while (k < path.length - 2 && lengths[k + 1] < want) k += 1;
  const a = path[k], b = path[k + 1], run = lengths[k + 1] - lengths[k] || 1, t = (want - lengths[k]) / run;
  return { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], way: [(b[0] - a[0]) / run, (b[1] - a[1]) / run] };
}
/** The three streams' lines as they are read here and by the bubbles (./windbubbles.ts): the path, its running length, and `curlFrom`, the share of the path's points where the curl begins. */
export const LINES = STREAMS.lines.map((line) => {
  const { path, curlFrom } = streamLine(line), lengths = [0];
  for (let k = 1; k < path.length; k += 1) lengths.push(lengths[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]));
  return { path, lengths, curlFrom };
});
const smooth = (t: number): number => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** Where light `light` of stream `stream` stands along its stream, 0 to 1, at `loop` of the loop: it runs passes / each of the stream a loop, so the picture closes with the loop. `push`: passes more, by a `gust` (a whole one more is the same picture: the next light stands where this one stood). */
export function streamShare(stream: number, light: number, passes: number, loop: number, push = 0): number {
  const at = (passes / WIND_STREAM.each) * loop + (light + stream * WIND_STREAM.apart + push) / WIND_STREAM.each;
  return at - Math.floor(at);
}

/**
 * The figure's lights for a draw, in the figure's own space (the ring's plane, the wind going east; the drawer turns them with the
 * body): `highM` the ring's height, `mph` the wind's speed, `loop` the loop's share, `sunDeg` the sun's height (the lights are held
 * against the hour, and by night kept to the share `night` of that: on a dark sky the held light still read as flat pale patches);
 * `push`: the passes a `gust` has pushed the light on by, 0 to 1 (src/scenes/wind/gust.ts: exactly one extra pass a gust).
 */
export function streamLights(highM: number, mph: unknown, loop: number, reduced = false, sunDeg: unknown = null, push: unknown = 0): GlassInnerLight[] {
  const S = WIND_STREAM, R = highM / 2, passes = streamPasses(mph, reduced), share = ownShareOf(sunDeg) * (1 - byNight(sunDeg) * (1 - S.night)), lights: GlassInnerLight[] = [];
  const on = !reduced && typeof push === 'number' && Number.isFinite(push) ? push : 0;
  LINES.forEach(({ path, lengths }, stream) => {
    for (let light = 0; light < S.each; light += 1) {
      const s = streamShare(stream, light, passes, loop, on), { at, way } = along(path, lengths, s);
      const amount = S.amount * share * smooth(s / S.ends[0]) * smooth((1 - s) / S.ends[1]);
      lights.push({ at: [at[0] * R, at[1] * R, 0], along: [way[0] * S.long * R, way[1] * S.long * R, 0], radiusM: R * STREAMS.thick * S.radius, amount });
    }
  });
  return lights;
}
