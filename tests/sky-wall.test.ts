// The far wall of dust and of smoke (src/world/sky/constants.ts DECK_WALL; the lead's ruling of 2:22 AM MT, Dec 9,
// 2026): air full of dust or of smoke far off, as three gains by channel on the sky of the sight line, picked by one
// soft share of the frame's noise. Authored gains on the seen sky; the fills do not take them.
// The low sun's air of a hot evening rides the same road as one row (the lead's ruling of 4:51 AM MT, Dec 9, 2026).
// A blizzard's paler middle rides it as a tent: the two ends 1, 1, 1 and the middle alone lifted (7:57 AM MT, Dec 10, 2026).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DECK_RELIEF, DECK_WALL } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import { swallowOf } from '../src/world/sky/air';
import { buildNoise } from '../src/world/shared/noise';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
// A tent: both ends of the share are the sky as it was, and the middle alone is lifted.
const tent = (row: { dark: readonly number[]; light: readonly number[] }) => row.dark.every((v, i) => v === 1 && row.light[i] === 1);
const sky = (kind: string, deg: number, layout?: string) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout });
  return u;
};

describe('the far wall of dust and of smoke', () => {
  it('stands in the kinds named and in no other: a light gain of 0, 0, 0 elsewhere, so their sky is as it was', () => {
    for (const kind of Object.keys(showcase.kinds)) {
      // A row that stands under the low sun alone is read where it is whole.
      const row = DECK_WALL.byKind[kind], u = sky(kind, row?.sun ? row.sun[2]! : 40);
      expect(u.uWallDark.value, kind).toEqual(row ? [...row.dark] : [1, 1, 1]);
      expect(u.uWallMid.value, kind).toEqual(row ? [...row.mid] : [1, 1, 1]);
      expect(u.uWallLight.value, kind).toEqual(row ? [...row.light] : [0, 0, 0]);
      expect(u.uWallLean.value, kind).toEqual(row ? [...row.lean] : [0, 0, 0]);
      expect(u.uWallGrain.value, kind).toEqual(row ? [...row.grain] : [0, 0, 0]);
    }
    expect(Object.keys(DECK_WALL.byKind).sort()).toEqual(['blizzard', 'dust', 'hot', 'smoke']);
    for (const kind of Object.keys(DECK_WALL.byKind)) expect(showcase.kinds, kind).toHaveProperty(kind);
  });

  it('a row is three gains of three channels that rise from dark to light (or a tent), a lean and a grain; the light gain is over 0', () => {
    const sum = (list: readonly number[]) => list[0]! + list[1]! + list[2]!;
    for (const [kind, row] of Object.entries(DECK_WALL.byKind)) {
      for (const list of [row.dark, row.mid, row.light, row.lean, row.grain]) expect(list.length, kind).toBe(3);
      for (let i = 0; i < 3; i += 1) {
        expect(row.dark[i]!, kind).toBeGreaterThan(0);
        // A tent lifts: its middle is over its two ends in every channel.
        if (tent(row)) { expect(row.mid[i]!, kind).toBeGreaterThan(1); continue; }
        // Matter in the air rises in every channel; the low sun's air takes the blue out, so it rises as a whole.
        if (!row.sun) expect(row.mid[i]!, kind).toBeGreaterThan(row.dark[i]!);
        expect(row.light[i]!, kind).toBeGreaterThan(row.sun ? row.dark[i]! : row.mid[i]!);
      }
      expect(sum(row.mid), kind).toBeGreaterThan(sum(row.dark));
      if (!tent(row)) expect(sum(row.light), kind).toBeGreaterThan(sum(row.mid));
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
    const wall = SKY.slice(from, SKY.indexOf('if(uHeaps.x > 0.0', from));
    // Two reads of the frame's own noise and no other texture; no power, no root, no angle.
    expect(wall.split('texture(uNoise,').length - 1).toBe(2);
    expect(wall.split('texture(').length - 1).toBe(2);
    expect(wall).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(|\basin\(|\bacos\(|\bsqrt\(|uSunDir|uSunCol/);
    // The share is held from 0 to 1, so the gain is never outside the row's three.
    expect(wall).toContain('float t = clamp(');
    expect(wall).toContain('sky *= mix(mix(uWallDark, uWallMid, min(2.0 * t, 1.0)), uWallLight, max(2.0 * t - 1.0, 0.0));');
    // It follows the clear branch (so a clear kind's air can take it) and comes before the far banks, inside the one
    // body the panorama reads too.
    expect(from).toBeGreaterThan(SKY.indexOf('sky, part); cloud.a *= part;'));
    expect(SKY.indexOf('if(uHeaps.x > 0.0', from)).toBeGreaterThan(from);
    expect(from).toBeGreaterThan(SKY.indexOf('vec4 skyBody('));
    expect(from).toBeLessThan(SKY.indexOf('vec3 skyBlendWith('));
  });

  it('dust\'s share is never held at its floor low over the line: no level dark bar stands on the horizon', () => {
    // The lead's ruling of 5:19 AM MT, Dec 9, 2026. The dark gain is 6 to 8 times under the mid, so where the share
    // is held at 0 the sky is one flat dark value with a hard edge: with the lean that rose with the height, a slab
    // from 125 px over the line down to it on Desktop. The share is reckoned here as the program reckons it, on the
    // frame's own noise, across a view a full sine wide and up to a tenth of a sine over the line.
    const data = buildNoise(showcase.seed).image.data as Uint8Array, n = 64;
    const at = (x: number, y: number, z: number) => data[4 * ((((x % n) + n) % n) + n * ((((y % n) + n) % n) + n * (((z % n) + n) % n)))]! / 255;
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const read = (u: number, v: number, w: number) => {
      const fx = u * n - 0.5, fy = v * n - 0.5, fz = w * n - 0.5, ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz), tx = fx - ix, ty = fy - iy, tz = fz - iz;
      return mix(mix(mix(at(ix, iy, iz), at(ix + 1, iy, iz), tx), mix(at(ix, iy + 1, iz), at(ix + 1, iy + 1, iz), tx), ty), mix(mix(at(ix, iy, iz + 1), at(ix + 1, iy, iz + 1), tx), mix(at(ix, iy + 1, iz + 1), at(ix + 1, iy + 1, iz + 1), tx), ty), tz);
    };
    const row = DECK_WALL.byKind.dust!, fine = DECK_WALL.fine;
    const held = (lean: readonly number[], grain: readonly number[] = row.grain) => {
      let count = 0, least = 9;
      for (let across = -0.5; across <= 0.5001; across += 0.005) for (let over = 0; over <= 0.1001; over += 0.005) {
        const qx = across * grain[0]!, qy = over * grain[1]!, wide = read(qx, qy, 0.31);
        const share = grain[2]! * (mix(wide, read(qx * fine[0], qy * fine[0] + fine[2] * wide, 0.53), fine[1]) - 0.5) + lean[0]! * across + lean[1]! * over + lean[2]!;
        if (share <= 0) count += 1;
        least = Math.min(least, share);
      }
      return { count, least };
    };
    // Paler low over the line and darker with the height, as the picture is at its left.
    expect(row.lean).toEqual([0.45, -0.45, 0.72]);
    expect(row.lean[1]!).toBeLessThan(0);
    expect(held(row.lean).count).toBe(0);
    expect(held(row.lean).least).toBeGreaterThan(0.2);
    // The lean that stood before holds the share at its floor there: the bar that was seen. On the grain it was seen
    // with (0.5, 2.2, 1.5; the row's grain is rounder since Dec 12, 2026, and with it that lean holds far fewer).
    expect(held([0.75, 0.7, 0.36], [0.5, 2.2, 1.5]).count).toBeGreaterThan(500);
    expect(held([0.75, 0.7, 0.36]).count).toBeGreaterThan(0);
    // iPad and iPhone have their own mid and light, under the row's, on the row's dark: the type's ground.
    for (const layout of ['ipad', 'iphone']) {
      const own = row.byLayout![layout]!, u = sky('dust', 40, layout);
      expect(own.dark, layout).toEqual(row.dark);
      for (let i = 0; i < 3; i += 1) {
        expect(own.mid[i]!, layout).toBeLessThan(row.mid[i]!);
        expect(own.mid[i]!, layout).toBeGreaterThan(own.dark[i]!);
        expect(own.light[i]!, layout).toBeLessThan(row.light[i]!);
        expect(own.light[i]!, layout).toBeGreaterThan(own.mid[i]!);
      }
      expect(u.uWallMid.value, layout).toEqual([...own.mid]);
      expect(u.uWallLight.value, layout).toEqual([...own.light]);
      expect(u.uWallLean.value, layout).toEqual([...row.lean]);
    }
    expect(sky('dust', 40, 'desktop').uWallLight.value).toEqual([...row.light]);
  });

  it('hot is the low sun\'s air: whole between its two middle heights, none of it at noon or by night', () => {
    const row = DECK_WALL.byKind.hot!, [night, down, whole, gone] = row.sun as [number, number, number, number];
    expect(row.sun!.length).toBe(4);
    expect(night).toBeLessThan(down);
    expect(down).toBeLessThan(whole);
    expect(whole).toBeLessThan(gone);
    // The afternoon is the clear sky until the sun is low (the lead's ruling of 5:40 AM MT, Dec 9, 2026): with 30 for
    // the last height, 18:30 in July at Denver was a grey brown mud.
    expect(row.sun).toEqual([-6, 0, 12, 20]);
    // The kind's test hour, where the row was fitted beside the picture (the sun 11.7 degrees up), has the whole row.
    for (const deg of [down, 5, 11.7, whole]) {
      const u = sky('hot', deg);
      expect(u.uWallDark.value, String(deg)).toEqual([...row.dark]);
      expect(u.uWallMid.value, String(deg)).toEqual([...row.mid]);
      expect(u.uWallLight.value, String(deg)).toEqual([...row.light]);
    }
    // Half way on either side its gains are half way to 1, 1, 1: nothing steps.
    for (const deg of [(night + down) / 2, (whole + gone) / 2]) {
      const mid = sky('hot', deg);
      for (let i = 0; i < 3; i += 1) {
        expect((mid.uWallDark.value as number[])[i]!, String(deg)).toBeCloseTo(1 + (row.dark[i]! - 1) / 2, 6);
        expect((mid.uWallMid.value as number[])[i]!, String(deg)).toBeCloseTo(1 + (row.mid[i]! - 1) / 2, 6);
        expect((mid.uWallLight.value as number[])[i]!, String(deg)).toBeCloseTo(1 + (row.light[i]! - 1) / 2, 6);
      }
    }
    // Outside them the program does not work it: a hot noon and a hot night are the clear sky as it was, to the bit.
    for (const deg of [gone, 45, 73, night, -18, -40]) {
      const u = sky('hot', deg);
      expect(u.uWallLight.value, String(deg)).toEqual([0, 0, 0]);
      expect(u.uWallDark.value, String(deg)).toEqual([1, 1, 1]);
      expect(u.uWallMid.value, String(deg)).toEqual([1, 1, 1]);
    }
    // A layout's own gains stand on the same lean and grain; a layout not named has the row's.
    const ipad = sky('hot', whole, 'ipad'), own = row.byLayout!.ipad!;
    expect(ipad.uWallDark.value).toEqual([...own.dark]);
    expect(ipad.uWallMid.value).toEqual([...own.mid]);
    expect(ipad.uWallLight.value).toEqual([...own.light]);
    expect(ipad.uWallLean.value).toEqual([...row.lean]);
    expect(ipad.uWallGrain.value).toEqual([...row.grain]);
    expect(sky('hot', whole, 'iphone').uWallLight.value).toEqual([...row.light]);
    for (let i = 0; i < 3; i += 1) expect(own.light[i]!).toBeLessThan(row.light[i]!);
    // Dust and smoke are matter in the air: no hour takes them away.
    for (const kind of ['dust', 'smoke']) {
      expect(DECK_WALL.byKind[kind]!.sun, kind).toBeUndefined();
      // With the sun low the swallowing air keeps less of the blue of them (FAR_AIR.swallow, tests/sky-swallow.test.ts): the red whole at every hour.
      for (const deg of [40, 73]) expect(sky(kind, deg).uWallLight.value, kind).toEqual([...DECK_WALL.byKind[kind]!.light]);
      for (const deg of [-30, 5]) {
        const light = sky(kind, deg).uWallLight.value as number[], keep = swallowOf(kind, deg).keep;
        expect(light[0], kind).toBe(DECK_WALL.byKind[kind]!.light[0]);
        light.forEach((v, i) => { expect(v, kind).toBeGreaterThan(0); expect(v, kind).toBeCloseTo(DECK_WALL.byKind[kind]!.light[i]! * keep[i]!, 12); });
      }
    }
  });

  it('blizzard is a tent across the frame: the sheet\'s own sky at both sides, a paler middle, none of it by night', () => {
    expect(Object.keys(DECK_WALL.byKind).filter((kind) => tent(DECK_WALL.byKind[kind]!))).toEqual(['blizzard']);
    const row = DECK_WALL.byKind.blizzard!;
    // Where the share is held at 0 or at 1 the gain is 1, 1, 1: the sides of the frame, where Desktop's type stands.
    expect(row.dark).toEqual([1, 1, 1]);
    expect(row.light).toEqual([1, 1, 1]);
    // The share leans across the frame alone: with the height it would be a level band over the line.
    expect(row.lean[0]!).toBeGreaterThan(0);
    expect(row.lean[1]!).toBe(0);
    // Its middle stands at the frame's middle: the share there is the lean's last number, and the field moves it less than the tent's half.
    expect(Math.abs(row.lean[2]! - 0.5)).toBeLessThan(0.1);
    expect(row.grain[2]! / 2).toBeLessThan(0.5);
    // iPad and iPhone have the type inside the tent: their own middle is under the row's and still a lift.
    for (const layout of ['ipad', 'iphone']) {
      const own = row.byLayout![layout]!, u = sky('blizzard', 40, layout);
      expect(own.dark, layout).toEqual([1, 1, 1]);
      expect(own.light, layout).toEqual([1, 1, 1]);
      for (let i = 0; i < 3; i += 1) {
        expect(own.mid[i]!, layout).toBeGreaterThan(1);
        expect(own.mid[i]!, layout).toBeLessThan(row.mid[i]!);
      }
      expect(u.uWallMid.value, layout).toEqual([...own.mid]);
      expect(u.uWallLean.value, layout).toEqual([...row.lean]);
    }
    expect(sky('blizzard', 40, 'desktop').uWallMid.value).toEqual([...row.mid]);
    // Whole from 6 degrees of sun up at every height by day; eased to nothing as the sun goes down to the horizon; with
    // the sun on or under it not worked, to the bit: in the twilight it was a pale blue beam in a dark blue sky.
    expect(row.sun).toEqual([0, 6, 90, 91]);
    for (const deg of [6, 9.6, 27, 40, 73]) expect(sky('blizzard', deg).uWallMid.value, String(deg)).toEqual([...row.mid]);
    const low = sky('blizzard', 3);
    for (let i = 0; i < 3; i += 1) expect((low.uWallMid.value as number[])[i]!).toBeCloseTo(1 + (row.mid[i]! - 1) / 2, 6);
    expect(low.uWallLight.value).toEqual([1, 1, 1]);
    for (const deg of [0, -3, -6, -18, -40]) {
      const u = sky('blizzard', deg);
      expect(u.uWallLight.value, String(deg)).toEqual([0, 0, 0]);
      expect(u.uWallMid.value, String(deg)).toEqual([1, 1, 1]);
    }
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
