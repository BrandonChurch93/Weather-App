// The clear day's far banks (PARTS row sunny-horizon-cloud; the lead's rulings of 1:34 AM and 3:00 AM MT, Dec 7, 2026).
// Two banks of small heaped cloud low over the line of `sunny`, a term of the one sky's program by one uniform. They
// stand in `sunny` alone and with the sun high alone; the layout sets their share of the height and the right bank's
// turn; and they are in the seen sky alone, so no mirror and no light takes them and the sea shows none.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SKY, SKY_PARTS, setSky, skyUniforms } from '../src/world/sky';
import { CLEAR_DAY, DAY_HEAPS } from '../src/world/sky/constants';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const at = (deg: number): [number, number, number] => [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)];
const heaps = (kind: string, sunDeg: number, layout?: string): number[] => {
  const u = skyUniforms();
  setSky(u, { sunDirection: at(sunDeg), sunAltitudeDeg: sunDeg, loop01: 0, kind, layout });
  return Array.from(u.uHeaps.value as number[]);
};

describe('the clear day\'s far banks', () => {
  it('stand in sunny alone: the first number is 0 in every other kind at every height of the sun', () => {
    expect(Object.keys(DAY_HEAPS.byKind)).toEqual(['sunny']);
    for (const kind of Object.keys(showcase.kinds)) for (const deg of [-30, 0, 7.5, 30, 60, 73.7]) {
      if (kind === 'sunny') continue;
      expect(heaps(kind, deg, 'desktop')[0], `${kind} ${deg}`).toBe(0);
    }
    expect(Array.from(skyUniforms().uHeaps.value as number[])).toEqual([0, 0, 0]);
  });

  it('come and go with the clear day\'s blue: whole with the sun high, none at dusk and none at night', () => {
    for (const deg of [CLEAR_DAY.sunDeg[1], 60, 73.7, 90]) expect(heaps('sunny', deg)[0], `${deg}`).toBe(1);
    for (const deg of [-90, -18, -6, 0, 7.5, CLEAR_DAY.sunDeg[0]]) expect(heaps('sunny', deg)[0], `${deg}`).toBe(0);
    let last = 0;
    for (let deg = CLEAR_DAY.sunDeg[0] + 1; deg <= CLEAR_DAY.sunDeg[1]; deg += 1) { const now = heaps('sunny', deg)[0]!; expect(now, `${deg}`).toBeGreaterThan(last); last = now; }
  });

  it('the layout sets the share of their heights over the line and the right bank\'s turn; no layout is the whole and no turn', () => {
    expect(heaps('sunny', 73.7)).toEqual([1, 1, 0]);
    for (const [layout, [share, turn]] of Object.entries(DAY_HEAPS.byLayout)) {
      expect(heaps('sunny', 73.7, layout), layout).toEqual([1, share, turn]);
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThanOrEqual(1);
    }
    // Desktop's readings stand where the picture has the right bank, so it is turned toward the sun's road there.
    expect(DAY_HEAPS.byLayout.desktop![1]).toBeLessThan(0);
    expect(DAY_HEAPS.at[1]![0] + DAY_HEAPS.byLayout.desktop![1]).toBeGreaterThan(0);
  });

  it('the sea takes no bank: the uniform is not handed to the panorama, and the water\'s program does not name it', () => {
    // The panorama's sky is the same program with only the named uniforms handed to it; one not handed stands at 0,
    // and the banks are entered only where the first number is over 0. So no mirror and no light of the ring's sees
    // them (the lead's decision 2 of 3:00 AM MT, Dec 7, 2026: the picture's sea shows none).
    expect(readFileSync('src/world/sky/panorama.ts', 'utf8')).not.toContain('uHeaps');
    expect(readFileSync('src/world/water/shaders.ts', 'utf8')).not.toContain('uHeaps');
    expect(SKY.split('if(uHeaps.x > 0.0 && ').length - 1).toBe(1);
    expect(SKY.split('uniform vec3 uClearDay, uClearDayLow, uHeaps;').length - 1).toBe(1);
  });

  it('are one term of the seen sky by named settings: the right bank the lower and the smaller, the heads no whiter than the picture\'s', () => {
    const [left, right] = DAY_HEAPS.at;
    expect(left![0]).toBeLessThan(left![1]);
    expect(left![1]).toBeLessThan(0);
    expect(right![0]).toBeGreaterThan(0);
    expect(right![0]).toBeLessThan(right![1]);
    expect(right![2]).toBeLessThan(left![2]);
    expect(right![3]).toBeLessThan(left![3]);
    // The picture's whitest head is 0.8 of the sun's seen light (constants.ts); the lit heads are entered under it.
    expect(DAY_HEAPS.white).toBeLessThanOrEqual(0.8);
    expect(DAY_HEAPS.dim).toBeLessThan(1);
    // The left bank is one rope that sinks toward the sun's road, and it stays over the line to its end.
    expect(DAY_HEAPS.sink).toBeGreaterThan(0);
    expect(left![2] - DAY_HEAPS.sink * (left![1] - left![0])).toBeGreaterThan(0);
    // The level a head must pass rises from the feet to the tops, so the feet join and only the heads stand apart.
    expect(DAY_HEAPS.cut[0]).toBeLessThan(DAY_HEAPS.cut[1]);
    // A bank ends by its own field: where the thinning is whole no head passes the feet's level, and no step cuts it.
    expect(DAY_HEAPS.thin).toBeGreaterThanOrEqual(1 - DAY_HEAPS.cut[0]);
    expect(SKY).not.toContain('step(1.0, thin)');
    // The field is the sky's own noise: no second texture and no clock.
    expect(SKY.split('uHeaps').length - 1).toBe(6);
    expect(SKY_PARTS['sunny-horizon-cloud']).toBe('DAY_HEAPS');
  });
});
