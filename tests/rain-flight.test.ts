// The drops in flight: a draw takes only the runs of the slot list that hold a drop the frame can show, and never
// leaves out a run that holds one.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import { MOTION } from '../src/world/shared/motion';
import { CROWN } from '../src/world/water/settings';
import { seaLight, SEA_COST } from '../src/world/water/cost';
import { buildSlots } from '../src/world/weather/slots';
import { flightParts, markTriangles, partInFlight, runsUnmet, sayBoxedAir, sayListsFalling, type FlightPart } from '../src/world/weather/flight';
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
// The door (fault 162): a run's first asking is its first draw and answers yes. The cases below that read the rule
// alone ask of runs already met, as every frame after a page's first does.
const meet = (list: readonly FlightPart[]) => { for (const run of list) partInFlight(run, 0, 0, 0); };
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
    meet(runs);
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
    meet(runs);
    for (let step = 0; step < 480; step++) {
      const shown = runs.filter((run) => partInFlight(run, step / 480, 0, 0.13)).length;
      expect(shown).toBeGreaterThanOrEqual(Math.floor(0.13 * parts));
      expect(shown).toBeLessThanOrEqual(Math.ceil(0.13 * parts) + 2);
    }
  });

  it('takes every run when the asked ages span the loop', () => {
    expect(runs.every((run) => partInFlight(run, 0.37, 0, 1))).toBe(true);
  });

  // Fault 162 (the lead's order of Dec 7, 2026, 12:10 AM MT; kit/03-METHOD.md part 16): a run is its own geometry
  // and a geometry's buffers are made by its first draw. Counted here as the pipeline makes them: a run's buffers
  // are made on the frame it is first shown.
  it('meets every run of a list on the list\'s first draw, and makes none after the door says no more: two loops, every frame, the rate rising into the further lists', () => {
    const pool = [...births, ...births.map((b) => 1 + b), ...births.map((b) => 2 + b)].sort((a, b) => (Math.floor(a) > 0 ? 1 : 0) - (Math.floor(b) > 0 ? 1 : 0) || (a % 1) - (b % 1));
    const lists = [flightParts(births, parts), flightParts(pool, parts), flightParts(births.filter((_, i) => i % 7 === 0), parts)]; // a list, a list with its pool, a short list (the crowns')
    expect(lists[1].some((run) => run.tier !== undefined)).toBe(true);
    const made = new WeakSet<FlightPart>(); let unmade = 0; for (const list of lists) unmade += list.length;
    // one frame as the pipeline draws it: every run of every list is asked, and a run shown for the first time makes its buffers
    const frame = (loop: number, from: number, to: number) => { let now = 0; for (const list of lists) for (const run of list) if (partInFlight(run, loop, from, to) && !made.has(run)) { made.add(run); now++; } return now; };
    for (const list of lists) expect(runsUnmet(list)).toBe(list.length);
    sayListsFalling(1); // the first frame's rate reaches no further list: their runs are met all the same
    expect(frame(0.37, 0, 0.13)).toBe(unmade); // the first draw, behind the preloader: every run, once
    for (const list of lists) expect(runsUnmet(list)).toBe(0); // the door says no more
    let later = 0, shownMost = 0;
    for (let n = 1; n <= 2 * 480; n++) {
      if (n === 300) sayListsFalling(1.5); if (n === 600) sayListsFalling(Infinity); // the rain grows heavy on a page already seen
      later += frame(0.37 + n / 480, 0, 0.13);
      shownMost = Math.max(shownMost, lists[0].filter((run) => partInFlight(run, 0.37 + n / 480, 0, 0.13)).length);
    }
    expect(later).toBe(0);
    expect(shownMost).toBeLessThanOrEqual(Math.ceil(0.13 * parts) + 2); // and after the first draw the rule alone answers
    sayListsFalling(Infinity);
    // the pipeline asks every run of a scene before each of its draws, on the line this test stands on
    expect(readFileSync('src/world/pipeline.ts', 'utf8')).toContain('s.onBeforeRender = () => { for (const m of meshes) m.visible = partInFlight(m.geometry.userData.part as FlightPart, envU.uLoop.value, from, to); };');
  });

  // The fall's share of a frame's draws (the lead's ruling of Dec 7, 2026, 1:07 AM MT). It takes the place of fault
  // 144's count of runs by level (64, and 32 for a thinned list): one rule for every list, level and size.
  it('cuts a list whose mark is named into runs of at least the setting\'s triangles, at most the runs asked and never none: every kept slot once, in the list\'s order, and no drop of an asked age left out', () => {
    expect(RAIN.flight.parts).toBe(64);
    const least = RAIN.flight.runTriangles;
    expect(least).toBeGreaterThan(0);
    expect(flightParts(births, parts)).toEqual(runs); // no mark named: the runs asked, to the number
    const kept = (inUse: number) => births.filter((_, id) => slotInUse(id, inUse, count));
    const crowns = births.filter((_, i) => i % 15 === 0);
    // [the list, the triangles of its mark]: the strokes whole and at the shares the levels keep, the crowns, and marks dear enough to reach the most runs
    for (const [list, each] of [[births, 2], [kept(Math.round(count * RAIN.levelCount.low)), 2], [kept(Math.round(count * 0.55)), 2], [kept(Math.round(count * 0.65)), 2], [crowns, 64], [births, 64], [births.slice(0, 40), 2]] as const) {
      const cut = flightParts(list, parts, each), want = Math.max(1, Math.min(parts, Math.floor((list.length * each) / least)));
      expect(cut).toHaveLength(want);
      expect(cut[0].from).toBe(0); expect(cut[cut.length - 1].to).toBe(list.length);
      for (let n = 1; n < cut.length; n++) expect(cut[n].from).toBe(cut[n - 1].to); // every kept slot once, in the list's order
      if (want > 1) for (const run of cut) expect((run.to - run.from + 1) * each).toBeGreaterThanOrEqual(least); // a run holds the setting's triangles, to one mark's rounding
      expect(flightParts(list, parts, { index: { count: each * 3 }, attributes: {} })).toEqual(cut); // the mark itself says the same as its triangles
      meet(cut);
      let lost = 0, shownMost = 0;
      for (let step = 0; step < 480; step++) {
        const loop = step / 480; let shown = 0;
        for (const run of cut) {
          if (partInFlight(run, loop, 0, 0.13)) { shown++; continue; }
          for (let i = run.from; i < run.to; i++) { const a = age(loop, list[i]); if (a >= 0 && a <= 0.13) lost++; }
        }
        shownMost = Math.max(shownMost, shown);
      }
      expect(lost).toBe(0);
      expect(shownMost).toBeLessThanOrEqual(Math.ceil(0.13 * want) + 2); // a frame's draws: the window's share of the runs, and no more than a run at each end
    }
    expect(flightParts([], parts, 2)).toHaveLength(0);
  });

  // The lead's condition (d) of Dec 7, 2026, 1:07 AM MT: a mark with no index must not throw at a visitor.
  it('counts a mark by its index, with no index by its corners, and cuts a mark of no triangles into one run: never a throw, never no run', () => {
    const plane = new THREE.PlaneGeometry(1, 1), tube = new THREE.CylinderGeometry(1, 1, 1, 16, 2, true); // the pipeline's two marks: a stroke and a crown
    expect(markTriangles(plane)).toBe(2); expect(markTriangles(tube)).toBe(64);
    expect(plane.toNonIndexed().index).toBeNull();
    expect(markTriangles(plane.toNonIndexed())).toBe(2); expect(markTriangles(tube.toNonIndexed())).toBe(64); // by the corners, three a triangle
    expect(flightParts(births, parts, plane.toNonIndexed())).toEqual(flightParts(births, parts, plane));
    const none = new THREE.BufferGeometry();
    expect(markTriangles(none)).toBe(0);
    expect(flightParts(births, parts, none)).toHaveLength(1); // one run of the whole list
    expect(flightParts(births, parts, none)[0]).toMatchObject({ from: 0, to: count });
    expect(flightParts(births, parts, 0)).toHaveLength(1); expect(flightParts(births, parts, Number.NaN)).toHaveLength(1);
  });

  // The guard the lead asked for (Dec 6, 2026, 11:12 PM MT), kept: the runs by level are pinned through the
  // pipeline's own lines, for its three lists. The count is now the rule's (the triangles of the list over the
  // setting), and no level makes more runs than `high` makes (the lead's ruling 2 of that hour).
  it('pins the runs by level through the pipeline\'s own path, for the strokes, the mirror\'s strokes and the crowns, on every size: the rule\'s count, and at no level more than at high', () => {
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
      'return flightParts(ids.map((id) => slots.a[id * 4]), parts, base).map((part) => {',
      'const unit = new THREE.PlaneGeometry(1, 1);',
      'const cyl = new THREE.CylinderGeometry(1, 1, 1, 16, 2, true);',
      'const rainGeo = byInUse((inUse) => inst(unit, inUse));',
      'const rainMirrorGeo = byInUse((inUse) => inst(unit, inUse, (id, of) => of.list[id].sizeMm >= RAIN.mirror.fromMm));',
      // the water's seam (the lead's word of Dec 7, 2026, 4:29 AM MT): a live iPad or iPhone draws the crowns as cards, in the water's own count of runs
      'const seaCards = seaLight(layout, capture);',
      'const crownBase = seaCards ? unit.clone().scale(...SEA_COST.crownCard) : cyl;',
      'const crownGeo = byInUse((inUse) => crownsByLevel(inst(crownBase, inUse, (id, of) => of.a[id * 4 + 3] >= Math.fround(Number(CROWN.fromMm.toFixed(3))), seaCards ? SEA_COST.crownRuns : undefined), capture));',
    ]) expect(text, line).toContain(line);
    const loopSec = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds, lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
    const unit = new THREE.PlaneGeometry(1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 16, 2, true);
    const got: Record<string, number[]> = {}, live: Record<string, number[]> = {};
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
      const seaCards = seaLight(layout, false), crownBase = seaCards ? unit.clone().scale(...SEA_COST.crownCard) : cyl; // the live page's crowns
      expect(seaCards).toBe(layout !== 'desktop');
      const inst = (base: THREE.BufferGeometry, inUse: number, keep: (id: number, of: Slots) => boolean = () => true, parts: number = RAIN.flight.parts) => {
        const count = listOf.get(inUse)!, slots = slotsBy.get(count)!;
        const ids = slots.list.map((_, id) => id).filter((id) => slotInUse(id, inUse, count) && keep(id, slots));
        const cut = flightParts(ids.map((id) => slots.a[id * 4]), parts, base);
        // the rule, of the list and of the further lists apart
        const own = ids.filter((id) => slots.a[id * 4] < 1).length, rule = (n: number) => (n === 0 ? 0 : Math.max(1, Math.min(parts, Math.floor((n * markTriangles(base)) / RAIN.flight.runTriangles))));
        expect(cut.filter((run) => run.tier === undefined), `${layout} ${inUse}: the list`).toHaveLength(rule(own));
        expect(cut.filter((run) => run.tier !== undefined), `${layout} ${inUse}: the further lists`).toHaveLength(rule(ids.length - own));
        return [cut.filter((run) => run.tier === undefined).length, cut.length];
      };
      const lists = [
        byInUse((inUse) => inst(unit, inUse)),
        byInUse((inUse) => inst(unit, inUse, (id, of) => of.list[id].sizeMm >= RAIN.mirror.fromMm)),
        byInUse((inUse) => inst(cyl, inUse, (id, of) => of.a[id * 4 + 3] >= Math.fround(Number(CROWN.fromMm.toFixed(3))))), // the crowns as Desktop and every capture cut them: the fall's own count
      ];
      const crownsLive = byInUse((inUse) => inst(crownBase, inUse, (id, of) => of.a[id * 4 + 3] >= Math.fround(Number(CROWN.fromMm.toFixed(3))), seaCards ? SEA_COST.crownRuns : undefined)); // as the live page cuts them
      for (const level of levelsHeld) live[`${layout} ${level}`] = crownsLive.get(countAt(level).inUse)!;
      for (const level of levelsHeld) got[`${layout} ${level}`] = lists.flatMap((by) => by.get(countAt(level).inUse)!); // the scenes a step of level names: the count's own
    }
    // [the strokes' list, all its runs with the pool's, the mirror's list, all, the crowns' list, all], as the setting stands
    expect(got).toEqual({
      'desktop high': [22, 86, 9, 36, 64, 128], 'desktop medium': [22, 86, 9, 36, 64, 128], 'desktop low': [11, 44, 4, 17, 43, 107],
      'ipad high': [29, 93, 11, 46, 64, 128], 'ipad medium': [29, 93, 11, 46, 64, 128], 'ipad low': [14, 58, 5, 22, 55, 119],
      'iphone high': [24, 88, 9, 39, 64, 128], 'iphone medium': [24, 88, 9, 39, 64, 128], 'iphone low': [12, 49, 4, 19, 46, 110],
    });
    // the live page's crowns: the fall's own count on Desktop; on a live iPad and iPhone the water's, one count for the list and the same for the further lists, at every level
    for (const [key, runs] of Object.entries(live)) expect(runs, key).toEqual(key.startsWith('desktop') ? got[key].slice(4) : [SEA_COST.crownRuns, 2 * SEA_COST.crownRuns]);
    for (const layout of ['desktop', 'ipad', 'iphone']) for (const level of ['medium', 'low']) got[`${layout} ${level}`].forEach((n, i) => expect(n, `${layout} ${level}`).toBeLessThanOrEqual(got[`${layout} high`][i]));
  });

  // FAULT 175 (kit/FAULTS.md; found Dec 7, 2026): the asked ages are the open rain's, from the sculpture's belly to
  // the sea. A boxed rain falls through its own box, and when the fault was found the phone's Map box was higher than
  // the open rain's longest fall: the drops in its lower part were older than the asked ages and their runs were left
  // out. The stage's boxes are lower now; the rule holds for a box of any height, so the tall one is made here.
  it('never leaves out a run that holds a drop of a boxed rain still over its floor, however high the box (fault 175), and asks no more of an open rain', () => {
    meet(runs); // the door (fault 162): the rule is read of runs already met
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
