// The scene's small lights on the rain, in numbers (the lead's rulings of Dec 6, 2026, 6:37 AM and 1:46 PM MT). The
// rain has no lamp: it takes the light's own all-round reading of the small lights at each drop's own place
// (./shaders.ts, RAIN_VERT; lightNearRound, ../light/env.ts). These are the same lines in numbers, for the tests and
// for whoever asks what a drop takes of a light: pure functions of the lights light() holds (../light/bodies.ts), no
// state and no clock.
import type { NearUniforms } from '../light/bodies';
import { NEAR } from '../light/settings';
import { RAIN } from './settings';

type V3 = readonly [number, number, number];

/** What a drop at `at` (world metres) reads of the small lights: the light's round reading (../light/env.ts, lightNearRound), in numbers. */
export function dropNearby(at: V3, u: NearUniforms): [number, number, number] {
  const sum: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < NEAR.count; i++) {
    const to = [u.uGlowAt.value[i * 4] - at[0], u.uGlowAt.value[i * 4 + 1] - at[1], u.uGlowAt.value[i * 4 + 2] - at[2]];
    const r = u.uGlowAt.value[i * 4 + 3], d = Math.max(Math.hypot(to[0], to[1], to[2]), r);
    for (let c = 0; c < 3; c++) sum[c] += u.uGlowCol.value[i * 3 + c] * (r * r / Math.max(d * d, 1e-8)) * 0.25;
  }
  return sum;
}

/** The light a mark of rain (`thread`) and a drop's body (`body`) add for the small lights by them. */
export function dropNearLight(at: V3, u: NearUniforms): { thread: [number, number, number]; body: [number, number, number] } {
  const near = dropNearby(at, u);
  return { thread: near.map((v) => v * RAIN.near.thread) as [number, number, number], body: near.map((v) => v * RAIN.near.body) as [number, number, number] };
}
