// The sea under a steep camera (WATER.steepCam; kit/FAULTS.md 118: under the Map's camera the sea was the water's
// own colour alone, flat and near black). The term is gated by the camera's own pitch and is skipped whole under
// a level camera, so no pixel of Now moves. In numbers and in the shader's text; the hashes are the record of the
// proof by bytes (a test cannot draw: they were read from the drawn frames, see NOW_BYTES).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';
import { parseAddress } from '../src/app/address';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { config as loaded } from './camera-shared';

const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const sinDeg = (deg: number): number => Math.sin((deg * Math.PI) / 180);
const LEVEL_MARGIN_DEG = 8; // the gate opens at least this far over the steepest a hand may turn a level camera
const RELIEF_MOST = 16; // a slope gain over this draws the trains as hard lines (12 on the long set stood as rows)
const LIGHT_MOST = 2;
// The low read (the lead's ruling of Dec 8, 2:10 AM MT): on the way from Now to the Map the sea stood near black
// while the camera had already tilted over it (MEASURED Dec 8 on Desktop, the open sea's box at share 0.4 of the
// way: cloudy 14.7 of 255 with the light from 20 deg and whole by 45, 62.5 from 16 and whole by 30; the camera's
// pitch there 21.12 deg, and 30.00 at half the way, the same on the three sizes). The steep light stands at this
// share of its whole or more by `share` of the way, and is whole by `wholeBy` of it.
const LOW_READ = { share: 0.4, least: 0.25, wholeBy: 0.5, whole: 0.99, startBars: 15 };
const IPHONE_SUN_MOST = 0.2; // iPhone's pictures hold no rose, and the headline's type stands on this sea
// The knee (the lead's ruling of Dec 7, 12:20 PM MT: one number that bends the steep light by its own strength, so
// the Map's words hold 3 to 1 by day, with rainbow's dusk box within 0.005 of its 0.100). The lengths of the level
// sea's light are round numbers near those of the kinds named, not readings: a dusk's is well under the knee, an
// overcast noon's well over it.
const DUSK_LIGHT = 0.25, DUSK_KEEPS = 0.98;
const DAY_LIGHT = 1.2, DAY_KEEPS = 0.5;
// Now's frame 240 on the three sizes, sha256 of the canvas's bytes, with the term and on the same tree without
// it. MEASURED Dec 6 on tree 34 (5426e7d2 and this head on it; the same on 91ba33c6), each on a fresh page. They are equal: the term
// moves no byte of Now. A later head that moves Now's pixels for its own reasons makes these old, not wrong.
// `withCrowns`: the same read on the head that makes the fine spray the crown of every rain (the lead's ruling of
// Dec 6, 11:16 AM MT: Now's frames change by that, which is wanted, and its pins are read again). MEASURED Dec 6 on
// tree 34 (bd908ebc) with that head, each on a fresh page. The pair above was not read again: the term's gate is
// the camera's pitch alone (see the first test), which the crowns do not touch.
const NOW_BYTES = {
  desktop: { without: '576ed578a319d1f934daa1d6c998d92ec51b0d6e0b2a3db30ed1a7f15a17a105', withTerm: '576ed578a319d1f934daa1d6c998d92ec51b0d6e0b2a3db30ed1a7f15a17a105', withCrowns: 'fb9bdabc47974c6695e4d34a6c4813088ec03e3554949f4c120d7b6b42358004' },
  ipad: { without: '1132e2331f0b158eccd1130bb71d5f11c1ad4519b20649c7b7d4160fc0369930', withTerm: '1132e2331f0b158eccd1130bb71d5f11c1ad4519b20649c7b7d4160fc0369930', withCrowns: '44179e5eb029c1e8d5c042c2f3c94b83b1ffdb180850f3ed0300438550243a0e' },
  iphone: { without: '77bd3cb9d1a677ec6b82a99d1e6bba0a75fa4eaa7934f17f3dc4f3c322f288ba', withTerm: '77bd3cb9d1a677ec6b82a99d1e6bba0a75fa4eaa7934f17f3dc4f3c322f288ba', withCrowns: '11f1d418f562b55aadd776585ca580c38af5b5f6706f3a9e917988ff5d6f70a4' },
} as const;

