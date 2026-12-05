// `sky-no-nan`: every number the sky hands the shaders is a finite number at every unit's hour on the showcase day
// (all the units of `config/showcase.json`, the kinds at their own test hours, the rest at the moment) and at every
// quarter hour of that day, for every kind and every layout; and the shader's own line for where the lit air begins
// under the layer (the one that was 0 / 0 once the sun stood at 2.45 degrees or lower, O18) is read out of the shader
// and worked with the stage's sun at each unit's hour. A not-a-number turns the whole sky and the sea magenta in the
// last pass, so each sweep names the hour and the term.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { setSky, skyUniforms, exposureFor } from '../src/world/sky';
import { fills, skyAir, sunAfterAir, sunDirect, lowSunSeen, lowSunFactor, hazeDepth, farVisibilityKm, twilight, airMass, hazeMass } from '../src/world/sky/air';
import { moonInStage, sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import { SKY } from '../src/world/sky/shaders';

type Kinds = Record<string, { testTime: string; headingDeg?: number }>;
const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { units: Array<{ id: string }>; kinds: Kinds; showcase: { moment: string } };
const kinds = config.kinds;
const LAYOUTS = [null, 'desktop', 'ipad', 'iphone'];
const RAD = Math.PI / 180;

const bad = (v: unknown): boolean => (Array.isArray(v) ? v.some(bad) : typeof v === 'number' ? !Number.isFinite(v) : v != null && typeof v === 'object' ? Object.values(v as object).some(bad) : false);

/** Every term at one instant; the names of those that are not finite. */
export function sweepAt(ms: number, kind: string, headingDeg: number): string[] {
  const out: string[] = [];
  const note = (name: string, v: unknown) => { if (bad(v)) out.push(`${name} = ${JSON.stringify(v, (_k, x) => (typeof x === 'number' && !Number.isFinite(x) ? String(x) : x))}`); };
  const sun = sunInStage(ms, SHOWCASE_PLACE, headingDeg);
  const moon = moonInStage(ms, SHOWCASE_PLACE, headingDeg);
  note('sunInStage', sun); note('moonInStage', moon);
  const h = SHOWCASE_PLACE.heightM, alt = sun.altitudeDeg, vis = farVisibilityKm(kind, null);
  note('farVisibilityKm', vis); note('exposureFor', exposureFor(alt)); note('twilight', twilight(sun.direction[1]));
  note('fills', fills(alt, h, undefined, vis)); note('sunAfterAir', sunAfterAir(alt, h, vis)); note('sunDirect', sunDirect(alt, h, vis));
  note('lowSunFactor', lowSunFactor(alt, h, vis)); note('hazeDepth', hazeDepth(vis));
  for (const elDeg of [-90, -30, -5, -1, 0, 0.2, 1, 5, 30, 90]) {
    const y = Math.sin(elDeg * RAD);
    note(`airMass(${elDeg})`, airMass(y)); note(`hazeMass(${elDeg})`, hazeMass(y)); note(`lowSunSeen(${elDeg})`, lowSunSeen(y, h, vis));
    for (const azDeg of [0, 90, 180, 270]) {
      const c = Math.cos(elDeg * RAD), dir = [c * Math.sin(azDeg * RAD), y, -c * Math.cos(azDeg * RAD)];
      note(`skyAir(el ${elDeg}, az ${azDeg})`, skyAir(dir, sun.direction, h, 1, vis));
    }
  }
  for (const layout of LAYOUTS) {
    const u = skyUniforms();
    setSky(u, { sunDirection: sun.direction, sunAltitudeDeg: alt, loop01: 0, kind, layout });
    for (const [name, holder] of Object.entries(u)) note(`${name}${layout ? ` (${layout})` : ''}`, holder.value);
  }
  return out;
}

describe('sky-no-nan', () => {
  it('every unit of the showcase at its hour gives finite numbers', () => {
    const lines: string[] = [];
    expect(config.units.length).toBe(41);
    for (const unit of config.units) {
      const k = kinds[unit.id];
      const iso = k ? k.testTime : config.showcase.moment;
      const found = sweepAt(Date.parse(iso), k ? unit.id : 'rainbow', k?.headingDeg ?? kinds.rainbow.headingDeg ?? 0);
      for (const f of found) lines.push(`${unit.id} at ${iso}: ${f}`);
    }
    if (lines.length) console.log(lines.join('\n'));
    expect(lines).toEqual([]);
  });

  it('the lit air under the layer begins at a finite distance at every unit and on every sight line', () => {
    // The three lines as the shader has them, turned into script word for word.
    const line = (name: string): string => {
      const m = new RegExp(`float ${name} = ([^;]+);`).exec(SKY);
      expect(m, name).not.toBeNull();
      return m![1]!.replace(/uSunDir\.y/g, 'y').replace(/\b(max|min|sqrt)\(/g, 'Math.$1(');
    };
    const work = new Function('y', 'gainOn', `const sunTan = ${line('sunTan')}; const reach = ${line('reach')}; const litFrom = ${line('litFrom')}; return [sunTan, reach, litFrom];`) as (y: number, gainOn: number) => number[];
    const lines: string[] = [];
    let dark = 0;
    for (const unit of config.units) {
      const k = kinds[unit.id];
      const iso = k ? k.testTime : config.showcase.moment;
      const sun = sunInStage(Date.parse(iso), SHOWCASE_PLACE, k?.headingDeg ?? kinds.rainbow.headingDeg ?? 0);
      if (sun.altitudeDeg < 0) dark++;
      for (const gainOn of [-60, -1, -1e-9, 0, 1e-9, 0.01, 0.5, 1]) {
        const got = work(sun.direction[1], gainOn);
        if (got.some((v) => !Number.isFinite(v))) lines.push(`${unit.id} at ${iso} (sun ${sun.altitudeDeg.toFixed(1)}), gainOn ${gainOn}: sunTan, reach, litFrom = ${got.join(', ')}`);
        expect(got[2]).toBeGreaterThanOrEqual(0);
      }
    }
    expect(dark).toBeGreaterThanOrEqual(7); // the sweep does reach the hours with the sun under the horizon
    if (lines.length) console.log(lines.join('\n'));
    expect(lines).toEqual([]);
    // Where the reach is above 0 the choice gives what the line gave before: the nearer of reach / gainOn and the field's edge.
    const [, reach, edge] = work(Math.sin(7.54 * RAD), -1);
    expect(reach).toBeGreaterThan(20);
    expect(work(Math.sin(7.54 * RAD), 1)[2]).toBeCloseTo(reach!, 9);
    expect(work(Math.sin(7.54 * RAD), reach! / edge! / 2)[2]).toBe(edge);
  });

  it('every quarter hour of the showcase day, for every kind, gives finite numbers', () => {
    const lines: string[] = [];
    const start = Date.parse(config.showcase.moment) - 12 * 3600000;
    for (const kind of Object.keys(kinds)) {
      for (let q = 0; q < 96; q++) {
        const ms = start + q * 900000;
        const found = sweepAt(ms, kind, kinds[kind].headingDeg ?? 0);
        if (found.length) lines.push(`${kind} at ${new Date(ms).toISOString()}: ${found.join('; ')}`);
      }
    }
    if (lines.length) console.log(lines.slice(0, 40).join('\n'), `\n${lines.length} lines`);
    expect(lines).toEqual([]);
  });
});
