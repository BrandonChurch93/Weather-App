// How long one round of a falling thing is, said once by the rain's own lines and read from them (the lead's ruling of
// Dec 10, 2026, 9:53 PM MT, D442): `FlakeNow.falls` and `drivenFalls` for a flake and a driven fleck, `iceRound` for a slot
// of the ice's fall. Each is held here against what `flakeAt` and `iceAt` themselves show over one loop, so the words can
// not drift from the picture: a round is counted where a thing's own age falls back, and the last age with a body is looked for.
import { describe, expect, it } from 'vitest';
import { buildIceFall, iceAt, iceRound, type IceBox, type IcePlate } from '../src/world/weather/ice';
import { iceCountMost } from '../src/world/weather/parts';
import { buildFlakes, drivenFalls, flakeAt, flakeFalls, type SnowAir, type SnowBox } from '../src/world/weather/snow';

const LOOP_S = 8, S = 0.5, STEPS = 4096;
/** How often a thing's age falls back over one loop, the loop's end joined to its start. */
function roundsSeen(ageAt: (loop: number) => number): number {
  let seen = 0, last = ageAt(0);
  for (let i = 1; i <= STEPS; i++) { const now = ageAt((i % STEPS) / STEPS); if (now < last) seen += 1; last = now; }
  return seen;
}

describe('one round of a falling thing', () => {
  const flakes = buildFlakes(7, LOOP_S);
  const stream: SnowBox = { x: 0, z: -0.6, w: 3.6, d: 0.6, top: 0.767, h: 0.767 }, under: SnowBox = { x: 0, z: 0.21, w: 0.444, d: 0.075, top: 0.44, h: 0.115 };
  const driven: SnowAir = { across: 1, windMph: 38, driving: true, eye: [0, 0.098, 1.41], view: [0.704, 0.47, 0] }, calm: SnowAir = { across: -0.9, windMph: 6, driving: false };

  it('a driven fleck crosses its stream, or goes down its box, `drivenFalls` times a loop: the count `flakeAt` itself shows', () => {
    const some = flakes.filter((_, i) => i % 7 === 0);
    expect(some.length).toBeGreaterThan(100);
    for (const [box, air, inBox] of [[stream, driven, false], [stream, { ...driven, eye: undefined, view: undefined }, false], [under, driven, true]] as const) {
      let most = 0;
      for (const flake of some) {
        const falls = drivenFalls(flake, LOOP_S, box, air, inBox);
        expect(falls).toBe(flakeAt(flake, 0.37, LOOP_S, box, air, S, false, inBox).falls);
        expect(falls).toBe(roundsSeen((loop) => flakeAt(flake, loop, LOOP_S, box, air, S, false, inBox).ageS));
        most = Math.max(most, LOOP_S / falls);
      }
      // No fleck's round is longer than the loop, and none is the loop itself in these three: the far layer's slowest still crosses twice.
      expect(most).toBeLessThan(LOOP_S);
    }
  });

  it('a falling flake carries the falls `flakeFalls` gives it', () => {
    const box: SnowBox = { x: 0, z: 0, w: 0.36, d: 0.18, top: 0.23, h: 0.23 };
    for (const flake of flakes.filter((_, i) => i % 11 === 0)) {
      const now = flakeAt(flake, 0.61, LOOP_S, box, calm, S);
      expect(now.falls).toBe(flakeFalls(flake, LOOP_S, box.top, calm.windMph).falls);
      expect(drivenFalls(flake, LOOP_S, box, calm)).toBe(now.falls);
    }
  });

  it('a slot of the ice takes `iceRound().rounds` rounds a loop and has no body after `lastS`, and has one just before it', () => {
    const slots = buildIceFall(7, iceCountMost()), box: IceBox = { x: 0, z: 0, w: 0.42, d: 0.21, top: 0.23 };
    const plate: IcePlate = { x: -0.03, z: -0.21, r: 0.53, top: 0.0095 }, none: IcePlate = { x: 0, z: 0, r: 0, top: 0 };
    const kinds = new Set<string>();
    for (const [on, reduced] of [[plate, false], [none, false], [plate, true]] as const) {
      for (const slot of slots.filter((_, i) => i % 3 === 0)) {
        const round = iceRound(slot, LOOP_S, box, on, S, reduced), step = LOOP_S / STEPS;
        expect(round.roundS).toBe(LOOP_S / round.rounds);
        expect(round.rounds).toBe(roundsSeen((loop) => iceAt(slot, loop, LOOP_S, box, on, S, reduced).ageS));
        let lastBody = 0;
        for (let i = 0; i < STEPS; i++) { const now = iceAt(slot, i / STEPS, LOOP_S, box, on, S, reduced); if (now.bodies.some((body) => !body.star)) lastBody = Math.max(lastBody, now.ageS); }
        expect(lastBody).toBeLessThanOrEqual(round.lastS + 1e-9);
        // A pellet and a drip are seen up to that age (within two steps of the look); a drop of the rain is gone a little before its round's end, where it meets what it comes down on.
        if (!slot.rain) expect(lastBody).toBeGreaterThan(round.lastS - 2 * step);
        else expect(lastBody).toBeGreaterThan(round.lastS * 0.8);
        kinds.add(`${slot.pellet ? 'pellet' : slot.rain ? 'drop' : 'drip'}${on.r > 0 ? ' on the plate' : ''}`);
      }
    }
    expect([...kinds].sort()).toEqual(['drip', 'drip on the plate', 'drop', 'drop on the plate', 'pellet', 'pellet on the plate']);
  });
});
