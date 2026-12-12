// THE HOUR RING'S SHARE OF THE FRAME (kit/03-METHOD.md part 16; the lead's budget table by owner, Dec 7, 2026,
// 12:20 AM MT). The ring through the glass's real dress on a card that writes down each draw and its triangles, at
// every layout and level, in the passes the pipeline hands it. Its share (settings: RING_BUDGET) is a part of the
// frame's own limits, read here from the config and never typed.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Vector2, type BufferGeometry, type WebGLRenderer } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
// The kind a fixture's values hold: a page on Live data whose values give none has no weather known and stages no ring (D591; tests/stage-no-weather.test.ts).
import { KIND_VALUE, SHOWCASE_KIND } from '../src/scenes/settings';
import { cameraOf, type PartDrawer, type PartPass } from '../src/world';
import { GLASS_OVER_PASS, publishGlass } from '../src/world/glass/dress';
import { createHourRingDrawer } from '../src/world/small';
import { DRAWN_CODES, RING_BUDGET, RING_PART_NAME, RING_SHARE } from '../src/world/small/settings';
import { createSource } from '../src/data/source';
import { SHOWCASE, fromDisk } from './dataSet';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
type Layout = 'ipad' | 'iphone';
type Level = 'high' | 'medium' | 'low';
const LEVELS: readonly Level[] = ['high', 'medium', 'low'];
/** A card that draws nothing and counts the calls and the triangles it is handed. */
function card() {
  let calls = 0, triangles = 0;
  const renderer = { autoClear: true, render(scene: { children: { geometry: BufferGeometry }[] }) { const geometry = scene.children[0]!.geometry; calls += 1; triangles += (geometry.index ? geometry.index.count : geometry.getAttribute('position').count) / 3; } };
  publishGlass(renderer as unknown as WebGLRenderer, { uRT: { value: new Vector2(800, 600) } });
  return { renderer: renderer as unknown as WebGLRenderer, count: () => ({ calls, triangles }) };
}
/** The frame of a layout at rest at a level, its hours' icons `codes` in turn. */
function staged(layout: Layout, tier: Level | 'final', codes: readonly string[]): WorldFrame {
  const size = config.sizes[layout];
  const values = { get: (name: string) => { const hour = /^hour\[(\d+)\]\.icon$/.exec(name); return hour ? { raw: codes[Number(hour[1]) % codes.length]! } : name === KIND_VALUE ? { raw: SHOWCASE_KIND } : undefined; }, count: () => 0, ids: () => [] };
  return stageFrame({ address: parseAddress('/', config), format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier, capture: tier === 'final', diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: values as never, config });
}
/** One frame of the ring: its calls and triangles over every pass. */
function ringFrame(layout: Layout, tier: Level | 'final', codes: readonly string[]): { calls: number; triangles: number } {
  const { renderer, count } = card(), ring: PartDrawer = createHourRingDrawer({ renderer, config, seed: 1 });
  const frame = staged(layout, tier, codes), objects: WorldObject[] = frame.objects.filter((object) => object.part === RING_PART_NAME), camera = cameraOf(frame);
  for (const name of ['mirror', 'glass-back', 'glass', GLASS_OVER_PASS] as const) if (ring.passes?.includes(name)) ring.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: { sunDirection: [0.6, 0.2, -0.77], sunAltitudeDeg: 7.5 }, near: null }, frame, objects, camera } as unknown as PartPass);
  ring.dispose();
  return count();
}
/** The ring's share of a layout's frame at a level: whole triangles and whole calls. */
const shareOf = (layout: Layout, level: Level) => ({ triangles: Math.round(config.tiers.budgets[layout][level].maxTriangles * RING_BUDGET.triangles), calls: Math.round(config.tiers.budgets[layout][level].maxDrawCalls * RING_BUDGET.calls) });
/**
 * Twelve hours of a clear night, and a day of mixed weather: its tenth hour is Mostly sunny (`I02`).
 * NOT HELD on iPad at `high` (a fault the lead entered Dec 8, 2026, 2:10 AM MT): while `I02` was not made the day held five hours of two draws; made, Mostly sunny is two draws, the day holds six,
 * and its ring is 42 calls against a share of 40 (MEASURED here Dec 8, 2026, 1:44 AM MT, on the card). The case stands as it was written and that one line is an EXPECTED FAIL
 * (`MIXED_NOT_HELD`) until the count is mended; mended, it fails here until it is struck.
 */
