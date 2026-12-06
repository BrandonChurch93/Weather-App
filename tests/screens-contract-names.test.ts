// Every name of a place or of a city that the app reads through the values is a name the contract holds.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(__dirname, '..', 'src');
const contract = readFileSync(join(SRC, 'ui', 'screens', 'contract.ts'), 'utf8');

function files(dir: string, into: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files(path, into);
    else if (/\.tsx?$/.test(entry.name)) into.push(path);
  }
  return into;
}

/** The names of one union of the contract: `type CityField = 'name' | 'temp';`. */
function union(name: string): string[] {
  const line = contract.match(new RegExp(`type ${name} = ([^;]+);`));
  expect(line, name).not.toBeNull();
  return [...line![1]!.matchAll(/'([a-z_]+)'/g)].map((found) => found[1]!);
}

/** The names read under `src/` by a `get(...)` whose string matches. */
function read(pattern: RegExp): string[] {
  const found = new Set<string>();
  for (const file of files(SRC)) for (const one of readFileSync(file, 'utf8').matchAll(pattern)) found.add(one[1]!);
  return [...found].sort();
}

describe('the names the contract holds', () => {
  it('a city: every field read as `city[<id>].<field>` is in CityField, the point of the city among them', () => {
    const fields = read(/get\([`'"]city\[[^\]]*\]\.([a-z_]+)/g);
    expect(fields).toEqual(expect.arrayContaining(['lat', 'lon']));
    for (const field of fields) expect(union('CityField'), field).toContain(field);
  });

  it('the place: every field read as `place.<field>` is in PlaceField', () => {
    const fields = read(/get\([`'"]place\.([a-z_]+)/g);
    expect(fields.length).toBeGreaterThan(0);
    for (const field of fields) expect(union('PlaceField'), field).toContain(field);
  });
});