describe('water-steep-camera', () => {
  const src = backgroundFrag(WATER.trains);
  const S = WATER.steepCam;

  it('the gate is the camera\'s pitch alone: shut under every level camera, whole under the Map\'s', () => {
    expect(src).toContain(`float steepCam = smoothstep(${sinDeg(S.fromDeg).toFixed(5)}, ${sinDeg(S.byDeg).toFixed(5)}, uCamWorld[2].y);`);
    expect(S.fromDeg).toBeGreaterThanOrEqual(config.camera.turn.maxRiseDeg + LEVEL_MARGIN_DEG);
    expect(S.byDeg).toBeGreaterThan(S.fromDeg);
    expect(S.byDeg).toBeLessThanOrEqual(config.camera.map.pitchDeg);
  });

  it('the low read: the steep light has begun by share 0.4 of the way from Now to the Map and is whole by half of it', () => {
    const gate = (pitchDeg: number): number => { const t = Math.min(Math.max((sinDeg(pitchDeg) - sinDeg(S.fromDeg)) / (sinDeg(S.byDeg) - sinDeg(S.fromDeg)), 0), 1); return t * t * (3 - 2 * t); };
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout];
      const stage = (bars: number) => (state: motion.Shown): Staged => {
        const frame = stageFrame({
          address: state.address, format: { layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
          motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config: loaded,
        });
        return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
      };
      const shown = (path: string): motion.Shown => ({ address: parseAddress(`${path}?mode=capture`, loaded), layout });
      let mover = motion.moverOfMove(shown('/'), shown('/map'), LOW_READ.startBars);
      const end = motion.moveEndBars(mover.legs[0].move, LOW_READ.startBars);
      const pitchAt = (share: number): number => {
        const bars = LOW_READ.startBars + share * (end - LOW_READ.startBars);
        mover = motion.moverSettle(mover, bars);
        return (motion.moverStages(mover, bars) ? motion.moverStaged(mover, bars, stage(bars)) : stage(bars)(mover.shown)).camera.pitchDeg;
      };
      expect(gate(pitchAt(0)), layout).toBe(0); // Now's own camera: shut
      expect(gate(pitchAt(LOW_READ.share)), layout).toBeGreaterThanOrEqual(LOW_READ.least);
      expect(gate(pitchAt(LOW_READ.wholeBy)), layout).toBeGreaterThan(LOW_READ.whole);
    }
  });

  it('the term is skipped whole when the gate is 0, and adds to the colour nowhere else', () => {
    const from = src.indexOf('if(steepCam > 0.0){');
    expect(from).toBeGreaterThan(src.indexOf('float steepCam = smoothstep('));
    const to = src.indexOf('col *= 1.0 - min(hollowAt, uHollowMost);');
    expect(to).toBeGreaterThan(from);
    const block = src.slice(from, to);
    expect(block.trimEnd().endsWith('}')).toBe(true);
    expect(block.split('{').length).toBe(block.split('}').length); // the block closes before the hollow's line
    expect(block).toContain('col += steepCam * (1.0 - m.a) * (sunLit * ');
    expect(block.split('col +=').length - 1).toBe(1); // one sum, bent once
    expect(block).toContain('Light L = light(p, n);'); // the one light(), no fitted colour
    // Every read of the term's own names is inside the block.
    for (const name of ['uSteepCam.', 'uSteepLight.', 'steepCam *', 'slX', 'slR']) {
      const outside = src.slice(0, from) + src.slice(to);
      expect(outside.includes(name), name).toBe(false);
    }
    expect(src).toContain('uniform vec4 uSteepCam;');
    expect(src).toContain('uniform vec4 uSteepLight;');
  });

  it('the crossed read is one texture read of the long set, softened, under the gate alone', () => {
    const from = src.indexOf('if(steepCam > 0.0){'), to = src.indexOf('col *= 1.0 - min(hollowAt, uHollowMost);');
    const block = src.slice(from, to);
    expect(block.split('textureLod(uSea').length - 1).toBe(1);
    expect(block).toContain(`float lodX = clamp(log2(max(foot * footK * uSteepCam.w / uTile.z, 1.0)) + ${S.crossSoft.toFixed(3)}, 0.0, top);`);
    expect(S.crossSoft).toBeGreaterThanOrEqual(0); expect(S.crossSoft).toBeLessThanOrEqual(3);
    expect(S.crossDeg).toBeGreaterThan(20); expect(S.crossDeg).toBeLessThan(160); // crossed, not along the trains
  });

  it('every layout\'s numbers are in bounds', () => {
    for (const layout of LAYOUTS) {
      const [long, fine, crossed] = S.relief[layout], [sun, sky] = S.light[layout];
      for (const g of [long, fine, crossed]) { expect(g).toBeGreaterThanOrEqual(0); expect(g).toBeLessThanOrEqual(RELIEF_MOST); }
      expect(crossed).toBeGreaterThan(long); // the rows are broken: the crossed read leads
      expect(S.crossBy[layout]).toBeGreaterThan(1);
      for (const g of [sun, sky]) { expect(g).toBeGreaterThanOrEqual(0); expect(g).toBeLessThanOrEqual(LIGHT_MOST); }
    }
    expect(S.light.iphone[0]).toBeLessThanOrEqual(IPHONE_SUN_MOST);
    expect(S.sidePow[0]).toBeGreaterThanOrEqual(S.sidePow[1]); // the sun's rose falls off sooner than the sky's fill
    expect(S.sunLow).toBeGreaterThan(0); expect(S.skyAt).toBeGreaterThan(0); expect(S.skyMost).toBeGreaterThan(0);
    expect(S.skyDeg).toBeGreaterThan(0); expect(S.skyDeg).toBeLessThan(90);
  });

  it('the relief is read by day and away from the sun: a sun no higher than its bound, the sky\'s fill sharper on the far side', () => {
    const from = src.indexOf('if(steepCam > 0.0){'), to = src.indexOf('col *= 1.0 - min(hollowAt, uHollowMost);');
    const block = src.slice(from, to);
    const cap = (S.reliefSunMostDeg * Math.PI) / 180;
    // Under a sun lower than the bound the faces are read under the sun itself (the dusk the Map was fitted at).
    expect(block).toContain(`vec3 sunRead = L.sunDir.y > ${Math.sin(cap).toFixed(5)} ? vec3(toSun.x * ${Math.cos(cap).toFixed(5)}, ${Math.sin(cap).toFixed(5)}, toSun.y * ${Math.cos(cap).toFixed(5)}) : L.sunDir;`);
    expect(block).toContain('float face = max(dot(nR, sunRead), 0.0) / max(sunRead.y,');
    expect(S.reliefSunMostDeg).toBeGreaterThanOrEqual(8); // over the showcase dusk's sun, which stays its own
    expect(S.reliefSunMostDeg).toBeLessThanOrEqual(20); // at 20 the day's sea was a flat card again
    // The light's strength holds no face (the knee's test) and is the true sun's: the bound is in the face alone.
    expect(block.split('sunRead').length - 1).toBe(3);
    // The sky's fill: sharper away from the sun's side, its old power toward it, by the fill's own cosine.
    expect(block).toContain(`float sharpSky = mix(${S.skySharpFar.toFixed(3)}, ${S.sharp.toFixed(3)}, safePow(side, ${S.sidePow[1].toFixed(3)}));`);
    expect(block).toContain('skyLit * safePow(faceSky, sharpSky)) * bend');
    expect(S.skySharpFar).toBeGreaterThanOrEqual(S.sharp); expect(S.skySharpFar).toBeLessThanOrEqual(8);
    // In numbers: a face sloped 0.01 toward the sun under a sun at 45 deg, read at the bound, swings this many times more.
    const swing = (deg: number): number => 1 / Math.tan((deg * Math.PI) / 180);
    expect(swing(S.reliefSunMostDeg) / swing(45)).toBeGreaterThan(2.5);
  });

  it('the knee bends a strong light and passes a weak one, by the level sea\'s light alone', () => {
    const from = src.indexOf('if(steepCam > 0.0){'), to = src.indexOf('col *= 1.0 - min(hollowAt, uHollowMost);');
    const block = src.slice(from, to);
    // The bend's measure holds no face of a wave (`face`, `faceSky`): every facet of one place is scaled alike.
    expect(block).toContain(`float bend = dot(sunLit + skyLit, sunLit + skyLit) * ${(1 / (S.knee * S.knee)).toFixed(4)};`);
    expect(block).toContain('bend = inversesqrt(sqrt(1.0 + bend * bend));'); // never under 1 inside the root
    const lit = block.slice(block.indexOf('vec3 sunLit = '), block.indexOf('float bend = '));
    expect(lit.includes('face')).toBe(false);
    // In numbers: the light that leaves, for a light `x` that comes (both as the length of the colour).
    const out = (x: number): number => x / Math.pow(1 + Math.pow((x * x) / (S.knee * S.knee), 2), 0.25);
    expect(out(DUSK_LIGHT) / DUSK_LIGHT).toBeGreaterThan(DUSK_KEEPS); // rainbow's dusk Map passes nearly whole
    expect(out(DAY_LIGHT) / DAY_LIGHT).toBeLessThan(DAY_KEEPS); // an overcast noon is bent
    for (let x = 0.01; x < 8; x += 0.01) expect(out(x + 0.01)).toBeGreaterThan(out(x)); // a brighter light is never drawn darker
    expect(S.knee).toBeGreaterThan(0);
  });

  it('the light the knee keeps takes the deep sea\'s hue by day, never lighter than the grey, and a dusk keeps its own', () => {
    const from = src.indexOf('if(steepCam > 0.0){'), to = src.indexOf('col *= 1.0 - min(hollowAt, uHollowMost);');
    const block = src.slice(from, to);
    const green = S.hue;
    // The hue's share is by layout, baked in each layout's text (the lead's ruling of Dec 7, 10:11 PM MT: iPhone's
    // sea stood grey beside Desktop's and iPad's at their number); the text with no layout named is Desktop's.
    expect(block).toContain(`* bend * mix(vec3(1.0), uDeep * (${green.toFixed(2)} / max(uDeep.g, 1e-4)), min((1.0 - bend) * ${S.hueBy.desktop.toFixed(2)}, 1.0));`);
    for (const layout of LAYOUTS) {
      expect(backgroundFrag(WATER.trains, WATER.footTaps[layout], S.hueBy[layout])).toContain(`min((1.0 - bend) * ${S.hueBy[layout].toFixed(2)}, 1.0));`);
    }
    expect(readFileSync('src/world/pipeline.ts', 'utf8')).toContain('backgroundFrag(seaLevels, WATER.footTaps[layout], WATER.steepCam.hueBy[layout])');
    expect(S.hueBy).toEqual({ desktop: 2.4, ipad: 2.4, iphone: 4 });
    expect(block.split('uDeep').length - 1).toBe(2); // the one colour Now's sea is built on, no fitted blue
    // The deep colour scaled to that green is no lighter than the grey it replaces (relative luminance, white 1).
    const [r, g, b] = WATER.deep.map((c) => (c * green) / WATER.deep[1]);
    expect(0.2126 * r + 0.7152 * g + 0.0722 * b).toBeLessThanOrEqual(1);
    expect(b).toBeGreaterThan(r); // a blue, as the deep sea is
    // In numbers: the hue's share for a light of length `x` (see the knee's test).
    const kept = (x: number): number => Math.pow(1 + Math.pow((x * x) / (S.knee * S.knee), 2), -0.25);
    for (const layout of LAYOUTS) {
      const by = S.hueBy[layout];
      const share = (x: number): number => Math.min((1 - kept(x)) * by, 1);
      expect(share(DUSK_LIGHT)).toBeLessThan(0.05); // rainbow's dusk Map keeps its rose
      expect(share(DAY_LIGHT)).toBe(1); // an overcast noon is the deep sea's hue whole
      for (let x = 0.01; x < 8; x += 0.01) expect(share(x + 0.01)).toBeGreaterThanOrEqual(share(x));
    }
  });

  it('the record of the proof by bytes: Now is the same with the term as without it, on the three sizes', () => {
    for (const layout of LAYOUTS) {
      expect(NOW_BYTES[layout].withTerm).toMatch(/^[0-9a-f]{64}$/);
      expect(NOW_BYTES[layout].withTerm).toBe(NOW_BYTES[layout].without);
      expect(NOW_BYTES[layout].withCrowns).toMatch(/^[0-9a-f]{64}$/);
      expect(NOW_BYTES[layout].withCrowns).not.toBe(NOW_BYTES[layout].withTerm); // the crowns of every rain moved Now, as ruled
    }
  });
});
