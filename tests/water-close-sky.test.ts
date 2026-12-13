import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { curtainsRead } from '../src/world/water/curtains';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { STORM, closeJoinWide, seaStorm, stormCloseSky } from '../src/world/water/storm';

const KINDS = Object.keys(JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds as Record<string, unknown>);
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

// The sky a storm's sea gives back with the camera close (src/world/water/storm.ts, STORM.closeSky): a first making
// of Dec 12, 2026 for the film's shots 13 (blizzard) and 18 (tornado).
describe("a storm's sea with the camera close: the sky it gives back", () => {
  it('is named for storm kinds the showcase has, read higher than the mirrored ray', () => {
    for (const [kind, high] of Object.entries(STORM.closeSky)) {
      expect(KINDS, kind).toContain(kind);
      expect(seaStorm(kind), kind).toBeGreaterThan(0);
      expect(high, kind).toBeGreaterThan(1);
      expect(stormCloseSky(kind)).toBe(high);
    }
    expect(stormCloseSky('tornado')).not.toBeNull();
    expect(stormCloseSky('blizzard')).not.toBeNull();
    expect(stormCloseSky(null)).toBeNull();
    expect(stormCloseSky('sunny')).toBeNull();
  });

  it('with the camera at rest every layout keeps its own read, to the bit', () => {
    for (const kind of Object.keys(STORM.closeSky)) for (const layout of LAYOUTS) {
      expect(curtainsRead(kind, layout, 0), `${kind} ${layout}`).toEqual(curtainsRead('hurricane', layout, 0)); // a storm with no close sky of its own
      expect(curtainsRead(kind, layout, 0).skyLow).toBe(WATER.skyLow[layout]);
    }
  });

  it('with the camera close the read is the kind\'s own, and it rises evenly with the nearness', () => {
    for (const [kind, high] of Object.entries(STORM.closeSky)) for (const layout of LAYOUTS) {
      expect(curtainsRead(kind, layout, 1).skyLow).toBeCloseTo(high, 12);
      let last = curtainsRead(kind, layout, 0).skyLow;
      for (let i = 1; i <= 400; i++) {
        const now = curtainsRead(kind, layout, i / 400).skyLow;
        expect(now).toBeGreaterThan(last);
        expect(now - last).toBeLessThan(0.02);
        last = now;
      }
      // Nothing else of the read turns with the nearness.
      const rest = curtainsRead(kind, layout, 0), near = curtainsRead(kind, layout, 1);
      expect([near.fallOver, near.farLift, near.skyLift]).toEqual([rest.fallOver, rest.farLift, rest.skyLift]);
    }
  });

  it('the join of sea and sky widens only under Blizzard\'s close read: Tornado and every other read keep their line', () => {
    expect(closeJoinWide(STORM.closeSky.tornado)).toBe(1);
    expect(closeJoinWide(1)).toBe(1);
    for (const layout of LAYOUTS) {
      expect(closeJoinWide(WATER.skyLow[layout]), layout).toBe(1);
      expect(closeJoinWide(curtainsRead('tornado', layout, 1).skyLow), layout).toBe(1);
      expect(closeJoinWide(curtainsRead('blizzard', layout, 0).skyLow), layout).toBe(1);
      // Blizzard, close: the far sea is lost in the pale band, as on the approved Showcase Blizzard; by eye, not fitted.
      expect(closeJoinWide(curtainsRead('blizzard', layout, 1).skyLow), layout).toBeGreaterThan(8);
      expect(closeJoinWide(curtainsRead('blizzard', layout, 1).skyLow), layout).toBeLessThan(14);
    }
    expect(STORM.closeJoin.over).toBeGreaterThan(STORM.closeSky.tornado);
    expect(STORM.closeJoin.over).toBeLessThan(STORM.closeSky.blizzard);
    // The sea's own text holds the same sum, once.
    const text = backgroundFrag(4);
    expect(text.split('uHorizonSoft * (1.0 + ').length).toBe(2);
    expect(text).toContain('max(mix(1.0, uSkyLow, close) - ');
  });

  it('every kind with no close sky of its own reads as before', () => {
    for (const kind of ['hurricane', 'dust', 'windy', 'thunderstorm', 'rain', 'cloudy']) for (const layout of LAYOUTS) {
      expect(stormCloseSky(kind)).toBeNull();
      expect(curtainsRead(kind, layout, 1).skyLow, `${kind} ${layout}`).toBe(WATER.skyLow[layout]);
    }
  });
});
