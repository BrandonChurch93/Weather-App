import { describe, expect, it } from 'vitest';
import { fallIsSnow, snowGlow } from '../src/world/land/snow-light';
import { MAP_CLOUDS, SNOW_LIGHT } from '../src/world/land/settings';

/**
 * THE SNOW'S LIGHT UNDER A PLACE'S CLOUD (kit/FAULTS.md row 599; LAB): under a chip that reads snow the land throws no
 * rain light; it is told a snow by the frame's own objects, the stage's word of what falls.
 */
describe('the snow\'s light under a place\'s cloud', () => {
  const part = (name: string) => ({ part: name });

  it('reads a snow off the frame\'s objects: a snow among them and no rain', () => {
    expect(fallIsSnow([part('sky'), part('water'), part('snow'), part('map-slab'), part('map-clouds')])).toBe(true);
    expect(fallIsSnow([part('sky'), part('rain'), part('map-slab'), part('map-clouds')])).toBe(false);
    expect(fallIsSnow([part('sky'), part('map-slab'), part('map-clouds')])).toBe(false);
    expect(fallIsSnow([part('snow'), part('rain')])).toBe(false);
    expect(fallIsSnow([])).toBe(false);
  });

  it('turns the rain\'s glow into the snow\'s: as far there as the rain\'s was, wider, at the same place', () => {
    const rain = MAP_CLOUDS.cloud.glow, glow = { u: 40, v: 30, radius: 10, wide: 2.1, to: rain.to, share: rain.share * 0.5 };
    const snow = snowGlow(glow);
    expect(snow.u).toBe(40);
    expect(snow.v).toBe(30);
    expect(snow.wide).toBe(2.1);
    expect(snow.to).toEqual(SNOW_LIGHT.to);
    expect(snow.share).toBeCloseTo(SNOW_LIGHT.share * 0.5, 9);
    expect(snow.radius).toBeCloseTo(10 * SNOW_LIGHT.radiusTimes, 9);
    // By the layout's own rain share where it has one.
    const ipad = rain.by!.ipad!.share!;
    expect(snowGlow({ ...glow, share: ipad }, 'ipad').share).toBeCloseTo(SNOW_LIGHT.share, 9);
  });

  it('is matte: no flat white top, even over the three colours, and no blue grain', () => {
    expect(SNOW_LIGHT.share).toBeGreaterThan(0);
    expect(SNOW_LIGHT.share).toBeLessThan(1);
    expect(Math.max(...SNOW_LIGHT.to) / Math.min(...SNOW_LIGHT.to)).toBeLessThan(1.2);
    // Its level is set against the rain light's (D1274): about the rain's brightest colour, not over it by a tenth.
    expect(Math.max(...SNOW_LIGHT.to)).toBeLessThanOrEqual(Math.max(...MAP_CLOUDS.cloud.glow.to) * 1.1);
    expect(SNOW_LIGHT.radiusTimes).toBeGreaterThanOrEqual(1);
    // The form (D1299): the rain's own field of grains is drawn in the snow's tone, paler than the rain's, and no blue.
    expect(SNOW_LIGHT.grain).toBeGreaterThan(0);
    expect(SNOW_LIGHT.grain).toBeLessThan(1);
    expect(Math.max(...SNOW_LIGHT.grainLight) / Math.min(...SNOW_LIGHT.grainLight)).toBeLessThan(1.2);
  });
});
