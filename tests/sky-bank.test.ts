import { describe, expect, it } from 'vitest';
import { BANK, DECK } from '../src/world/sky/constants';
import { bandOutside, bankAt, coverMean } from '../src/world/sky/shaders';

const deg = Math.PI / 180;
/** A place r km out, beta degrees to the right of the sun's bearing: [across, toward the sun]. */
const at = (r: number, beta: number): [number, number] => [r * Math.sin(beta * deg), r * Math.cos(beta * deg)];

describe('the bank: where the cover from the data is gathered (D90)', () => {
  it('is a slow field: every wave is a hundred km long or more', () => {
    for (const km of BANK.waveKm) expect(km).toBeGreaterThanOrEqual(100);
  });

  it('for the rainbow kind lies low toward the side of the sun', () => {
    for (const r of [12, 16, 22, 30]) for (const beta of [0, 8, 16]) expect(bankAt(...at(r, beta))).toBeGreaterThan(0.9);
  });

  it('leaves the top and the side away from the sun clear', () => {
    expect(bankAt(0, 0)).toBeLessThan(0.05);
    for (const r of [5, 12, 22, 30]) for (const beta of [34, 50, 60, 70]) expect(bankAt(...at(r, beta))).toBeLessThan(0.05);
  });

  it('keeps the mean: the masses hold their share of the cover from the data', () => {
    expect(DECK.massShare).toBeGreaterThan(0);
    expect(DECK.massShare).toBeLessThan(1);
    expect(DECK.massCoverCap).toBeLessThanOrEqual(1);
  });

  it('with the masses capped, the bands outside the bank bring the mean cover back to the data (D99)', () => {
    const mean = coverMean(bandOutside);
    expect(mean.all).toBeCloseTo(DECK.cover, 3);
    expect(Math.abs(mean.all - 0.72)).toBeLessThan(0.05);
    // The cap binds: the masses hold less of the sky than their share of the data's cover.
    expect(mean.masses).toBeLessThan(DECK.cover * DECK.massShare);
    expect(mean.masses + mean.bands).toBeCloseTo(mean.all, 9);
    expect(bandOutside).toBeGreaterThan(0);
    expect(bandOutside).toBeLessThanOrEqual(1);
  });
});
