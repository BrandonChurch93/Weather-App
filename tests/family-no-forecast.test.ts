// THE ROW WITH NO FORECAST (src/world/family/index.ts, `rowBare`; the data's line of Dec 11, 2026, 7:00 PM MT: a live page with the forecast source down and nothing stored stood seven empty platforms):
// a frame whose row holds icons and not one of them a code draws no plate; one code and every plate stands; a row of plates with no icon objects stands as before.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let draws = 0;
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return { ...real, dressGlass: () => ({ draw: () => { draws += 1; return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} }) };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { readFileSync } from 'node:fs';
import { createPlatesDrawer, rowBare } from '../src/world/family/index';

const config = loadConfig();
const renderer = {} as WebGLRenderer;
/** Now on Desktop with no values: the stage hands seven plates and seven icons, no icon a code. */
function staged() {
  const address = parseAddress('/', config);
  const format = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}
const withCode = (frame: ReturnType<typeof staged>, index: number) => ({ ...frame, objects: frame.objects.map((object) => (object.part === 'small-icons' && object.values.index === index ? { ...object, values: { ...object.values, code: 'I03' } } : object)) }) as typeof frame;
function drawn(frame: ReturnType<typeof staged>): number {
  draws = 0;
  const one = createPlatesDrawer({ renderer } as unknown as Parameters<typeof createPlatesDrawer>[0]);
  const objects = frame.objects.filter((object) => object.part === 'platforms');
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null, near: null }, frame, objects, camera: {} as never } as unknown as PartPass);
  return draws;
}

describe('the row with no forecast', () => {
  beforeEach(() => { draws = 0; });
  it('the stage hands plates and icons, and with no values no icon holds a code', () => {
    const frame = staged();
    expect(frame.objects.filter((object) => object.part === 'platforms').length).toBeGreaterThan(0);
    expect(frame.objects.filter((object) => object.part === 'small-icons').every((object) => typeof object.values.code !== 'string')).toBe(true);
    expect(rowBare(frame)).toBe(true);
  });
  it('draws no plate where no icon of the row holds a code', () => {
    expect(drawn(staged())).toBe(0);
  });
  it('draws every plate where one icon holds a code', () => {
    const frame = withCode(staged(), 2);
    expect(rowBare(frame)).toBe(false);
    expect(drawn(frame)).toBeGreaterThanOrEqual(frame.objects.filter((object) => object.part === 'platforms').length);
  });
  it('the water reads no plate of such a row: no depth, no disc, no top (the family\'s foreign lines in src/world/pipeline.ts)', () => {
    const source = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(source).toContain("const rowStood = rowBare(frame) ? { ...frame, objects: frame.objects.filter((object) => object.part !== 'platforms') } : frame;");
    // The depth read goes through stoodOf() since the leaving glass's glide (WORLD, D1013 and D1042, Dec 13, 2026; tests/world-leave-depths.test.ts): both of its reads,
    // the whole list and the list without the leaving glass, are still of rowStood's objects, so the sense of this pin stands.
    for (const read of ['leavingDepths(stoodOf(rowStood.objects), going ? stoodOf(rowStood.objects.filter(', 'plateDiscs(rowStood.objects,', 'plateTops(rowStood,']) expect(source).toContain(read);
    expect(source).not.toContain('stoodOf(frame.objects');
  });
  it('a row of plates with no icon objects stands as before', () => {
    const frame = staged(), alone = { ...frame, objects: frame.objects.filter((object) => object.part !== 'small-icons') } as typeof frame;
    expect(rowBare(alone)).toBe(false);
    expect(drawn(alone)).toBeGreaterThan(0);
  });
});
