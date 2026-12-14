// When the rain is born (kit/spec/MOTION.md 9.1, 9.2, law M11). "Nothing new is born from the object once `unform`
// starts; what is already in the air finishes its fall at its own speed." "Nothing in the air is removed."
// The births are a pure function of the one frame: a drop born before the births stopped is found again on any frame
// asked alone, and none is born after. With nobody saying otherwise the rain is today's, number for number.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { WorldObject } from '../src/core/frame';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import { BIRTHS_REDUCED, BIRTHS_WHOLE, bornAtRate, poolK, rainBirths, rateK, slotAgeS, slotBorn, slotRank, veilShare } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms, updateRainUniforms, updateRainWeather, veilPerM } from '../src/world/weather/setup';
import { RAIN_VERT, SLOT, VEIL_FRAG, VEIL_VERT } from '../src/world/weather/shaders';
import { buildSlots } from '../src/world/weather/slots';
import { FALL_HELD_BEATS } from '../src/scenes/settings';
import { MOTION } from '../src/world/shared/motion';
import { CROWN } from '../src/world/water/settings';
import { unform } from '../src/motion/ease';
import { FORM_BEATS } from '../src/motion/settings';
import { cloudCome } from '../src/world/land/clouds';
import { MAP_CLOUDS } from '../src/world/land/settings';

const LOOP_S = 8;
const at = { bars: 3, loopSeconds: LOOP_S };
const rain = (values: Record<string, unknown>, arrival?: Record<string, unknown>): WorldObject =>
  ({ id: 'world.rain', part: 'rain', unit: 'm', at: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 }, box: [1, 1, 1], values, arrival }) as unknown as WorldObject;
const lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
const slots = buildSlots(7, 400, lobes, GLASS.smoothK, RAIN, 9.81, 0.5).list;
const own = () => rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });

