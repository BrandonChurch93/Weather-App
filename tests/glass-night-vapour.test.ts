// A FORMING BODY WITH NO FIRE BY NIGHT (LAB, Dec 13, 2026, the lead's D1351 item 3). By night the vapour of a forming
// small body that names no fire is lit by the night's sky alone, and so is the ground behind it: navy on navy. The
// vapour's light (light()'s own, no lamp) is paled toward its own brightness and lifted by a gain, both by how far
// it is night (the frame's uVapourNight), and the fire's light in a forming body's vapour goes down as its glass clears.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { VAPOUR_NIGHT_UNIFORM, glassFrag, vapourNight } from '../src/world/glass/shaders';
import { byNight } from '../src/world/small/ownlight';

const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
const dress = readFileSync(new URL('../src/world/glass/dress.ts', import.meta.url), 'utf8');

describe('a forming small body with no fire reads by night', () => {
  const night = GLASS.smallArrival.night;
  const plain = glassFrag(1, false, 'solid', false, { small: true, smallArrival: true });
  const milk = glassFrag(1, false, 'solid', false, { small: true, smallArrival: true, milkMist: true });
  const fire = glassFrag(1, false, 'solid', false, { small: true, smallArrival: true, fire: true, fireMist: true, milkMist: true });

  it('its numbers are named settings: a gain over one and a pale share between nought and one', () => {
    expect(night).toHaveLength(2);
    expect(night[0]).toBeGreaterThan(1);
    expect(night[1]).toBeGreaterThan(0);
    expect(night[1]).toBeLessThanOrEqual(1);
  });

  it('the line stands once in the vapour of a dress that asks it, after the vapour is lit and before it is gathered', () => {
    const line = vapourNight('arrLit');
    expect(milk.split(line)).toHaveLength(2);
    expect(milk.split(VAPOUR_NIGHT_UNIFORM)).toHaveLength(2);
    expect(milk.indexOf(line)).toBeGreaterThan(milk.indexOf('vec3 arrLit = L.zenith * uSmallArrivalFill.x'));
    expect(milk.indexOf(line)).toBeLessThan(milk.indexOf('arrMist = vec4(arrLit * gather, gather);'));
  });

  it('a dress that does not ask it has no word of it, and a body with a fire in its vapour keeps the fire\'s line alone', () => {
    expect(plain).not.toContain('uVapourNight');
    expect(fire).not.toContain(vapourNight('arrLit'));
    expect(fire).toContain('uSmallFireLit.z');
  });

  it('is light()\'s own light: the line only scales and pales what the vapour holds, it adds none', () => {
    expect(vapourNight('x')).toBe('x = mix(x, vec3(dot(x, vec3(0.2126, 0.7152, 0.0722))), uVapourNight.y) * uVapourNight.x;');
  });

  it('by day the two numbers are one and nought, by night the settings\' own (the small bodies\' night line)', () => {
    expect(pipeline).toContain('uVapourNight: { value: new THREE.Vector2(1, 0) }');
    expect(pipeline).toContain('const nightHere = byAlt(byNight); (glassU.uVapourNight.value as THREE.Vector2).set(1 + (GLASS.smallArrival.night[0] - 1) * nightHere, GLASS.smallArrival.night[1] * nightHere);');
    expect(byNight(10)).toBe(0);
    expect(byNight(0)).toBe(0);
    expect(byNight(-90)).toBe(1);
  });

  // Restated Dec 14, 2026 (the lead's D1718 item 3). Before: 'only a small forming body with a milk and no fire asks it',
  // '...(small && opts.arrival && opts.milk && !opts.fire ? { milkMist: true } : {})'.
  it('every small forming body asks it but one that lights its vapour by a fire', () => {
    expect(dress).toContain('...(small && opts.arrival && !(bodied && opts.fire && opts.arrival.fire) ? { milkMist: true } : {})');
  });

  it('the fire\'s light in a forming body\'s vapour goes down as its glass clears (the last number of fireMist)', () => {
    expect(GLASS.smallArrival.fireMist[6]).toBe(1);
    expect(fire).toContain('fmk * safePow(1.0 - arrGlass, uSmallFireLit.z)');
  });
});
