// A KIND'S RAIN IS SHIPPED. Each kind's set holds its own rain pictures (data/showcase/kinds/<name>/fields/rain), and
// the Map's rain over the land and its words of the rain are read from them. Before Dec 11, 2026 the built site held
// the showcase day's two rain pictures alone, so a page of a rain kind had no rain on its Map and no headline of the
// rain, though a test that reads the folders had both. Held here, through a reader that answers what the app ships and
// nothing else: every rain picture a kind's set names is among the shipped, and the radar's rain of the kind is read.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRainAtStep } from '../src/data/fieldDoor';
import { shippedPictureAddress } from '../src/data/shipped';
import shippedList from '../src/data/shippedList';
import steps from '../src/data/shippedSteps';

const ROOT = join(__dirname, '..');
const KINDS = 'data/showcase/kinds';
const names = readdirSync(join(ROOT, KINDS)).sort();

describe('a kind\'s rain, read through what the app ships', () => {
  it('there are kinds, and each has a set', () => {
    expect(names.length).toBeGreaterThan(20);
    for (const name of names) expect(existsSync(join(ROOT, KINDS, name, 'manifest.json')), name).toBe(true);
  });

  it('every rain picture a kind\'s set names is a file of the site', async () => {
    for (const name of names) {
      const fields = `${KINDS}/${name}/fields/`;
      const index = JSON.parse(readFileSync(join(ROOT, fields, 'index.json'), 'utf8')) as { families: { rain?: { files: { path: string }[] } } };
      const files = index.families.rain?.files ?? [];
      expect(files.length, name).toBeGreaterThan(0);
      for (const file of files) {
        expect(fields + file.path in steps, `${name} ${file.path}`).toBe(true);
        expect(await shippedPictureAddress(fields + file.path), `${name} ${file.path}`).toBe((steps as Record<string, string>)[fields + file.path]);
      }
    }
  });

  it('the radar\'s rain of every kind is read at step 0', async () => {
    for (const name of names) {
      const fields = `${KINDS}/${name}/fields/`;
      const bytes = async (path: string): Promise<Uint8Array | null> => ((await shippedPictureAddress(fields + path)) === null ? null : new Uint8Array(readFileSync(join(ROOT, fields + path))));
      const json = async (path: string): Promise<unknown> => (fields + path in shippedList && existsSync(join(ROOT, fields + path)) ? JSON.parse(readFileSync(join(ROOT, fields + path), 'utf8')) : null);
      const manifest = JSON.parse(readFileSync(join(ROOT, KINDS, name, 'manifest.json'), 'utf8')) as { instant: string };
      const rain = await readRainAtStep(Date.parse(manifest.instant), 0, json, bytes);
      expect(rain?.from, name).toBe('radar');
      expect(rain!.picture.width, name).toBeGreaterThan(0);
    }
  });
});
