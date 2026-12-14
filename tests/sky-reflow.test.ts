// A change of size (faults 327 and 340, the frame's seam WorldFormat.reflow): every set of the sky that is kept by a
// layout's name (the far banks and the low band of the clear day, the wall of Dust, the authored low glow) is mixed
// between the layout left and the one arrived at by the move's share, so nothing of the sky steps at the instant the
// layout's name flips. At rest (reflow null or absent) the sky is the layout's own, to the bit.
import { describe, expect, it } from 'vitest';
import { setSky, skyUniforms } from '../src/world/sky';
import { REFLOW_STEEPEST, REFLOW_TURN } from '../src/world/sky/constants';
import { swell } from '../src/motion/ease';
import type { SkyState } from '../src/world/sky';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const LAYOUTS = ['desktop', 'ipad', 'iphone'];
// The frames of the shortest change of size: SIZE_REFLOW_BEATS (src/motion/settings.ts, 2 beats) at the frame's own
// tempo and rate. MEASURED on tree 36's capture: the move iPhone to iPad is 120 frames, and its layout flips between
// its frames 76 and 77, where the swell gives 0.6953 and 0.7068 either side of REFLOW_TURN's 0.7016.
const MOVE_FRAMES = 120;
// The kinds whose sky keeps a set by layout, and one that keeps none (rain).
const KINDS = ['sunny', 'dust', 'rainbow', 'rain'];
const stateOf = (kind: string, layout: string, reflow?: SkyState['reflow']): SkyState => {
  const at = (showcase.kinds as Record<string, { testTime: string; headingDeg: number }>)[kind]!;
  const sun = sunInStage(Date.parse(at.testTime), SHOWCASE_PLACE, at.headingDeg);
  return { sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, loop01: 0.3, kind, layout, reflow };
};
// Every holder's numbers, flat, by its own name.
const read = (kind: string, layout: string, reflow?: SkyState['reflow']): Record<string, number[]> => {
  const u = skyUniforms();
  setSky(u, stateOf(kind, layout, reflow));
  const all: Record<string, number[]> = {};
  for (const name in u) { const v = u[name]!.value as unknown; if (typeof v === 'number') all[name] = [v]; else if (Array.isArray(v) || ArrayBuffer.isView(v)) all[name] = Array.from(v as ArrayLike<number>); }
  return all;
};
const pairs = LAYOUTS.flatMap((from) => LAYOUTS.filter((to) => to !== from).map((to) => [from, to] as const));

