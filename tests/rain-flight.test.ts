// The drops in flight: a draw takes only the runs of the slot list that hold a drop the frame can show, and never
// leaves out a run that holds one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import { MOTION } from '../src/world/shared/motion';
import { CROWN } from '../src/world/water/settings';
import { buildSlots } from '../src/world/weather/slots';
import { flightParts, partInFlight, sayRunsMost } from '../src/world/weather/flight';
import { RAIN } from '../src/world/weather/settings';
import { slotInUse } from '../src/world/weather/slots';
import { stream } from '../src/world/shared/seed';

const count = 4096, parts = 64;
const rnd = stream(7, 'rain.flight.test');
const births = Array.from({ length: count }, (_, i) => Math.fround((i + rnd()) / count));
const runs = flightParts(births, parts);
const age = (loop: number, birth: number) => (((loop - birth) % 1) + 1) % 1;

describe('the drops in flight', () => {
  it('cuts the list into runs that hold every slot once, each with its least and greatest birth', () => {
    expect(runs).toHaveLength(parts);
    expect(runs[0].from).toBe(0);
    expect(runs[runs.length - 1].to).toBe(count);
    for (let n = 1; n < runs.length; n++) expect(runs[n].from).toBe(runs[n - 1].to);
    let outside = 0;
    for (const run of runs) for (let i = run.from; i < run.to; i++) if (births[i] < run.first || births[i] > run.last) outside++;
    expect(outside).toBe(0);
    expect(flightParts(births.slice(0, 3), parts)).toHaveLength(3); // no empty runs
  });

  it('never leaves out a run that holds a drop of the asked age, at any phase of the loop and round its end', () => {
    let lost = 0;
    for (const [from, to] of [[0, 0.13], [0.11, 0.16], [0.9, 0.99]] as const) {
      for (let step = 0; step < 480; step++) {
        const loop = step / 480;
        for (const run of runs) {
          if (partInFlight(run, loop, from, to)) continue;
          for (let i = run.from; i < run.to; i++) { const a = age(loop, births[i]); if (a >= from && a <= to) lost++; }
        }
      }
    }
    expect(lost).toBe(0);
  });

  it('takes about the asked share of the list and no more than a run at each end', () => {
    for (let step = 0; step < 480; step++) {
      const shown = runs.filter((run) => partInFlight(run, step / 480, 0, 0.13)).length;
      expect(shown).toBeGreaterThanOrEqual(Math.floor(0.13 * parts));
      expect(shown).toBeLessThanOrEqual(Math.ceil(0.13 * parts) + 2);
    }
  });

  it('takes every run when the asked ages span the loop', () => {
    expect(runs.every((run) => partInFlight(run, 0.37, 0, 1))).toBe(true);
  });

  // Fault 144 (the lead's ruling of Dec 6, 2026, 10:39 PM MT): a list a level has thinned is cut into fewer runs.
  it('cuts a list that keeps every slot into the runs asked, and a list that keeps a share into the thinned count, said by the slots\' own test', () => {
    expect(RAIN.flight.parts).toBe(64);
    expect(RAIN.flight.partsThinned).toBe(32);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) expect(RAIN.layoutCount[layout]).toBeGreaterThanOrEqual(1); // so a list is thinned by its level alone
    expect(RAIN.levelCount.high).toBe(1); expect(RAIN.levelCount.medium).toBe(1); expect(RAIN.levelCount.low).toBeLessThan(1);
    const kept = (inUse: number) => births.filter((_, id) => slotInUse(id, inUse, count));
    const whole = flightParts(kept(count), RAIN.flight.parts);
    expect(whole).toEqual(runs); // every slot kept (high, medium): the runs of before, to the number
    for (const share of [RAIN.levelCount.low, 0.55, 0.65]) { // Desktop, iPhone, iPad at low
      const list = kept(Math.round(count * share)), thin = flightParts(list, RAIN.flight.parts);
      expect(thin).toHaveLength(RAIN.flight.partsThinned);
      expect(thin[0].from).toBe(0); expect(thin[thin.length - 1].to).toBe(list.length);
      for (let n = 1; n < thin.length; n++) expect(thin[n].from).toBe(thin[n - 1].to); // every kept slot once, in the list's order
      // each thinned run is two of the list's runs at the asked count, end to end: the same marks in the same order
      sayRunsMost(Infinity);
      const fine = flightParts(list, RAIN.flight.parts);
      expect(fine).toHaveLength(RAIN.flight.parts);
      for (let n = 0; n < thin.length; n++) { expect(thin[n].from).toBe(fine[2 * n].from); expect(thin[n].to).toBe(fine[2 * n + 1].to); expect(thin[n].first).toBe(fine[2 * n].first); expect(thin[n].last).toBe(fine[2 * n + 1].last); }
      // and no drop of an asked age is left out, at any phase
      let lost = 0, shownMost = 0;
      for (let step = 0; step < 480; step++) {
        const loop = step / 480; let shown = 0;
        for (const run of thin) {
          if (partInFlight(run, loop, 0, 0.13)) { shown++; continue; }
          for (let i = run.from; i < run.to; i++) { const a = age(loop, list[i]); if (a >= 0 && a <= 0.13) lost++; }
        }
        shownMost = Math.max(shownMost, shown);
      }
      expect(lost).toBe(0);
      expect(shownMost).toBeLessThanOrEqual(Math.ceil(0.13 * RAIN.flight.partsThinned) + 2); // about half the draws of the whole list's
    }
    sayRunsMost(Infinity);
    expect(flightParts(births, parts)).toEqual(runs);
  });
  // The guard the lead asked for (Dec 6, 2026, 11:12 PM MT): the level is told to the cut by a side fact (the slots'
  // own test), so the runs by level are pinned through the pipeline's own lines, for its three lists.
  it('pins the runs by level through the pipeline\'s own path: 64 at high, 64 at medium, 32 at low, for the strokes, the mirror\'s strokes and the crowns, on every size', () => {
    const text = readFileSync('src/world/pipeline.ts', 'utf8'), config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
    // the pipeline's lines this test walks, as they stand: a change of any of them fails here and is read again
    for (const line of [
      'const countK = RAIN.layoutCount[layout] * RAIN.levelCount[level];',
      'const slotCount = Math.round(RAIN.bornPerShownSecond * loopSec * Math.max(1, countK));',
      'const slots = buildSlots(seed, slotCount, lobes, GLASS.smoothK, RAIN, MOTION.g, MOTION.S, RAIN.rate.poolMmH);',
      'const slotsInUse = Math.round(RAIN.bornPerShownSecond * loopSec * countK);',
      'const ids = slots.list.map((_, id) => id).filter((id) => slotInUse(id, slotsInUse, slotCount) && keep(id));',
      'return flightParts(ids.map((id) => slots.a[id * 4]), RAIN.flight.parts).map((part) => {',
      'const rainGeo = inst(unit);',
      'const rainMirrorGeo = inst(unit, (id) => slots.list[id].sizeMm >= RAIN.mirror.fromMm);',
      'const crownGeo = inst(cyl, (id) => slots.a[id * 4 + 3] >= Math.fround(Number(CROWN.fromMm.toFixed(3))));',
    ]) expect(text, line).toContain(line);
    const loopSec = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds, lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
    const want = { high: 64, medium: 64, low: 32 } as const;
    const made = new Map<number, ReturnType<typeof buildSlots>>();
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const level of ['high', 'medium', 'low'] as const) {
      const countK = RAIN.layoutCount[layout] * RAIN.levelCount[level];
      const slotCount = Math.round(RAIN.bornPerShownSecond * loopSec * Math.max(1, countK));
      const slots = made.get(slotCount) ?? buildSlots(7, slotCount, lobes, GLASS.smoothK, RAIN, MOTION.g, MOTION.S, RAIN.rate.poolMmH); made.set(slotCount, slots);
      const slotsInUse = Math.round(RAIN.bornPerShownSecond * loopSec * countK);
      const inst = (keep: (id: number) => boolean = () => true) => {
        const ids = slots.list.map((_, id) => id).filter((id) => slotInUse(id, slotsInUse, slotCount) && keep(id));
        return flightParts(ids.map((id) => slots.a[id * 4]), RAIN.flight.parts);
      };
      const lists = { strokes: inst(), mirror: inst((id) => slots.list[id].sizeMm >= RAIN.mirror.fromMm), crowns: inst((id) => slots.a[id * 4 + 3] >= Math.fround(Number(CROWN.fromMm.toFixed(3)))) };
      for (const [name, runs] of Object.entries(lists)) {
        expect(runs.filter((run) => run.tier === undefined), `${layout} ${level} ${name}: the list`).toHaveLength(want[level]);
        expect(runs.filter((run) => run.tier !== undefined), `${layout} ${level} ${name}: the further lists`).toHaveLength(want[level]);
      }
    }
    sayRunsMost(Infinity);
  });
});
