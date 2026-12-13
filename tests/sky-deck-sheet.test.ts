// The sun through the deck's sheet (DECK_SHEET): a sheet of cloud by day is lit from above, so its under side and the
// light that falls from it stand by the sheet's optical depth, not at a share of the clear zenith's blue. The lead's
// order of 2:20 PM MT, Dec 6, 2026 (every deck kind far darker than its picture at noon).
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { DECK, DECK_SHEET, DECK_SHUT, FAR_AIR, NIGHT } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import { deckDusk, deckShare, deckThrough, farVisibilityKm, fills, ownLightOf, sunDirect } from '../src/world/sky/air';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const at = (deg: number): [number, number, number] => [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)];
const sky = (kind: string | null, sunDeg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: at(sunDeg), sunAltitudeDeg: sunDeg, loop01: 0, kind });
  return u;
};
const three = (u: ReturnType<typeof skyUniforms>, name: string) => u[name].value as number[];
const luma = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

describe('the sun through the deck\'s sheet', () => {
  it('names only kinds of the config, each depth inside the scale, and no kind whose sky stays as it was', () => {
    for (const [kind, depth] of Object.entries(DECK_SHEET.depthByKind)) {
      expect(Object.keys(showcase.kinds)).toContain(kind);
      expect(depth).toBeGreaterThan(0);
      expect(depth).toBeLessThanOrEqual(379);
      expect(NIGHT.clearKinds).not.toContain(kind);
      expect(FAR_AIR.ownLightKinds).not.toContain(kind);
      expect(DECK_SHUT.kinds).not.toContain(kind);
    }
    for (const [kind, share] of Object.entries(DECK_SHEET.shareByKind)) {
      expect(Object.keys(showcase.kinds)).toContain(kind);
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThan(1);
      expect(NIGHT.clearKinds).not.toContain(kind);
    }
    expect(Object.keys(DECK_SHEET.depthByKind)).not.toContain('rainbow');
    expect(Object.keys(DECK_SHEET.shareByKind)).not.toContain('rainbow');
  });

  it('is the two-stream pass on the slant way, on a level face, thrown evenly', () => {
    const mu = Math.sin(73.7 * RAD);
    expect(deckThrough('cloudy', mu)).toBeCloseTo((mu / Math.PI) / (1 + ((1 - DECK.dropAsymmetry) * DECK_SHEET.depthByKind.cloudy) / (2 * mu)), 12);
    // A thicker sheet passes less, and a lower sun less again by both the face and the slant.
    expect(deckThrough('heavy_rain', mu)).toBeLessThan(deckThrough('rain', mu));
    expect(deckThrough('rain', mu)).toBeLessThan(deckThrough('cloudy', mu));
    expect(deckThrough('cloudy', Math.sin(10 * RAD))).toBeLessThan(deckThrough('cloudy', mu) * Math.sin(10 * RAD) / mu);
    // Never more than the sun on a level face, thrown evenly.
    for (const kind of Object.keys(DECK_SHEET.depthByKind)) for (const deg of [1, 10, 45, 90]) {
      const y = Math.sin(deg * RAD);
      expect(deckThrough(kind, y)).toBeGreaterThan(0);
      expect(deckThrough(kind, y)).toBeLessThan(y / Math.PI);
    }
  });

  it('is nothing with the sun on or under the horizon and in a kind with no depth named', () => {
    for (const kind of Object.keys(DECK_SHEET.depthByKind)) { expect(deckThrough(kind, 0)).toBe(0); expect(deckThrough(kind, -0.2)).toBe(0); }
    for (const kind of ['thunderstorm', 'snow', 'ice', 'fog', 'sunny', 'no such kind']) expect(deckThrough(kind, 0.9)).toBe(0);
    // A kind fitted at a low sun (DECK_SHEET.highByKind: rainbow) has none up to its row's first height.
    expect(deckThrough('rainbow', Math.sin(DECK_SHEET.highByKind.rainbow!.sunDeg[0] * RAD))).toBe(0);
    expect(deckThrough(null, 0.9)).toBe(0);
    expect(deckThrough(undefined, 0.9)).toBe(0);
    expect(deckShare(null)).toBe(1);
    expect(deckShare('rainbow')).toBe(1);
    expect(deckShare('partly_cloudy')).toBe(DECK_SHEET.shareByKind.partly_cloudy);
  });

  it('setSky hands the shader the kind\'s term and share, and a kind with neither is as it was to the bit', () => {
    const none = sky(null, 60);
    for (const kind of Object.keys(showcase.kinds)) {
      const u = sky(kind, 60);
      const depth = DECK_SHEET.depthByKind[DECK_SHEET.highByKind[kind]?.as ?? kind];
      expect(u.uDeckThrough.value, kind).toBe(depth === undefined || NIGHT.clearKinds.includes(kind) ? 0 : deckThrough(kind, Math.sin(60 * RAD)));
      expect(three(u, 'uNightCloud')[2], kind).toBe(NIGHT.clearKinds.includes(kind) ? 0 : deckShare(kind));
    }
    // A kind with no term has the fills of the deck with none handed, by its own air: the rainbow's, the storm's, the
    // tornado's. The snow's has none either, and its own row by day (fault 349: DECK_SHEET.dayByKind, deckDusk).
    for (const kind of ['rainbow', 'thunderstorm', 'tornado']) expect(deckDusk(kind, 60), kind).toEqual([0, 0, 0]);
    expect(deckDusk('snow', 60)).toEqual([...DECK_SHEET.dayByKind.snow!]);
    // (The rainbow's at its row's first height, DECK_SHEET.highByKind: over it the kind has its high sun's sheet.)
    for (const [kind, deg] of [['rainbow', DECK_SHEET.highByKind.rainbow!.sunDeg[0]], ['thunderstorm', 60], ['snow', 60], ['tornado', 60]] as const) {
      const u = sky(kind, deg);
      expect(u.uDeckThrough.value, kind).toBe(0);
      const plain = fills(deg, SHOWCASE_PLACE.heightM, DECK.cover, farVisibilityKm(kind, undefined), ownLightOf(kind), 0, deckDusk(kind, deg));
      expect(three(u, 'uZenithLight'), kind).toEqual(plain.zenith);
      expect(three(u, 'uSeaUp'), kind).toEqual(plain.seaUp);
    }
    // The Now kind's sky is the sky with no kind given.
    for (const name of ['uZenithLight', 'uHorizonLight', 'uSeaUp', 'uSunBand', 'uSunCol', 'uSunShare', 'uNightCloud']) expect(three(sky('rainbow', 60), name), name).toEqual(three(none, name));
    // By night every kind is without the term.
    for (const kind of Object.keys(showcase.kinds)) expect(sky(kind, -13).uDeckThrough.value, kind).toBe(0);
  });

  it('the fills take the sheet\'s light from overhead by the cover, and none where no term is handed', () => {
    const h = 1609;
    const plain = fills(60, h, DECK.cover);
    expect(fills(60, h, DECK.cover, undefined, 0, 0)).toEqual(plain);
    const through = deckThrough('cloudy', Math.sin(60 * RAD));
    const lit = fills(60, h, DECK.cover, undefined, 0, through);
    const sun = sunDirect(60, h, undefined, DECK.baseKm);
    for (let i = 0; i < 3; i++) expect(lit.zenith[i]! - plain.zenith[i]!).toBeCloseTo(sun[i]! * through * DECK.cover, 10);
    expect(lit.horizon).toEqual(plain.horizon);
    // The sea throws back more under a lit sheet.
    expect(luma(lit.seaUp)).toBeGreaterThan(luma(plain.seaUp));
    // A midday under a sheet is no longer a night: the light from overhead stands well over the old fill's.
    expect(luma(three(sky('cloudy', 73.7), 'uZenithLight'))).toBeGreaterThan(3 * luma(three(sky('thunderstorm', 73.7), 'uZenithLight')));
  });

  it('a kind of broken cloud lets its share of the sun to the stage and takes the clear day\'s blue between its cloud', () => {
    const whole = sky('cloudy', 60), part = sky('partly_cloudy', 60), clear = sky('sunny', 60);
    expect(three(part, 'uSunShare')[0]).toBeGreaterThan(three(whole, 'uSunShare')[0]!);
    expect(three(part, 'uSunShare')[0]).toBeLessThanOrEqual(three(clear, 'uSunShare')[0]!);
    expect(three(part, 'uClearDay')).toEqual(three(clear, 'uClearDay'));
    expect(three(whole, 'uClearDay')).toEqual([1, 1, 1]);
  });

  it('a broken layer is seen through its gaps: the kind\'s share straight up, closing toward the line', () => {
    const seen = (share: number, sine: number) => 1 - Math.pow(1 - share, 1 / Math.max(sine, DECK_SHEET.slantLeast));
    for (const share of Object.values(DECK_SHEET.shareByKind)) {
      expect(seen(share, 1)).toBeCloseTo(share, 12);
      // Under one hundredth at the top of the frame (the sine about a half). At the line a soft pale haze and no
      // line (the lead's ruling of 7:00 PM MT, Dec 6, 2026, point 3: the pictures have no hard white band): the
      // sheet is seen there by a share between a twentieth and a third, the same over the lowest slantLeast.
      expect(seen(share, 0.5)).toBeLessThan(0.01);
      expect(seen(share, 0)).toBeGreaterThan(0.05);
      expect(seen(share, 0)).toBeLessThan(1 / 3);
      expect(seen(share, DECK_SHEET.slantLeast)).toBe(seen(share, 0));
      let last = seen(share, 0);
      for (const sine of [0.05, 0.1, 0.3, 1]) { const now = seen(share, sine); expect(now).toBeLessThan(last); last = now; }
    }
    expect(SKY).toContain(`1.0 - safePow(1.0 - uNightCloud.z, 1.0 / max(up.y, ${String(DECK_SHEET.slantLeast)})`);
  });

  it('the shader adds the term to the deck\'s under side once, as the sun where it meets the layer', () => {
    expect(SKY.split('uDeckThrough').length - 1).toBe(2);
    expect(SKY).toContain('uniform float uDeckThrough;');
    const cloud = SKY.slice(SKY.indexOf('vec4 skyCloud('), SKY.indexOf('vec3 skyGlow('));
    expect(cloud).toMatch(/under = skyOzone\(1\.0, ms\) \* skyMany\(1\.0, 1\.0, ms\) \* [0-9.]+ \+ zen \* [0-9.]+ \+ ringDay \* [0-9.]+ \+ skyBandSun\(\) \* uDeckThrough;/);
  });
});
