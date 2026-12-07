// WHEN A FILE OF THE LAND DOES NOT COME (src/world/land/index.ts, `failed`; the lead's ruling of Dec 7, 2026, 5:13 AM MT,
// condition 4): the land's two pictures (relief.png, lines.png) and the reading's three files fail alike. No error is
// thrown in a frame, the country's own body is never drawn, the door says no more, and `info().failed` says why. The
// glass is not drawn here: its dress is stood in for by one that counts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  dressGlass: (_renderer: unknown, mesh: { indices: Uint32Array }) => ({
    draw: (pass: { seen: number[] }) => { pass.seen.push(mesh.indices.length / 3); return true; },
    warmBuffers: () => false,
    dispose: () => undefined,
  }),
}));

import { landPart, type LandGiven } from '../src/world/land/index';
import { FIRST, LAND_READ } from '../src/world/land/settings';
import { fields, rectangle, ROOT, testLay } from './land-shared';

const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
const object = { at: { position: [0, 0.05, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2] };
const file = (path: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, 'public', path)));
/** The files a country's own body needs, each of which is let fail in its turn. */
const NEEDED = ['land/relief.png', 'land/lines.png', ...[LAND_READ.tops, LAND_READ.mesh, LAND_READ.coasts].map((name) => 'land/' + LAND_READ.folder + name)];
type Door = { warmBuffers(renderer: null, layout: string): boolean | void };

/** A drawer whose file `gone` does not come, and one frame of it: the triangles of each draw. */
function stage(gone: string, capture: boolean, first: boolean) {
  const given: LandGiven = {
    read: (path) => (path === gone ? Promise.reject(new Error(`404 ${path}`)) : Promise.resolve(file(path))),
    fields: () => ({ grid: fields.grid, rectangle }),
    laying: () => ({ key: 'one', lay }),
    ...(first ? {} : { first: 'none' as const }),
  };
  const drawer = landPart(given)({ renderer: null } as never);
  let frames = 0;
  const frame = (): number[] => {
    const seen: number[] = [];
    const at = { format: { capture, pixelRatio: 1 }, motionBars: 10 + frames * 0.05 };
    frames += 1;
    for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [object], frame: at, seen } as never);
    return seen;
  };
  const info = () => drawer.info!() as { failed: string | null; read: boolean; firstRead: boolean; first: boolean; triangles: number };
  return { drawer, frame, info };
}

describe('when a file of the land does not come', () => {
  it('each of the land\'s two pictures and of the reading\'s three files: no error in a frame, no country, the door says no more, and the failure is told', async () => {
    for (const gone of NEEDED) for (const capture of [false, true]) {
      const s = stage(gone, capture, false);
      expect(s.frame(), `${gone} first frame`).toEqual([]);
      await s.drawer.settled!();
      for (let i = 0; i < 20; i++) expect(s.frame(), `${gone} frame ${i}, ${capture ? 'capture' : 'live'}`).toEqual([]);
      expect(s.info().failed, gone).not.toBeNull();
      expect(s.info().read, gone).toBe(false);
      expect(s.info().triangles, gone).toBe(0);
      expect((s.drawer as unknown as Door).warmBuffers(null, 'desktop'), gone).toBe(false);
    }
  }, 60_000);

  it('a reading made by other numbers fails the same way', async () => {
    const stale: LandGiven = {
      read: async (path) => {
        if (!path.endsWith('land.json')) return file(path);
        const sheet = JSON.parse(new TextDecoder().decode(file(path))) as { read: { reading: string } };
        sheet.read.reading = `${sheet.read.reading} `;
        return new TextEncoder().encode(JSON.stringify(sheet));
      },
      fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none',
    };
    const drawer = landPart(stale)({ renderer: null } as never);
    const seen: number[] = [];
    drawer.draw({ name: 'a', objects: [object], frame: { format: { capture: false, pixelRatio: 1 }, motionBars: 10 }, seen } as never);
    await drawer.settled!();
    for (let i = 0; i < 20; i++) drawer.draw({ name: 'a', objects: [object], frame: { format: { capture: false, pixelRatio: 1 }, motionBars: 10.05 + i * 0.05 }, seen } as never);
    expect(seen).toEqual([]);
    expect((drawer.info!() as { failed: string | null }).failed).toContain('the land has no reading in files');
  }, 60_000);

  it('live with the first body\'s file in: the small first body stands and the country\'s own never takes its place', async () => {
    const s = stage('land/relief.png', false, true);
    s.frame();
    await s.drawer.settled!();
    for (let i = 0; i < 2000 && !s.info().firstRead; i++) await new Promise((done) => setTimeout(done, 5));
    expect(s.info().firstRead).toBe(true);
    let seen: number[] = [];
    for (let i = 0; i < 400; i++) seen = s.frame();
    expect(s.info().failed).not.toBeNull();
    expect(s.info().first).toBe(true);
    expect(seen.length).toBeGreaterThan(0);
    expect(FIRST.file).toBeTruthy();
  }, 60_000);
});
