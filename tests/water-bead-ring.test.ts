import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { BEAD_RING, beadCount, beadRing } from '../src/world/water/bead';
import { DROP, dropDrip } from '../src/world/glass/drop';
import { MOTION } from '../src/world/shared/motion';
import { RAIN } from '../src/world/weather/settings';

// The ring where Humidity's bead lands (kit/spec/MOTION.md 6.2: the bead "starts a ring on the sea"). A first form:
// one packet drawn by the sea's own text at the instant the glass's falling bead (dropDrip) meets the sea.
describe('the ring where Humidity\'s bead lands', () => {
  const loopSec = 4, g = MOTION.g, S = RAIN.S;
  const level = (percent: number) => DROP.bubbles.floor + percent * (DROP.marks.to - DROP.bubbles.floor);
  const drop = (lv: number, x = 0.3, z = -0.2) => [{ part: 'drop', at: { position: [x, 0.62, z] as const, scale: [1, 1, 1] as const }, box: [0.5, 1.0, 0.5] as const, values: { level: lv } }];
  const high = 0.62 - 0.5 + DROP.bead * 1.0; // the hanging bead's middle over the resting sea, m

  it('falls as often as the drop says: none under its first mark or under reduced motion, one a loop, two a loop', () => {
    expect(beadCount(level(DROP.drip.one - 0.05), false)).toBe(0);
    expect(beadCount(level(DROP.drip.one + 0.05), false)).toBe(1);
    expect(beadCount(level(DROP.drip.two + 0.05), false)).toBe(2);
    expect(beadCount(level(DROP.drip.two + 0.05), true)).toBe(0);
  });

  it('is born when the glass\'s bead meets the sea: the ring\'s age is the time since the bead fell through the water\'s level', () => {
    for (const lv of [level(0.6), level(0.9)]) {
      let landed = 0;
      for (let i = 0; i < 4000; i++) {
        const loop = i / 4000, drip = dropDrip(lv, loop, loopSec, g, S, false), ring = beadRing(drop(lv), loop, loopSec, false, g, S);
        expect(drip).not.toBeNull();
        expect(ring[2]).toBeGreaterThanOrEqual(0);
        expect(ring[3]).toBeGreaterThanOrEqual(0);
        expect(ring[3]).toBeLessThanOrEqual(1);
        if (drip![1] === 1 && drip![0] >= high) { landed++; expect(ring[2]).toBeCloseTo(Math.sqrt((2 * drip![0]) / g) - Math.sqrt((2 * high) / g), 6); }
      }
      expect(landed).toBeGreaterThan(100);
    }
  });

  it('is strong at its birth, spent by the end of its life, and one at a time', () => {
    const lv = level(0.6), period = loopSec * S;
    let most = 0, least = 1, oldest = 0;
    for (let i = 0; i < 4000; i++) { const r = beadRing(drop(lv), i / 4000, loopSec, false, g, S); most = Math.max(most, r[3]); least = Math.min(least, r[3]); oldest = Math.max(oldest, r[2]); }
    expect(most).toBeGreaterThan(0.99);
    expect(least).toBeLessThan(0.01);
    expect(oldest).toBeLessThanOrEqual(period);
  });

  it('stands under the drop\'s foot, and nowhere without a drop, a falling bead or motion', () => {
    const r = beadRing(drop(level(0.6), 0.3, -0.2), 0.9, loopSec, false, g, S);
    expect([r[0], r[1]]).toEqual([0.3, -0.2]);
    expect(beadRing([], 0.9, loopSec, false, g, S)[3]).toBe(0);
    for (let i = 0; i < 200; i++) {
      expect(beadRing(drop(level(0.2)), i / 200, loopSec, false, g, S)[3]).toBe(0);
      expect(beadRing(drop(level(0.6)), i / 200, loopSec, true, g, S)[3]).toBe(0);
    }
  });

  it('is drawn by the sea\'s own text after the rain\'s rings, read only where a ring stands, and handed over by the feet', () => {
    const src = backgroundFrag(WATER.trains);
    const rings = src.indexOf('sl += ring; slow += ring;'), bead = src.indexOf('if(uBeadRing.w > 0.0){');
    expect(rings).toBeGreaterThan(0);
    expect(bead).toBeGreaterThan(rings);
    expect(src).toContain('uniform vec4 uBeadRing;');
    expect(src.slice(bead, bead + 900)).toContain('sl += bead; slow += bead;');
    expect(BEAD_RING.slope).toBeGreaterThan(0);
    expect(BEAD_RING.crests).toBeGreaterThanOrEqual(1);
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('bgMat.uniforms.uBeadRing = { value: feetRings.bead };');
    expect(pipeline).toContain('feetHere = feetRings.stand(frame.objects, frame.reducedMotion === true);');
  });
});
