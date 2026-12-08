// The deck that is shut all round (DECK_SHUT): a storm's sky has no open side, no gap and no clear air under its
// edge (fault 110), and by night its under side is seen in billows, not as one flat colour.
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { DECK_SHUT, NIGHT, STAND_IN_NOTES } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import { nightAround } from '../src/world/sky/air';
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
    const relief = SKY.slice(SKY.indexOf('float skyDeckHeap('), SKY.indexOf('vec4 skyBody('));
    expect(relief.length).toBeGreaterThan(200);
    expect(relief).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(/);
    expect(relief).toContain('safeAtan(up.x, -up.z)');
    // A whole number of the field's tiles round the horizon for each of its three reads: no seam behind.
    for (const read of [DECK_SHUT.mass, DECK_SHUT.puff, DECK_SHUT.fine]) {
      expect(Number.isInteger(read.turns)).toBe(true);
      expect(read.turns).toBeGreaterThan(0);
      expect(read.tall).toBeGreaterThan(0);
    }
    // The masses are the largest read and the fine break the smallest (ruling 2: heaped masses, not level streaks).
    expect(DECK_SHUT.mass.turns).toBeLessThan(DECK_SHUT.puff.turns);
    expect(DECK_SHUT.puff.turns).toBeLessThan(DECK_SHUT.fine.turns);
    // The logarithm's argument stays over 0 at the line.
    expect(DECK_SHUT.chart.floor).toBeGreaterThan(0);
    // The blurred copy reads the mean of the field, so the sea is lit by the deck's mean and not by a mass.
    expect(relief).toContain('mix(heap, 0.5, soft)');
    expect(relief.split('(1.0 - soft)').length - 1).toBe(2);
  });

  it('billows by a stream that returns each loop and does not drift (MOTION 2.3)', () => {
    const relief = SKY.slice(SKY.indexOf('float skyDeckHeap('), SKY.indexOf('vec4 skyBody('));
    // The loop enters only as the sine and the cosine of one whole turn a loop: the same field at loop 0 and loop 1.
    expect(relief).toContain('float turn = 6.28318530718 * uLoop;');
    expect(relief.split('uLoop').length - 1).toBe(1);
    expect(relief).not.toMatch(/uTime|uFrame/);
    // It moves the field's third coordinate alone, never the bearing or the height: every mass stays where it is.
    expect(relief).not.toMatch(/az \+|az -/);
    expect(relief.split('* swing').length - 1).toBe(2);
    for (const swing of [DECK_SHUT.swing.mass, DECK_SHUT.swing.fine]) {
      expect(swing).toBeGreaterThan(0);
      // Under a sixteenth of a tile either way: the masses' own grain is a quarter of a tile.
      expect(swing).toBeLessThan(1 / 16);
    }
  });

  it('thins toward the frame\'s left and stands thick toward its right, with no warm colour (ruling 1)', () => {
    const side = DECK_SHUT.side;
    // The core stands to the right of the heading, the thin side to the left.
    expect(side.coreDeg).toBeGreaterThan(0);
    expect(side.coreDeg).toBeLessThan(180);
    expect(side.across[0]).toBeLessThan(side.across[1]);
    const luma = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    // The picture's low sky, left over right: 55.3 over 24.0 by the keeper's measure (kit/sheets/thunderstorm.md 4.6),
    // 2.3 in display values. The setting's ratio in light stands inside 2.3 by a quarter either way of its logarithm.
    const ratio = luma(side.thinLow) / luma(side.coreLow);
    expect(ratio).toBeGreaterThan(2.3 / 1.25);
    expect(ratio).toBeLessThan(2.3 * 1.25);
    // High up the sides differ less than at the line, and the thin side is never the darker.
    const high = luma(side.thinHigh) / luma(side.coreHigh);
    expect(high).toBeGreaterThanOrEqual(1);
    expect(high).toBeLessThan(ratio);
    // No warm colour: on the thin side the light is the night's own made paler, so its blue is never under its red
    // once it lies on the ground's mean and the under side's light, in the hollows and on the masses.
    for (const tone of [DECK_SHUT.dark, DECK_SHUT.light]) expect(nightAround[2] * tone[2] * side.thinLow[2]).toBeGreaterThan(nightAround[0] * tone[0] * side.thinLow[0]);
    // The lit masses stand larger on the thin side and the hollows wider on the core's.
    expect(side.heap[0]).toBeGreaterThan(side.heap[1]);
    const relief = SKY.slice(SKY.indexOf('float skyDeckBillow('), SKY.indexOf('vec4 skyBody('));
    expect(relief).toContain('safeNormalize2(up.xz)');
    // Nothing of it reads the sun: it is the storm's shape, not the sun's place.
    expect(relief).not.toMatch(/uSunDir|uSunCol|uSunSeen/);
  });

  it('keeps the hollows darker than the masses in every colour, and its shares inside 0 to 1', () => {
    for (let i = 0; i < 3; i += 1) {
      expect(DECK_SHUT.dark[i]).toBeGreaterThan(0);
      expect(DECK_SHUT.light[i]).toBeGreaterThan(DECK_SHUT.dark[i]);
    }
    expect(DECK_SHUT.edge[1]).toBeGreaterThan(DECK_SHUT.edge[0]);
    for (const share of [DECK_SHUT.core.share, DECK_SHUT.veil.most]) {
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThan(1);
    }
    expect(DECK_SHUT.under.most).toBeGreaterThan(1);
    expect(DECK_SHUT.under.step).toBeGreaterThan(0);
    expect(DECK_SHUT.core.to).toBeGreaterThan(DECK_SHUT.core.from);
    expect(DECK_SHUT.overhead[1]).toBeGreaterThan(DECK_SHUT.overhead[0]);
    expect(DECK_SHUT.veil.top).toBeGreaterThan(0);
  });

  it('is named as a stand-in for the marched layer\'s own form', () => {
    expect(STAND_IN_NOTES.join('\n')).toMatch(/shut deck/);
  });
});
