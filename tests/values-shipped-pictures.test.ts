// THE SHIPPED PICTURES' TWO LISTS (src/data/shippedPictures.ts, src/data/shippedSteps.ts) are written from the folders
// by scripts/values/shipped-pictures.mjs, so that each is addresses alone and its piece of the site is data, not
// program. Held here: each file is to the letter what the folders give; every line names a file that is there, under
// the name it is asked by; and the reader answers a listed picture with its address and any other with null.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain Node module, the script that writes the lists
import { LISTS, listText } from '../scripts/values/shipped-pictures.mjs';
import { loadConfig } from '../src/core/config';
import { readRainAtStep } from '../src/data/fieldDoor';
import { MAP_STEPS } from '../src/data/fields';
import { shippedPictureAddress } from '../src/data/shipped';
import shippedList from '../src/data/shippedList';
import pictures from '../src/data/shippedPictures';
import steps from '../src/data/shippedSteps';

const ROOT = join(__dirname, '..');
const lists = LISTS as { file: string }[], written = listText as (list: { file: string }) => string;
const textOf = (file: string): string => readFileSync(join(ROOT, file), 'utf8');

/** What is wrong with a list's text: an import of a file that is not there, or a name that is not its import's file. */
function faults(text: string): string[] {
  const found: string[] = [], imported = new Map<string, string>();
  for (const line of text.split('\n')) {
    const brings = /^import (p\d+) from '\.\.\/\.\.\/([^'?]+)\?url(&no-inline)?';$/.exec(line);
    if (brings) {
      imported.set(brings[1]!, brings[2]!);
      if (!existsSync(join(ROOT, brings[2]!))) found.push(`no file: ${brings[2]}`);
      continue;
    }
    const names = /^ {2}'([^']+)': (p\d+),$/.exec(line);
    if (names && imported.get(names[2]!) !== names[1]) found.push(`${names[1]} is not the file of ${names[2]}`);
    if (line.startsWith('import ') || (line.startsWith("  '") && !names)) found.push(`not a line of the list: ${line}`);
  }
  return found;
}

describe('the shipped pictures\' lists', () => {
  it('each file is to the letter what the folders give', () => {
    expect(lists.map((list) => list.file)).toEqual(['src/data/shippedPictures.ts', 'src/data/shippedSteps.ts']);
    for (const list of lists) expect(textOf(list.file), list.file).toBe(written(list));
  });

  it('every line names a file that is there, under the name it is asked by', () => {
    for (const list of lists) expect(faults(textOf(list.file)), list.file).toEqual([]);
    expect(Object.keys(pictures).length).toBe(108);
    // 111 since Dec 11, 2026 (75 before, 50 before that): the forecast's rain of steps 8 to 32 is among them, and each
    // kind's own rain pictures (36).
    expect(Object.keys(steps).length).toBe(111);
    expect(Object.keys(steps).filter((name) => /\/kinds\/[^/]+\/fields\/rain\//.test(name)).length).toBe(36);
    expect(Object.keys(steps).filter((name) => /\/rain-f\d+\.png$/.test(name)).length).toBe(25);
    expect(Object.keys(steps).filter((name) => name in pictures)).toEqual([]);
  });

  it('a line that names no file is found, and so is a name that is not its import\'s file', () => {
    const text = textOf(lists[0]!.file);
    expect(faults(text.replace('/pres-f08.png?url', '/pres-f07x.png?url'))).toEqual([
      'no file: data/showcase/day/fields/forecast/2026061818/pres-f07x.png',
      'data/showcase/day/fields/forecast/2026061818/pres-f08.png is not the file of p0',
    ]);
    expect(faults(text.replace(': p1,', ': p0,')).length).toBe(1);
  });

  it('the reader answers a listed picture with its address and any other with null', async () => {
    const first = 'data/showcase/day/fields/forecast/2026061818/pres-f08.png', later = Object.keys(steps)[0]!;
    expect(await shippedPictureAddress(first)).toBe(pictures[first]);
    expect(pictures[first]).toMatch(/pres-f08/);
    expect(await shippedPictureAddress(later)).toBe(steps[later]);
    const rain = 'data/showcase/day/fields/forecast/2026061818/rain-f09.png';
    expect(await shippedPictureAddress(rain)).toBe(steps[rain]);
    expect(steps[rain]).toMatch(/rain-f09/);
    expect(await shippedPictureAddress('data/showcase/day/fields/forecast/2026061818/pres-f99.png')).toBeNull();
    expect(await shippedPictureAddress('data/recorded/2026-06-18/fields/now/pres.png')).toBeNull();
    expect(await shippedPictureAddress('data/showcase/day/fields/rain/none.png')).toBeNull();
  });
});

// THE APP'S OWN READ (the land's find of Dec 11, 2026, 7:08 PM MT): a reader that answers what the app ships and nothing
// else. Before the forecast's rain was in the Map's list, a step over 0 read no rain picture on the app, though the
// folder held one for every hour.
describe('the rain of a step, read through what the app ships', () => {
  const FIELDS = 'data/showcase/day/fields/';
  const shippedBytes = async (path: string): Promise<Uint8Array | null> => ((await shippedPictureAddress(FIELDS + path)) === null ? null : new Uint8Array(readFileSync(join(ROOT, FIELDS + path))));
  const shippedJson = async (path: string): Promise<unknown> => (FIELDS + path in shippedList && existsSync(join(ROOT, FIELDS + path)) ? JSON.parse(readFileSync(join(ROOT, FIELDS + path), 'utf8')) : null);
  const DAY_MS = Date.parse(loadConfig().showcase.moment);

  it('every step of the time bar has the forecast\'s rain of its hour; step 0 the radar\'s', async () => {
    expect((await readRainAtStep(DAY_MS, 0, shippedJson, shippedBytes))?.from).toBe('radar');
    for (let step = 1; step <= MAP_STEPS; step += 1) {
      const rain = await readRainAtStep(DAY_MS, step, shippedJson, shippedBytes);
      expect(rain?.from, `step ${step}`).toBe('forecast');
      expect(rain!.picture.width, `step ${step}`).toBeGreaterThan(0);
    }
  });
});
