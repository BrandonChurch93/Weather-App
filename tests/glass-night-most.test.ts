// THE ONE NIGHT LIGHT (LAB, Dec 15, 2026, the lead's D1970 B items 2 and 3). By night no forming small body's vapour
// takes more of light() than GLASS.smallArrival.nightMost, whatever its dress names: a dress that names more is brought
// down to it by how far it is night (the share the frame's uVapourNight runs by), a dress at or under it is as it was.
// How far it is night is the glass's own (vapourNightBy, GLASS.smallArrival.nightDeg), even between its two heights.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS, vapourNightBy } from '../src/world/glass/settings';

const dress = readFileSync(new URL('../src/world/glass/dress.ts', import.meta.url), 'utf8');
const most = GLASS.smallArrival.nightMost;
const capped = (fill: readonly number[], sun: number, by: number) => ({ fill: fill.map((v, i) => v + (Math.min(v, most.fill[i]) - v) * by), sun: sun + (Math.min(sun, most.sun) - sun) * by });

describe('the one night light of a forming small body', () => {
  it('the dress holds its day shares and the night\'s caps only where it holds the night line', () => {
    expect(dress.split('if (own.uVapourNight) { const most = GLASS.smallArrival.nightMost,')).toHaveLength(2);
    expect(dress).toContain('night: new THREE.Vector3(Math.min(day.x, most.fill[0]), Math.min(day.y, most.fill[1]), Math.min(day.z, most.fill[2])), sun, sunNight: Math.min(sun, most.sun) };');
  });

  it('at each draw the shares run from the day\'s to the caps by the frame\'s pale share over the settings\' own, times the body\'s night share', () => {
    expect(dress.split('if (nightMost) { const by = (of.y / GLASS.smallArrival.night[1]) * share;')).toHaveLength(2);
    expect(dress).toContain('.lerpVectors(nightMost.day, nightMost.night, by);');
    expect(dress).toContain('.y = nightMost.sun + (nightMost.sunNight - nightMost.sun) * by;');
  });

  it('a dress over the caps comes down to them by night and is whole by day; a dress at or under them is not moved', () => {
    const over = [19.5, 0.6, 0.1], overSun = 0.9;
    expect(capped(over, overSun, 0)).toEqual({ fill: over, sun: overSun });
    expect(capped(over, overSun, 1)).toEqual({ fill: [...most.fill], sun: most.sun });
    const under = [5.2, 0.09, 0], underSun = 0.22;
    for (const by of [0, 0.3, 1]) expect(capped(under, underSun, by)).toEqual({ fill: under, sun: underSun });
    expect(capped([...most.fill], most.sun, 1)).toEqual({ fill: [...most.fill], sun: most.sun });
  });

  it('how far it is night runs even between the two heights, with no step', () => {
    const [from, full] = GLASS.smallArrival.nightDeg;
    expect(full).toBeLessThan(from);
    expect(vapourNightBy(from + 5)).toBe(0);
    expect(vapourNightBy(from)).toBe(0);
    expect(vapourNightBy(full)).toBe(1);
    expect(vapourNightBy(full - 30)).toBe(1);
    for (let deg = from; deg > full; deg -= 0.05) {
      const a = vapourNightBy(deg), b = vapourNightBy(deg - 0.05);
      expect(b).toBeGreaterThanOrEqual(a);
      expect(b - a).toBeLessThan(0.05 / (from - full) + 1e-9);
    }
  });
});
