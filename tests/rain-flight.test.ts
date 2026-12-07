// The drops in flight: a draw takes only the runs of the slot list that hold a drop the frame can show, and never
// leaves out a run that holds one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import { MOTION } from '../src/world/shared/motion';
import { CROWN } from '../src/world/water/settings';
import { seaLight, SEA_COST } from '../src/world/water/cost';
import { buildSlots } from '../src/world/weather/slots';
import { flightParts, partInFlight, sayBoxedAir, sayRunsMost } from '../src/world/weather/flight';
import { parseAddress } from '../src/app/address';
import type { Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { boxedAirShare, rainHeld, rainUniforms, updateRainUniforms, updateRainWeather } from '../src/world/weather/setup';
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
  // The water's seam (the lead's word of Dec 7, 2026, 4:29 AM MT): the pipeline's cut takes its count of runs, and a
  // live iPad or iPhone draws the crowns as cards in the water's own count (SEA_COST.crownRuns). The fall's own
  // lists stand as they stood.
  it('pins the runs by level through the pipeline\'s own path: 64 at high, 64 at medium, 32 at low, for the strokes and the mirror\'s strokes on every size and the crowns where the water does not draw cards; the water\'s count where it does', () => {
    const text = readFileSync('src/world/pipeline.ts', 'utf8'), config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
    // the pipeline's lines this test walks, as they stand: a change of any of them fails here and is read again
    for (const line of [
      "const levelsHeld: readonly Level[] = capture ? [level] : ['high', 'medium', 'low'];",
      'const countK = RAIN.layoutCount[layout] * RAIN.levelCount[level];',
      'return { list: Math.round(RAIN.bornPerShownSecond * loopSec * Math.max(1, countK)), inUse: Math.round(RAIN.bornPerShownSecond * loopSec * countK) };',
      'const slotsBy = new Map([...new Set(levelsHeld.map((at) => countAt(at).list))].map((count) => [count, buildSlots(seed, count, lobes, GLASS.smoothK, RAIN, MOTION.g, MOTION.S, RAIN.rate.poolMmH)]));',
      'const listOf = new Map(levelsHeld.map((at) => [countAt(at).inUse, countAt(at).list]));',
      'const inUseHeld = [...new Set(levelsHeld.map((at) => countAt(at).inUse))];',
      'const byInUse = <T>(make: (inUse: number) => T) => new Map(inUseHeld.map((inUse) => [inUse, make(inUse)]));',
      'const count = listOf.get(inUse)!, slots = slotsBy.get(count)!;',
      'const ids = slots.list.map((_, id) => id).filter((id) => slotInUse(id, inUse, count) && keep(id, slots));',
      'const inst = (base: THREE.BufferGeometry, inUse: number, keep: (id: number, of: Slots) => boolean = () => true, parts: number = RAIN.flight.parts) => {',
      'return flightParts(ids.map((id) => slots.a[id * 4]), parts).map((part) => {',
      'const rainGeo = byInUse((inUse) => inst(unit, inUse));',
      'const rainMirrorGeo = byInUse((inUse) => inst(unit, inUse, (id, of) => of.list[id].sizeMm >= RAIN.mirror.fromMm));',
      'const seaCards = seaLight(layout, capture);',
      'const crownBase = seaCards ? unit.clone().scale(...SEA_COST.crownCard) : cyl;',
      'const crownGeo = byInUse((inUse) => crownsByLevel(inst(crownBase, inUse, (id, of) => of.a[id * 4 + 3] >= Math.fround(Number(CROWN.fromMm.toFixed(3))), seaCards ? SEA_COST.crownRuns : undefined), capture));',
    ]) expect(text, line).toContain(line);
    const loopSec = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds, lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
    const want = { high: 64, medium: 64, low: 32 } as const;
    type Slots = ReturnType<typeof buildSlots>;
    const made = new Map<number, Slots>();
    // a page as it stands (the world's relevel, tree 34196968): it holds the lists of its three levels from the start and
    // cuts every count in use one after another, the strokes of each, then the mirror's, then the crowns'
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const levelsHeld = ['high', 'medium', 'low'] as const;
      const countAt = (level: (typeof levelsHeld)[number]) => {
        const countK = RAIN.layoutCount[layout] * RAIN.levelCount[level];
        return { list: Math.round(RAIN.bornPerShownSecond * loopSec * Math.max(1, countK)), inUse: Math.round(RAIN.bornPerShownSecond * loopSec * countK) };
      };
      const slotsBy = new Map([...new Set(levelsHeld.map((at) => countAt(at).list))].map((count) => { const slots = made.get(count) ?? buildSlots(7, count, lobes, GLASS.smoothK, RAIN, MOTION.g, MOTION.S, RAIN.rate.poolMmH); made.set(count, slots); return [count, slots] as const; }));
      const listOf = new Map(levelsHeld.map((at) => [countAt(at).inUse, countAt(at).list]));
      const inUseHeld = [...new Set(levelsHeld.map((at) => countAt(at).inUse))];
      const byInUse = <T>(make: (inUse: number) => T) => new Map(inUseHeld.map((inUse) => [inUse, make(inUse)]));
      const seaCards = seaLight(layout, false); // a live page, as the lists above are a live page's
      expect(seaCards).toBe(layout !== 'desktop');
      const inst = (inUse: number, keep: (id: number, of: Slots) => boolean = () => true, parts: number = RAIN.flight.parts) => {
        const count = listOf.get(inUse)!, slots = slotsBy.get(count)!;
        const ids = slots.list.map((_, id) => id).filter((id) => slotInUse(id, inUse, count) && keep(id, slots));
        return flightParts(ids.map((id) => slots.a[id * 4]), parts);
      };
      const lists = {
        strokes: byInUse((inUse) => inst(inUse)),
        mirror: byInUse((inUse) => inst(inUse, (id, of) => of.list[id].sizeMm >= RAIN.mirror.fromMm)),
        crowns: byInUse((inUse) => inst(inUse, (id, of) => of.a[id * 4 + 3] >= Math.fround(Number(CROWN.fromMm.toFixed(3))), seaCards ? SEA_COST.crownRuns : undefined)),
      };
      for (const level of levelsHeld) for (const [name, by] of Object.entries(lists)) {
        const runs = by.get(countAt(level).inUse)!; // the scenes a step of level names: the count's own
        const runsWanted = name === 'crowns' && seaCards ? SEA_COST.crownRuns : want[level]; // the water's cards: its own count, at every level
        expect(runs.filter((run) => run.tier === undefined), `${layout} ${level} ${name}: the list`).toHaveLength(runsWanted);
        expect(runs.filter((run) => run.tier !== undefined), `${layout} ${level} ${name}: the further lists`).toHaveLength(runsWanted);
      }
    }
    sayRunsMost(Infinity);
  });

  // FAULT 175 (kit/FAULTS.md; found Dec 7, 2026): the asked ages are the open rain's, from the sculpture's belly to
  // the sea. A boxed rain falls through its own box, and when the fault was found the phone's Map box was higher than
  // the open rain's longest fall: the drops in its lower part were older than the asked ages and their runs were left
  // out. The stage's boxes are lower now; the rule holds for a box of any height, so the tall one is made here.
  it('never leaves out a run that holds a drop of a boxed rain still over its floor, however high the box (fault 175), and asks no more of an open rain', () => {
    const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
    const loopS = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
    const fallS = (highM: number) => Math.sqrt((2 * highM) / MOTION.g) / MOTION.S;
    const openHighM = 0.474; // the open rain's longest fall on the phone, metres (MEASURED: 0.6216 shown seconds)
    const from = -RAIN.flight.marginShare, to = (RAIN.hangShownS + fallS(openHighM)) / loopS + RAIN.flight.marginShare; // what the pipeline asks for the strokes
    const lostAt = (airShare: number) => {
      let lost = 0;
      for (let step = 0; step < 480; step++) {
        const loop = step / 480;
        for (const run of runs) {
          if (partInFlight(run, loop, from, to)) continue;
          for (let i = run.from; i < run.to; i++) { const a = age(loop, births[i]); if (a >= 0 && a <= airShare) lost++; }
        }
      }
      return lost;
    };
    const stage = (address: string, layout: Layout) => { const parsed = parseAddress(address, config); return stageFrame({ address: parsed, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }); };
    const air = { visibilityM: 9000, windFromDeg: 270, windMph: 9, headingDeg: 0 };
    const u = rainUniforms({ shutterS: MOTION.shutterS, minDrawPx: 2, focalPx: 1000 });
    try {
      const tallM = 0.847; // the phone's box as it stood when the fault was found (tree e7729486: the cloud raised on the line of sight)
      expect(tallM).toBeGreaterThan(openHighM);
      for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
        const map = stage('/map?kind=rain', layout);
        // the layout's own box as staged, and the same box with its floor lowered until it is the tall one (its top stays under what it hangs from)
        for (const tall of [false, true]) {
          const objects = tall ? map.objects.map((object) => (object.part === 'rain' ? { ...object, box: [object.box[0], tallM, object.box[2]] as typeof object.box, at: { ...object.at, position: [object.at.position[0], object.at.position[1] + object.box[1] / 2 - tallM / 2, object.at.position[2]] as typeof object.at.position } } : object)) : map.objects;
          const held = rainHeld(objects);
          expect(held, layout).not.toBeNull();
          const highM = held!.rain.box[1], airShare = (RAIN.hangShownS + fallS(highM)) / loopS; // a boxed drop is live until it has fallen the box's height (the shaders' own rule)
          if (tall) expect(highM).toBe(tallM);
          updateRainUniforms(u, { ...air, objects });
          updateRainWeather(u, objects.find((object) => object.part === 'rain'), { bars: 0, loopSeconds: loopS });
          expect(lostAt(airShare), `${layout} ${tall ? 'tall' : 'staged'}`).toBe(0); // as the frame's own update says it: nothing left out
          expect(boxedAirShare(highM, loopS)).toBeCloseTo(airShare + RAIN.flight.marginShare, 12);
          if (tall) { sayBoxedAir(0); expect(lostAt(airShare), layout).toBeGreaterThan(0); } // the fault, as it stood: unsaid, drops over the floor are left out
        }
      }
      // an open rain after a boxed one: the frame's update takes the box's word back, and the asked ages alone answer
      const now = stage('/?kind=rain', 'iphone');
      updateRainUniforms(u, { ...air, objects: now.objects });
      updateRainWeather(u, now.objects.find((object) => object.part === 'rain'), { bars: 0, loopSeconds: loopS });
      const shown = (word: number) => { sayBoxedAir(word); let n = 0; for (let step = 0; step < 480; step++) for (const run of runs) if (partInFlight(run, step / 480, from, to)) n++; return n; };
      let open = 0; for (let step = 0; step < 480; step++) for (const run of runs) if (partInFlight(run, step / 480, from, to)) open++; // as the open frame's update left the word
      expect(open).toBe(shown(0)); // after the open frame's update the word is 0
      expect(shown(boxedAirShare(0.85, loopS))).toBeGreaterThan(open); // and a high box does ask for more runs: it is not free
      const crownFrom = (RAIN.hangShownS + fallS(0.2)) / loopS, crownTo = to + CROWN.lifeS / MOTION.S / loopS; // a crown is asked from its drop's landing: the box's word does not widen it
      const crowns = (word: number) => { sayBoxedAir(word); let n = 0; for (let step = 0; step < 480; step++) for (const run of runs) if (partInFlight(run, step / 480, crownFrom, crownTo)) n++; return n; };
      expect(crowns(0.9)).toBe(crowns(0));
    } finally { sayBoxedAir(0); }
  });
});
