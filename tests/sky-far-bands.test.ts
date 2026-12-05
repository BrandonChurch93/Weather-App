import { describe, expect, it } from 'vitest';
import { DECK } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';

/** The share of the far reading at a sight line elev degrees up, as the shader reckons it. */
const farRun = (elev: number) => 1 - Math.exp(-(DECK.topKm - DECK.baseKm) / (Math.sin((elev * Math.PI) / 180) + DECK.curve) / DECK.farBandRunKm);

describe('the far bands: a low sight line averages the bands shorter than its run through the layer (D190)', () => {
  it('reads the bands field larger across and along where the run through the layer is long', () => {
    const body = SKY;
    expect(body).toContain('float farRun = 1.0 - exp(-');
    expect(body).toContain('n = mix(n, texture(uNoise, vec3(q.x / ');
    expect(body).toContain('(1.0 - soft) * (1.0 - farRun)');
    expect(DECK.farBandTimes).toBeGreaterThan(1);
    expect(DECK.farBandLongTimes).toBeGreaterThan(1);
    expect(DECK.farBandRunKm).toBeGreaterThan(0);
  });

  it('is mostly the far reading in the lowest degrees and mostly the near one overhead, with no step between', () => {
    expect(farRun(1)).toBeGreaterThan(0.9);
    expect(farRun(3)).toBeGreaterThan(0.6);
    expect(farRun(30)).toBeLessThan(0.2);
    expect(farRun(90)).toBeLessThan(0.1);
    let last = farRun(0);
    for (let e = 0.25; e <= 90; e += 0.25) {
      const v = farRun(e);
      expect(v).toBeLessThan(last);
      expect(last - v).toBeLessThan(0.06);
      last = v;
    }
  });

  it('puts a far streak about a degree apart a few degrees up, where the near bands were a few px', () => {
    // The height of the layer's middle over the slope gives the distance; one tile across at that distance, in degrees.
    const mid = (DECK.topKm + DECK.baseKm) / 2;
    const apart = (elev: number, tile: number) => {
      const y = Math.sin((elev * Math.PI) / 180) + DECK.curve;
      const far = mid / y;
      return (Math.atan(tile / far) * 180) / Math.PI * y;
    };
    expect(apart(3, DECK.tileAcrossKm)).toBeLessThan(0.4);
    expect(apart(3, DECK.tileAcrossKm * DECK.farBandTimes)).toBeGreaterThan(0.5);
    expect(apart(3, DECK.tileAcrossKm * DECK.farBandTimes)).toBeLessThan(3);
  });
});
