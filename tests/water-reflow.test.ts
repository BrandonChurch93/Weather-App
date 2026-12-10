// The sea through a change of size (kit/FAULTS.md row 340): the three weights of src/world/water/reflow.ts, and that
// the pipeline and the sea's shader are the ones that read them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { reflowUp, reflowWeight, relayPlace, relayWave, tapFold } from '../src/world/water/reflow';
import { WATER } from '../src/world/water/settings';
import { REFLOW_TURN } from '../src/world/sky/constants';

const perSet = Math.floor(WATER.trains / WATER.tileM.length);
const shares = Array.from({ length: 121 }, (_, i) => i / 120);
const pairs = [['iphone', 'ipad'], ['ipad', 'desktop'], ['iphone', 'desktop']] as const;

describe('the relay of the sea in a change of size', () => {
  it('stands at the smaller layout at one end and at the larger at the other, and never goes back', () => {
    for (const [small, large] of pairs) {
      expect(reflowUp(small, large)).toBe(true);
      expect(reflowUp(large, small)).toBe(false);
      expect(relayPlace(small, large, 0)).toBe(0);
      expect(relayPlace(small, large, 1)).toBe(1);
      expect(relayPlace(large, small, 0)).toBe(1);
      expect(relayPlace(large, small, 1)).toBe(0);
      for (let i = 1; i < shares.length; i++) {
        expect(relayPlace(small, large, shares[i])).toBeGreaterThanOrEqual(relayPlace(small, large, shares[i - 1]));
        expect(relayPlace(large, small, shares[i])).toBeLessThanOrEqual(relayPlace(large, small, shares[i - 1]));
      }
    }
  });

  it('meets the same frames in reverse on the way back', () => {
    for (const [small, large] of pairs) for (const s of shares) {
      expect(relayPlace(large, small, 1 - s)).toBeCloseTo(relayPlace(small, large, s), 12);
      expect(reflowWeight(large, small, 1 - s)).toBeCloseTo(1 - reflowWeight(small, large, s), 12);
    }
  });

  it('holds the smaller layout longer: at the half of the move the relay is not yet at its half', () => {
    expect(WATER.reflow.hold).toBeGreaterThan(1);
    expect(relayPlace('iphone', 'ipad', 0.5)).toBeLessThan(0.5);
    expect(relayPlace('ipad', 'iphone', 0.5)).toBeLessThan(0.5);
  });

  it('moves the numbers with the waves: the weight of the larger layout is the relay\'s place', () => {
    for (const [small, large] of pairs) for (const s of shares) {
      expect(reflowWeight(small, large, s)).toBeCloseTo(relayPlace(small, large, s), 12);
      expect(1 - reflowWeight(large, small, s)).toBeCloseTo(relayPlace(large, small, s), 12);
    }
    expect(reflowWeight('iphone', 'ipad', 0)).toBe(0);
    expect(reflowWeight('iphone', 'ipad', 1)).toBe(1);
    expect(reflowWeight('ipad', 'iphone', 0)).toBe(0);
    expect(reflowWeight('ipad', 'iphone', 1)).toBe(1);
  });

  it('hands every long wave over once, each at its own place, whole at both ends', () => {
    const places = new Set<number>();
    for (let j = 0; j < perSet; j++) {
      expect(relayWave(j, perSet, 0)).toEqual({ larger: false, height: 1 });
      expect(relayWave(j, perSet, 1)).toEqual({ larger: true, height: 1 });
      let turns = 0, was = false, lowest = 1, highest = 0, at = 0;
      for (let i = 0; i <= 2000; i++) {
        const now = relayWave(j, perSet, i / 2000);
        if (now.larger !== was) { turns += 1; was = now.larger; }
        if (now.height < lowest) { lowest = now.height; at = i; }
        highest = Math.max(highest, now.height);
      }
      expect(turns).toBe(1);
      expect(lowest).toBeGreaterThanOrEqual(0);
      expect(highest).toBe(1);
      expect(lowest).toBeLessThan(0.01); // it changes hands at nothing
      places.add(at);
    }
    expect(places.size).toBe(perSet); // no two waves hand over at the same place
  });

  it('keeps all but a few long waves whole at any frame', () => {
    for (const s of shares) {
      let sunk = 0;
      for (let j = 0; j < perSet; j++) if (relayWave(j, perSet, s).height < 1) sunk += 1;
      expect(sunk).toBeLessThanOrEqual(Math.ceil(2 * WATER.reflow.dip * perSet) + 1);
    }
  });
});

