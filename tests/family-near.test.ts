// The family's suns as the scene's small lights (the lead's D127 item 6, D165 item 4, D199 item 5): each sun's ball is
// handed to light() where it stands, with its own radius and no colour number of its own, and the cloud's mass takes it
// by a named share; nothing changes where the share is not named.
import { describe, expect, it } from 'vitest';
import type { WorldFrame } from '../src/core/frame';
import { dressOf, fireShare, iconPieces, sunLights } from '../src/world/family';
import { exposureOf } from '../src/world/sky/air';
import { glassFrag } from '../src/world/glass/shaders';
import { nearUniforms, setNear } from '../src/world/light/bodies';
import { NEAR } from '../src/world/light/settings';
import { CLOUD, ICON, PLACES, SUN, SUN_MIRROR } from '../src/world/family/settings';

const W = 0.12, T = 0.012;
const object = (id: string, part: string, x: number, values: Record<string, unknown>, box: [number, number, number]) => ({ id, part, at: { position: [x, 0.02, -1], scale: [1, 1, 1] }, box, values });
const frame = (codes: readonly string[]): WorldFrame => ({
  motionBars: 0, format: { layout: 'desktop' }, air: { windFromDeg: 0, windMph: 0 }, camera: { position: [0, 0.3, 1], focalPx: 2000, headingDeg: 0 },
  objects: codes.flatMap((code, index) => [object(`now.plate.${index}`, 'platforms', index * 0.2, { index }, [W, T, W]), object(`now.plate.${index}.icon`, 'small-icons', index * 0.2, { index, code }, [W * ICON.spanShare, W * ICON.spanShare, W * ICON.spanShare])]),
}) as unknown as WorldFrame;

