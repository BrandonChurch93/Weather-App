// The sky's own parts (src/world/sky/parts.ts): the things of a screen that are the sky itself are built by the one
// sky, registered so the stand-in drawer no longer draws their boxes, and listed as built in parts/PARTS.json.
import { describe, expect, it } from 'vitest';
import { readJson } from './helpers';
import { builtParts } from '../src/world';
import { BUILT_PARTS } from '../src/world/pipeline';
import { SKY_PARTS, registerSkyParts } from '../src/world/sky';
import { DECK_SHEET } from '../src/world/sky/constants';

interface Part { name: string; unit: string; state: string; file: string; says: string }
const rows = readJson<{ parts: Part[] }>('parts/PARTS.json').parts;

describe('the sky\'s own parts', () => {
  it('each is a row of the register, built, by this folder\'s file, and says what it still lacks', () => {
    for (const name of Object.keys(SKY_PARTS)) {
      const row = rows.find((part) => part.name === name);
      expect(row, name).toBeDefined();
      expect(row!.state, name).toBe('built');
      expect(row!.file, name).toBe('src/world/sky/parts.ts');
      expect(row!.says, name).toContain('Still lacks');
      expect(row!.says, name).not.toContain('Stand-in:');
    }
  });

  it('each has a drawer in the world\'s registry, so no stand-in box is drawn for it, and none is the pipeline\'s own', () => {
    for (const name of Object.keys(SKY_PARTS)) {
      expect(builtParts(), name).toContain(name);
      expect(Object.keys(BUILT_PARTS), name).not.toContain(name);
    }
  });

  it('the drawer draws nothing of its own: the part is the one sky\'s', () => {
    const made = new Map<string, { passes?: readonly string[]; draw: (pass: never) => void; dispose: () => void }>();
    registerSkyParts((name, factory) => { made.set(name, factory({} as never) as never); });
    expect([...made.keys()].sort()).toEqual(Object.keys(SKY_PARTS).sort());
    for (const drawer of made.values()) {
      expect(drawer.passes).toEqual([]);
      expect(() => { drawer.draw({} as never); drawer.dispose(); }).not.toThrow();
    }
  });

  it('the sheet\'s kinds have their depth named, so the part is more than a name', () => {
    for (const kind of ['cloudy', 'rain', 'heavy_rain']) expect(DECK_SHEET.depthByKind[kind], kind).toBeGreaterThan(0);
    expect(DECK_SHEET.depthByKind.heavy_rain).toBeGreaterThan(DECK_SHEET.depthByKind.rain!);
  });
});
