// THE CITIES' CLOUD THROUGH THE HOURS on the showcase day (pipeline/showcase/fields.mjs, CITY_CLOUD; the lead's D583,
// item 5, Dec 11, 2026). Before: every city but Denver and Atlanta held one percent at all 25 steps of the time bar, so
// its Cloud chip never moved. Held here, on the shipped pictures themselves: step 0 is the table of kit/spec/DATA.md
// 10.8; a city's cloud moves through the day; it never jumps from one hour to the next; and it stays a percent.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng, parseFieldsMeta, valueAt, type Picture } from '../src/data/fields';

const RUN = join(__dirname, '..', 'data', 'showcase', 'day', 'fields', 'forecast', '2026061818');
const CITIES: Record<string, [number, number, number]> = {
  Chicago: [41.8781, -87.6298, 100], Seattle: [47.6062, -122.3321, 100], 'New York': [40.7128, -74.006, 30], Dallas: [32.7767, -96.797, 10],
  Minneapolis: [44.9778, -93.265, 40], 'San Francisco': [37.7749, -122.4194, 35], Miami: [25.7617, -80.1918, 10], 'Los Angeles': [34.0522, -118.2437, 5], Phoenix: [33.4484, -112.074, 0],
};
const FIRST = 8, STEPS = 25;

describe.skipIf(!existsSync(join(RUN, 'meta.json')))('the showcase day: a city\'s cloud by the step of the time bar', () => {
  const meta = parseFieldsMeta(JSON.parse(readFileSync(join(RUN, 'meta.json'), 'utf8')));
  const pictures: Picture[] = [];
  const cloudOf = (name: string, step: number): number => Math.round(valueAt(meta, 'cloud', pictures[step]!, CITIES[name]![0], CITIES[name]![1])!);

  it('reads the 25 pictures', async () => {
    for (let step = 0; step < STEPS; step += 1) pictures.push(await decodePng(new Uint8Array(readFileSync(join(RUN, `cloud-f${String(FIRST + step).padStart(2, '0')}.png`)))));
    expect(pictures.length).toBe(STEPS);
  });

  it('step 0 is the table of 10.8, to the percent', () => {
    for (const [name, [, , cloud]] of Object.entries(CITIES)) expect(cloudOf(name, 0), name).toBe(cloud);
  });

  it('a city\'s chip moves through the day: Chicago, Dallas, Minneapolis, Seattle, New York and Miami each say at least four different percents, and are 5 points or more from NOW at some step', () => {
    for (const name of ['Chicago', 'Dallas', 'Minneapolis', 'Seattle', 'New York', 'Miami']) {
      const said = Array.from({ length: STEPS }, (_, step) => cloudOf(name, step));
      expect(new Set(said).size, `${name}: ${said.join(' ')}`).toBeGreaterThanOrEqual(4);
      expect(Math.max(...said.map((value) => Math.abs(value - said[0]!))), name).toBeGreaterThanOrEqual(5);
    }
  });

  it('no jump: from one hour to the next a city moves by 4 points at the most, and stays between 0 and 100', () => {
    for (const name of Object.keys(CITIES)) for (let step = 1; step < STEPS; step += 1) {
      const now = cloudOf(name, step), before = cloudOf(name, step - 1);
      expect(Math.abs(now - before), `${name}, step ${step}: ${before} to ${now}`).toBeLessThanOrEqual(4);
      expect(now).toBeGreaterThanOrEqual(0);
      expect(now).toBeLessThanOrEqual(100);
    }
  });

  // What is left (said in the LAND mail): a clear sky stays clear. Phoenix is 0 percent at every step, by the day as authored.
  it('Phoenix stays clear', () => {
    for (let step = 0; step < STEPS; step += 1) expect(cloudOf('Phoenix', step)).toBeLessThanOrEqual(3);
  });
});
