// A FORMING BODY WITH NO FIRE BY NIGHT (LAB, Dec 13, 2026, the lead's D1351 item 3). By night the vapour of a forming
// small body that names no fire is lit by the night's sky alone, and so is the ground behind it: navy on navy. The
// vapour's light (light()'s own, no lamp) is paled toward its own brightness and lifted by a gain, both by how far
// it is night (the frame's uVapourNight). Joined onto the gather light lab (Dec 14, 2026, the lead's D1911) without the fire's light in the vapour: that lab is not on this head, and its lines are out of this file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS, vapourNightBy } from '../src/world/glass/settings';
import { VAPOUR_NIGHT_UNIFORM, glassFrag, vapourNight } from '../src/world/glass/shaders';

const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
const dress = readFileSync(new URL('../src/world/glass/dress.ts', import.meta.url), 'utf8');

describe('a forming small body with no fire reads by night', () => {
  const night = GLASS.smallArrival.night;
  const plain = glassFrag(1, false, 'solid', false, { small: true, smallArrival: true });
  const milk = glassFrag(1, false, 'solid', false, { small: true, smallArrival: true, milkMist: true });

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

  it('a dress that does not ask it has no word of it', () => {
    expect(plain).not.toContain('uVapourNight');
    expect(plain).not.toContain('MILK_MIST');
    expect(milk).not.toContain('MILK_MIST');
  });

  it('is light()\'s own light: the line only scales and pales what the vapour holds, it adds none', () => {
    expect(vapourNight('x')).toBe('x = mix(x, vec3(dot(x, vec3(0.2126, 0.7152, 0.0722))), uVapourNight.y) * uVapourNight.x;');
  });

  it('by day the two numbers are one and nought, by night the settings\' own (the small bodies\' night line)', () => {
    expect(pipeline).toContain('uVapourNight: { value: new THREE.Vector2(1, 0) }');
    expect(pipeline).toContain('const nightHere = byAlt(vapourNightBy); (glassU.uVapourNight.value as THREE.Vector2).set(1 + (GLASS.smallArrival.night[0] - 1) * nightHere, GLASS.smallArrival.night[1] * nightHere);');
    expect(vapourNightBy(10)).toBe(0);
    expect(vapourNightBy(0)).toBe(0);
    expect(vapourNightBy(GLASS.smallArrival.nightDeg[1] / 2)).toBeCloseTo(0.5, 9);
    expect(vapourNightBy(GLASS.smallArrival.nightDeg[1])).toBe(1);
    expect(vapourNightBy(-90)).toBe(1);
    expect(vapourNightBy(undefined)).toBe(0);
  });

  it('only a small forming body with a milk and no fire asks it', () => {
    expect(dress).toContain('...(small && opts.arrival && opts.milk && !opts.fire ? { milkMist: true } : {})');
  });
});