describe('the births of the rain', () => {
  it('is today\'s rain with nobody saying otherwise: no object, or one born whole with no arrival at the list\'s rate', () => {
    for (const object of [undefined, rain({ rateMmH: RAIN.rate.listMmH, born: 1 }), rain({})]) {
      const u = own();
      expect(u.uBirths.value.toArray()).toEqual([0, 0, 0, 1]);
      updateRainUniforms(u, { visibilityM: 9000, windFromDeg: null, windMph: null, headingDeg: null });
      const births = updateRainWeather(u, object, at);
      expect(births).toEqual(BIRTHS_WHOLE);
      expect(u.uBirths.value.toArray()).toEqual([0, 0, 0, 1]);
      expect(u.uVeil.value.x).toBe(veilPerM(9000));
      for (const loop of [0, 0.3, 0.77]) expect(slots.every((slot) => slotBorn(slot, loop, LOOP_S, births))).toBe(true);
    }
  });

  it('finds a drop born before the births stopped on any frame asked alone, and none born after', () => {
    const stopLoop = 0.4; // the births stop at this share of the loop
    const keptAt = (sinceS: number) => {
      const loop = (stopLoop + sinceS / LOOP_S) % 1, births = { ...BIRTHS_WHOLE, stoppedS: sinceS };
      return new Set(slots.map((slot, id) => (slotBorn(slot, loop, LOOP_S, births) ? id : -1)).filter((id) => id >= 0));
    };
    const times = [1.3, 0.2, 0.9, 0.05, 0.6]; // asked in no order: there is no memory between them
    for (const since of times) {
      const loop = (stopLoop + since / LOOP_S) % 1, kept = keptAt(since);
      slots.forEach((slot, id) => {
        const ageAtStop = slotAgeS(slot, loop, LOOP_S) - since; // under 0: born after the stop
        expect(kept.has(id)).toBe(ageAtStop >= 0);
      });
      // the same drops as on an earlier frame, less nothing: a drop kept now was kept then
      const earlier = keptAt(since / 2);
      for (const id of kept) expect(earlier.has(id)).toBe(true);
    }
    // a drop in the air when the births stopped is still drawn until it lands: its age only grows
    const inAir = slots.findIndex((slot) => { const age = slotAgeS(slot, stopLoop, LOOP_S); return age > 0.1 && age < RAIN.hangShownS; });
    expect(inAir).toBeGreaterThanOrEqual(0);
    expect(keptAt(0.3).has(inAir)).toBe(true);
    // long after, nothing: every drop of the loop was born after the stop
    expect(slots.some((slot) => slotBorn(slot, 0.1, LOOP_S, { ...BIRTHS_WHOLE, stoppedS: Infinity }))).toBe(false);
  });

  it('starts the births when they are said to start: nothing older than the start is in the air', () => {
    const startLoop = 0.25;
    for (const since of [0, 0.4, 1.1]) {
      const loop = (startLoop + since / LOOP_S) % 1, births = { ...BIRTHS_WHOLE, startedS: since };
      slots.forEach((slot) => expect(slotBorn(slot, loop, LOOP_S, births)).toBe(slotAgeS(slot, loop, LOOP_S) <= since));
    }
  });

  it('reads the frame\'s object: the stage\'s beats first, then the arrival, then the value born', () => {
    const beatS = LOOP_S / 8;
    expect(rainBirths(rain({ born: 0 }, { way: 'unform', share: 0.25, weatherBorn: false }), at).stoppedS).toBeCloseTo(0.25 * RAIN.births.leaveBeats * beatS, 9);
    expect(rainBirths(rain({ born: 0, bornStoppedBeats: 1.2 }, { way: 'unform', share: 0.25, weatherBorn: false }), at).stoppedS).toBeCloseTo(1.2 * beatS, 9);
    expect(rainBirths(rain({ born: 0, bornStoppedBeats: 1.2 }), at).stoppedS).toBeCloseTo(1.2 * beatS, 9);
    // born 0 with no time said: no drop is taken out of the air on a guess
    expect(rainBirths(rain({ born: 0, rateMmH: RAIN.rate.listMmH }), at)).toEqual(BIRTHS_WHOLE);
    expect(rainBirths(rain({ born: 0, bornStoppedBeats: 99 }), at).stoppedS).toBe(99 * beatS);
    expect(rainBirths(rain({ born: 0 }, { way: 'form', share: 0.3, weatherBorn: false }), at).startedS).toBe(0);
    expect(rainBirths(rain({ born: 1 }, { way: 'form', share: 0.75, weatherBorn: true }), at).startedS).toBeCloseTo(0.5 * RAIN.births.airShownS, 9);
    expect(rainBirths(rain({ born: 1 }, { way: 'form', share: 1, weatherBorn: true }), at).startedS).toBeCloseTo(RAIN.births.airShownS, 9);
    expect(rainBirths(rain({ born: 1, bornStartedBeats: 3 }), at).startedS).toBeCloseTo(3 * beatS, 9);
    // the drops in the air keep their count while the mover holds born at 0
    expect(rainBirths(rain({ born: 0, rateMmH: RAIN.rate.listMmH }, { way: 'unform', share: 0.1, weatherBorn: false }), at).countK).toBe(1);
  });

  it('lets a boxed fall run out with its leaving cloud: nothing new is born, the air lands at its own speed, the last by `outShare`', () => {
    const beatS = LOOP_S / (MOTION.loopBars * MOTION.beatsPerBar), stopped = (gapM: number, share: number, drop = 0): number => rainBirths(rain(drop > 0 ? { born: 0, gapM, drop } : { born: 0, gapM }, { way: 'unform', share, weatherBorn: false }), at).stoppedS;
    for (const [gapM, drop] of [[0.1147, 0], [0.0814, 0], [0.036, 0], [0.407, 10], [0.6, 0]]) { // the Map's box on Desktop and on iPhone, the Storm's, the jar's on iPhone (the land's count; a miniature, it states its drops), and a deeper one than any staged
      const out = drop > 0 ? RAIN.births.outShare.miniature : RAIN.births.outShare.box;
      const fallS = Math.sqrt((2 * gapM) / MOTION.g) / RAIN.S, outS = out * RAIN.births.leaveBeats * beatS, letsS = Math.min(outS - fallS, RAIN.hangShownS), stopS = Math.max(outS - RAIN.hangShownS - fallS, 0);
      expect(letsS).toBeGreaterThan(0);
      expect(stopped(gapM, 0, drop)).toBe(0);
      let was = 0;
      for (let share = 0.01; share <= 1; share += 0.01) {
        const now = stopped(gapM, share, drop), clockS = share * RAIN.births.leaveBeats * beatS - stopS; // the time since the stop: the fall is born on while its object stands whole
        if (clockS <= 1e-9) { expect(now).toBe(0); continue; }
        expect(now).toBeGreaterThanOrEqual(clockS - 1e-9); // from the stop on nothing new is born
        expect(now).toBeGreaterThan(was); // no bead comes back
        if (clockS - 0.01 * RAIN.births.leaveBeats * beatS > letsS) expect(now - was).toBeCloseTo(0.01 * RAIN.births.leaveBeats * beatS, 9); // what has let go falls at its own speed
        was = now;
      }
      expect(stopped(gapM, out, drop)).toBeCloseTo(RAIN.hangShownS + fallS, 9); expect(stopped(gapM, out - 0.01, drop)).toBeLessThan(RAIN.hangShownS + fallS); // the last drop to let go lands at `outShare`, and not before
      expect(stopS > 0).toBe(gapM < 0.6); // every staged box is born on into its leave; only the deeper one stops as the leave begins
    }
    // The open rain keeps the clock's own stop.
    expect(rainBirths(rain({ born: 0 }, { way: 'unform', share: 0.4, weatherBorn: false }), at).stoppedS).toBeCloseTo(0.4 * RAIN.births.leaveBeats * beatS, 9);
    // Tied to the cloud it hangs from (the land's `cloudCome` and `MAP_CLOUDS.arrival`, the stage's `unform`): at `outShare` the cloud's vapour still stands to the eye.
    expect(RAIN.births.outShare.box).toBeLessThan(RAIN.births.outShare.miniature); // a fall of its own drops may not outlast its cloud; the jar's goes with its jar
    const glass = unform(RAIN.births.outShare.box * FORM_BEATS), body = cloudCome({ way: 'unform', share: RAIN.births.outShare.box, vapour: glass.vapour, glass: glass.glass, opacity: 1, weatherBorn: false }).body;
    expect(Math.pow(Math.min(Math.max(2 * body, 0), 1), MAP_CLOUDS.arrival.vapour.power)).toBeGreaterThan(0.05);
  });

  it('takes the rate from the frame by MOTION 2.2\'s table, and thins the list for a lower one by the slot\'s own rank', () => {
    for (const [rate, born] of RAIN.rate.table) expect(bornAtRate(rate)).toBe(born);
    expect(rateK(RAIN.rate.listMmH)).toBe(1);
    expect(rateK(15)).toBeCloseTo(383 / 98, 9);
    expect(rateK(null)).toBe(1);
    const low = rainBirths(rain({ born: 1, rateMmH: 1.3 }), at);
    expect(low.countK).toBeCloseTo(89 / 98, 9);
    const kept = slots.filter((slot) => slotBorn(slot, 0.5, LOOP_S, low)).length / slots.length;
    expect(Math.abs(kept - 89 / 98)).toBeLessThan(0.05);
    const half = rainBirths(rain({ born: 0.5, rateMmH: RAIN.rate.listMmH }), at);
    expect(Math.abs(slots.filter((slot) => slotBorn(slot, 0.5, LOOP_S, half)).length / slots.length - 0.5)).toBeLessThan(0.08);
    // the same slots on every frame: the rank is the slot's own
    const a = slots.map(slotRank), b = slots.map(slotRank);
    expect(a).toEqual(b);
    // a rate over the list's asks the pool's further lists for the rest (the lead's ruling of Dec 6, 6:37 AM MT,
    // fault 114: the count is the table's, by the rate; before it this line pinned a cap at the list), never over the pool
    const more = rainBirths(rain({ born: 1, rateMmH: 15 }), at);
    expect(more.countK).toBeCloseTo(383 / 98, 9);
    expect(more.rateK).toBeCloseTo(383 / 98, 9);
    expect(rainBirths(rain({ born: 1, rateMmH: 500 }), at).countK).toBe(poolK());
  });

  it('falls at half its count under reduced motion (law M10), the same half on every frame, and whole without it', () => {
    const object = rain({ rateMmH: RAIN.rate.listMmH, born: 1 });
    // false, or not said: today's rain, number for number
    for (const reducedMotion of [false, undefined]) {
      const u = own();
      expect(updateRainWeather(u, object, { ...at, reducedMotion })).toEqual(BIRTHS_WHOLE);
      expect(u.uBirths.value.toArray()).toEqual([0, 0, 0, 1]);
    }
    // true: half the count, by the named setting, with or without an object in the frame
    const u = own();
    const reduced = updateRainWeather(u, object, { ...at, reducedMotion: true });
    expect(reduced).toEqual(BIRTHS_REDUCED);
    expect(rainBirths(undefined, { ...at, reducedMotion: true })).toEqual(BIRTHS_REDUCED);
    expect(reduced.reduced).toBe(true);
    expect(RAIN.reduced.countK).toBe(0.5);
    expect(u.uBirths.value.z).toBe(1 - RAIN.reduced.countK);
    const keptAt = (loop: number) => slots.map((slot, id) => (slotBorn(slot, loop, LOOP_S, reduced) ? id : -1)).filter((id) => id >= 0);
    const kept = keptAt(0.2);
    expect(Math.abs(kept.length / slots.length - RAIN.reduced.countK)).toBeLessThan(0.08);
    for (const loop of [0, 0.51, 0.99]) expect(keptAt(loop)).toEqual(kept); // the same drops fall on every frame: none blinks in or out
    // the dimples and rings are of the drops that fall: a slot left out is left out of the landings by the same test
    for (const id of kept) expect(slotRank(slots[id])).toBeGreaterThanOrEqual(1 - RAIN.reduced.countK);
    // it rides on the births and the rate: a rain that stopped is still stopped, a lower rate is halved again
    const stopping = rainBirths(rain({ born: 0 }, { way: 'unform', share: 0.5, weatherBorn: false }), { ...at, reducedMotion: true });
    expect(stopping.stoppedS).toBeGreaterThan(0);
    expect(stopping.countK).toBe(RAIN.reduced.countK);
    expect(rainBirths(rain({ born: 1, rateMmH: 1.3 }), { ...at, reducedMotion: true }).countK).toBeCloseTo((89 / 98) * RAIN.reduced.countK, 9);
    expect(rainBirths(rain({ born: 1, rateMmH: 15 }), { ...at, reducedMotion: true }).countK).toBeCloseTo((383 / 98) * RAIN.reduced.countK, 9); // half of the rate's own count
  });

  it('draws no stroke and no veil of a rain whose births stopped the stage\'s hold ago or longer, on any frame asked alone, and no crown its own life after (fault 146)', () => {
    // The app's own beat and loop (config/showcase.json), and a list whose longest drop is in the air the whole of
    // `RAIN.births.airShownS` (the hang and the longest fall of the built list, as the setting says it).
    const beatS = JSON.parse(readFileSync('config/showcase.json', 'utf8')).motion.liveBeatSeconds as number, loopS = MOTION.loopBars * MOTION.beatsPerBar * beatS;
    const longest = slots.reduce((most, slot) => Math.max(most, slot.fallShownS), 0), k = (RAIN.births.airShownS - RAIN.hangShownS) / longest;
    const list = slots.map((slot) => ({ ...slot, fallShownS: slot.fallShownS * k }));
    expect(RAIN.births.airShownS).toBeLessThanOrEqual(FALL_HELD_BEATS * beatS); // the last drop has landed before the hold ends
    // The longest fall of the built list on each layout (MEASURED on the page, Dec 6, 2026, with the hover's rise, shown seconds, rounded up at the fourth place: Desktop 0.6170, iPad 0.6239, iPhone 0.6217): the setting covers all three.
    for (const fallS of [0.617, 0.6239, 0.6217]) expect(RAIN.births.airShownS).toBeGreaterThanOrEqual(RAIN.hangShownS + fallS);
    const sinceLanding = (slot: (typeof list)[number], loop: number) => slotAgeS(slot, loop, loopS) - RAIN.hangShownS - slot.fallShownS;
    const drawn = (beats: number) => {
      const object = rain({ born: 0, bornStoppedBeats: beats }), births = rainBirths(object, { loopSeconds: loopS });
      let strokes = 0, crowns = 0;
      for (let frame = 0; frame < 480; frame++) {
        const loop = frame / 480;
        for (const slot of list) {
          if (!slotBorn(slot, loop, loopS, births)) continue;
          const since = sinceLanding(slot, loop);
          if (since <= 0) strokes++; else if (since <= CROWN.lifeS / MOTION.S) crowns++;
        }
      }
      const u = own();
      updateRainUniforms(u, { visibilityM: 9000, windFromDeg: null, windMph: null, headingDeg: null });
      updateRainWeather(u, object, { bars: 3, loopSeconds: loopS });
      return { strokes, crowns, veil: u.uVeil.value.x };
    };
    expect(drawn(0.5).strokes).toBeGreaterThan(0); // the test is alive: half a beat after the stop drops are still in the air
    expect(drawn(0.5).veil).toBeGreaterThan(0);
    for (const beats of [FALL_HELD_BEATS, FALL_HELD_BEATS + 0.01, 2, MOTION.loopBars * MOTION.beatsPerBar, 1000]) {
      const got = drawn(beats);
      expect(got.strokes).toBe(0);
      expect(got.veil).toBe(0);
    }
    // A crown stands CROWN.lifeS of real time after its drop lands: none from the longest air time and that life on.
    const crownGoneBeats = (RAIN.births.airShownS + CROWN.lifeS / MOTION.S) / beatS;
    for (const beats of [crownGoneBeats + 0.001, crownGoneBeats + 1, 1000]) expect(drawn(beats).crowns).toBe(0);
    expect(drawn(crownGoneBeats - 0.2).crowns).toBeGreaterThan(0);
  });

  it('thins the veil as the last drops land and gathers it as the first fall', () => {
    expect(veilShare(BIRTHS_WHOLE)).toBe(1);
    expect(veilShare({ ...BIRTHS_WHOLE, stoppedS: RAIN.births.airShownS })).toBe(0);
    expect(veilShare({ ...BIRTHS_WHOLE, stoppedS: Infinity })).toBe(0);
    expect(veilShare({ ...BIRTHS_WHOLE, startedS: 0 })).toBe(0);
    expect(veilShare({ ...BIRTHS_WHOLE, stoppedS: RAIN.births.airShownS / 2 })).toBeCloseTo(0.5, 9);
  });

  it('stands on the sculpture\'s axis until it is given a place, and the fall, its mirror and the veil read the one holder', () => {
    const u = own();
    expect(u.uPlace.value.toArray()).toEqual([0, 0]);
    for (const text of [RAIN_VERT, VEIL_VERT, VEIL_FRAG]) expect(text).toMatch(/uniform vec2 uPlace;/);
    expect(RAIN_VERT).toMatch(/vec4\(c \+ vec3\(off, 0\.0\) \+ place, 1\.0\)/);
    expect(VEIL_FRAG).toMatch(/vec3 eye = cameraPosition - place;/);
    // the eye is read once, at the place: nothing else in the veil's light reads the camera past it
    expect(VEIL_FRAG.match(/cameraPosition/g)?.length).toBe(1);
  });

  it('holds the same test in the shaders: the slot\'s age against the births, and the rank by the named mix', () => {
    expect(SLOT).toMatch(/uniform vec4 uBirths;/);
    expect(SLOT).toMatch(/step\(uBirths\.x, age\) \* step\(age, uLoopSec - uBirths\.y\) \* step\(uBirths\.z - slotMore\(age\) \+ tier, slotRank\(\)\)/);
    expect(SLOT).toContain('float slotTier(){ return floor(aSlot.x); }'); // the list's own slots are tier 0: the same test as before
    for (const k of RAIN.rate.rank) expect(SLOT).toContain(String(k));
    expect(SLOT).not.toMatch(/Math\.random|Date\.now/);
  });

  it('keeps a drop by the age it is drawn at: a miniature\'s one run takes each birth many times over, and a stop must thin it, not cut it', () => {
    // SEEN Dec 13, 2026 (iPhone, Places to Now, the jar's rain): asked at the slot's own age, the one run's slots were all of one age, so the
    // stop hid none of them until the object went and all in that one frame.
    expect(RAIN_VERT).toContain('float age = fract(uLoop - aSlot.x * min(uBoxOwn.z, jarRuns())) * uLoopSec;');
    expect(RAIN_VERT).toContain('float live = slotLiveAt(age) * step(drop, y0);');
    expect(RAIN_VERT).not.toContain('= slotLive()');
    expect(SLOT).toContain('float slotLive(){ return slotLiveAt(slotAge()); }'); // the landings ask at the slot's own age, as before
    expect(SLOT).toContain('step(uBirths.x, age) * step(age, uLoopSec - uBirths.y)');
  });
});