describe('the family: the suns as the small lights of light()', () => {
  it('one light a sun, at the ball, of the ball\'s radius, in the frame\'s order; none for an icon with no sun', () => {
    const lights = sunLights(frame(['I12', 'I01', 'I03', 'I17']));
    expect(lights.length).toBe(2);
    const span = W * ICON.spanShare, ball = iconPieces('I01', span, 'medium').find((piece) => piece.place === 'sun')!;
    // The lone sun's light is its ball's on the row: the icon's ball times Desktop's `SUN.aloneTimes` (1.046 in the twelve head, 1 before it and in the mend of Dec 9, 2026, 0.985 since the lead's ruling of 2:56 AM MT, by lab/family/ball_light.py on approved Desktop 01 Now: the line's text stands, its number moved).
    expect(lights[0].radiusM).toBeCloseTo((ball.acrossM! / 2) * SUN.aloneTimes.desktop, 9);
    expect(lights[0].centreM[0]).toBeCloseTo(0.2 + PLACES.I01.sun[0] * span, 9);
    expect(lights[1].centreM[0]).toBeCloseTo(0.4 + PLACES.I03.sun[0] * span, 9);
    expect(lights[1].radiusM).toBeLessThan(lights[0].radiusM);
    for (const light of lights) { expect(light.centreM[1]).toBeGreaterThan(0.02); expect(light.radiusM).toBeGreaterThan(0); }
  });
  it('the colour is the inner light through the amber, no number of its own; red most, blue least', () => {
    const [light] = sunLights(frame(['I01']));
    // D233 item 4: out of the ball through its denser skin too, so the light is the ball's seen colour (redder), still no number of its own.
    expect(light.colour).toEqual(SUN.amberAcross.map((across) => SUN.glow * Math.exp(((-across * SUN.climb) / 2) * (1 + SUN.skinShare * (SUN.skinTimes - 1)))));
    expect(light.colour[0]).toBeGreaterThan(light.colour[1]); expect(light.colour[1]).toBeGreaterThan(light.colour[2]);
    expect(Math.max(...light.colour)).toBeLessThanOrEqual(SUN.glow);
  });
  it('the fire falls as the exposure rises: whole at the fit\'s hour and over, never brighter on screen at night (the lead\'s seventh order, item 1)', () => {
    expect(fireShare(SUN.fitSunDeg)).toBe(1);
    expect(fireShare(40)).toBe(1);
    expect(fireShare(undefined)).toBe(1);
    const fit = exposureOf(SUN.fitSunDeg);
    for (const deg of [5, 0, -6, -12, -18, -40]) {
      const share = fireShare(deg);
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThan(1);
      expect(share * exposureOf(deg)).toBeLessThanOrEqual(fit * (1 + 1e-9));
      // Whole steps only, so the kept dresses are few.
      expect(Number.isInteger(Math.round(share * SUN.lightLevels * 1e6) / 1e6)).toBe(true);
    }
    const day = sunLights(frame(['I01'])), night = sunLights(frame(['I01']), fireShare(-18));
    for (let c = 0; c < 3; c++) expect(night[0].colour[c]).toBeCloseTo(day[0].colour[c] * fireShare(-18), 9);
    const ball = iconPieces('I01', W * ICON.spanShare, 'medium').find((piece) => piece.place === 'sun')!;
    const dusk = dressOf(ball, 'medium').fire!, dark = dressOf(ball, 'medium', fireShare(-18)).fire!;
    for (let c = 0; c < 3; c++) expect(dark.rgb[c]).toBeCloseTo(dusk.rgb[c] * fireShare(-18), 9);
  });
  // The lead's ruling of Dec 6, 2026, 1:59 PM MT (the sun's image in the water: a second dress, the led light's numbers lowered, in the mirror pass alone).
  it('the sun\'s piece wears a second dress for the mirror with the led light lowered and nothing else changed; no other piece has one', () => {
    const pieces = iconPieces('I03', W * ICON.spanShare, 'medium'), ball = pieces.find((piece) => piece.fire)!;
    const one = dressOf(ball, 'medium'), image = dressOf(ball, 'medium', 1, true);
    expect(image.fire!.rgb[0]).toBeCloseTo(one.fire!.rgb[0] * SUN_MIRROR.glow, 9); expect(image.fire!.reach).toBeCloseTo(one.fire!.reach! * SUN_MIRROR.glowReach, 9);
    expect(image.fire!.root).toBeCloseTo(one.fire!.root! * SUN_MIRROR.rayLight, 9); expect(image.fire!.rootReach).toBeCloseTo(one.fire!.rootReach! * SUN_MIRROR.rayLightReach, 9);
    expect({ ...image, fire: { ...image.fire!, rgb: one.fire!.rgb, reach: one.fire!.reach, root: one.fire!.root, rootReach: one.fire!.rootReach } }).toEqual(one);
    for (const share of Object.values(SUN_MIRROR)) { expect(share).toBeGreaterThanOrEqual(0); expect(share).toBeLessThanOrEqual(1); }
    for (const piece of pieces) if (!piece.fire) expect(dressOf(piece, 'medium', 1, true)).toEqual(dressOf(piece, 'medium'));
  });
  it('the same frame gives the same lights, and they fit what light() holds', () => {
    const week = frame(['I01', 'I03', 'I01', 'I12', 'I17', 'I12', 'I03']);
    expect(sunLights(week)).toEqual(sunLights(week));
    expect(sunLights(week).length).toBeLessThanOrEqual(NEAR.count);
    const u = nearUniforms(); setNear(u, sunLights(week));
    expect(u.uGlowAt.value[3]).toBeCloseTo(sunLights(week)[0].radiusM, 9);
  });
  it('the mass takes light()\'s nearby by a named share; only the cloud before a sun of its own', () => {
    const span = 0.05, cloud = (code: 'I03' | 'I12' | 'I17') => dressOf(iconPieces(code, span, 'medium').find((piece) => piece.name === 'cloud')!, 'medium');
    expect(cloud('I03').milk!.near).toBe(CLOUD.milk.near); expect(CLOUD.milk.near).toBeGreaterThan(0);
    // Only the cloud that stands before a sun of its own: a neighbour's sun warmed the rain cloud's lower right and took its upper left over lower right from 1.55 to 1.12 (MEASURED, Desktop row), away from the picture's 2.18.
    expect(cloud('I12').milk!.near).toBeUndefined(); expect(cloud('I17').milk!.near).toBeUndefined();
    // The stand-in's own share of the sun is gone (the lead's yes of 5:13 AM MT, Dec 7, 2026): the cloud before a sun takes the icon's own share and none evenly.
    expect(cloud('I03').milk!.sun).toBe(CLOUD.milk.sun); expect(cloud('I03').milk!.sunEven).toBeUndefined();
    const small = glassFrag(0, false, 'solid', false, { small: true, body: 3 });
    // D233 item 4 (no bands): from four sides, so no lobe has a lit and an unlit half.
    expect(small).toContain('if(uMilkNear > 0.0) Lm += (light(Pm, side).nearby + light(Pm, -side).nearby + light(Pm, vec3(0.0, 1.0, 0.0)).nearby + light(Pm, vec3(0.0, -1.0, 0.0)).nearby) * uMilkNear;');
  });
});
