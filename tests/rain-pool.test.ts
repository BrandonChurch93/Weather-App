// The count by the rate (the lead's ruling of Dec 6, 2026, 6:37 AM MT, fault 114; kit/spec/MOTION.md 2.2): the
// slots are a pool. The list at `RAIN.rate.listMmH` stands first, number for number as it always was, and after it
// one more list for each further multiple of the list's births the pool's rate asks. A frame's rate takes of the
// pool what the table gives, and nothing caps it below the pool.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import type { WorldObject } from '../src/core/frame';
import { bornAtRate, poolK, poolTiers, rainBirths, slotBorn } from '../src/world/weather/births';
import { flightParts, partInFlight, sayListsFalling } from '../src/world/weather/flight';
import { landings } from '../src/world/weather/hits';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms, updateRainUniforms, updateRainWeather } from '../src/world/weather/setup';
import { SLOT } from '../src/world/weather/shaders';
import { buildSlots, slotInUse } from '../src/world/weather/slots';

const LOOP_S = 8, COUNT = 2000;
const lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
const make = (poolMmH?: number) => buildSlots(7, COUNT, lobes, GLASS.smoothK, RAIN, 9.81, 0.5, poolMmH);
const alone = make(), pool = make(RAIN.rate.poolMmH);
const rain = (rateMmH: number, born = 1): WorldObject =>
  ({ id: 'world.rain', part: 'rain', unit: 'm', at: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 }, box: [1, 1, 1], values: { rateMmH, born } }) as unknown as WorldObject;
const at = { bars: 3, loopSeconds: LOOP_S };
const falling = (rateMmH: number, loop = 0.37) => pool.list.filter((slot) => slotBorn(slot, loop, LOOP_S, rainBirths(rain(rateMmH), at)));

