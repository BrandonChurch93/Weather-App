// The smoke's billows (kit/spec/MOTION.md 3.14) as a first form: "Billows roll as they travel, turning over on
// themselves, in at least 4 depth layers, some passing in front of the orb"; "near smoke 4% of the frame's width per
// beat, far smoke 1.5%"; under reduced motion "smoke at half speed"; the check "smoke has depth and rolling, never
// only thins in place". Pinned here: what the words say, not the look's numbers.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { BILLOWS, BILLOWS_FRAG, billowBright, billowFoot, billowGlow, billowShade, billowHue, billowWord, billowLayers, billowNight, billowWind, cardModel, coreLevel, flareAt, gustAt } from '../src/world/smoke';
import { exposureOf } from '../src/world/sky/air';
import { MOTION } from '../src/world/shared/motion';
import { VAPOUR } from '../src/world/vapour/settings';
import { KIND_SUNS } from '../src/world/family/settings';
import { SHADE_GLSL, shadeSceneLine } from '../src/world/shared/shade';
import type { WorldEvent, WorldObject } from '../src/core/frame';

const text = readFileSync('src/world/smoke/index.ts', 'utf8');
const world = readFileSync('src/world/index.ts', 'utf8');

const event = (name: string, share: number, more: Partial<WorldEvent> = {}): WorldEvent => ({ name, share, startBars: 0, strength: 1, by: 'schedule', fade: false, ...more });

