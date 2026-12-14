import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { placeId } from '../src/data/places';
import { ZONE_CLOCKS, utcOffsetMinutes, zoneClockMinutes, zoneIndexOf, zoneOfPlace, type ZonedPlaces } from '../src/data/zones';

const places = JSON.parse(readFileSync('data/places/places.json', 'utf8')) as ZonedPlaces;
const INDEX_FILE = 'src/data/zoneIndex.json';
const at = (iso: string): number => Date.parse(iso);
const MINUTE = 60000;

/** The machine's own zone tables, used here only to check the written rule against. */
const formats = new Map<string, Intl.DateTimeFormat>();
function byTheMachine(zone: string, ms: number): number {
  const format = formats.get(zone) ?? new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  formats.set(zone, format);
  const parts = format.formatToParts(new Date(ms));
  const n = (type: string): number => Number(parts.find((p) => p.type === type)!.value);
  return Math.round((Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - ms) / MINUTE);
}

describe('the zone index beside the place list', () => {
  it('is what the shipped place list gives, key for key', () => {
    const made = zoneIndexOf(places);
    // `WRITE_ZONE_INDEX=1 npx vitest run tests/zones.test.ts` writes the file again after the place list changes.
    if (process.env.WRITE_ZONE_INDEX === '1') writeFileSync(INDEX_FILE, `${JSON.stringify(made)}\n`);
    expect(JSON.parse(readFileSync(INDEX_FILE, 'utf8'))).toEqual(made);
  });

  it('gives every place of the list the zone the list gives it', () => {
    const { name, state, zone } = places.columns;
    expect(name.length).toBeGreaterThan(30000);
    const wrong: string[] = [];
    for (let i = 0; i < name.length; i++) {
      const id = placeId(name[i]!, state[i]!);
      if (zoneOfPlace(id) !== places.zones[zone[i]!]) wrong.push(id);
    }
    expect(wrong).toEqual([]);
  });

  it('keeps the Aleutian places past 180 degrees on the clock of the chain, an hour behind Alaska', () => {
    // SEEN on a Live page, Dec 13, 2026: Eareckson Station read 2:28 PM at 1:28 PM its own time. The chain west of
    // 169 degrees 30 minutes west is on Hawaii-Aleutian time (49 CFR 71.12), and it runs on to 173 and 174 degrees east.
    for (const id of ['adak-ak', 'atka-ak', 'attu-station-ak', 'eareckson-station-ak']) {
      expect(zoneOfPlace(id), id).toBe('America/Adak');
      expect(utcOffsetMinutes(id, at('2026-12-13T23:28:00Z')), id).toBe(-600);
    }
    for (const id of ['nikolski-ak', 'unalaska-ak', 'st-paul-ak', 'gambell-ak']) expect(zoneOfPlace(id), id).toBe('America/Anchorage');
  });

  it('stands on the law\'s own lines where the county table is behind or the forecast office is wrong', () => {
    // MEASURED Dec 13, 2026: every place of the list laid on the Department of Transportation's shapes of 49 CFR 71.
    // Dubois, Pike and Pulaski Counties, Indiana went to Eastern time in 2007; the table still said Central.
    for (const id of ['jasper-in', 'huntingburg-in', 'petersburg-in', 'winamac-in']) expect(zoneOfPlace(id), id).toBe('America/New_York');
    // LaPorte County keeps Central time, with Chicago.
    for (const id of ['michigan-city-in', 'la-porte-in', 'westville-in']) expect(zoneOfPlace(id), id).toBe('America/Chicago');
    // Idaho County north of the Salmon River is on Pacific time; Riggins, on the river's other side, is not.
    for (const id of ['elk-city-id', 'white-bird-id', 'grangeville-id']) expect(zoneOfPlace(id), id).toBe('America/Los_Angeles');
    expect(utcOffsetMinutes('riggins-id', at('2026-12-13T23:28:00Z'))).toBe(-420);
    // The mountain side of Dunn and McKenzie Counties, North Dakota; Watford City stays Central.
    for (const id of ['killdeer-nd', 'manning-nd', 'halliday-nd', 'east-fairview-nd']) expect(zoneOfPlace(id), id).toBe('America/Denver');
    expect(zoneOfPlace('watford-city-nd')).toBe('America/Chicago');
    // By hand: West Wendover is on Mountain time, Fort Pierre keeps Central time with Pierre, Pine Ridge is Mountain.
    expect(zoneOfPlace('west-wendover-nv')).toBe('America/Denver');
    expect(zoneOfPlace('fort-pierre-sd')).toBe('America/Chicago');
    expect(zoneOfPlace('pine-ridge-sd')).toBe('America/Denver');
    expect(zoneOfPlace('window-rock-az')).toBe('America/Denver');
    expect(zoneOfPlace('phoenix-az')).toBe('America/Phoenix');
  });

  it('has a clock for every zone the list names, and no answer for a zone it does not know', () => {
    for (const zone of places.zones) expect(ZONE_CLOCKS[zone], zone).toBeDefined();
    expect(zoneClockMinutes('Europe/Paris', at('2026-06-19T01:42:00Z'))).toBeNull();
    expect(zoneClockMinutes('toString', at('2026-06-19T01:42:00Z'))).toBeNull();
  });

  it('has no answer for a place id the list cannot place', () => {
    expect(utcOffsetMinutes('here', at('2026-06-19T01:42:00Z'))).toBeNull();
    expect(utcOffsetMinutes('', at('2026-06-19T01:42:00Z'))).toBeNull();
    expect(utcOffsetMinutes('paris-fr', at('2026-06-19T01:42:00Z'))).toBeNull();
    expect(utcOffsetMinutes('denver-co', Number.NaN)).toBeNull();
  });
});

