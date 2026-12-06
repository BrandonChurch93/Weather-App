// The box the stage hands the values on iPhone (`values.seen` on `map.slab`, tests/map-seen.test.ts), tried on the showcase day through
// the values' own source: the four layers' headlines are those of approved iPhone 09 to 12 (kit/spec/SCREENS.md, The Map, the table's
// Mountain West column; fault 129; the lead's order of Dec 6, 2026, 1:32 PM MT). The lines under them and the chips are the rule's
// own on a live view (SCREENS section 12, row 5: "the view is live; chips follow R24") and are not pinned here.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { SHOWCASE, fromDisk } from './dataSet';

/** The headlines of approved iPhone 09 to 12, by layer (SCREENS, the table under "The headline block"). */
const HEADLINES = { rain: 'Rain over the Front Range.', temperature: 'Heat in the Southwest.', wind: 'Wind across the Plains.', cloud: 'Cloud over the Northwest.' } as const;
/** The same four on Desktop and iPad, where the view is the whole slab (the table's United States column). */
const HEADLINES_WIDE = { rain: 'Storms over Atlanta.', temperature: 'Heat in the Southwest.', wind: 'Wind across the Plains.', cloud: 'Cloud over the Great Lakes.' } as const;

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the Map\'s words under the box the stage hands, on the showcase day (fault 129)', () => {
  const config = loadConfig();
  const ROOT = join(__dirname, '..');
  const shownAt = Date.parse(config.showcase.moment);
  const source = createSource(config, parseAddress('/map?mode=capture', config), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  beforeAll(async () => {
    await source.load(parseAddress('/map?mode=capture', config));
  });
  const seenOf = (layout: 'desktop' | 'ipad' | 'iphone') => {
    const address = parseAddress('/map?mode=capture', config);
    const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
    const frame = stageFrame({ address, format, motionBars: 0, worldMs: shownAt, place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
    const [west, south, east, north] = frame.objects.find((object) => object.id === 'map.slab')!.values.seen as readonly number[];
    return { layout, west, south, east, north };
  };
  const headline = (layer: keyof typeof HEADLINES, layout: 'desktop' | 'ipad' | 'iphone'): string | undefined =>
    source.values(parseAddress(`/map?mode=capture&layer=${layer}`, config), shownAt, seenOf(layout)).get('map.headline')?.text;

  it('iPhone: the four headlines of approved iPhone 09 to 12', () => {
    for (const layer of Object.keys(HEADLINES) as (keyof typeof HEADLINES)[]) expect(headline(layer, 'iphone'), layer).toBe(HEADLINES[layer]);
  });

  it('Desktop and iPad: the four headlines of the United States view, as before', () => {
    for (const layout of ['desktop', 'ipad'] as const) for (const layer of Object.keys(HEADLINES_WIDE) as (keyof typeof HEADLINES_WIDE)[]) expect(headline(layer, layout), `${layout} ${layer}`).toBe(HEADLINES_WIDE[layer]);
  });
});
