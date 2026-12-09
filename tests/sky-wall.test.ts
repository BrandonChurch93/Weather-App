// The far wall of dust and of smoke (src/world/sky/constants.ts DECK_WALL; the lead's ruling of 2:22 AM MT, Dec 9,
// 2026): air full of dust or of smoke far off, as three gains by channel on the sky of the sight line, picked by one
// soft share of the frame's noise. Authored gains on the seen sky; the fills do not take them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DECK_RELIEF, DECK_WALL } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const sky = (kind: string, deg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind });
  return u;
};

describe('the far wall of dust and of smoke', () => {
  it('stands in the kinds named and in no other: a light gain of 0, 0, 0 elsewhere, so their sky is as it was', () => {
    for (const kind of Object.keys(showcase.kinds)) {
      const u = sky(kind, 40), row = DECK_WALL.byKind[kind];
      expect(u.uWallDark.value, kind).toEqual(row ? [...row.dark] : [1, 1, 1]);
      expect(u.uWallMid.value, kind).toEqual(row ? [...row.mid] : [1, 1, 1]);
      expect(u.uWallLight.value, kind).toEqual(row ? [...row.light] : [0, 0, 0]);
      expect(u.uWallLean.value, kind).toEqual(row ? [...row.lean] : [0, 0, 0]);
      expect(u.uWallGrain.value, kind).toEqual(row ? [...row.grain] : [0, 0, 0]);
    }
    expect(Object.keys(DECK_WALL.byKind).sort()).toEqual(['dust', 'smoke']);
    for (const kind of Object.keys(DECK_WALL.byKind)) expect(showcase.kinds, kind).toHaveProperty(kind);
  });

  it('a row is three gains of three channels that rise from dark to light, a lean and a grain; the light gain is over 0', () => {
    for (const [kind, row] of Object.entries(DECK_WALL.byKind)) {
      for (const list of [row.dark, row.mid, row.light, row.lean, row.grain]) expect(list.length, kind).toBe(3);
      for (let i = 0; i < 3; i += 1) {
        expect(row.dark[i]!, kind).toBeGreaterThan(0);
        expect(row.mid[i]!, kind).toBeGreaterThan(row.dark[i]!);
        expect(row.light[i]!, kind).toBeGreaterThan(row.mid[i]!);
      }
      // The program knows a wall by its light gain's first channel.
      expect(row.light[0]!, kind).toBeGreaterThan(0);
      // The field is stretched along the wind: fewer turns across than up, and it moves the share.
      expect(row.grain[0]!, kind).toBeLessThan(row.grain[1]!);
      expect(row.grain[2]!, kind).toBeGreaterThan(0);
    }
    // The finer read: finer than the wider one, a share of the field from 0 to 1, bent by the wider.
    expect(DECK_WALL.fine[0]).toBeGreaterThan(1);
    expect(DECK_WALL.fine[1]).toBeGreaterThan(0);
    expect(DECK_WALL.fine[1]).toBeLessThan(1);
    expect(DECK_WALL.fine[2]).toBeGreaterThan(0);
  });

  it('dust keeps the light the type can stand on, smoke its whole light behind the soft shade', () => {
    // Dust's light gain is 0.35 of its fit beside the picture (7.6, 5.3, 3.4): the largest found at which the type's
    // judge counts no more lines than before the wall on each layout.
    expect(DECK_WALL.byKind.dust!.light).toEqual([2.66, 1.855, 1.19]);
    expect(DECK_WALL.byKind.smoke!.light).toEqual([6.2, 4.5, 3.7]);
    // Smoke's type stands on the wall's pale banks, so the stage's shade names the kind.
    expect(showcase.look.shade.kinds).toContain('smoke');
    expect(showcase.look.shade.kinds).toContain('dust');
    // Smoke's pale band low over the line is a row of the relief with no relief of its own.
    expect(DECK_RELIEF.byKind.smoke).toEqual({ dark: 0, light: 0, lit: 1, band: [1.6, 1.5, 1.4], up: 0.05 });
  });

  it('the program works it once, only in a kind that has it, on the sky of the sight line, with guarded maths', () => {
    expect(SKY).toContain('uniform vec3 uWallDark, uWallMid, uWallLight, uWallLean, uWallGrain;');
    expect(SKY).toContain('if(uWallLight.x > 0.0){');
    expect(SKY.split('uWallLight').length - 1).toBe(3);
    expect(SKY.split('uWallGrain').length - 1).toBe(3);
    const from = SKY.indexOf('if(uWallLight.x > 0.0){');
    const wall = SKY.slice(from, SKY.indexOf('sky *= 1.0 + uDeckBand', from));
    // Two reads of the frame's own noise and no other texture; no power, no root, no angle.
    expect(wall.split('texture(uNoise,').length - 1).toBe(2);
    expect(wall.split('texture(').length - 1).toBe(2);
    expect(wall).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(|\basin\(|\bacos\(|\bsqrt\(|uSunDir|uSunCol/);
    // The share is held from 0 to 1, so the gain is never outside the row's three.
    expect(wall).toContain('float t = clamp(');
    expect(wall).toContain('sky *= mix(mix(uWallDark, uWallMid, min(2.0 * t, 1.0)), uWallLight, max(2.0 * t - 1.0, 0.0));');
    // It follows the day sheet's relief and comes before the band, inside the one body the panorama reads too.
    expect(from).toBeGreaterThan(SKY.indexOf('sky *= mix(uDeckRelief.x, uDeckRelief.y, skyDeckSeen);'));
    expect(from).toBeGreaterThan(SKY.indexOf('vec4 skyBody('));
    expect(from).toBeLessThan(SKY.indexOf('vec3 skyBlendWith('));
  });

  it('the fills do not take it, and the panorama does: the mirrors show the wall, the light on the bodies is the air\'s own', () => {
    expect(readFileSync('src/world/sky/air.ts', 'utf8')).not.toContain('DECK_WALL');
    const panorama = readFileSync('src/world/sky/panorama.ts', 'utf8');
    for (const name of ['uWallDark', 'uWallMid', 'uWallLight', 'uWallLean', 'uWallGrain']) expect(panorama, name).toContain(`'${name}'`);
    const index = readFileSync('src/world/sky/index.ts', 'utf8');
    const light = index.slice(index.indexOf('const SKY_LIGHT_NAMES'), index.indexOf('];', index.indexOf('const SKY_LIGHT_NAMES')));
    expect(light).not.toContain('uWall');
  });
});
