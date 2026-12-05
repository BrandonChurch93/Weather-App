// The small family's motion, on numbers (kit/spec/MOTION.md 2.5, 4.5, 7.2; laws M3, M5): every value is a formula of
// motion time, the loop closes, no two plates move in step, and a rain icon's drops end on its plate.
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { MOTION } from '../src/world/shared/motion';
import { boltPulse, cloudSlide, dropAt, dropMiddleY, hoverLift, loopAt, plateMove, raysTurn, seaHeightMm, seaShare, upwindSteps } from '../src/world/family/motion';
import { plateTop } from '../src/world/family/geometry';
import { DROPS, ICON, PLATE, SUN } from '../src/world/family/settings';
import { PLATE_COUNT, PLATE_THICK_SHARE } from '../src/scenes/now/settings';

const config = loadConfig();
const plates = (config.camera as unknown as { plates: Record<string, { widthM: number }> }).plates;
const FRAMES = 480;
const bars = (frame: number) => (MOTION.loopBars * frame) / FRAMES;
const W = plates.desktop.widthM;

describe('family-moves: the plates (MOTION 2.5)', () => {
  it('rise ±1.5% of the width and tip ±0.8°, one cycle a loop, half under reduced motion', () => {
    let lift = 0, tip = 0, half = 0;
    for (let f = 0; f < FRAMES; f++) { const m = plateMove(0, loopAt(bars(f)), W, false); lift = Math.max(lift, Math.abs(m.liftM)); tip = Math.max(tip, Math.abs(m.tipDeg)); half = Math.max(half, Math.abs(plateMove(0, loopAt(bars(f)), W, true).liftM)); }
    expect(lift / W).toBeCloseTo(0.015, 4);
    expect(tip).toBeCloseTo(0.8, 3);
    expect(half / lift).toBeCloseTo(0.5, 6);
  });

  it('the loop closes: the frame one loop on is the frame itself, and so is any frame drawn alone', () => {
    for (const f of [0, 1, 77, 239, 479]) for (let i = 0; i < 7; i++) {
      const a = plateMove(i, loopAt(bars(f)), W, false), b = plateMove(i, loopAt(bars(f) + MOTION.loopBars), W, false);
      expect(b.liftM).toBeCloseTo(a.liftM, 9);
      expect(b.tipDeg).toBeCloseTo(a.tipDeg, 9);
      expect(hoverLift(i, loopAt(bars(f) + MOTION.loopBars), 0.05, false, false)).toBeCloseTo(hoverLift(i, loopAt(bars(f)), 0.05, false, false), 9);
    }
    for (const f of [0, 13, 300]) {
      expect(cloudSlide(loopAt(bars(f) + MOTION.loopBars))).toBeCloseTo(cloudSlide(loopAt(bars(f))), 9);
      expect(boltPulse(loopAt(bars(f) + MOTION.loopBars))).toBeCloseTo(boltPulse(loopAt(bars(f))), 9);
      DROPS.lanes.forEach((_, lane) => expect(dropAt(lane, loopAt(bars(f) + MOTION.loopBars)).fall).toBeCloseTo(dropAt(lane, loopAt(bars(f))).fall, 9));
    }
    // The rays turn one ray spacing a loop: the sun at the loop's end is the sun at its start.
    expect(raysTurn(1) - raysTurn(0)).toBeCloseTo((2 * Math.PI) / SUN.rays, 9);
  });

  it('no two plates move in step, on any frame, on any layout; each is one seventh of a loop behind its upwind neighbour', () => {
    expect(PLATE.lagShare).toBeCloseTo(1 / 7, 9);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const count = PLATE_COUNT[layout];
      for (let f = 0; f < FRAMES; f += 7) for (let i = 0; i < count; i++) for (let j = i + 1; j < count; j++) {
        const a = plateMove(i, loopAt(bars(f)), 1, false), b = plateMove(j, loopAt(bars(f)), 1, false);
        // Rise and tip as shares of their own reach: two plates in step would be at one point of this circle.
        expect(Math.hypot((a.liftM - b.liftM) / PLATE.riseShare, (a.tipDeg - b.tipDeg) / PLATE.tipDeg)).toBeGreaterThan(0.5);
      }
    }
    // The plate downwind is where its upwind neighbour was a seventh of a loop before.
    const now = plateMove(3, 0.4, 1, false), before = plateMove(2, 0.4 - 1 / 7, 1, false);
    expect(now.liftM).toBeCloseTo(before.liftM, 9);
  });

  it('the swell comes from the end the wind comes from', () => {
    // Wind from the west, the camera looking north: it blows to the right, so the left end is upwind.
    expect(upwindSteps(0, 7, 270, 0)).toBe(0);
    expect(upwindSteps(0, 7, 90, 0)).toBe(6);
    expect(upwindSteps(2, 7, null, 0)).toBe(2);
  });
});