describe('the fold of a layout of four reads onto two', () => {
  const flip = REFLOW_TURN.at['iphone>ipad'], back = REFLOW_TURN.at['ipad>iphone'];

  it('is nothing at rest and between two layouts that read as many', () => {
    expect(tapFold('iphone', 'iphone', 'iphone', 0.5, 0.5)).toBe(0);
    for (const s of shares) {
      expect(tapFold('ipad', 'ipad', 'desktop', s, REFLOW_TURN.at['ipad>desktop'])).toBe(0);
      expect(tapFold('desktop', 'ipad', 'desktop', s, REFLOW_TURN.at['ipad>desktop'])).toBe(0);
      expect(tapFold('ipad', 'iphone', 'ipad', s, flip)).toBe(0); // the layout of two reads never folds
    }
  });

  it('is whole where the layout\'s word turns and nothing a fold\'s length from it', () => {
    expect(tapFold('iphone', 'iphone', 'ipad', 0, flip)).toBe(0);
    expect(tapFold('iphone', 'iphone', 'ipad', flip - WATER.reflow.fold, flip)).toBe(0);
    expect(tapFold('iphone', 'iphone', 'ipad', flip, flip)).toBe(1);
    expect(tapFold('iphone', 'ipad', 'iphone', back, back)).toBe(1);
    expect(tapFold('iphone', 'ipad', 'iphone', back + WATER.reflow.fold, back)).toBeCloseTo(0, 12);
    expect(tapFold('iphone', 'ipad', 'iphone', 1, back)).toBe(0);
    for (let i = 1; i < shares.length; i++) {
      expect(tapFold('iphone', 'iphone', 'ipad', shares[i], flip)).toBeGreaterThanOrEqual(tapFold('iphone', 'iphone', 'ipad', shares[i - 1], flip));
      expect(tapFold('iphone', 'ipad', 'iphone', shares[i], back)).toBeLessThanOrEqual(tapFold('iphone', 'ipad', 'iphone', shares[i - 1], back));
    }
  });
});

describe('the pipeline and the shader read them', () => {
  const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
  const shaders = readFileSync(new URL('../src/world/water/shaders.ts', import.meta.url), 'utf8');

  it('the pipeline hands the relay, the fold and the weight to the sea, and its own list at rest', () => {
    expect(pipeline).toContain("import { reflowUp, reflowWeight, relayPlace, relayWave, tapFold } from './water/reflow';");
    expect(pipeline).toContain('bgMat.uniforms.uTapFold.value = resized ? tapFold(layout, reflow!.from, reflow!.to, reflow!.share, REFLOW_TURN.at[`${reflow!.from}>${reflow!.to}`] ?? 0.5) : 0;');
    expect(pipeline).toContain('const turn = relayWave(j, perSet, place), of = turn.larger ? hi : lo, v = of.a[j]; relayA[j].set(v.x, v.y, v.z * turn.height, v.w); relayPh[j] = of.pa[j];');
    expect(pipeline).toContain('if (!resized) return [...of(layout)];');
    expect(pipeline).toContain('u.uSeaA.value = own.a; u.uSeaPhA.value = own.pa; u.uSeaB.value = own.b; u.uSeaPhB.value = own.pb; bgMat.uniforms.uLostA.value = own.lostA; bgMat.uniforms.uLostB.value = own.lostB;');
  });

  it('the shader folds only where a layout reads more than two, and by uTapFold alone', () => {
    expect(shaders).toContain('uniform float uTapFold;');
    expect(shaders).toContain('#if FOOTA > 2');
    expect(shaders.match(/uTapFold/g)!.length).toBeGreaterThanOrEqual(6);
  });
});
