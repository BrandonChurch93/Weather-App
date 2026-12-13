// A LISTED PLACE KEEPS THE LIST'S CLOCK, WHATEVER ITS FORECAST OFFICE SAYS (a first form, Dec 13, 2026).
//   - SEEN on Live pages, Dec 13, 2026, 4:33 PM Mountain Time: West Wendover, Nevada read 3:33 PM (it is on Mountain
//     time; the forecast office's word for its point is America/Los_Angeles); Adak read 2:33 PM at 1:33 PM its own
//     time (the word is America/Anchorage); Michigan City, Indiana and Pine Ridge, South Dakota read an hour ahead.
//   - The place list is made on the law's own lines (pipeline/places/README.md), so its zone comes first for a place
//     it lists. The device's own position is not in the list: there the forecast office's word still stands.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { placeId } from '../src/data/places';
import { placeValues, type PlaceReplies } from '../src/data/values';
import { ZONE_CLOCKS, zoneOfPlace } from '../src/data/zones';

const NONE: PlaceReplies = { point: null, stations: null, obs: {}, obsList: {}, hourly: null, forecast: null, grid: null };
// 4:33 PM Mountain Standard Time, Sunday, December 13, 2026.
const AT = Date.parse('2026-12-13T23:33:00Z');
const place = (id: string, name: string, state: string | null, latitude: number, longitude: number) => ({ id, name, state, latitude, longitude, isCurrent: id === 'here' }) as never;
const said = (zone: string): PlaceReplies => ({ ...NONE, point: { zone } as never });
const clock = (id: string, name: string, state: string, latitude: number, longitude: number, office: string) => {
  const v = placeValues({ instantMs: AT, place: place(id, name, state, latitude, longitude), replies: said(office), alerts: null });
  return `${v.zone} ${v.values['place.time']?.text}`;
};

describe('the clock of a listed place is the list\'s', () => {
  it('West Wendover, Nevada: Mountain time, though the office says Pacific', () => {
    expect(clock('west-wendover-nv', 'West Wendover', 'NV', 40.7403, -114.0786, 'America/Los_Angeles')).toBe('America/Denver 4:33 PM');
  });
  it('Adak and Eareckson Station: an hour behind Alaska, though the office says Alaska', () => {
    expect(clock('adak-ak', 'Adak', 'AK', 51.9099, -176.5981, 'America/Anchorage')).toBe('America/Adak 1:33 PM');
    expect(clock('eareckson-station-ak', 'Eareckson Station', 'AK', 52.7211, 174.1071, 'America/Anchorage')).toBe('America/Adak 1:33 PM');
  });
  it('Michigan City, Indiana and Pine Ridge, South Dakota: the hour of their own side of the line', () => {
    expect(clock('michigan-city-in', 'Michigan City', 'IN', 41.7099, -86.8705, 'America/Indiana/Indianapolis')).toBe('America/Chicago 5:33 PM');
    expect(clock('pine-ridge-sd', 'Pine Ridge', 'SD', 43.0256, -102.5563, 'America/Chicago')).toBe('America/Denver 4:33 PM');
  });
  it('Jasper, Indiana, where the office is right and the list was wrong: Eastern time by both', () => {
    expect(clock('jasper-in', 'Jasper', 'IN', 38.3932, -86.9406, 'America/Indiana/Vincennes')).toBe('America/New_York 6:33 PM');
  });
  it('Window Rock in daylight time: an hour on from Phoenix, though the office says Phoenix', () => {
    const june = Date.parse('2026-06-19T01:42:00Z');
    const rock = placeValues({ instantMs: june, place: place('window-rock-az', 'Window Rock', 'AZ', 35.6705, -109.063), replies: said('America/Phoenix'), alerts: null });
    const phoenix = placeValues({ instantMs: june, place: place('phoenix-az', 'Phoenix', 'AZ', 33.4484, -112.074), replies: said('America/Phoenix'), alerts: null });
    expect(rock.values['place.time']?.text).toBe('7:42 PM');
    expect(phoenix.values['place.time']?.text).toBe('6:42 PM');
  });
  it('the device\'s own position, which the list cannot place: the office\'s word, then the device\'s zone', () => {
    expect(placeValues({ instantMs: AT, place: place('here', 'Here', null, 40.74, -114.07), replies: said('America/Los_Angeles'), alerts: null, deviceZone: 'America/Denver' }).zone).toBe('America/Los_Angeles');
    expect(placeValues({ instantMs: AT, place: place('here', 'Here', null, 40.74, -114.07), replies: NONE, alerts: null, deviceZone: 'America/Denver' }).zone).toBe('America/Denver');
  });
});

describe('every place of the list has a zone the app can keep time in', () => {
  it('no listed place is without a zone, and each zone name has a written clock and is one this machine accepts', () => {
    const list = JSON.parse(readFileSync('data/places/places.json', 'utf8')) as { zones: string[]; columns: { name: string[]; state: string[]; zone: number[] } };
    expect(list.columns.name.length).toBeGreaterThan(30000);
    const wrong: string[] = [];
    for (let i = 0; i < list.columns.name.length; i += 1) {
      const id = placeId(list.columns.name[i]!, list.columns.state[i]!);
      const zone = zoneOfPlace(id);
      if (zone === null || zone !== list.zones[list.columns.zone[i]!] || ZONE_CLOCKS[zone] === undefined) wrong.push(id);
    }
    expect(wrong).toEqual([]);
    for (const zone of list.zones) expect(() => new Intl.DateTimeFormat('en-US', { timeZone: zone }), zone).not.toThrow();
  });
});