describe('the pool of slots: the count by the rate', () => {
  it('is sized by thunderstorm\'s rate in config/showcase.json, by the table (the size is ruled by the costs)', () => {
    const text = readFileSync('config/showcase.json', 'utf8');
    const rates = [...text.matchAll(/"rateMmH": ([0-9.]+)/g)].map((m) => Number(m[1]));
    expect(rates.length).toBeGreaterThan(3);
    const storm = /"thunderstorm": \{[^}]*"rateMmH": ([0-9.]+)/.exec(text);
    expect(RAIN.rate.poolMmH).toBe(Number(storm![1]));
    // the kinds the pool leaves short of their count, said here so a new one is seen: heavy_rain and hurricane
    expect([...new Set(rates.filter((rate) => rate > RAIN.rate.poolMmH))].sort((a, b) => a - b)).toEqual([25, 50]);
    expect(poolK()).toBeCloseTo(bornAtRate(RAIN.rate.poolMmH) / bornAtRate(RAIN.rate.listMmH), 12);
    expect(poolTiers()).toBe(Math.ceil(poolK()));
    expect(poolTiers(RAIN.rate.listMmH)).toBe(1);
    expect(poolTiers(15)).toBe(4); // 383 of 98: the list and three more
    expect(pool.list).toHaveLength(COUNT * poolTiers());
  });

  it('keeps the list first, number for number, and with no pool asked is the list alone (the film\'s street)', () => {
    expect(alone.list).toHaveLength(COUNT);
    expect(Array.from(pool.a.subarray(0, COUNT * 4))).toEqual(Array.from(alone.a));
    expect(Array.from(pool.b.subarray(0, COUNT * 4))).toEqual(Array.from(alone.b));
    expect(pool.list.slice(0, COUNT)).toEqual(alone.list);
    expect(alone.list.every((slot) => slot.tier === undefined)).toBe(true);
    expect(make(RAIN.rate.listMmH).list).toEqual(alone.list);
  });

  it('gives each further list its own drops, its number whole in the birth and the birth itself in the fraction, the further lists woven in the order of birth', () => {
    const further = poolTiers() - 1;
    for (let tier = 1; tier < poolTiers(); tier++) {
      let same = 0;
      for (let n = 0; n < COUNT; n++) {
        const id = COUNT + n * further + (tier - 1), slot = pool.list[id]; // after the list: the first drop of each further list, then the second of each
        expect(slot.tier).toBe(tier);
        expect(Math.floor(pool.a[id * 4])).toBe(tier);
        expect(pool.a[id * 4] - tier).toBeCloseTo(slot.birth, 5);
        expect(Math.floor(slot.birth * COUNT)).toBe(n); // a list's births rise with its numbers: the woven lists stand in the order of birth together
        if (slot.x === alone.list[n].x && slot.z === alone.list[n].z) same++;
        expect(slotInUse(id, 1, COUNT)).toBe(true); // held by every layout: the rate says whether it falls
      }
      expect(same).toBe(0); // not the list again
    }
    expect(pool.list.every((slot) => slot !== undefined)).toBe(true);
  });

  it('draws the table\'s count at every rate of the table, and the list alone at the list\'s rate', () => {
    expect(falling(RAIN.rate.listMmH)).toEqual(alone.list);
    for (const [rate, born] of RAIN.rate.table) {
      const k = falling(rate).length / COUNT, asked = Math.min(born / bornAtRate(RAIN.rate.listMmH), poolK()); // never over the pool
      expect(Math.abs(k - asked) / asked).toBeLessThan(0.04);
    }
    // the same drops on every frame, and a heavier rate keeps every drop of a lighter one
    expect(falling(15, 0.9)).toEqual(falling(15, 0.1));
    const heavy = new Set(falling(25));
    expect(falling(15).every((slot) => heavy.has(slot))).toBe(true);
    // the uniform carries the count past the list: 1 less the lists asked
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    updateRainUniforms(u, { visibilityM: 9000, windFromDeg: null, windMph: null, headingDeg: null });
    expect(updateRainWeather(u, rain(15), at).countK).toBeCloseTo(383 / 98, 9);
    expect(u.uBirths.value.z).toBeCloseTo(1 - 383 / 98, 6);
    sayListsFalling(Infinity);
  });

  it('holds the same test in the shader: a further list falls whole while the rate passes it, the last in part by the rank', () => {
    expect(SLOT).toContain('float slotTier(){ return floor(aSlot.x); }');
    expect(SLOT).toContain('step(uBirths.z + tier, slotRank())');
    expect(SLOT).toContain('max(step(aSlot2.y * 0.0 + float(gl_InstanceID), uCount - 0.5), step(0.5, tier))');
    // every other reader of the birth takes its fraction
    for (const line of SLOT.split('\n').filter((l) => l.includes('aSlot.x') && !l.includes('slotTier'))) expect(line).toMatch(/fract\([^)]*aSlot\.x/);
  });

  it('cuts the list into its own runs, as without the pool, and the further lists together into as many: twice the list\'s draws for a heavy rain, and no run of the further lists at the list\'s rate', () => {
    const births = (s: { a: Float32Array }) => Array.from({ length: s.a.length / 4 }, (_, id) => s.a[id * 4]);
    const runs = flightParts(births(pool), RAIN.flight.parts), first = flightParts(births(alone), RAIN.flight.parts);
    expect(runs.slice(0, first.length)).toEqual(first);
    expect(runs).toHaveLength(first.length * 2);
    const all = births(pool);
    for (const run of runs.slice(first.length)) {
      expect(run.tier).toBe(1); // the least list a run holds: the rate that reaches no further list draws none of them
      expect(run.from).toBeGreaterThanOrEqual(COUNT);
      expect(run.first).toBeGreaterThanOrEqual(0); expect(run.last).toBeLessThan(1);
      // one run holds the drops of every further list born in one share of the loop
      expect(run.last - run.first).toBeLessThan(2 / RAIN.flight.parts);
      expect(new Set(all.slice(run.from, run.to).map(Math.floor)).size).toBe(poolTiers() - 1);
    }
    expect(runs[runs.length - 1].to).toBe(all.length);
    const shown = (lists: number) => { sayListsFalling(lists); return runs.filter((run) => partInFlight(run, 0.5, -1, 2)).map((run) => run.tier ?? 0); };
    expect(new Set(shown(1))).toEqual(new Set([0]));
    expect(new Set(shown(383 / 98))).toEqual(new Set([0, 1]));
    expect(shown(383 / 98)).toHaveLength(first.length * 2);
    expect(new Set(shown(1.2))).toEqual(new Set([0, 1])); // a rate that reaches into the first further list draws the runs; the shader keeps the drops by their rank
    expect(new Set(shown(0.5))).toEqual(new Set([0]));
    sayListsFalling(Infinity);
    expect(runs.every((run) => partInFlight(run, 0.5, -1, 2))).toBe(true);
  });

  it('lands only the list\'s own drops in the landings (the rings\' buffer is the list\'s)', () => {
    const o = { loopS: LOOP_S, lean: [0, 0] as [number, number], g: 9.81 };
    expect(landings(pool.list, o)).toEqual(landings(alone.list, o));
    expect(landings(pool.list, { ...o, inUse: 500 })).toEqual(landings(alone.list, { ...o, inUse: 500 }));
  });
});