describe('family-moves: the icons (MOTION 4.5, 7.2)', () => {
  it('on desktop and iPad no two icons are at the same point of hover on any frame; small icons and reduced motion do not hover', () => {
    for (let f = 0; f < FRAMES; f += 5) for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) {
      const p = (k: number) => ICON.hoverCycles * loopAt(bars(f)) - k * ICON.hoverLagShare;
      const gap = Math.abs(((p(i) - p(j)) % 1 + 1.5) % 1 - 0.5);
      expect(gap).toBeGreaterThan(1 / 14);
    }
    expect(hoverLift(3, 0.3, 0.05, true, false)).toBe(0);
    expect(hoverLift(3, 0.3, 0.05, false, true)).toBe(0);
    expect(Math.abs(hoverLift(0, 0.25, 0.05, false, false))).toBeCloseTo(ICON.hoverShare * 0.05, 9);
  });

  it('the rain icon has 3 to 5 drops; each falls from the cloud, ends on the plate and never goes under its top', () => {
    expect(DROPS.lanes.length).toBeGreaterThanOrEqual(3);
    expect(DROPS.lanes.length).toBeLessThanOrEqual(5);
    const span = W * ICON.spanShare, h = span * DROPS.heightShare, thick = W * PLATE_THICK_SHARE;
    const cloudFoot = 0.04, top = thick * (1 - PLATE.draughtShare) - thick / 2 + plateTop(W, thick).dish;
    DROPS.lanes.forEach((lane, n) => {
      // Inside the dish, well inside the rim: the drop ends on its plate, not on the sea beyond it.
      expect(Math.abs(lane.x * span) + span * DROPS.headShare).toBeLessThan(W / 2 - W * PLATE.ringAtShare);
      let landed = 0, lowest = Infinity, highest = -Infinity, last = dropAt(n, 0).fall, falls = 0;
      for (let f = 0; f <= FRAMES; f++) {
        const state = dropAt(n, loopAt(bars(f)));
        expect(state.fall).toBeGreaterThanOrEqual(0); expect(state.fall).toBeLessThanOrEqual(1);
        const mid = dropMiddleY(state, cloudFoot, top, h), foot = mid - (h * state.size) / 2, head = mid + (h * state.size) / 2;
        lowest = Math.min(lowest, foot); highest = Math.max(highest, head);
        if (state.fall === 1) { landed += 1; expect(foot).toBeCloseTo(top, 9); }
        if (state.fall < last - 0.5) falls += 1;
        last = state.fall;
      }
      expect(landed).toBeGreaterThan(0);
      expect(lowest).toBeGreaterThanOrEqual(top - 1e-9);
      expect(highest).toBeLessThanOrEqual(cloudFoot + 1e-9);
      expect(falls).toBe(DROPS.cycles);
    });
    // The centre lane lets go first (MOTION 4.5, I12).
    expect(Math.abs(DROPS.lanes[0].x)).toBe(Math.min(...DROPS.lanes.map((lane) => Math.abs(lane.x))));
    expect(DROPS.lanes.every((lane, n) => n === 0 || lane.start > DROPS.lanes[0].start)).toBe(true);
  });

  it('the three drops all hang whole under the cloud for part of every cycle, as the picture shows them (frame 600 of a still is such a frame)', () => {
    // Frame 600 of a capture still is motion time 2.5 bars: a quarter of the loop.
    const at600 = DROPS.lanes.map((_, lane) => dropAt(lane, loopAt(2.5)));
    for (const state of at600) expect(state).toEqual({ fall: 0, size: 1 });
    let allHang = 0;
    const steps = 1000;
    for (let k = 0; k < steps; k++) if (DROPS.lanes.every((_, lane) => { const st = dropAt(lane, k / steps); return st.fall === 0 && st.size === 1; })) allHang += 1;
    expect(allHang / steps).toBeGreaterThan(0.25);
    // And they never fall together: the lanes let go one after the other.
    for (let k = 0; k < steps; k++) expect(DROPS.lanes.filter((_, lane) => { const st = dropAt(lane, k / steps); return st.fall > 0.01 && st.fall < 0.99; }).length).toBeLessThanOrEqual(2);
  });

  it('the pulse runs down the bolt, top to tip, a whole number of times a loop', () => {
    expect(boltPulse(0)).toBe(0);
    expect(boltPulse(0.2)).toBeGreaterThan(boltPulse(0.1));
  });

  it('the rise and tip follow the sea state (D127 item 5): MOTION 2.5\'s quiet sea with no wind or under 3 mph, 1.65% at the showcase\'s 9 mph, never over 4% and 2 degrees', () => {
    expect(seaHeightMm(null)).toBe(0); expect(seaShare(3)).toBe(0); expect(seaHeightMm(9)).toBeCloseTo(8.125, 6); expect(seaShare(200)).toBe(1);
    for (let m = 0; m < 120; m += 0.5) expect(seaHeightMm(m + 0.5)).toBeGreaterThanOrEqual(seaHeightMm(m));
    const peak = (mph: number | null) => { let lift = 0, tip = 0; for (let k = 0; k < 400; k++) { const m = plateMove(0, k / 400, 1, false, mph); lift = Math.max(lift, Math.abs(m.liftM)); tip = Math.max(tip, Math.abs(m.tipDeg)); } return { lift, tip }; };
    expect(peak(null).lift).toBeCloseTo(PLATE.riseShare, 4); expect(peak(2).tip).toBeCloseTo(PLATE.tipDeg, 3);
    expect(peak(9).lift).toBeCloseTo(0.01656, 4); expect(peak(200).lift).toBeCloseTo(0.04, 4); expect(peak(200).tip).toBeCloseTo(2, 3);
  });
  it('the icon\'s hover at rest is MOTION 2.4\'s 1% of its height (7.2\'s 3% is the pointer\'s alone)', () => {
    expect(ICON.hoverShare).toBe(0.01);
    let most = 0; for (let k = 0; k < 400; k++) most = Math.max(most, Math.abs(hoverLift(0, k / 400, 1, false, false)));
    expect(most).toBeCloseTo(0.01, 4);
  });
  it.todo('family-moves on pixels: every icon box changes in any 2 s; waits for a clip of the row cut from stills of a loop');
  it.todo('family-lit on pixels: each object is brighter on its sun side at the authored moment; waits for stills of the row at two hours');
  it.todo('the bolt\'s pulse and TODAY\'s lit rim drawn: wait for the glass dress to take a pulse and a rim amount');
  it.todo('reduced motion drawn: waits for the frame to carry the reduced-motion word');
});
