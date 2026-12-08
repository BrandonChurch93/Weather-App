// Fault 151: the STAGE falls back with the frame. The page hands the runtime `staged` (src/app/main.tsx; the
// runtime's `RuntimeOptions.staged`, src/capture/drawn.ts), and what it hands is the frame's own answer
// (`addressDrawn`, src/ui/frame/states.ts): under `no-storm` a Storm or Warning address is the Map's, whole
// (SCREENS 5), so the picture under the Map's type is the Map and never Storm's tower. The page's proof is in
// tests/every-address.mjs (the still of such an address is the Map address's still byte for byte).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { addressStaged } from '../src/capture/seams';
import { addressDrawn } from '../src/ui/frame/states';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const address = (path: string): Address => parseAddress(`${path}&mode=capture`, config);
/** The page's own word for the runtime, as src/app/main.tsx writes it, over the values named. */
const staged = (state: string | null) => (at: Address): Address => addressDrawn(at, { state, instantMs: 0 });

describe('the stage of a Storm address that holds no storm (fault 151)', () => {
  it('is the Map\'s for Storm and for Warning, and the address keeps its place and its kind', () => {
    for (const route of ['storm', 'warning'] as const) {
      const asked = address(`/${route}?kind=thunderstorm`);
      const one = addressStaged(asked, staged('no-storm'));
      expect(one.route, route).toBe('map');
      expect(one.storm, route).toBeNull();
      expect(one.kind, route).toBe(asked.kind);
      expect(one.place, route).toBe(asked.place);
      expect(asked.route, 'the address asked is not changed').toBe(route);
    }
  });

  it('stays Storm\'s where the values hold a storm, and under every other state', () => {
    const asked = address('/storm');
    for (const state of [null, 'loading', 'stale', 'source-down', 'storm-ended']) expect(addressStaged(asked, staged(state)), String(state)).toBe(asked);
  });

  it('leaves every other screen as asked under `no-storm`', () => {
    for (const route of ['now', 'map', 'week', 'places', 'search']) {
      const asked = address(`/${route}?kind=thunderstorm`);
      expect(addressStaged(asked, staged('no-storm')), route).toBe(asked);
    }
  });

  it('the page hands the runtime that word, from the same values its frame is drawn with', () => {
    const page = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
    const made = page.slice(page.indexOf('createRuntime('));
    expect(made).toMatch(/\n\s+staged: \(at\) => addressDrawn\(at, source\.values\(at, worldMs\(\)\)\),\n/);
  });
});
