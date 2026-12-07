// THE TOWER'S CLOUD, HUNG (the vapour's ask; the lead's words of Dec 6, 2026, 7:08 PM and 9:58 PM MT): the tower's drawer
// hands the vapour's one body the sculpture's own `model` and the one list `towerBody` writes, in the body's own passes
// (the sea's image and `behind`), before the glass of the same pass; the glass's passes are kept; the body is made once
// and let go with the drawer; the balls are then shells with no cloud and no light of their own. And with the word
// false (as the tree has it) the drawer asks for the glass's passes alone. No GL: the body and the dress are written down.
import type { Matrix4, WebGLRenderer } from 'three';
import { describe, expect, it, vi } from 'vitest';

const said: { what: 'body' | 'glass' | 'made' | 'gone'; pass?: string; given?: unknown; model?: number[]; row?: string }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return { ...real, dressGlass: () => ({ draw: (pass: { name: string }) => { said.push({ what: 'glass', pass: pass.name }); return true; }, inner() {}, rimTimes() {}, arrival() {}, dispose() {} }) };
});
// The word is turned here: the tree keeps it false until the vapour's body is light enough (settings.ts, TOWER.body.hung).
vi.mock('../src/world/stage/settings', async (original) => {
  const real = await original<typeof import('../src/world/stage/settings')>();
  return { ...real, TOWER: { ...real.TOWER, body: { ...real.TOWER.body, hung: true } } };
});
vi.mock('../src/world/vapour/body', async (original) => {
  const real = await original<typeof import('../src/world/vapour/body')>();
  return {
    ...real,
    createVapourBody: (_context: unknown, row: string) => {
      said.push({ what: 'made', row });
      return { draw: (pass: { name: string }, model: Matrix4, given: unknown) => { said.push({ what: 'body', pass: pass.name, given, model: [...model.elements] }); return true; }, info: () => ({}), dispose: () => { said.push({ what: 'gone' }); } };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { LAYOUTS } from '../src/core/config/validate';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { TOWER } from '../src/world/stage/settings';
import { createTowerDrawer, towerBody, towerDress, towerPieces } from '../src/world/stage/tower';
import { VAPOUR } from '../src/world/vapour/settings';
import { BODY_PASSES } from '../src/world/vapour/body';

const config = loadConfig();
const renderer = { getRenderTarget: () => null, getDrawingBufferSize: (size: { set(x: number, y: number): void }) => size.set(1, 1), render() {} } as unknown as WebGLRenderer;

function staged(layout: (typeof LAYOUTS)[number]) {
  const address = parseAddress('/storm', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}

describe('the tower: its cloud hung as the vapour\'s one body', () => {
  it('the row named is one of the vapour\'s bodies, and hung the balls are shells of clear glass at the full grade with no vapour and no light of their own; the dish stays solid', () => {
    expect(TOWER.body.hung).toBe(true);
    expect(VAPOUR.bodies[TOWER.body.row]).toBeDefined();
    const pieces = towerPieces(staged('desktop').objects.filter((object) => object.part === 'storm-sculpture'));
    for (const piece of pieces) {
      const dress = towerDress(piece, pieces);
      expect(dress.body, piece.name).toBe(piece.name === 'base' ? 'solid' : 'shell');
      expect(dress.grade).toBe('full');
      expect(dress.milk).toBeUndefined();
      expect(dress.inner).toBeUndefined();
      expect(dress.arrival).toEqual({});
    }
  });

  it('the drawer asks for the body\'s passes beside the glass\'s, each once', () => {
    const drawer = createTowerDrawer({ renderer, config, seed: 1 });
    const passes = [...(drawer.passes ?? [])];
    for (const name of [...GLASS_PASSES, ...BODY_PASSES]) expect(passes.filter((pass) => pass === name).length, name).toBe(1);
    expect(passes.length).toBe(new Set([...GLASS_PASSES, ...BODY_PASSES]).size);
    drawer.dispose?.();
  });

  for (const layout of LAYOUTS) it(`${layout}: the body is handed the sculpture's model and the one list in its own passes, before the glass of the same pass, and is made once`, () => {
    said.length = 0;
    const drawer = createTowerDrawer({ renderer, config, seed: 1 });
    const frame = staged(layout), objects = frame.objects.filter((object) => object.part === 'storm-sculpture');
    const given = towerBody(towerPieces(objects))!;
    expect(given.masses.length).toBeLessThanOrEqual(8);
    const passes = drawer.passes ?? [];
    for (let turn = 0; turn < 2; turn++) for (const name of passes) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
    expect(said.filter((one) => one.what === 'made')).toEqual([{ what: 'made', row: TOWER.body.row }]);
    const bodies = said.filter((one) => one.what === 'body');
    expect(bodies.map((one) => one.pass)).toEqual([...passes.filter((name) => (BODY_PASSES as readonly string[]).includes(name)), ...passes.filter((name) => (BODY_PASSES as readonly string[]).includes(name))]);
    const at = objects[0].at.position;
    for (const one of bodies) {
      expect(one.given).toEqual(given);
      // The sculpture's own model: its axis over its objects' place, nothing turned or scaled.
      expect(one.model).toEqual([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, at[0], 0, at[2], 1]);
    }
    // In the sea's image the body comes before the glass of that pass.
    const mirror = said.filter((one) => one.pass === 'mirror').slice(0, 2);
    expect(mirror.map((one) => one.what)).toEqual(['body', 'glass']);
    // `behind` holds the body alone: no glass is drawn there.
    expect(said.filter((one) => one.pass === 'behind').every((one) => one.what === 'body')).toBe(true);
    expect((drawer.info?.() as { cloud: number }).cloud).toBe(BODY_PASSES.length);
    drawer.dispose?.();
    expect(said.filter((one) => one.what === 'gone').length).toBe(1);
  });
});
