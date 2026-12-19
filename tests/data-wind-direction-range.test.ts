// A WIND DIRECTION THAT IS NOT A DIRECTION IS NO DIRECTION. Until Dec 18, 2026 a direction was taken around the
// circle whatever it was: a station that sent 9999 for "no direction" showed "W 279°" and "From the west", a
// direction nobody measured (READ and MEASURED that day by stand-in, 6:54 PM MT). The lead's order of that evening:
// a direction outside 0 to 360 as sent is absent, as every value outside its bounds is (kit/spec/DATA.md 12.3,
// whose list names no direction), and the page then does what it does for a direction that was not sent at all.
// Held here:
//   1. the reader of degrees: 0 to 360 kept as sent (both are north), anything else and any other unit absent;
//   2. a Live visit, the first station's direction made 9999, -1, 361, 720 and 1e9, in its latest reading and in
//      its list: every value of the Wind page is what it is with no direction sent, and never the wrong one;
//   3. the same where the direction comes from the station's own report (the API's value null, "999" in the report);
//   4. 0 and 360 from a wind that blows are shown, as north;
//   5. the day as recorded is unchanged.
// What this does not hold: a direction inside 0 to 360 that is wrong, the hours of a kind's place (they read the
// same reader, held by 1 alone), a storm's own motion line (src/data/storm.ts, not changed), and what a browser does.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { toDegrees } from '../src/data/units';
import { RECORDED } from './dataSet';

const config = loadConfig();
const NOW = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const whole = (address: string): unknown | null => {
  const file = byAddress.get(address);
  return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
};
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const FIRST = '/stations/KBJC/observations';
type Record_ = { windDirection: { unitCode: string; value: number | null }; windSpeed: { value: number | null }; rawMessage?: string | null };
/** The replies of the day, the first station's records changed by `change` (its latest reading and every row of its list). */
const repliesWith = (change: ((p: Record_) => void) | null) => async (address: string): Promise<unknown> => {
  const reply = whole(address) as { properties?: Record_; features?: { properties: Record_ }[] } | null;
  if (change === null || reply === null || !address.includes(FIRST)) return reply;
  if (reply.features) for (const row of reply.features) change(row.properties);
  else if (reply.properties) change(reply.properties);
  return reply;
};
const WIND = ['wind.speed', 'wind.dir', 'wind.dir_words', 'wind.dir_fact', 'wind.deg', 'wind.gust', 'wind.scale', 'wind.outlook'];
/** A Live visit to the Wind page of the place: what each of its values shows and says. */
const visit = async (change: ((p: Record_) => void) | null): Promise<Record<string, string>> => {
  const asks = parseAddress('/wind', config);
  const source = createSource(config, asks, { outside: repliesWith(change), wait: async () => undefined, livePlaces: denver });
  await source.load(asks, NOW);
  const values = source.values(asks, NOW);
  const shown: Record<string, string> = {};
  for (const name of WIND) {
    const value = values.get(name as never);
    shown[name] = value === undefined ? 'absent' : `${value.text} | ${value.spoken} | ${String(value.raw)}`;
  }
  return shown;
};
const sent = (value: number | null) => (p: Record_): void => {
  p.windDirection.value = value;
  p.rawMessage = null;
};

describe('a wind direction outside 0 to 360 is no direction', () => {
  it('the reader of degrees keeps 0 to 360 as sent and nothing else', () => {
    const degrees = (value: number, unit = 'wmoUnit:degree_(angle)'): number | null => toDegrees({ value, unit });
    for (const kept of [0, 0.4, 10, 90, 180, 270, 359.9, 360]) expect(degrees(kept), `${kept}`).toBe(kept);
    for (const not of [9999, 999, 720, 361, 360.01, -0.01, -1, -90, -9999, 1e9, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) expect(degrees(not), `${not}`).toBeNull();
    expect(degrees(270, 'wmoUnit:percent')).toBeNull();
    expect(degrees(270, 'wmoUnit:km_h-1')).toBeNull();
    expect(degrees(270, 'unit:degree_(angle)')).toBe(270);
  });

  it('the day as recorded: the first station tells the direction', async () => {
    const got = await visit(null);
    expect(got['wind.deg']).toBe('270° | 270 degrees | 270');
    expect(got['wind.dir']).toMatch(/^W \| /);
  });

  it('9999, -1, 361, 720 and 1e9 show what no direction sent shows, and never a direction of their own', async () => {
    const none = await visit(sent(null));
    // With no direction from the first station the page is not left with its direction.
    expect(none['wind.deg']).not.toBe('270° | 270 degrees | 270');
    expect(none['wind.speed']).not.toBe('absent');
    const wrongOf: Record<number, string> = { 9999: '279°', [-1]: '359°', 361: '1°', 720: '0°', 1e9: '280°' };
    for (const value of [9999, -1, 361, 720, 1e9]) {
      const got = await visit(sent(value));
      expect(got, `${value}`).toEqual(none);
      expect(got['wind.deg']!.startsWith(`${wrongOf[value]} `), `${value} shown as ${got['wind.deg']}`).toBe(false);
    }
  }, 30000);

  it('a report that says 999 for the direction, the value itself null: the same', async () => {
    const none = await visit(sent(null));
    const got = await visit((p) => {
      p.windDirection.value = null;
      if (typeof p.rawMessage === 'string') p.rawMessage = p.rawMessage.replace(/ \d{3}(\d{2,3}(?:G\d{2,3})?KT) /, ' 999$1 ');
    });
    expect(got['wind.deg']).toBe(none['wind.deg']);
    expect(got['wind.dir']).toBe(none['wind.dir']);
    expect(got['wind.dir_fact']).toBe(none['wind.dir_fact']);
  }, 30000);

  it('0 and 360 from a wind that blows are north', async () => {
    for (const value of [0, 360]) {
      const got = await visit(sent(value));
      expect(got['wind.speed'], `${value}`).not.toBe('absent');
      expect(got['wind.deg'], `${value}`).toBe('0° | 0 degrees | 0');
      expect(got['wind.dir'], `${value}`).toMatch(/^N \| /);
    }
  }, 30000);
});