describe('utcOffsetMinutes(placeId, instantMs)', () => {
  // The clock changes of 2026 and 2027: March 8 and November 1, 2026; March 14 and November 7, 2027, at 2 AM local.
  // For each place: the last minute before and the first minute of each change, in UTC, with the offsets on both sides.
  const changing: [string, number, number][] = [
    ['denver-co', -420, -360],
    ['tuba-city-az', -420, -360], // inside the Navajo Nation: it changes its clock with Denver
    ['window-rock-az', -420, -360],
    ['anchorage-ak', -540, -480],
    ['adak-ak', -600, -540],
    ['atlanta-ga', -300, -240],
    ['nampa-id', -420, -360],
    ['seattle-wa', -480, -420],
  ];
  const days = { forward: ['2026-03-08', '2027-03-14'], back: ['2026-11-01', '2027-11-07'] };
  for (const [id, standard, summer] of changing) {
    it(`${id}: both sides of both clock changes of 2026 and of 2027`, () => {
      for (const day of days.forward) {
        // 2 AM on the standard clock.
        const change = at(`${day}T02:00:00Z`) - standard * MINUTE;
        expect(utcOffsetMinutes(id, change - 1), `${day} before`).toBe(standard);
        expect(utcOffsetMinutes(id, change), `${day} at`).toBe(summer);
        expect(utcOffsetMinutes(id, change - MINUTE)).toBe(standard);
        expect(utcOffsetMinutes(id, change + MINUTE)).toBe(summer);
      }
      for (const day of days.back) {
        // 2 AM on the summer clock.
        const change = at(`${day}T02:00:00Z`) - summer * MINUTE;
        expect(utcOffsetMinutes(id, change - 1), `${day} before`).toBe(summer);
        expect(utcOffsetMinutes(id, change), `${day} at`).toBe(standard);
        expect(utcOffsetMinutes(id, change - MINUTE)).toBe(summer);
        expect(utcOffsetMinutes(id, change + MINUTE)).toBe(standard);
      }
    });
  }

  const fixed: [string, number][] = [
    ['phoenix-az', -420], // Arizona outside the Navajo Nation keeps one clock
    ['flagstaff-az', -420],
    ['keams-canyon-az', -420], // the Hopi land inside the Navajo Nation keeps Arizona's clock
    ['honolulu-hi', -600],
  ];
  for (const [id, offset] of fixed) {
    it(`${id}: one clock on both sides of both clock changes of 2026 and of 2027`, () => {
      for (const day of [...days.forward, ...days.back]) {
        for (let hour = -30; hour <= 30; hour++) expect(utcOffsetMinutes(id, at(`${day}T09:00:00Z`) + hour * 60 * MINUTE), `${day} ${hour}`).toBe(offset);
      }
    });
  }

  it("the showcase's own instant, and the recorded day's", () => {
    const showcase = at('2026-06-19T01:42:00Z');
    expect(utcOffsetMinutes('denver-co', showcase)).toBe(-360);
    expect(utcOffsetMinutes('nampa-id', showcase)).toBe(-360);
    expect(utcOffsetMinutes('seattle-wa', showcase)).toBe(-420);
    expect(utcOffsetMinutes('atlanta-ga', showcase)).toBe(-240);
    expect(utcOffsetMinutes('new-york-ny', showcase)).toBe(-240);
    expect(utcOffsetMinutes('phoenix-az', showcase)).toBe(-420);
    expect(utcOffsetMinutes('tuba-city-az', showcase)).toBe(-360);
    expect(utcOffsetMinutes('honolulu-hi', showcase)).toBe(-600);
    expect(utcOffsetMinutes('anchorage-ak', showcase)).toBe(-480);
    expect(utcOffsetMinutes('adak-ak', showcase)).toBe(-540);
    const recorded = at('2026-12-05T06:39:00Z');
    expect(utcOffsetMinutes('denver-co', recorded)).toBe(-420);
    expect(utcOffsetMinutes('phoenix-az', recorded)).toBe(-420);
  });

  it('agrees with the zone tables of this machine for every zone of the list, each hour of 2026 and 2027 and each minute round the changes', () => {
    const differ: string[] = [];
    for (const zone of places.zones) {
      for (let ms = at('2026-01-01T00:00:00Z'); ms < at('2028-01-01T00:00:00Z'); ms += 60 * MINUTE) {
        if (zoneClockMinutes(zone, ms) !== byTheMachine(zone, ms)) differ.push(`${zone} ${new Date(ms).toISOString()}`);
      }
      for (const day of [...days.forward, ...days.back]) {
        for (let minute = 0; minute < 24 * 60; minute++) {
          const ms = at(`${day}T00:00:00Z`) + minute * MINUTE;
          if (zoneClockMinutes(zone, ms) !== byTheMachine(zone, ms)) differ.push(`${zone} ${new Date(ms).toISOString()}`);
        }
      }
    }
    expect(differ.slice(0, 5)).toEqual([]);
  });
});
