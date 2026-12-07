// A day sheet's relief and its pale band over the line (src/world/sky/constants.ts DECK_RELIEF; the lead's ruling of
// 7:00 PM MT, Dec 6, 2026): the storm's heap called for the sheet as it is seen, with two thick sides and an open
// middle. Authored shares of the sheet's seen light; the fills do not take them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DECK_RELIEF, DECK_SHUT } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const sky = (kind: string, deg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind });
  return u;
};

describe('a day sheet\'s relief', () => {
  it('stands in the kinds named and in no other: 0, 0, 0 elsewhere, so their sky is as it was', () => {
    for (const kind of Object.keys(showcase.kinds)) {
      const u = sky(kind, 40), row = DECK_RELIEF.byKind[kind];
      expect(u.uDeckRelief.value, kind).toEqual(row ? [row.dark, row.light, row.up] : [0, 0, 0]);
      expect(u.uDeckBand.value, kind).toEqual(row ? [...row.band] : [0, 0, 0]);
    }
    for (const kind of Object.keys(DECK_RELIEF.byKind)) expect(showcase.kinds, kind).toHaveProperty(kind);
  });

  it('a hollow keeps a share under 1, a lit mass keeps its level or gains, the band only adds and has a height', () => {
    for (const [kind, row] of Object.entries(DECK_RELIEF.byKind)) {
      // Both 0: no relief of this kind, the sheet is shut and has the storm's own (DECK_SHUT), and only the band stands.
      if (row.dark === 0 && row.light === 0) expect(DECK_SHUT.kinds, kind).toContain(kind);
      else {
        expect(DECK_SHUT.kinds, kind).not.toContain(kind);
        expect(row.dark, kind).toBeGreaterThan(0);
        expect(row.dark, kind).toBeLessThan(1);
        // A lit mass keeps the sheet's own level or gains: never under the hollow's share.
        expect(row.light, kind).toBeGreaterThanOrEqual(1);
      }
      for (const v of row.band) expect(v, kind).toBeGreaterThanOrEqual(0);
      expect(row.up, kind).toBeGreaterThan(0);
    }
    // The band stands at the frame's left: a share from 0 to 1 is left of it at the right.
    expect(DECK_RELIEF.lean).toBeGreaterThanOrEqual(0);
    expect(DECK_RELIEF.lean).toBeLessThanOrEqual(1);
    expect(DECK_RELIEF.leanAcross[0]).toBeLessThan(DECK_RELIEF.leanAcross[1]);
    // The chart is read a whole number of times finer, so the bearing closes on itself behind the eye.
    expect(Number.isInteger(DECK_RELIEF.form.finer) && DECK_RELIEF.form.finer >= 1).toBe(true);
    // The middle is open and the sides thick: the heap gains in the middle and loses at the sides.
    expect(DECK_RELIEF.form.across[0]).toBeLessThan(DECK_RELIEF.form.across[1]);
    expect(DECK_RELIEF.form.across[0]).toBeGreaterThanOrEqual(0);
    expect(DECK_RELIEF.form.heap[0]).toBeGreaterThan(DECK_RELIEF.form.heap[1]);
  });

  it('the program calls the storm\'s heap and does not write it again, and takes it once where the sheet is seen', () => {
    // One heap, one billow: the storm's relief and the day sheet's both call it.
    expect(SKY.split('float skyDeckHeap(').length - 1).toBe(1);
    expect(SKY.split('float skyDeckBillow(').length - 1).toBe(1);
    expect(SKY).toContain('float billow = skyDeckBillow(up, soft, 0.0, thick);');
    expect(SKY).toContain('sky *= mix(uDeckRelief.x, uDeckRelief.y, skyDeckBillow(up, soft, 1.0, thick));');
    expect(SKY.split('skyDeckBillow(up, soft,').length - 1).toBe(2);
    // The storm's form at 0, to the bit: the mix's first value is the storm's own.
    expect(SKY).toContain(`thick = smoothstep(mix(${DECK_SHUT.side.across[0]}, ${DECK_RELIEF.form.across[0]}, form), mix(${DECK_SHUT.side.across[1]}, ${DECK_RELIEF.form.across[1]}, form), toCore);`);
    // Nothing of it is worked in a kind with none.
    expect(SKY).toContain('if(uDeckRelief.y > 0.0){');
    // The band is a gain on 1: with 0, 0, 0 the sky is multiplied by 1 and is as it was to the bit.
    expect(SKY).toContain('sky *= 1.0 + uDeckBand * exp(-max(up.y, 0.0) / max(uDeckRelief.z, 0.001))');
    // The storm's own lift of its lowest masses is not taken by the day form, and is whole in the storm's (form 0).
    expect(SKY).toContain(`${DECK_SHUT.veil.most} * (1.0 - form) * (1.0 - smoothstep(0.0,`);
    expect(SKY).toContain(`float finer = mix(1.0, ${DECK_RELIEF.form.finer.toFixed(1)}, form);`);
    expect(SKY.split('uDeckRelief').length - 1).toBe(5);
    expect(SKY.split('uDeckBand').length - 1).toBe(2);
    const body = SKY.slice(SKY.indexOf('float skyDeckBillow('), SKY.indexOf('vec3 skyDeckRelief('));
    expect(body).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(|uSunDir|uSunCol/);
  });

  it('the fills do not take it: the light on the bodies and the sea is the sheet\'s own', () => {
    // The fills are worked in air.ts, which does not know the relief, and no fill uniform is set from it.
    expect(readFileSync('src/world/sky/air.ts', 'utf8')).not.toContain('DECK_RELIEF');
    const index = readFileSync('src/world/sky/index.ts', 'utf8');
    expect(index.split('DECK_RELIEF').length - 1).toBe(3);
    expect(index).toContain('const relief = clear ? undefined : DECK_RELIEF.byKind[kind];');
  });
});