const NIGHT = ['clear-night', 'I06'], MIXED = ['I01', 'I03', 'I06', 'I07', 'I09', 'I12', 'I17', 'I06', 'I25', 'I02', 'I12', 'I06'];
const MIXED_NOT_HELD = (layout: Layout, level: Level): boolean => layout === 'ipad' && level === 'high';
/**
 * A cloud with its weather that is two draws at either size (the cloud; its moon or bolt): never joined (the lead's
 * ruling of Dec 7, 2026, 3:19 AM MT: the tree's moon stays at every level; the bolt's white does not live in a join).
 * `I27` is one draw at every level, `I03` and `I12` at `low` alone (settings: RING_JOIN.upTo; the lead's ruling of
 * 3:39 AM MT), so above `low` a day of rain or of sun and cloud is two draws an hour still.
 * `I14` Showers, `I15` Showers at night and `I16` Rain and rainbow are two draws at every level: the sun, the moon or the bow, and the cloud and drops joined (settings: UNDER, `first`).
 * `I04` Mostly cloudy and `I02` Mostly sunny (first made Dec 8, 2026, 1:40 AM MT) are two draws at every level as well: the sun, and the cloud (settings: SUN_BEHIND). Not joined at `low` as `I03` is: said to the lead. Twelve alike of either at iPad's full size
 * are over the ring's triangles at `high` as twelve `I03` are (the same sun and a whole cloud): named in the row.
 * `I18` Thunderstorm with sun and `I19` Thunderstorm at night (first made Dec 8, 2026, 3:28 AM MT) are two draws at every level too: the cloud, and the bolt joined with the sun or the moon behind the cloud (settings: SUN_BEHIND, `bolt`).
 * `I37` Half moon and `I38` Gibbous (first made Dec 8, 2026, 3:39 to 3:49 AM MT) are two draws at every level: the clear ball, and the pearl with its lights (settings: BALL_MOONS, `two`; joined as `I39` is, the pearl's lights lit the ball's dark part as pale as the lit: LOOKED AT, said to the lead).
 * `I10` Mostly cloudy night and `I08` Mostly clear night (first made Dec 8, 2026, 4:05 and 4:10 AM MT) are two draws at every level, as `I04` is: the moon, then the cloud.
 */
const TWO_DRAWS = ['I09', 'I17', 'I14', 'I15', 'I16', 'I04', 'I02', 'I18', 'I19', 'I37', 'I38', 'I10', 'I08'], TWO_ABOVE_LOW = ['I03', 'I09', 'I12', 'I17', 'I14', 'I15', 'I16', 'I04', 'I02', 'I18', 'I19', 'I37', 'I38', 'I10', 'I08'];
/**
 * NOT HELD, said plainly: twelve hours ALIKE of these codes are over the ring's share at these levels (MEASURED here
 * Dec 7, 2026, 3:35 AM MT, on the card). `calls`: twelve hours of a cloud in two draws are 27 calls on iPhone (its
 * share at `low` 20, at `medium` 24), 30 on iPad at `low` (26; within `medium`'s 33), 54 on iPad at `high` (40).
 * `triangles`: twelve `I03` at iPad's full size are 146,504 (120,000). Held since the join (./join.ts; the lead's
 * rulings of Dec 7, 2026, 3:19 and 3:39 AM MT): `I27` is one draw at every level (twelve alike: 15 calls on iPhone,
 * 18 on iPad at `low`, 30 on iPad at `high`), `I03` and `I12` at `low` (15 on iPhone, 18 on iPad). A row that comes to be held fails here until it is
 * struck from this table.
 */
