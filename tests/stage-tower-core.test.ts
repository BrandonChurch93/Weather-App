// THE TOWER'S LIT CORE on the Storm page (kit/spec/MOTION.md, 8.3: lightning inside the tower; `lightning.strike` 8 per
// schedule, never two within 3 beats; `lightning.glow` 8 per schedule, the violet light climbing the tower with no stroke;
// reduced motion: no strike). Before this head no lightning event ran on the Storm page at its own kind, so the tower
// never struck for a visitor, and between strikes it stood as frosted grey balls with no light inside.
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import * as motion from '../src/motion';
import { LIGHTNING } from '../src/world/light/lightning';
import { TOWER } from '../src/world/stage/settings';
import { crawlShare, slowGlow, towerCore } from '../src/world/stage/tower';

const SEED = config.seed;
const BEATS = motion.motionSettings.SCHEDULE_BARS * 4;
const SEEDS = [SEED, ...Array.from({ length: 60 }, (_, n) => n * 7919 + 1)];
const on = (from: number, to: number) => (((to - from) % BEATS) + BEATS) % BEATS;
const ENDS = { topY: 0.3, footY: 0.05 };

describe("the Storm page's own lightning (8.3)", () => {
  it('8 strikes and 8 glows a schedule on every seed; two strikes never start within 3 beats', () => {
    for (const seed of SEEDS) {
      const all = motion.eventSchedule(seed, 'screen:storm', motion.screenLinesFor('storm', false));
      const strikes = all.filter((one) => one.name === 'lightning.strike'), glows = all.filter((one) => one.name === 'lightning.glow');
      expect([strikes.length, glows.length], `${seed}`).toEqual([motion.motionSettings.STORM_PAGE_FLASHES, motion.motionSettings.STORM_PAGE_FLASHES]);
      strikes.forEach((a, i) => strikes.forEach((b, j) => { if (i !== j) expect(Math.min(on(a.startBeat, b.startBeat), on(b.startBeat, a.startBeat)), `${seed}`).toBeGreaterThanOrEqual(motion.motionSettings.STORM_STRIKE_APART_BEATS); }));
    }
  });
  it('reduced motion: no strike and no glow from the page', () => {
    expect(motion.screenLinesFor('storm', true)).toEqual([]);
  });
  it('the events of a frame hold a strike and a glow somewhere in a schedule only where the screen is handed', () => {
    const names = (screen: string | null) => {
      const seen = new Set<string>();
      for (let step = 0; step < BEATS * 4; step++) for (const one of motion.eventsOfFrame({ seed: SEED, kind: 'rainbow', motionBars: step / 16, moves: [], cues: null, reducedMotion: false, screen })) seen.add(one.name);
      return seen;
    };
    expect(names(null).has('lightning.strike')).toBe(false);
    expect(names(null).has('lightning.glow')).toBe(false);
    expect(names('storm').has('lightning.strike')).toBe(true);
    expect(names('storm').has('lightning.glow')).toBe(true);
  });
});

describe("the tower's own lights (TOWER.core)", () => {
  it('at rest one band stands from the foot of the channel to its top, at the rest amount', () => {
    const lights = towerCore(ENDS, 0.2, 0, null);
    expect(lights.length).toBe(1);
    expect(lights[0].amount).toBe(TOWER.core.restAmount);
    expect(lights[0].amount).toBeGreaterThan(0);
    expect(lights[0].at[1]).toBeCloseTo((ENDS.topY + ENDS.footY) / 2, 9);
    expect(lights[0].along?.[1]).toBeCloseTo((ENDS.topY - ENDS.footY) / 2, 9);
    expect(lights[0].radiusM).toBeCloseTo(0.2 * TOWER.bolt.glowWideShare, 9);
  });
  it('a strike brighter than the rest takes the band; a fainter one leaves the rest', () => {
    expect(towerCore(ENDS, 0.2, TOWER.core.restAmount * 2, null)[0].amount).toBe(TOWER.core.restAmount * 2);
    expect(towerCore(ENDS, 0.2, TOWER.core.restAmount / 2, null)[0].amount).toBe(TOWER.core.restAmount);
  });
  it('a glow climbs: a second short band, from the foot at 0 to the top at 1, brightest at the middle, none at its ends', () => {
    expect(towerCore(ENDS, 0.2, 0, 0).length).toBe(1);
    expect(towerCore(ENDS, 0.2, 0, 1).length).toBe(1);
    const low = towerCore(ENDS, 0.2, 0, 0.25), mid = towerCore(ENDS, 0.2, 0, 0.5), high = towerCore(ENDS, 0.2, 0, 0.75);
    for (const one of [low, mid, high]) expect(one.length).toBe(2);
    expect(low[1].at[1]).toBeLessThan(mid[1].at[1]);
    expect(mid[1].at[1]).toBeLessThan(high[1].at[1]);
    expect(mid[1].amount).toBeCloseTo(TOWER.core.crawl.amount, 9);
    expect(low[1].amount).toBeLessThan(mid[1].amount);
    expect(mid[1].along?.[1]).toBeCloseTo(((ENDS.topY - ENDS.footY) * TOWER.core.crawl.longShare) / 2, 9);
  });
  it('the climb is read from the frame: the running glow, never one that waits', () => {
    expect(crawlShare(undefined)).toBeNull();
    expect(crawlShare([{ name: 'gust', share: 0.4 }])).toBeNull();
    expect(crawlShare([{ name: 'lightning.glow', share: 0.4, waiting: true }])).toBeNull();
    expect(crawlShare([{ name: 'lightning.glow', share: 0.4 }])).toBe(0.4);
  });
  it('the cloud inside stands thinner and dimmer than the frosted one (cover and bright under its 0.94 and 27), and paler than the dark marbles (cover over a half)', () => {
    expect(TOWER.inside.cover).toBeLessThan(0.94);
    expect(TOWER.inside.cover).toBeGreaterThan(0.5);
    expect(TOWER.inside.bright).toBeLessThan(27);
  });
  it("the core's colour is the tower's own: bluer than the world's lightning colour, blue its most", () => {
    const [r, g, b] = TOWER.core.rgb;
    expect(b).toBeGreaterThan(r);
    expect(r).toBeGreaterThan(g);
    expect(r / b).toBeLessThan(LIGHTNING.rgb[0] / LIGHTNING.rgb[2]);
  });
  it("reduced motion's glow (8.3): one rise and fall every 2 bars, the whole core and no climbing band", () => {
    const { bars, amount } = TOWER.core.slow;
    expect(bars).toBe(2);
    expect(slowGlow(0)).toBeCloseTo(0, 9);
    expect(slowGlow(bars / 2)).toBeCloseTo(amount, 9);
    expect(slowGlow(bars)).toBeCloseTo(0, 9);
    expect(slowGlow(bars * 3.25)).toBeCloseTo(slowGlow(bars * 0.25), 9);
    for (let k = 0; k <= 40; k += 1) { const one = slowGlow((bars * k) / 40); expect(one).toBeGreaterThanOrEqual(0); expect(one).toBeLessThanOrEqual(amount + 1e-9); }
    const rest = towerCore(ENDS, 0.2, 0, null), swollen = towerCore(ENDS, 0.2, 0, null, slowGlow(bars / 2));
    expect(swollen).toHaveLength(1);
    expect(swollen[0]!.amount).toBeCloseTo(rest[0]!.amount + amount, 9);
    // A strike's light, were one ever handed, is not added to: the brighter of the two stands.
    expect(towerCore(ENDS, 0.2, 5, null, amount)[0]!.amount).toBe(5);
  });
});
