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

  it('gives the eye less of a far band\'s even light, and none of the field\'s edge as a circle (D205)', () => {
    expect(SKY).toContain('* (1.0 - farRun * ');
    expect(DECK.farLitShut).toBeGreaterThan(0);
    expect(DECK.farLitShut).toBeLessThanOrEqual(1);
    // The edge's distance changes with the bearing and lies farther on the side away from the sun; the measure stays
    // over nought whatever the field reads (the noise is 0 to 1).
    expect(SKY).toContain('float rim = dist * (1.0 + ');
    expect(SKY).toContain(', rim), 1.0, w * (1.0 - uDeckWhole));');
    expect(DECK.fieldEdgeRag).toBeGreaterThan(0);
    expect(DECK.fieldEdgeRag).toBeLessThan(1);
    expect(DECK.fieldEdgeAwayTimes).toBeGreaterThanOrEqual(1);
    expect(DECK.fieldEdgeSunCos[0]).toBeLessThan(DECK.fieldEdgeSunCos[1]);
  });

  it('lights the sheet toward its rim from the open horizon and sky, none of it overhead (D205)', () => {
    expect(SKY).toContain('vec3 underEdge = (ringDay * ');
    expect(SKY).toContain('+ underEdge + zen');
    const step = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const share = (km: number) => step(DECK.underEdgeKm[0], DECK.underEdgeKm[1], km);
    // Overhead to 60 degrees up the layer's base is under 1 km out; two thirds down the frames it is 9 to 13 km out.
    expect(share(DECK.baseKm / Math.tan((60 * Math.PI) / 180))).toBe(0);
    expect(share(DECK.underEdgeKm[0])).toBe(0);
    expect(share(9)).toBeGreaterThan(0.5);
    expect(share(13)).toBe(1);
    expect(DECK.underEdgeShare).toBeGreaterThan(0);
    expect(DECK.underEdgeSky).toBeGreaterThan(0);
    expect(DECK.underEdgeSunCos[0]).toBeLessThan(DECK.underEdgeSunCos[1]);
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