describe('the sky in a change of size', () => {
  it('is the layout\'s own to the bit at rest: null, and absent, are the same holders', () => {
    for (const kind of KINDS) for (const layout of LAYOUTS) {
      const own = read(kind, layout);
      expect(Object.keys(own).length).toBeGreaterThan(10);
      expect(read(kind, layout, null)).toEqual(own);
      // A move from a layout to itself is that layout too, at any share.
      expect(read(kind, layout, { from: layout, to: layout, share: 0.37 })).toEqual(own);
    }
  });

  it('is the layout left to the bit at share 0 and the one arrived at to the bit at share 1, whatever layout the instant names', () => {
    for (const kind of KINDS) for (const [from, to] of pairs) for (const named of [from, to]) {
      expect(read(kind, named, { from, to, share: 0 })).toEqual(read(kind, from));
      expect(read(kind, named, { from, to, share: 1 })).toEqual(read(kind, to));
    }
  });

  it('does not step where the layout\'s name flips: with reflow present the name of the instant changes nothing', () => {
    for (const kind of KINDS) for (const [from, to] of pairs) for (const share of [0.25, 0.5, 0.5417, 0.5833, 0.9]) {
      expect(read(kind, from, { from, to, share })).toEqual(read(kind, to, { from, to, share }));
    }
  });

  it('lies between its two ends at every share, each number', () => {
    for (const kind of KINDS) for (const [from, to] of pairs) {
      const a = read(kind, from), b = read(kind, to);
      for (const share of [0.1, 0.3, 0.5, 0.7, 0.9, 1]) {
        const now = read(kind, from, { from, to, share });
        for (const name in now) now[name]!.forEach((v, i) => {
          const lo = Math.min(a[name]![i]!, b[name]![i]!), hi = Math.max(a[name]![i]!, b[name]![i]!);
          expect(v).toBeGreaterThanOrEqual(lo - 1e-9 * (1 + Math.abs(lo)));
          expect(v).toBeLessThanOrEqual(hi + 1e-9 * (1 + Math.abs(hi)));
        });
      }
    }
  });

  // What X5 promises, frame by frame of the move as the frame draws it (share = swell of the frame's place in the move,
  // src/motion/moves.ts 'size-to-size'). The cross is short and stands round the flip (REFLOW_TURN), so the sky moves
  // faster inside it than the share does: that is its price and it is bounded, not denied. MEASURED on the picture
  // (sunny at noon, iPhone to iPad, the low sky's band, levels of 255): across the flip 3.68 beside 3.79 and 3.52, where
  // the tree stepped 22.89; inside the cross 8.40 at the steepest pair two frames apart, where the tree moved 4.52.
  it('across the flip moves by no more than 1.3 of its greater neighbour, and inside the cross by no more than REFLOW_STEEPEST of its way in a frame', () => {
    const shareAt = (frame: number) => swell(frame / MOVE_FRAMES);
    for (const kind of KINDS) for (const [from, to] of pairs) {
      const a = read(kind, from), b = read(kind, to), turn = REFLOW_TURN.at[`${from}>${to}`];
      // The last frame that still names the layout left; none where the pair has no row (it mixes by the share alone).
      let last = -1;
      if (turn !== undefined) for (let frame = 0; frame <= MOVE_FRAMES; frame += 1) if (shareAt(frame) < turn) last = frame;
      // The layout the instant names, as the frame names it: the one left up to the flip, the one arrived at after it.
      const frames = Array.from({ length: MOVE_FRAMES + 1 }, (_, frame) => read(kind, turn === undefined || frame <= last ? from : to, { from, to, share: shareAt(frame) }));
      if (turn !== undefined) { expect(last).toBeGreaterThan(0); expect(last).toBeLessThan(MOVE_FRAMES - 1); }
      expect(frames[0]).toEqual(a);
      expect(frames[MOVE_FRAMES]).toEqual(b);
      for (const name in a) a[name]!.forEach((_, i) => {
        const span = Math.abs(b[name]![i]! - a[name]![i]!), slack = 1e-9 * (1 + span);
        const moved = (frame: number) => Math.abs(frames[frame + 1]![name]![i]! - frames[frame]![name]![i]!);
        let most = 0;
        for (let frame = 0; frame < MOVE_FRAMES; frame += 1) most = Math.max(most, moved(frame));
        expect(most).toBeLessThanOrEqual(REFLOW_STEEPEST * span + slack);
        if (turn !== undefined) {
          expect(moved(last)).toBeLessThanOrEqual(1.3 * Math.max(moved(last - 1), moved(last + 1)) + slack);
        }
      });
    }
  });

  // The clear day's far banks are bodies with a place (REFLOW_TURN.whole): the right bank's turn along the line is 17
  // degrees between iPad and Desktop, a quarter of Desktop's width, and by the short cross it went by in about 16
  // frames (the lead's fault of 4:41 PM MT, Dec 11, 2026). They go by the share alone, the whole move long.
  it('carries the far banks by the share alone, in their pair\'s part of it: no frame moves them more than 3.2 / 120 of the way, and they are at rest where a reading stands on the line', () => {
    expect(REFLOW_TURN.whole).toContain('uHeaps');
    for (const [from, to] of pairs) {
      const a = read('sunny', from), b = read('sunny', to);
      let before = a;
      for (let frame = 1; frame <= MOVE_FRAMES; frame += 1) {
        const now = read('sunny', from, { from, to, share: swell(frame / MOVE_FRAMES) });
        now.uHeaps!.forEach((v, i) => { const span = Math.abs(b.uHeaps![i]! - a.uHeaps![i]!); expect(Math.abs(v - before.uHeaps![i]!)).toBeLessThanOrEqual((3.2 / MOVE_FRAMES) * span + 1e-9); });
        before = now;
      }
      // Arrived by the half into Desktop, not yet left at the half out of it (REFLOW_TURN.wholeSpan).
      const half = read('sunny', from, { from, to, share: 0.5 }), span = REFLOW_TURN.wholeSpan[`${from}>${to}`];
      if (span) expect(half.uHeaps, `${from}>${to}`).toEqual(span[0] === 0 ? b.uHeaps : a.uHeaps);
    }
    for (const span of Object.values(REFLOW_TURN.wholeSpan)) { expect(span[0]).toBeGreaterThanOrEqual(0); expect(span[1]).toBeLessThanOrEqual(1); expect(span[1]).toBeGreaterThan(span[0]); expect(span[0] === 0 || span[1] === 1).toBe(true); }
  });

  it('has a cross to bound: somewhere a set of the sky moves faster than the share alone would carry it, and the bound is near it', () => {
    let steepest = 0;
    for (const [from, to] of pairs) {
      const a = read('sunny', from), b = read('sunny', to);
      let before = a;
      for (let frame = 1; frame <= MOVE_FRAMES; frame += 1) {
        const now = read('sunny', from, { from, to, share: swell(frame / MOVE_FRAMES) });
        for (const name in now) now[name]!.forEach((v, i) => { const span = Math.abs(b[name]![i]! - a[name]![i]!); if (span > 1e-6) steepest = Math.max(steepest, Math.abs(v - before[name]![i]!) / span); });
        before = now;
      }
    }
    // The share alone moves 1.5 / MOVE_FRAMES of the way in a frame at its fastest; the cross is several times that, and the bound is not slack by half.
    expect(steepest).toBeGreaterThan(3 * (1.5 / MOVE_FRAMES));
    expect(steepest).toBeLessThanOrEqual(REFLOW_STEEPEST);
    expect(steepest).toBeGreaterThan(REFLOW_STEEPEST / 2);
  });

  it('has something to mix, and only the holders kept by a layout\'s name', () => {
    const differs = (kind: string, from: string, to: string) => { const a = read(kind, from), b = read(kind, to); return Object.keys(a).filter((name) => a[name]!.some((v, i) => v !== b[name]![i])); };
    expect(differs('sunny', 'ipad', 'desktop').length).toBeGreaterThan(0);
    expect(differs('dust', 'iphone', 'desktop').length).toBeGreaterThan(0);
    expect(differs('rainbow', 'ipad', 'desktop').length).toBeGreaterThan(0);
    // What a layout's name changes in the holders, in any kind, is these and no other (the shader shows each only in its own kind).
    const BY_LAYOUT = ['uLowGlow', 'uLowGlowGain', 'uLowGlowHide', 'uLowGlowFar', 'uLowGlowFarGain', 'uLowGlowSeatM', 'uFarAir', 'uHeaps', 'uClearDayLow', 'uWallMid', 'uWallLight'];
    for (const kind of KINDS) for (const [from, to] of pairs) for (const name of differs(kind, from, to)) expect(BY_LAYOUT).toContain(name);
  });
});
