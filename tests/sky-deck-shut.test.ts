// The deck that is shut all round (DECK_SHUT): a storm's sky has no open side, no gap and no clear air under its
// edge (fault 110), and by night its under side is seen in billows, not as one flat colour.
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { DECK_SHUT, NIGHT, STAND_IN_NOTES } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import showcase from '../config/showcase.json';

const secondOf = (kind: string | null): number => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0.3, -0.22, -0.93], sunAltitudeDeg: -13, loop01: 0, visibilityMiles: 9, kind });
  return (u.uNightCloud.value as number[])[1];
};

describe('the deck that is shut all round', () => {
  it('is shut in the storm and open in every other kind, the Now kind first', () => {
    expect(DECK_SHUT.kinds).toContain('thunderstorm');
    for (const kind of DECK_SHUT.kinds) {
      expect(Object.keys(showcase.kinds)).toContain(kind);
      // A kind that shows no cloud by night has no deck to shut.
      expect(NIGHT.clearKinds).not.toContain(kind);
      expect(NIGHT.partKinds).not.toContain(kind);
      expect(secondOf(kind)).toBe(1);
    }
    for (const kind of Object.keys(showcase.kinds)) if (!DECK_SHUT.kinds.includes(kind)) expect(secondOf(kind)).toBe(0);
    expect(secondOf(null)).toBe(0);
  });

  it('has no front, no gap, no field edge and no thinning at the line where it is shut (fault 110)', () => {
    const cloud = SKY.slice(SKY.indexOf('vec4 skyCloud('), SKY.indexOf('vec3 skyGlow('));
    expect(cloud).toContain('float shut = uNightCloud.y;');
    expect(cloud).toContain('thick = max(thick, shut);');
    expect(cloud).toMatch(/max\(thick \* \(1\.0 - w\), shut\)\);/);
    expect(cloud).toContain('inside = max(inside, shut * (1.0 - open));');
    expect(cloud).toMatch(/float runShare = w \* \(1\.0 - shut\) \*/);
    expect(cloud).toMatch(/float hide = seen \* mix\(smoothstep\(0\.0, [0-9.]+, d\.y\), 1\.0, max\(bodies \* [0-9.]+, shut\)\);/);
  });

  it('reads its under side on a chart that closes round the horizon, with guarded maths only', () => {
    const relief = SKY.slice(SKY.indexOf('vec3 skyDeckRelief('), SKY.indexOf('vec4 skyBody('));
    expect(relief.length).toBeGreaterThan(200);
    expect(relief).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(/);
    expect(relief).toContain('safeAtan(up.x, -up.z)');
    // A whole number of the field's tiles round the horizon, for the billows and for the masses: no seam behind.
    expect(Number.isInteger(DECK_SHUT.chart.turns)).toBe(true);
    expect(Number.isInteger(DECK_SHUT.chart.turns / DECK_SHUT.mass.times)).toBe(true);
    // The logarithm's argument stays over 0 at the line.
    expect(DECK_SHUT.chart.floor).toBeGreaterThan(0);
    // The blurred copy reads the mean of both fields, so the sea is lit by the deck's mean and not by a billow.
    expect(relief.split(', 0.5, soft)').length - 1).toBe(2);
    // Nothing in it reads the frame or the loop: the field stands still.
    expect(relief).not.toMatch(/uLoop|uTime/);
  });

  it('keeps the hollows darker than the billows in every colour, and its shares inside 0 to 1', () => {
    for (let i = 0; i < 3; i += 1) {
      expect(DECK_SHUT.dark[i]).toBeGreaterThan(0);
      expect(DECK_SHUT.light[i]).toBeGreaterThan(DECK_SHUT.dark[i]);
    }
    expect(DECK_SHUT.edge[1]).toBeGreaterThan(DECK_SHUT.edge[0]);
    expect(DECK_SHUT.mass.edge[1]).toBeGreaterThan(DECK_SHUT.mass.edge[0]);
    for (const share of [DECK_SHUT.mass.least, DECK_SHUT.core.share, DECK_SHUT.veil.most]) {
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThan(1);
    }
    expect(DECK_SHUT.core.to).toBeGreaterThan(DECK_SHUT.core.from);
    expect(DECK_SHUT.overhead[1]).toBeGreaterThan(DECK_SHUT.overhead[0]);
    expect(DECK_SHUT.veil.top).toBeGreaterThan(0);
  });

  it('is named as a stand-in for the marched layer\'s own form', () => {
    expect(STAND_IN_NOTES.join('\n')).toMatch(/shut deck/);
  });
});
