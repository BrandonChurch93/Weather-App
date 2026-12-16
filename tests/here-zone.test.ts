// The clock at the device's own position: the place list's zone for the place the forecast point names, where the list
// holds that place apart from its state's main zone; else the forecast office's word (src/data/zones.ts `zoneOfPoint`).
// The fixture holds seven POINT replies as sent on Dec 16, 2026.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { parsePoint } from '../src/data/parse';
import { createSource } from '../src/data/source';
import { zoneOfPoint } from '../src/data/zones';

const sent = (JSON.parse(readFileSync(new URL('./fixtures/here-zone.json', import.meta.url), 'utf8')) as { points: Record<string, unknown> }).points;
const config = loadConfig();
// 07:54 UTC on Dec 16, 2026: 1:54 AM in La Porte (Central), 12:54 AM in Pine Ridge and West Wendover (Mountain), 9:54 PM on Dec 15 in Adak.
const AT = Date.UTC(2026, 11, 16, 7, 54);

describe('the clock at the device own position', () => {
  it('a forecast point that names a place the list holds apart from its state: the list zone, not the office word', () => {
    const rows: [string, string, string][] = [
      ['la-porte-in', 'America/Indiana/Indianapolis', 'America/Chicago'],
      ['pine-ridge-sd', 'America/Chicago', 'America/Denver'],
      ['west-wendover-nv', 'America/Los_Angeles', 'America/Denver'],
      ['adak-ak', 'America/Anchorage', 'America/Adak'],
      ['window-rock-az', 'America/Phoenix', 'America/Denver'],
    ];
    for (const [id, office, list] of rows) {
      const point = parsePoint(sent[id]);
      expect(point.zone, id).toBe(office);
      expect(zoneOfPoint(point), id).toBe(list);
    }
  });

  it('every other forecast point keeps the office word: a place in its state main zone, a name the list does not hold, no name at all', () => {
    expect(zoneOfPoint(parsePoint(sent['denver-co']))).toBe('America/Denver');
    // "Indianapolis city (balance)" is the office's name for the city: the word of the office stands.
    expect(zoneOfPoint(parsePoint(sent['indianapolis-in']))).toBe('America/Indiana/Indianapolis');
    expect(zoneOfPoint({ city: 'Nowhere At All', state: 'IN', zone: 'America/Chicago' })).toBe('America/Chicago');
    expect(zoneOfPoint({ city: null, state: null, zone: 'America/Chicago' })).toBe('America/Chicago');
    expect(zoneOfPoint({ city: 'La Porte', state: null, zone: null })).toBeNull();
    // The same name in another state is another place.
    expect(zoneOfPoint({ city: 'La Porte', state: 'TX', zone: 'America/Chicago' })).toBe('America/Chicago');
  });

  it('Live, the device in La Porte, Pine Ridge, West Wendover and Adak: the clock, the date and the minutes from UTC are the place own', async () => {
    const rows: [string, number, number, number, string, string][] = [
      ['la-porte-in', 41.6061, -86.7137, -360, '1:54 AM', 'Wednesday, December 16'],
      ['pine-ridge-sd', 43.0269, -102.5524, -420, '12:54 AM', 'Wednesday, December 16'],
      ['west-wendover-nv', 40.7403, -114.0786, -420, '12:54 AM', 'Wednesday, December 16'],
      ['adak-ak', 51.9099, -176.5981, -600, '9:54 PM', 'Tuesday, December 15'],
      ['denver-co', 39.7392, -104.9903, -420, '12:54 AM', 'Wednesday, December 16'],
    ];
    for (const [id, latitude, longitude, minutes, time, date] of rows) {
      const address = parseAddress('/?mode=live&place=here', config);
      const source = createSource(config, address, {
        // POINT as sent, no warning in force, and no other source answers: the frame's values stand on POINT alone.
        outside: async (asked: string) => (asked.includes('/points/') ? sent[id] : asked.includes('/alerts/') ? { type: 'FeatureCollection', features: [] } : null),
        wait: (ms) => (ms === 10000 ? new Promise<void>(() => undefined) : Promise.resolve()),
        livePlaces: [],
        position: async () => ({ latitude, longitude }),
        answer: async () => ({ status: 200, body: sent[id] }),
        locationOn: true,
      });
      expect(await source.locate(AT), id).toBe('here');
      expect(source.utcOffsetMinutes('here', AT), id).toBe(minutes);
      await source.load(address, AT);
      const v = source.values(address, AT);
      expect(v.get('place.time')?.text, id).toBe(time);
      expect(v.get('place.date')?.text, id).toBe(date);
    }
  });
});
