// The codes this folder made after the first fifteen (the lead's order of Dec 7, 2026, 8:08 PM MT, 4): each code's one motion at the small size (kit/spec/MOTION.md 4.5) and its count of draws.
import { describe, expect, it } from 'vitest';
import { drawsOf, piecesOf, type Moment } from '../src/world/small';
import { MOTION } from '../src/world/shared/motion';
import { COLD, GLYPH, ICICLES } from '../src/world/small/settings';

const SPAN = 0.02, PX = 25.5, BEATS = MOTION.loopBars * MOTION.beatsPerBar;
const moment = (loop: number, reduced = false): Moment => ({ loop, px: PX, windMph: null, reduced });
const piece = (code: string, key: string, where: 'box' | 'ring' = 'box') => piecesOf(code, SPAN, 'small', PX, where)!.find((one) => one.key === key)!;

describe('the small things: the later codes', () => {
  it('I32 Cold is ONE draw and its one motion is the crystal\'s turn (MOTION 4.5): a sixth of a turn a loop, so the loop closes; still with the reduced-motion word; the liquid stands', () => {
    expect(drawsOf(piecesOf('I32', SPAN, 'small', PX)!)).toBe(1);
    const crystal = piece('I32', 'crystal'), liquid = piece('I32', 'liquid');
    expect([crystal.pose(moment(0))!.turn, crystal.pose(moment(0.5))!.turn, crystal.pose(moment(1))!.turn]).toEqual([0, expect.closeTo(Math.PI / 6, 9), expect.closeTo((2 * Math.PI) / GLYPH.crystal.arms, 9)]);
    expect(crystal.pose(moment(0.5, true))!.turn).toBe(0);
    expect([crystal.pose(moment(0.3))!.x, crystal.pose(moment(0.3))!.y]).toEqual([...COLD.crystal.at]);
    for (const loop of [0.1, 0.37, 0.9]) expect(liquid.lanes!(moment(loop))).toEqual(liquid.lanes!(moment(0)));
  });
  it('I24 Freezing rain: five icicles that never move, point down, and ONE bead that runs down them in turn, one icicle a beat (MOTION 4.5), one per 2 beats with the reduced-motion word; the loop closes', () => {
    const under = piece('I24', 'under'), lanes = (loop: number, reduced = false) => under.lanes!(moment(loop, reduced)), count = ICICLES.at.length;
    expect([count, lanes(0).length]).toEqual([5, 6]);
    const frames = BEATS * 60, on: number[] = [];
    for (let k = 0; k < frames; k++) {
      const all = lanes(k / frames), bead = all[count];
      expect(all.slice(0, count)).toEqual(lanes(0).slice(0, count));
      if (!bead) continue;
      // The bead stands on its beat's icicle, between that icicle's head and its tip, and nearer the tip the later in the beat.
      const n = Math.floor(k / 60) % count, [x, head, tall] = ICICLES.at[n];
      expect([bead.x, bead.y <= head, bead.y >= head - tall], `frame ${k}`).toEqual([x, true, true]);
      on.push(n);
    }
    for (const pose of lanes(0).slice(0, count)) expect(pose!.turn).toBeCloseTo(Math.PI, 9);
    // Every icicle has the bead in its beats of the loop, and the bead is whole in the middle of a beat.
    expect([...new Set(on)].sort()).toEqual([0, 1, 2, 3, 4]);
    expect(lanes(0.5 / BEATS)[count]!.size).toBe(1);
    // With the reduced-motion word: one beat with the bead, the next without.
    expect([lanes(0.5 / BEATS, true)[count] !== null, lanes(1.5 / BEATS, true)[count]]).toEqual([true, null]);
    // On the ring the cloud and its icicles are ONE draw; on the list two.
    expect([drawsOf(piecesOf('I24', SPAN, 'small', PX, 'ring')!), drawsOf(piecesOf('I24', SPAN, 'small', PX)!)]).toEqual([1, 2]);
  });
});