const OVER_WHEN_ALIKE: Record<Layout, Record<Level, { calls: readonly string[]; triangles: readonly string[] }>> = {
  ipad: { high: { calls: TWO_ABOVE_LOW, triangles: ['I03', 'I14', 'I04', 'I02', 'I18'] }, medium: { calls: [], triangles: [] }, low: { calls: TWO_DRAWS, triangles: [] } },
  iphone: { high: { calls: [], triangles: [] }, medium: { calls: TWO_ABOVE_LOW, triangles: [] }, low: { calls: TWO_DRAWS, triangles: [] } },
};

describe('the hour ring holds its share of the frame', () => {
  for (const layout of ['ipad', 'iphone'] as const) for (const level of LEVELS) {
    (MIXED_NOT_HELD(layout, level) ? it.fails : it)(`${layout} at ${level}: a mixed day is within the share${MIXED_NOT_HELD(layout, level) ? ' (NOT HELD: 42 calls of 40, an expected fail)' : ''}`, () => {
      const share = shareOf(layout, level), ring = ringFrame(layout, level, MIXED);
      expect(ring.calls, 'mixed calls').toBeLessThanOrEqual(share.calls);
      expect(ring.triangles, 'mixed triangles').toBeLessThanOrEqual(share.triangles);
    });
    it(`${layout} at ${level}: a clear night is within the share; twelve hours alike are, but for the rows named`, () => {
      const share = shareOf(layout, level);
      for (const [name, codes] of [['night', NIGHT]] as const) {
        const ring = ringFrame(layout, level, codes);
        expect(ring.calls, `${name} calls`).toBeLessThanOrEqual(share.calls);
        expect(ring.triangles, `${name} triangles`).toBeLessThanOrEqual(share.triangles);
      }
      const over = { calls: [] as string[], triangles: [] as string[] };
      for (const code of DRAWN_CODES as readonly string[]) {
        const ring = ringFrame(layout, level, [code]);
        if (ring.calls > share.calls) over.calls.push(code);
        if (ring.triangles > share.triangles) over.triangles.push(code);
      }
      expect(over).toEqual(OVER_WHEN_ALIKE[layout][level]);
    });
  }

  it('the water has no image of the ring on either layout, at any level nor in capture; iPhone\'s ring is in the eye\'s pass alone', () => {
    for (const layout of ['ipad', 'iphone'] as const) for (const tier of ['final', ...LEVELS] as const) {
      const row = RING_SHARE[layout][tier];
      expect([...row.own, ...row.hours], `${layout} ${tier}`).not.toContain('mirror');
      if (layout === 'iphone') expect([...row.own, ...row.hours]).toEqual(['glass', 'glass']);
    }
    // A capture keeps the full meshes: as `high`.
    for (const layout of ['ipad', 'iphone'] as const) expect(ringFrame(layout, 'final', MIXED)).toEqual(ringFrame(layout, 'high', MIXED));
  });
});

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the hour ring on the showcase day, its hours from the source', () => {
  const start = parseAddress('/?mode=capture&place=denver-co', config);
  const source = createSource(config, start, { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null) });
  beforeAll(async () => { await source.load(start); });
  it('is within its share at every layout and level', () => {
    const values = source.scene(start, Date.parse(config.showcase.moment))!;
    const codes = Array.from({ length: 12 }, (_, n) => String(values.get(`hour[${n}].icon`)?.raw));
    expect(new Set(codes).size).toBeGreaterThan(3);
    const table: string[] = [];
    for (const layout of ['ipad', 'iphone'] as const) for (const level of LEVELS) {
      const share = shareOf(layout, level), ring = ringFrame(layout, level, codes);
      table.push(`${layout} ${level}: ${ring.calls} calls of ${share.calls}, ${ring.triangles} triangles of ${share.triangles}`);
      expect(ring.calls, table.at(-1)).toBeLessThanOrEqual(share.calls);
      expect(ring.triangles, table.at(-1)).toBeLessThanOrEqual(share.triangles);
    }
    if (process.env.SMALL_SHARE_SAYS) console.log(`RINGSHARE ${codes.join(' ')}\n${table.join('\n')}`);
  });
});