describe("smoke's billows", () => {
  it('the sun in it is an ember, not a red disc: its light sits low in the body and falls above it, the even light is less than the threads carry, and the body is nearer the picture\'s share of its ball', () => {
    // The lead's row of 5:28 PM MT, Dec 12, 2026 ("a flat dull red disc beside the picture's dark ember with threads").
    const S = KIND_SUNS.smoke, F = S.fire!;
    expect(F.low).toBeGreaterThan(0);
    expect(F.low!).toBeLessThan(S.bodyShare);
    expect(F.reach).toBeGreaterThan(0);
    expect(F.reach!).toBeLessThan(2 * S.bodyShare);
    expect(F.swirl!.amount).toBeGreaterThan(KIND_SUNS.sunny.fire!.swirl!.amount / 2);
    expect(S.glow).toBeLessThan(KIND_SUNS.hot.glow / 10);
    expect(S.bodyShare).toBeGreaterThan(KIND_SUNS.sunny.bodyShare);
    expect(S.bodyShare).toBeLessThan(0.55);
  });

  it('stand in at least 4 depth layers behind the sculpture and one before it, the near ones faster', () => {
    expect(BILLOWS.layers.length).toBeGreaterThanOrEqual(4);
    expect(billowLayers('final')).toBe(BILLOWS.layers.length);
    expect(billowLayers('high')).toBeGreaterThanOrEqual(4);
    for (let i = 1; i < BILLOWS.layers.length; i++) {
      expect(BILLOWS.layers[i]!.at).toBeLessThan(BILLOWS.layers[i - 1]!.at);
      expect(BILLOWS.layers[i]!.travel).toBeGreaterThan(BILLOWS.layers[i - 1]!.travel);
    }
    expect(BILLOWS.front.travel).toBeGreaterThan(BILLOWS.layers[BILLOWS.layers.length - 1]!.travel);
    expect(BILLOWS.passes).toContain('front');
    expect(BILLOWS.passes).toContain('behind');
  });

  it('never hides the orb: the card before the sculpture is thin', () => {
    expect(BILLOWS.front.cover).toBeLessThanOrEqual(0.4);
    expect(BILLOWS.front.cover).toBeGreaterThan(0);
  });

  it('every layer travels and rolls: none only thins in place', () => {
    for (const layer of [...BILLOWS.layers, BILLOWS.front]) {
      expect(layer.travel).toBeGreaterThan(0);
      expect(layer.roll).toBeGreaterThan(0);
    }
    // "a billow turns over once in 6 to 10 beats": the tile's second lump, the billow a visitor reads.
    const beats = MOTION.loopBars * MOTION.beatsPerBar, lumps = VAPOUR.noise.bodyPeriods[1]!;
    for (const layer of [...BILLOWS.layers, BILLOWS.front]) {
      expect(beats / (layer.roll * lumps)).toBeGreaterThanOrEqual(6);
      expect(beats / (layer.roll * lumps)).toBeLessThanOrEqual(10);
    }
    // The finer read is as deep as the first: it turns over with its billow, not faster.
    expect(BILLOWS_FRAG).toContain('vec3(p.xy * ' + BILLOWS.fine[0].toFixed(1) + ', p.z)');
    // Both reads of the loop move at the layer's speed; the loop's share only mixes them.
    expect(BILLOWS_FRAG).toContain('mix(field(q, l), field(q, l - 1.0), l)');
    expect(BILLOWS_FRAG).toContain('q.x - uFlow.x * t');
    expect(BILLOWS_FRAG).toContain('uLayer.z + uFlow.y * t');
  });

  it('wears every billow\'s rim with the tile\'s grain: finer than the field, travelling with its layer, the loop closed by two reads', () => {
    const F = BILLOWS.fray;
    expect(F.fine).toBeGreaterThan(BILLOWS.fine[0]);
    expect(F.wear).toBeGreaterThan(0);
    // It moves the level by less than the cover's own rise, so it wears a rim and makes no billow of its own.
    expect(F.wear * 0.5).toBeLessThan(BILLOWS.edge[1] - BILLOWS.edge[0]);
    expect(F.lit).toBeGreaterThan(0);
    expect(F.lit).toBeLessThan(1);
    expect(F.mid).toBeGreaterThan(0.4);
    expect(F.mid).toBeLessThan(0.6);
    // The two reads are a whole loop apart and travel at the layer's speed; their mix keeps its spread.
    expect(BILLOWS_FRAG).toContain('fq - vec3(uFlow.x * uFlow.z * ' + F.fine.toFixed(1) + ', 0.0, 0.0)');
    expect(BILLOWS_FRAG).toContain('fq - vec3(uFlow.x * (uFlow.z - 1.0) * ' + F.fine.toFixed(1) + ', 0.0, 0.0)');
    expect(BILLOWS_FRAG).toContain('/ sqrt(uFlow.z * uFlow.z + (1.0 - uFlow.z) * (1.0 - uFlow.z));');
    // The cover reads the worn level; the light reads a share of the wear.
    expect(BILLOWS_FRAG).toContain('float d0 = d; d += ' + String(F.wear) + ' * fray;');
    expect(BILLOWS_FRAG).toContain('(d0 + ' + String(F.wear * F.lit) + ' * fray - smoke(');
  });

  it('goes with the wind across the view, and to the right where the frame has no wind', () => {
    expect(billowWind({ windFromDeg: null, windMph: null }, 0)).toBe(1);
    // The eye looks north; a wind from the west blows to the east: to the right.
    expect(billowWind({ windFromDeg: 270, windMph: BILLOWS.windMph }, 0)).toBeCloseTo(1, 6);
    expect(billowWind({ windFromDeg: 90, windMph: BILLOWS.windMph }, 0)).toBeCloseTo(-1, 6);
    // Held between its two shares.
    expect(billowWind({ windFromDeg: 270, windMph: 100 }, 0)).toBe(BILLOWS.windK[1]);
    expect(billowWind({ windFromDeg: 270, windMph: 0 }, 0)).toBe(BILLOWS.windK[0]);
  });

  it('goes at half speed under reduced motion', () => {
    expect(BILLOWS.reducedK).toBe(0.5);
    expect(text).toContain('frame.reducedMotion === true ? B.reducedK : 1');
  });

  it('a nearer card fills the same part of the view from where the eye stands', () => {
    const object = { box: [10, 4, 0.2], at: { position: [0, 3, -60], rotation: [0, 0, 0], scale: [1, 1, 1] } } as unknown as WorldObject;
    const eye: [number, number, number] = [0, 1, 2];
    for (const share of [1, 0.6, 0.3]) {
      const m = cardModel(object, eye, share);
      const corner = new Vector3(0.5, 0.5, 0).applyMatrix4(m), far = new Vector3(0.5, 0.5, 0).applyMatrix4(cardModel(object, eye, 1));
      const a = corner.sub(new Vector3(...eye)), b = far.sub(new Vector3(...eye));
      expect(a.clone().normalize().distanceTo(b.clone().normalize())).toBeLessThan(1e-6);
      expect(a.length() / b.length()).toBeCloseTo(share, 6);
    }
  });

  it('`gust`: more smoke for the event, up over its first third and down over its last, and none before or after', () => {
    expect(gustAt(undefined)).toBe(0);
    expect(gustAt([event('gust', 0)])).toBe(0);
    expect(gustAt([event('gust', 1)])).toBe(0);
    for (const share of [1 / 3, 0.5, 2 / 3]) expect(gustAt([event('gust', share)])).toBeCloseTo(1, 9);
    expect(gustAt([event('gust', 1 / 6)])).toBeCloseTo(0.5, 9);
    expect(gustAt([event('gust', 0.5, { waiting: true })])).toBe(0);
    expect(gustAt([event('flare', 0.5)])).toBe(0);
    expect(BILLOWS.gustField).toBeGreaterThan(0);
    expect(BILLOWS_FRAG).toContain('x = d + stands + uMore');
  });

  it('`flare`: the gap opens over 1 beat of 4, holds 1 and closes over 2; the card before the orb thins and never thickens', () => {
    expect(flareAt(undefined)).toBe(0);
    expect(flareAt([event('flare', 0)])).toBe(0);
    expect(flareAt([event('flare', 0.25)])).toBeCloseTo(1, 9);
    expect(flareAt([event('flare', 0.4)])).toBe(1);
    expect(flareAt([event('flare', 0.75)])).toBeCloseTo(0.5, 9);
    expect(flareAt([event('flare', 1)])).toBeCloseTo(0, 9);
    expect(flareAt([event('flare', 0.4, { strength: 0.5 })])).toBe(0.5);
    // Two flares that overlap on the schedule: the higher leads, so the gap does not jump shut where the first ends.
    expect(flareAt([event('flare', 1), event('flare', 0.5)])).toBe(1);
    expect(BILLOWS.flareFront).toBeGreaterThanOrEqual(0);
    expect(BILLOWS.flareFront).toBeLessThan(1);
  });

  it("the orb's core: 20% brighter in a `flare`, a dull coal in a `gust`, and as it was with neither", () => {
    expect(coreLevel(undefined)).toBe(1);
    expect(coreLevel([event('flare', 0.4)])).toBeCloseTo(1.2, 9);
    expect(coreLevel([event('gust', 0.5)])).toBeCloseTo(1 - BILLOWS.coreCoal, 9);
    expect(coreLevel([event('gust', 0.5)])).toBeLessThan(0.7);
    expect(coreLevel([event('flare', 1), event('gust', 0)])).toBeCloseTo(1, 9);
  });

  it('keeps its written level by day, to the bit, and after dark is darker on the screen than by day', () => {
    for (const deg of [BILLOWS.fitSunDeg, 20, 45, 70, 90]) expect(billowNight(deg)).toBe(1);
    expect(billowNight(undefined)).toBe(1);
    expect(billowNight(Number.NaN)).toBe(1);
    let last = 1;
    for (const deg of [4, 0, -3, -6, -12, -18, -40]) {
      const share = billowNight(deg);
      expect(share).toBeLessThan(1);
      expect(share).toBeLessThanOrEqual(last);
      // On the screen: the level times the exposure now, against the same at the fit's height.
      expect(share * exposureOf(deg)).toBeLessThan(exposureOf(BILLOWS.fitSunDeg));
      last = share;
    }
    expect(BILLOWS.nightFall).toBeGreaterThan(1);
    expect(BILLOWS_FRAG).toContain('uLevel * mix(vec3(1.0), topOne(');
    expect(text).toContain('uLevel!.value = B.level * billowNight(sunDeg);');
  });

  it('stands dark above and pale low: the light on it falls with height, and the nearer layers go further to black', () => {
    expect(BILLOWS.glow[0]).toBeGreaterThan(1);
    expect(BILLOWS.glow[1]).toBeLessThan(1);
    expect(BILLOWS.glow[1]).toBeGreaterThan(0);
    expect(BILLOWS.glowV[0]).toBeLessThan(BILLOWS.glowV[1]);
    expect(BILLOWS.top).toBeGreaterThan(0);
    for (let i = 1; i < BILLOWS.layers.length; i++) expect(BILLOWS.layers[i]!.dark).toBeGreaterThanOrEqual(BILLOWS.layers[i - 1]!.dark);
  });

  it('the glow climbs to the right and is dimmer to the left, and the mass above is ash', () => {
    expect(BILLOWS.glowU[0]).toBeLessThan(BILLOWS.glowU[1]);
    expect(BILLOWS.glowRight).toBeGreaterThan(BILLOWS.glowV[1]);
    expect(BILLOWS.glowRight).toBeLessThan(1);
    expect(BILLOWS.glowLeftU[0]).toBeLessThan(BILLOWS.glowLeftU[1]);
    expect(BILLOWS.glowLeftU[1]).toBeLessThanOrEqual(BILLOWS.glowU[0]);
    expect(BILLOWS.glowLeft).toBeGreaterThan(0);
    expect(BILLOWS.glowLeft).toBeLessThan(1);
    // Ash is grey: its three channels lie nearer one another than the brown's, and it is no paler than the pale smoke.
    const spread = (c: readonly number[]): number => (Math.max(...c) - Math.min(...c)) / Math.max(...c);
    expect(spread(BILLOWS.ash)).toBeLessThan(spread(BILLOWS.brown));
    for (let i = 0; i < 3; i++) expect(BILLOWS.ash[i]!).toBeLessThan(BILLOWS.pale[i]!);
    expect(BILLOWS_FRAG).toContain('float high = smoothstep(');
    expect(BILLOWS_FRAG).toContain('vec3 brown = mix(');
  });

  it('the mass above goes from charcoal at the left to a rust red brown at the right', () => {
    // Rust is a red brown: red leads by more than the ash's whole level, and it is darker than the pale smoke.
    expect(BILLOWS.rust[0]).toBeGreaterThan(BILLOWS.rust[1] * 2);
    expect(BILLOWS.rust[1]).toBeGreaterThan(BILLOWS.rust[2]);
    for (let i = 0; i < 3; i++) expect(BILLOWS.rust[i]!).toBeLessThan(BILLOWS.pale[i]!);
    expect(BILLOWS.rustU[0]).toBeGreaterThan(0);
    expect(BILLOWS.rustU[1]).toBeGreaterThan(BILLOWS.rustU[0]);
    expect(BILLOWS.rustU[1]).toBeLessThan(1);
    expect(BILLOWS_FRAG).toMatch(/vec3 brown = mix\([^;]*smoothstep\([^;]*, u\)\), high\);/);
  });

  it('a dark mass stands round the orb and falls to the right of it', () => {
    expect(BILLOWS.mass).toBeGreaterThan(0);
    // The oval lies inside the card, falls to the right, and is whole in its middle only.
    for (const i of [0, 1]) { expect(BILLOWS.massAt[i]!).toBeGreaterThan(0); expect(BILLOWS.massAt[i]!).toBeLessThan(1); expect(BILLOWS.massR[i]!).toBeGreaterThan(0); }
    expect(BILLOWS.massFall).toBeGreaterThan(0);
    expect(BILLOWS.massWhole).toBeGreaterThan(0);
    expect(BILLOWS.massWhole).toBeLessThan(1);
    expect(BILLOWS.massDark).toBeGreaterThan(0);
    expect(BILLOWS.massDark).toBeLessThanOrEqual(1);
    // It raises the field where the smoke stands and is lit as the mass above is.
    expect(BILLOWS_FRAG).toContain('* inMass;');
    expect(BILLOWS_FRAG).toContain('high = max(high, ');
  });

  it("a billow's far side is the sun's doing: shaded by day, and it takes all of the light once the sun's body has left (fault row 522)", () => {
    expect(BILLOWS_FRAG).toContain('* mix(uShade, 1.0, lit) *');
    expect(BILLOWS.shade).toBeGreaterThan(0);
    expect(BILLOWS.shade).toBeLessThan(1);
    // Over 0 to -3 degrees, as the sun's body leaves (D724); by day and where the height is not known, as it stood.
    expect(BILLOWS.shadeSunDeg).toEqual([-3, 0]);
    expect(billowShade(BILLOWS.shadeSunDeg[1])).toBe(BILLOWS.shade);
    expect(billowShade(70)).toBe(BILLOWS.shade);
    expect(billowShade(undefined)).toBe(BILLOWS.shade);
    expect(billowShade(BILLOWS.shadeSunDeg[0])).toBe(1);
    expect(billowShade(-4.1)).toBe(1);
    expect(billowShade(-40)).toBe(1);
    expect(billowShade(0.5 * (BILLOWS.shadeSunDeg[0] + BILLOWS.shadeSunDeg[1]))).toBeCloseTo(0.5 * (1 + BILLOWS.shade), 9);
  });

  it("the thinner foot is the day's alone: once the sun's body has left the smoke stands whole to its foot, so the sky's dark low bank shows through no hole (fault row 522)", () => {
    expect(BILLOWS_FRAG).toContain(' * uFoot * (1.0 - smoothstep(0.0, ');
    // On the degrees the far side's shade leaves by; by day and where the height is not known, as it stood.
    expect(BILLOWS.footSunDeg).toEqual(BILLOWS.shadeSunDeg);
    expect(billowFoot(BILLOWS.footSunDeg[1])).toBe(1);
    expect(billowFoot(70)).toBe(1);
    expect(billowFoot(undefined)).toBe(1);
    expect(billowFoot(BILLOWS.footSunDeg[0])).toBe(0);
    expect(billowFoot(-4.1)).toBe(0);
    expect(billowFoot(-40)).toBe(0);
    expect(billowFoot(0.5 * (BILLOWS.footSunDeg[0] + BILLOWS.footSunDeg[1]))).toBeCloseTo(0.5, 9);
  });

  it('to the right the glow is whole from the foot up, pale and bright with the sun well up, and behind type the smoke takes the scene\'s soft shade', () => {
    // The glow begins to end higher to the right, and still under where it ends there.
    expect(BILLOWS.glowRightFrom).toBeGreaterThan(BILLOWS.glowV[0]);
    expect(BILLOWS.glowRightFrom).toBeLessThan(BILLOWS.glowRight);
    // There the field stands a little higher, is coloured as thinner smoke, and is lit more: with the sun well up only, none toward dusk.
    expect(BILLOWS.glowRightStands).toBeGreaterThanOrEqual(0);
    expect(BILLOWS.glowRightPale).toBeGreaterThan(0);
    expect(BILLOWS.glowRightGain).toBeGreaterThan(1);
    // It stands only clear of type: by the blocks' own nearness at the pixel, with no depth in it.
    expect(BILLOWS_FRAG).toContain('float typed = softShadeStands(px);');
    expect(BILLOWS_FRAG).toContain('float peach = right * (1.0 - high) * uBright * (1.0 - typed);');
    expect(BILLOWS.pxLeast).toBeGreaterThan(0);
    expect(BILLOWS.glowRightSunDeg[0]).toBeGreaterThan(BILLOWS.glowSunDeg[0]);
    expect(BILLOWS.glowRightSunDeg[0]).toBeLessThan(BILLOWS.glowRightSunDeg[1]);
    expect(billowBright(BILLOWS.glowRightSunDeg[1])).toBe(1);
    expect(billowBright(70)).toBe(1);
    expect(billowBright(undefined)).toBe(1);
    expect(billowBright(BILLOWS.glowRightSunDeg[0])).toBe(0);
    expect(billowBright(-20)).toBe(0);
    expect(billowBright(0.5 * (BILLOWS.glowRightSunDeg[0] + BILLOWS.glowRightSunDeg[1]))).toBeCloseTo(0.5, 9);
    // Fault row 567: where type stands a bank keeps its light up to one level before the screen's curve and gives up only what is over it, toward dusk and by night only
    // (the share the bright right has not), after the bright right's gain and before the scene's shade. The level goes by the sky's own exposure, so it is one number at every hour.
    expect(BILLOWS.wordSeen).toBeGreaterThan(0);
    expect(BILLOWS.wordLuma.reduce((sum, n) => sum + n, 0)).toBeCloseTo(1, 9);
    expect(billowWord(undefined)).toBe(1);
    expect(billowWord(10) * exposureOf(10)).toBeCloseTo(BILLOWS.wordSeen, 12);
    expect(billowWord(-20) * exposureOf(-20)).toBeCloseTo(BILLOWS.wordSeen, 12);
    expect(billowWord(-20)).toBeLessThan(billowWord(10));
    const wordLine = BILLOWS_FRAG.indexOf('col *= 1.0 - typed * (1.0 - uBright) * (1.0 - min(1.0, uWord / max(dot(col, vec3(0.2126, 0.7152, 0.0722)), 0.000001)));');
    expect(wordLine).toBeGreaterThan(BILLOWS_FRAG.indexOf('* peach;'));
    expect(wordLine).toBeLessThan(BILLOWS_FRAG.indexOf(shadeSceneLine('col')));
    // The shade's one chunk and one line, on the colour before the fragment is written.
    expect(BILLOWS_FRAG).toContain(SHADE_GLSL);
    expect(BILLOWS_FRAG.indexOf(shadeSceneLine('col'))).toBeGreaterThan(0);
    expect(BILLOWS_FRAG.indexOf(shadeSceneLine('col'))).toBeLessThan(BILLOWS_FRAG.indexOf('gl_FragColor'));
  });

  it('the glow low is the day\'s: whole by day, to the bit, and none once the sun is down', () => {
    for (const deg of [BILLOWS.glowSunDeg[1], 30, 70, undefined, Number.NaN]) expect(billowGlow(deg)).toBe(BILLOWS.glow[0]);
    for (const deg of [BILLOWS.glowSunDeg[0], -6, -40]) expect(billowGlow(deg)).toBe(1);
    const mid = billowGlow((BILLOWS.glowSunDeg[0] + BILLOWS.glowSunDeg[1]) / 2);
    expect(mid).toBeGreaterThan(1);
    expect(mid).toBeLessThan(BILLOWS.glow[0]);
  });

  it('is given to the world as a built part, with no lamp and no clock of its own', () => {
    expect(world).toContain("import { registerSmokeParts } from './smoke'");
    expect(world).toContain('registerSmokeParts(registerPart);');
    expect(text).not.toMatch(/Date\.now|performance\.now|Math\.random/);
    expect(text).toContain('glassOfFrame(renderer)');
  });

  it('keeps the fill\'s hue whole by day, to the bit, and less of it at dusk and after, never none', () => {
    for (const deg of [BILLOWS.hueFitDeg, 60, 70, 90]) expect(billowHue(deg)).toBe(1);
    expect(billowHue(undefined)).toBe(1);
    expect(billowHue(Number.NaN)).toBe(1);
    let last = 1;
    for (const deg of [40, 35, 30, 25, 21]) { const keep = billowHue(deg); expect(keep).toBeLessThan(last); last = keep; }
    for (const deg of [BILLOWS.hueFitDeg - BILLOWS.duskOverDeg, -6, -18, -60]) expect(billowHue(deg)).toBeCloseTo(BILLOWS.duskHue, 9);
    expect(BILLOWS.duskHue).toBeGreaterThan(0);
    expect(BILLOWS.duskHue).toBeLessThan(1);
    expect(BILLOWS.duskOverDeg).toBeGreaterThan(0);
    // White light where the hue is let go: at a share of 1 the mix is the fill's hue itself.
    expect(BILLOWS_FRAG).toContain('uLevel * mix(vec3(1.0), topOne(');
    expect(BILLOWS_FRAG).toContain(', uHue);');
    expect(text).toContain('uHue!.value = billowHue(sunDeg);');
  });
});
