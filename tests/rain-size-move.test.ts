// The rain through a size move (the lead's ruling D1184, Dec 13, 2026): a page that came through a size move draws the
// same as a fresh page from the frame the move ends. The fall's side: the two layouts' lists change hands by the move's
// own clock alone (`frame.format.reflow`: the beats run and the whole), the air's time and a crown's life before the
// move's end, so the last drop of the list left has landed on the move's last frame, and the pipeline keeps nothing of
// the turn by the page. The pixels (film frames 2200 to 2232, through against fresh) are counted by
// `node tests/rain-measure.mjs --size-move`, under the lock, not here.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { SIZE_REFLOW_BEATS } from '../src/motion/settings';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import { MOTION } from '../src/world/shared/motion';
import { CROWN } from '../src/world/water/settings';
import { slotAgeS } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';
import { rainTurn, rainTurnAt } from '../src/world/weather/setup';
import { buildSlots, slotInUse } from '../src/world/weather/slots';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { motion: { liveBeatSeconds: number } };
const LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds, BEAT_S = config.motion.liveBeatSeconds;
const HOLD_S = RAIN.births.airShownS + CROWN.lifeS / RAIN.S;
/** The bar of tests/rain-turn.test.ts: the strings falling never change by more than this share between neighbour steps of a twelfth of a beat. */
const STEP = { most: 0.05, aBeat: 12 };
/** The moves read: the kit's re-flow, and the ring's own length on Now. */
const WHOLES = [SIZE_REFLOW_BEATS, 6];
const lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
const listOf = (layout: 'desktop' | 'ipad' | 'iphone') => {
  const k = RAIN.layoutCount[layout] * RAIN.levelCount.high, count = Math.round(RAIN.bornPerShownSecond * LOOP_S * Math.max(1, k)), inUse = Math.round(RAIN.bornPerShownSecond * LOOP_S * k);
  return buildSlots(7, count, lobes, GLASS.smoothK, RAIN, MOTION.g, RAIN.S, RAIN.rate.poolMmH).list.filter((slot, id) => !slot.tier && slotInUse(id, inUse, count));
};
type List = ReturnType<typeof listOf>;
const live = (list: List, loop: number, births: THREE.Vector4) => list.filter((slot) => { const age = slotAgeS(slot, loop, LOOP_S); return age >= births.x && age <= LOOP_S - births.y; });
/** The strings of a list that fall on a frame, by the live mask's own two numbers (`uBirths` x and y). */
const falling = (list: List, loop: number, births: THREE.Vector4) =>
  live(list, loop, births).filter((slot) => { const age = slotAgeS(slot, loop, LOOP_S); return age >= RAIN.hangShownS && age < RAIN.hangShownS + slot.fallShownS; }).length;
/** The strings of a list in the air or with their crown still standing. */
const seen = (list: List, loop: number, births: THREE.Vector4) =>
  live(list, loop, births).filter((slot) => slotAgeS(slot, loop, LOOP_S) < RAIN.hangShownS + slot.fallShownS + CROWN.lifeS / RAIN.S).length;
const WHOLE = new THREE.Vector4(0, 0, 0, 1);

