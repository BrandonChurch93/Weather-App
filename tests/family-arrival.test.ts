// The week row's bodies come in by parts (the lead's order of Dec 6, 2026, 5:31 AM MT; Q47, fault 100): every small solid's
// dress names the glass's `arrival`, a body is here from its first vapour, a sun still in vapour lights nothing, and a body
// with no arrival is told (1, 1, 1): the draw of a dress that never heard of one.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { GLASS } from '../src/world/glass/settings';
import type { WorldArrival, WorldFrame, WorldObject } from '../src/core/frame';
import { arrivalOf, beadBody, dressOf, glassHere, here, iconPieces, sunLights } from '../src/world/family';
import { ARRIVAL, ARRIVAL_PLATE, BUILT_CODES, ICON, MOON_BALL, type PlateCode } from '../src/world/family/settings';

const W = 0.12, T = 0.012;
const at = (glass: number, vapour: number, opacity: number, way: WorldArrival['way'] = 'form'): WorldArrival => ({ way, share: 0.5, vapour, glass, opacity, weatherBorn: false });
const body = (arrival?: WorldArrival): WorldObject => ({ id: 'now.plate.0', part: 'platforms', arrival }) as unknown as WorldObject;
const object = (id: string, part: string, x: number, values: Record<string, unknown>, box: [number, number, number], arrival?: WorldArrival) => ({ id, part, at: { position: [x, 0.02, -1], scale: [1, 1, 1] }, box, values, ...(arrival ? { arrival } : {}) });
const frame = (codes: readonly string[], arrivals: readonly (WorldArrival | undefined)[] = []): WorldFrame => ({
  motionBars: 0, format: { layout: 'desktop' }, air: { windFromDeg: 0, windMph: 0 }, camera: { position: [0, 0.3, 1], focalPx: 2000, headingDeg: 0 },
  objects: codes.flatMap((code, index) => [object(`now.plate.${index}`, 'platforms', index * 0.2, { index }, [W, T, W], arrivals[index]), object(`now.plate.${index}.icon`, 'small-icons', index * 0.2, { index, code }, [W * ICON.spanShare, W * ICON.spanShare, W * ICON.spanShare], arrivals[index])]),
}) as unknown as WorldFrame;

describe('the family: the row\'s bodies arrive by parts', () => {
  it('a body is here from its first vapour, and in a fade from its first opacity; before its turn it is not', () => {
    expect(here(body())).toBe(true);
    expect(here(body(at(0, 0, 1)))).toBe(false);
    expect(here(body(at(0, 0.05, 1)))).toBe(true);
    expect(here(body(at(0.4, 1, 1)))).toBe(true);
    expect(here(body(at(1, 1, 0)))).toBe(false);
    expect(here(body(at(1, 0, 0.3, 'fade')))).toBe(true);
  });
  it('a body with no arrival is told (1, 1, 1); one with an arrival its own three numbers, in the glass\'s order (glass, vapour, opacity)', () => {
    expect(arrivalOf(body())).toEqual([1, 1, 1]);
    expect(arrivalOf(body(at(0.25, 0.75, 0.5)))).toEqual([0.25, 0.75, 0.5]);
    expect(glassHere(body())).toBe(1);
    expect(glassHere(body(at(0, 1, 1)))).toBe(0);
    expect(glassHere(body(at(0.5, 1, 0.5)))).toBeCloseTo(0.25, 12);
    expect(glassHere(body(at(3, 1, 1)))).toBe(1);
  });
  it('every piece of every built icon, and both stand-in bodies, name the glass\'s arrival in the dress', () => {
    const span = W * ICON.spanShare;
    for (const code of BUILT_CODES) for (const scale of ['medium', 'small'] as const) for (const piece of iconPieces(code, span, scale, 'one')) {
      if (piece.body === 'solid') expect(dressOf(piece, scale).arrival, `${code} ${piece.name} ${scale}`).toEqual({ ...ARRIVAL });
    }
    for (const scale of ['medium', 'small'] as const) { for (const code of MOON_BALL.codes) for (const piece of iconPieces(code as PlateCode, span, scale, 'one')) expect(dressOf(piece, scale).arrival, `${code} ${piece.name} ${scale}`).toEqual({ ...ARRIVAL }); expect(beadBody(span, scale).dress.arrival).toEqual({ ...ARRIVAL }); }
  });
  it('a sun still in vapour lights nothing; its light is times its glass; a whole arrival and none give the same lights to the bit', () => {
    const none = sunLights(frame(['I01', 'I03']));
    expect(none.length).toBe(2);
    expect(sunLights(frame(['I01', 'I03'], [at(1, 1, 1), at(1, 1, 1)]))).toEqual(none);
    const vapourOnly = sunLights(frame(['I01', 'I03'], [at(0, 0.6, 1), undefined]));
    expect(vapourOnly.length).toBe(1);
    expect(vapourOnly[0]).toEqual(none[1]);
    const half = sunLights(frame(['I01'], [at(0.5, 1, 1)]));
    expect(half[0].centreM).toEqual(none[0].centreM);
    half[0].colour.forEach((c, k) => expect(c).toBeCloseTo(none[0].colour[k] * 0.5, 12));
  });
});

describe('the family: the forming vapour\'s look (fault 115)', () => {
  it('is thinner than the glass\'s own start and takes the sun\'s warm with the zenith\'s blue, nothing of the sea: a thin grey with the sky\'s cast, not the zenith alone', () => {
    expect(ARRIVAL.cover).toBeLessThan(GLASS.smallArrival.cover);
    expect(ARRIVAL.cover).toBeGreaterThan(0);
    // The glass's start gave the zenith 63 and the sun 0.35; the fit lowers the blue and raises the warm.
    expect(ARRIVAL.fill[0]).toBeLessThan(GLASS.milkFill.gain * GLASS.smallArrival.fill * GLASS.milkFill.zenith);
    expect(ARRIVAL.sun).toBeGreaterThan(GLASS.smallArrival.sun);
    expect(ARRIVAL.fill[2]).toBe(0);
    // Fault 115's one-frame turn (the lead, Dec 6, 2026, 7:54 AM MT): no hold on the stage's ramp while the glass's front reads no facing; the clearing takes the whole ramp.
    expect(ARRIVAL.spread).toBe(0);
  });
  it('gathers a plate by its facing, not from the rim inward (no dark hole in the middle), with the same vapour and a sharper front', () => {
    expect('radiusM' in ARRIVAL_PLATE).toBe(false);
    expect(ARRIVAL_PLATE.cover).toBe(ARRIVAL.cover); expect(ARRIVAL_PLATE.fill).toEqual(ARRIVAL.fill); expect(ARRIVAL_PLATE.sun).toBe(ARRIVAL.sun);
    expect(ARRIVAL_PLATE.spread).toBe(ARRIVAL.spread);
    expect(readFileSync('src/world/family/index.ts', 'utf8')).toContain('arrival: { ...ARRIVAL_PLATE }');
  });
});
