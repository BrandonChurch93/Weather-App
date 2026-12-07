// THE SHIPPED PICTURES' TWO LISTS (src/data/shippedPictures.ts, src/data/shippedSteps.ts) are written from the folders
// by scripts/values/shipped-pictures.mjs, so that each is addresses alone and its piece of the site is data, not
// program. Held here: each file is to the letter what the folders give; every line names a file that is there, under
// the name it is asked by; and the reader answers a listed picture with its address and any other with null.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain Node module, the script that writes the lists
import { LISTS, listText } from '../scripts/values/shipped-pictures.mjs';
import { shippedPictureAddress } from '../src/data/shipped';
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
    expect(Object.keys(steps).length).toBe(50);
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
    expect(await shippedPictureAddress('data/showcase/day/fields/forecast/2026061818/pres-f99.png')).toBeNull();
    expect(await shippedPictureAddress('data/recorded/2026-06-18/fields/now/pres.png')).toBeNull();
    expect(await shippedPictureAddress('data/showcase/day/fields/rain/none.png')).toBeNull();
  });
});
