// The fault of Dec 8, 2026 (`view=now&kind=showers&time=20:30`): under `time=` past a half hour the ring stood one hour
// behind its own clock face: the sculpture at nine o'clock was the hour labelled 8 PM. The ring counts `hour[1]` as the
// whole hour nearest the clock and starts at `listFrom` (src/scenes/ring.ts, `ringHourAt`), so under the clock `hour[1]`
// is named the whole hour nearest the clock (the bar's own first hour) and `listFrom` follows the clock.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { createSource } from '../src/data/source';
import { stageFrame } from '../src/scenes';
import { RING_MARK_ID } from '../src/scenes/now/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const HOUR_MS = 3600000;
const FACE_HOURS = 12;

/** The ring's twelve seats as staged at the address' own clock: the clock position of each and the label of the hour it holds. */
async function seats(query: string, layout: Layout) {
  const address = parseAddress(`/?mode=capture&view=now&${query}`, config);
  const source = createSource(config, address);
  await source.load(address);
  const values = source.values(address, Date.parse(config.showcase.moment));
  const clockMs = values.get('place.time')!.raw as number;
  const size = config.sizes[layout];
  const frame = stageFrame({
    address,
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: clockMs,
    place: { id: address.place, latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: source.utcOffsetMinutes(address.place, clockMs)! },
    values: source.scene(address, clockMs),
    config,
  });
  const hours = frame.objects.filter((object) => object.part === 'hour-ring' && object.id !== RING_MARK_ID);
  return { clockMs, values, listFrom: values.get('hour[1].label')!.raw as number > clockMs ? 1 : 2, hours: hours.map((object) => ({ position: object.values.hour as number, k: object.values.k as number, hoursAhead: object.values.hoursAhead as number, label: values.get(`hour[${object.values.k as number}].label`)! })) };
}

/** The clock position a label reads at: "9 PM" is nine, "12 AM" is twelve o'clock, position 0. */
const positionOf = (label: string): number => Number.parseInt(label, 10) % FACE_HOURS;

describe('the ring under `time=`: each seat holds the hour its own clock position reads', () => {
  // BEFORE the mend, at 20:30 and at 13:45: every seat one hour behind (nine o'clock held `hour[1]`, "8 PM").
  for (const query of ['kind=showers&time=20:30', 'kind=thunderstorm&time=13:45', 'kind=showers&time=20:10', 'kind=thunderstorm&time=13:00', 'kind=showers']) {
    for (const layout of ['iphone', 'ipad'] as const) {
      it(`${query}, ${layout}`, async () => {
        const { clockMs, hours } = await seats(query, layout);
        expect(hours.length).toBe(FACE_HOURS);
        const running = Math.floor(clockMs / HOUR_MS) * HOUR_MS;
        for (const hour of hours) {
          expect(positionOf(hour.label.text), `the seat at ${hour.position} o'clock holds ${hour.label.text}`).toBe(hour.position);
          expect(hour.label.raw, `the seat at ${hour.position} o'clock`).toBe(running + hour.hoursAhead * HOUR_MS);
        }
      });
    }
  }

  it('under the clock `hour[1]` is the bar\'s first hour, the whole hour nearest the clock, and the list starts at the first whole hour after it', async () => {
    for (const [query, first, listed] of [['kind=showers&time=20:30', '9 PM', '9 PM'], ['kind=thunderstorm&time=13:45', '2 PM', '2 PM'], ['kind=showers&time=20:10', '8 PM', '9 PM'], ['kind=thunderstorm&time=13:00', '1 PM', '2 PM']] as const) {
      const { values, clockMs, listFrom } = await seats(query, 'iphone');
      expect(values.get('hour[1].label')!.text, query).toBe(first);
      expect(values.get('hour[1].label')!.raw, query).toBe(values.get('bar[0].label')!.raw);
      expect(values.get(`hour[${listFrom}].label`)!.text, query).toBe(listed);
      expect(values.get(`hour[${listFrom}].label`)!.raw as number, query).toBeGreaterThan(clockMs);
    }
  });
});