describe('the rain through a size move, by the move\'s own clock', () => {
  it('times the change of lists from the move\'s end and never older than the move itself: nothing at its first instant, the whole hold on the last frame', () => {
    for (const whole of WHOLES) {
      expect(rainTurnAt(whole, whole, HOLD_S, LOOP_S)).toBe(HOLD_S);
      expect(rainTurnAt(whole + 1, whole, HOLD_S, LOOP_S)).toBe(HOLD_S); // a beat past the whole reads as the move's end
      expect(rainTurnAt(0, whole, HOLD_S, LOOP_S)).toBe(0); // D1391: never older than the move itself, so nothing has changed hands at its first instant
      for (const ran of [0.1, 0.5, whole - 0.01]) expect(rainTurnAt(ran, whole, HOLD_S, LOOP_S)).toBeLessThanOrEqual(ran * BEAT_S + 1e-12);
      // a shown second a second: a quarter beat on is a quarter beat's seconds more, once the change has begun
      const from = Math.max(0, whole - HOLD_S / BEAT_S) + 0.1;
      expect(rainTurnAt(from + 0.25, whole, HOLD_S, LOOP_S) - rainTurnAt(from, whole, HOLD_S, LOOP_S)).toBeCloseTo(0.25 * BEAT_S, 12);
    }
    expect(rainTurnAt(0, 6, HOLD_S, LOOP_S)).toBe(0);
    expect(rainTurnAt(6 - HOLD_S / BEAT_S - 0.01, 6, HOLD_S, LOOP_S)).toBe(0);
    expect(rainTurnAt(5, 6, HOLD_S, LOOP_S)).toBeCloseTo(HOLD_S - BEAT_S, 12);
  });

  it('gives the pipeline of the layout left and the pipeline of the layout arrived at the same two masks', () => {
    for (const sinceS of [0, 0.288, 1, HOLD_S]) {
      const arrived = new THREE.Vector4(0, 0, 0.25, 1), left = new THREE.Vector4();
      rainTurn(arrived, left, sinceS, LOOP_S);
      const leaving = new THREE.Vector4(0, 0, 0.25, 1), other = new THREE.Vector4();
      rainTurn(leaving, other, sinceS, LOOP_S, true);
      expect(leaving.toArray()).toEqual(left.toArray()); // the list left: its births stopped
      expect(other.toArray()).toEqual(arrived.toArray()); // the list arrived at: its births begun
    }
  });

  it('holds the count falling through the whole move, changes no falling string on its first frame, and leaves nothing of the turn on its last', () => {
    for (const [from, to] of [['desktop', 'ipad'], ['ipad', 'iphone'], ['iphone', 'desktop'], ['ipad', 'desktop']] as const) {
      const was = listOf(from), now = listOf(to), startLoop = 0.37;
      for (const whole of WHOLES) {
        let last = falling(was, startLoop, WHOLE);
        for (let step = 0; step <= whole * STEP.aBeat; step += 1) {
          const ran = step / STEP.aBeat, loop = (startLoop + (ran * BEAT_S) / LOOP_S) % 1, own = WHOLE.clone(), left = new THREE.Vector4();
          rainTurn(own, left, rainTurnAt(ran, whole, HOLD_S, LOOP_S), LOOP_S);
          const count = falling(was, loop, left) + falling(now, loop, own);
          if (step === 0) expect(count, `${from} to ${to}, ${whole} beats: the first frame`).toBe(last);
          expect(Math.abs(count - last) / last, `${from} to ${to}, ${whole} beats, beat ${ran.toFixed(2)}: ${last} to ${count}`).toBeLessThanOrEqual(STEP.most);
          last = count;
        }
        // the move's last frame: nothing of the list left in the air or on the sea, and the list arrived at whole, as a fresh page draws it
        const loop = (startLoop + (whole * BEAT_S) / LOOP_S) % 1, own = WHOLE.clone(), left = new THREE.Vector4();
        rainTurn(own, left, rainTurnAt(whole, whole, HOLD_S, LOOP_S), LOOP_S);
        expect(seen(was, loop, left)).toBe(0);
        expect(seen(now, loop, own)).toBe(seen(now, loop, WHOLE));
      }
    }
  });

  it('draws the layout left alone at every move\'s first instant, beads and crowns as well as strings, and ends the shortest move with only late crowns of the list left', () => {
    // SEEN Dec 13, 2026 (tests/frame-checks.mjs, insets in a move, iPad to iPhone and back in capture): the hold is longer than the
    // kit's re-flow, so the change stood 0.288 s old at 0 bars and the beads younger than that were the arriving list's: the picture
    // at the move's first instant was not the left size alone. The count of strings falling (above) did not see it: a bead hangs.
    expect(HOLD_S).toBeGreaterThan(SIZE_REFLOW_BEATS * BEAT_S); // the reason the law may not be timed from the move's end alone
    for (const [from, to] of [['desktop', 'ipad'], ['ipad', 'iphone'], ['iphone', 'ipad'], ['iphone', 'desktop'], ['ipad', 'desktop']] as const) {
      const was = listOf(from), now = listOf(to), startLoop = 0.37;
      for (const whole of WHOLES) {
        const own = WHOLE.clone(), left = new THREE.Vector4();
        rainTurn(own, left, rainTurnAt(0, whole, HOLD_S, LOOP_S), LOOP_S);
        expect(live(was, startLoop, left), `${from} to ${to}, ${whole} beats: the list left at 0 bars`).toEqual(live(was, startLoop, WHOLE)); // every bead, string and crown of the list left
        expect(seen(now, startLoop, own), `${from} to ${to}, ${whole} beats: the list arrived at, at 0 bars`).toBe(0); // and none of the list arrived at
        // the step after it: only what is born in that step changes lists
        const next = 1 / 60, loop = (startLoop + (next * BEAT_S) / LOOP_S) % 1, ownNext = WHOLE.clone(), leftNext = new THREE.Vector4();
        rainTurn(ownNext, leftNext, rainTurnAt(next, whole, HOLD_S, LOOP_S), LOOP_S);
        expect(seen(now, loop, ownNext) / seen(now, loop, WHOLE)).toBeLessThanOrEqual((2 * next * BEAT_S) / RAIN.hangShownS);
      }
      // the last instant inside the shortest move: the list left has nothing hanging and nothing in the air, only crowns older than the move
      const ran = SIZE_REFLOW_BEATS - 1 / 60, loop = (startLoop + (ran * BEAT_S) / LOOP_S) % 1, own = WHOLE.clone(), left = new THREE.Vector4();
      rainTurn(own, left, rainTurnAt(ran, SIZE_REFLOW_BEATS, HOLD_S, LOOP_S), LOOP_S);
      expect(falling(was, loop, left)).toBe(0);
      for (const slot of live(was, loop, left)) expect(slotAgeS(slot, loop, LOOP_S)).toBeGreaterThanOrEqual(ran * BEAT_S - 1e-9);
      expect(seen(was, loop, left) / seen(was, loop, WHOLE)).toBeLessThan(STEP.most);
    }
  });

  it('keeps nothing of the turn by the page: the pipeline reads the frame alone and lets the list go on the move\'s last frame', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    const turn = pipeline.slice(pipeline.indexOf('    // The turn of layout ('), pipeline.indexOf('    // Where the rain stands:'));
    expect(turn.length).toBeGreaterThan(400);
    expect(turn).not.toMatch(/turnSeen|atBars|motionBars/);
    expect(pipeline).not.toMatch(/turnSeen/);
    expect(turn).toContain('sinceS: rainTurnAt(turn.ran!, turn.whole!, hold, loopSec), leaving: turn.from === layout }');
    expect(turn).toContain('if (!hand || hand.from === layout || hand.sinceS < 0 || hand.sinceS >= hold || (hand.leaving && hand.sinceS === 0)) drop();');
    expect(turn).toContain('rainTurn(rainOwn.uBirths.value, left.births, hand.sinceS, loopSec, hand.leaving);');
  });
});
