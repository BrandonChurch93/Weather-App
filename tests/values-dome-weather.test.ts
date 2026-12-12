// The weather inside each jar of Places is its own place's (kit/spec/MOTION.md 7.5: "Each dome's kind, its day or night,
// and its numbers come from that place's data"; its test: "Each dome's kind matches its place's data"). The values give
// every saved place's own kind by its id (`place[<id>].now.kind`, as `place[<id>].now.icon`), whichever place is in view,
// and the scene of Places hands it to the jar and to the two boxes of the weather inside it, on every layout and page,
// in the showcase, on a recorded day and from a live read.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldFrame } from '../src/core/frame';
import { liveSet, screenValues, setValues, type RawSet, type SetValues } from '../src/data/load';
import { stageFrame } from '../src/scenes';
import { COLUMNS, ROWS } from '../src/scenes/places/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { config, LAYOUTS } from './camera-shared';
import { RECORDED, SHOWCASE, diskSet } from './dataSet';

// A kind's set holds one place (data/showcase/kinds/<kind>/manifest.json).
const ONE_PLACE = join(SHOWCASE, '..', 'kinds', 'dust');

const INSTANT = Date.parse('2026-12-05T06:39:00Z');
const SECOND_DAY = join(RECORDED, '..', '20261206T0001Z');
const sets: Record<string, SetValues> = {};

beforeAll(async () => {
  sets.showcase = setValues(await diskSet(SHOWCASE), 'showcase');
  const recorded: RawSet = await diskSet(RECORDED);
  sets['recorded 20261205T0639Z'] = setValues(recorded, 'recorded');
  sets['recorded 20261206T0001Z'] = setValues(await diskSet(SECOND_DAY), 'recorded');
  // A live read, answered with the first recorded day's own replies.
  const manifest = recorded.manifest as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
  const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
  const answer = async (address: string): Promise<unknown | null> => {
    const file = byAddress.get(address);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  sets.live = setValues(await liveSet(manifest.places, answer, async () => undefined), 'live', { instantMs: INSTANT, currentPlace: 'denver-co' });
});

/** The frame of Places on a layout and a page, with the values of the place in view. */
const frameOf = (set: SetValues, inView: string, layout: (typeof LAYOUTS)[number], page: number): WorldFrame => {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(`/places?page=${page}`, config),
    format: { width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, layout },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: inView, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: screenValues(set, inView),
    config,
  });
};

describe('the weather inside the jars of Places is each place\'s own', () => {
  it('the values give every saved place its own kind by its id, a kind of the config, from every place in view', () => {
    for (const [name, set] of Object.entries(sets)) {
      const ids = screenValues(set, 'denver-co').ids('place');
      expect(ids.length, name).toBeGreaterThan(1);
      const own = ids.map((id) => set.places.find((p) => p.id === id)!.values['now.kind']?.raw);
      for (const [at, kind] of own.entries()) {
        expect(typeof kind, `${name} ${ids[at]}`).toBe('string');
        expect(config.kinds[kind as string], `${name} ${ids[at]} ${String(kind)}`).toBeDefined();
      }
      for (const inView of ids) {
        const values = screenValues(set, inView);
        expect(ids.map((id) => values.get(`place[${id}].now.kind`)?.raw), `${name} ${inView}`).toEqual(own);
        expect(values.get(`place[${inView}].now.kind`), `${name} ${inView}`).toEqual(values.get('now.kind'));
      }
    }
    // The showcase's places are not one kind said five times, so the kind of the place in view alone would fail below.
    const shown = screenValues(sets.showcase!, 'denver-co');
    expect(new Set(shown.ids('place').map((id) => shown.get(`place[${id}].now.kind`)?.raw)).size).toBeGreaterThan(1);
  });

  it('where the list holds one place, Places stands one jar, one plate and one weather, and with no values the row stands whole', async () => {
    const one = setValues(await diskSet(ONE_PLACE), 'showcase');
    const ids = screenValues(one, 'denver-co').ids('place');
    expect(ids).toEqual(['denver-co']);
    for (const layout of LAYOUTS) {
      const frame = frameOf(one, 'denver-co', layout, 1);
      const domes = frame.objects.filter((each) => each.part === 'domes');
      expect(domes.map((dome) => dome.values.place), layout).toEqual(['denver-co']);
      expect(domes[0]!.values.kind, layout).toBe('dust');
      expect(frame.objects.filter((each) => each.part === 'dome-plates'), layout).toHaveLength(1);
      expect(frame.objects.filter((each) => each.part === 'dome-weather'), layout).toHaveLength(2);
      const size = config.sizes[layout];
      const bare = stageFrame({
        address: parseAddress('/places?page=1', config),
        format: { width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, layout },
        motionBars: 0,
        worldMs: Date.parse(config.showcase.moment),
        place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
        values: null,
        config,
      });
      expect(bare.objects.filter((each) => each.part === 'domes'), layout).toHaveLength(COLUMNS[layout] * ROWS[layout]);
    }
  });

  it('every jar on every layout and page holds the kind of its own place, and so do the two boxes of its weather', () => {
    for (const [name, set] of Object.entries(sets)) {
      const ids = screenValues(set, 'denver-co').ids('place');
      for (const layout of LAYOUTS) {
        const held = COLUMNS[layout] * ROWS[layout];
        const seen: string[] = [];
        for (let page = 1; page <= Math.ceil(ids.length / held); page += 1) {
          // Whichever place is in view, a jar's weather is its own place's: read with the first and with the last in view.
          for (const inView of [ids[0]!, ids[ids.length - 1]!]) {
            const frame = frameOf(set, inView, layout, page);
            const domes = frame.objects.filter((one) => one.part === 'domes');
            // A list of one page stands no jar past its last place (SCREENS 5, `no-places`); a list of more pages keeps every row whole (D79).
            expect(domes, `${name} ${layout} ${page}`).toHaveLength(ids.length <= held ? ids.length : held);
            for (const dome of domes) {
              const at = `${name} ${layout} page ${page} ${dome.id} in view ${inView}`;
              const place = dome.values.place as string | null;
              expect(place, at).toBe(ids[dome.values.slot as number] ?? null);
              const kind = place === null ? null : set.places.find((p) => p.id === place)!.values['now.kind']!.raw;
              expect(dome.values.kind, at).toBe(kind);
              for (const piece of ['weather', 'fall']) {
                const inside = frame.objects.find((one) => one.id === `${dome.id}.${piece}`)!;
                expect(inside.part, at).toBe('dome-weather');
                expect(inside.values.kind, `${at} ${piece}`).toBe(kind);
              }
              if (place !== null && inView === ids[0]) seen.push(place);
            }
          }
        }
        // Every saved place stands in a jar on some page of the layout, once.
        expect(seen, `${name} ${layout}`).toEqual(ids);
      }
    }
  });

  it('with no values the jars hold no kind, as before', () => {
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout];
      const frame = stageFrame({ address: parseAddress('/places', config), format: { width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, layout }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
      for (const one of frame.objects.filter((each) => each.part === 'domes' || each.part === 'dome-weather')) expect(one.values.kind, one.id).toBeNull();
    }
  });
});
