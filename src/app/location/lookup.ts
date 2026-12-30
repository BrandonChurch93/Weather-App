import type { LivePlace } from '../../data/load';
import { cityRows, milesBetween, parsePlaces, placeId, searchPlaces, type Places } from '../../data/places';
import { shippedPlaces } from '../../data/shipped';
import { STATE_NAMES } from '../../data/states';

let directory: Promise<{ places: Places; ids: string[]; geoids: string[] }> | undefined;
function towns() {
  return directory ??= shippedPlaces().then(raw => {
    const places = parsePlaces(raw);
    const geoids = (raw as { columns: { geoid: string[] } }).columns.geoid;
    const ids = places.name.map((name, i) => placeId(name, places.state[i]!));
    return { places, ids, geoids };
  }).catch(error => { directory = undefined; throw error; });
}

/**
 * THE TOWNS' FILE IS ASKED FOR AS THE PAGE STARTS where the page will need it for its first place: the device's
 * answer waits for its town's name (./device.ts, `NAME_LIMIT`), a place named by the link or by an older visit is
 * looked up in it, and the picker searches it. Asked only when the device's answer came, it was on the way of the
 * first forecast. MEASURED Dec 30, 2026 (software drawing, 820 by 1180 at 2, a page served from this machine, the
 * device's answer at once): the file (600 kB packed, 1.9 MB) was asked 253 ms after the page's start and the first
 * call to the weather service went 163 ms later, when it was in and read. Nothing changes but when it is asked: the
 * same file, read once (`towns`), whatever asks it first.
 */
export function townsAhead(): void {
  void towns().catch(() => undefined);
}

function town(list: Places, i: number): LivePlace {
  const name = list.name[i]!, state = list.state[i]!;
  return { id: placeId(name, state), name, state, latitude: list.latitude[i]!, longitude: list.longitude[i]! };
}

async function zipArea(code: string): Promise<LivePlace | null> {
  const [{ default: rows }, { places, geoids }] = await Promise.all([import('./zcta.txt?raw'), towns()]);
  const row = new RegExp('^' + code + ',(.*)$', 'm').exec(rows);
  if (!row) return null;
  const [geoid, lat, lon] = row[1]!.split(',');
  const i = geoid ? geoids.indexOf(geoid) : -1;
  return {
    id: 'zip-' + code, name: places.name[i] ?? 'ZIP ' + code, state: places.state[i] ?? null,
    latitude: Number(lat) / 1e4, longitude: Number(lon) / 1e4,
  };
}

export async function lookupPlace(id: string): Promise<LivePlace | null> {
  if (/^zip-\d{5}$/.test(id)) return zipArea(id.slice(4));
  if (!/^[a-z0-9-]+-[a-z]{2}$/.test(id)) return null;
  const { places, ids } = await towns();
  const i = ids.indexOf(id);
  return i < 0 ? null : town(places, i);
}

export async function findLocations(query: string): Promise<LivePlace[]> {
  const text = query.normalize('NFKC').trim();
  if (/^\d/.test(text)) {
    if (!/^\d{5}(?:-\d{4})?$/.test(text)) return [];
    const hit = await zipArea(text.slice(0, 5));
    return hit ? [hit] : [];
  }
  if (text.length < 2) return [];
  const { places } = await towns();
  const rows = searchPlaces(places, text, STATE_NAMES);
  return rows.map(i => town(places, i)).filter((p, i, all) => all.findIndex(other => other.id === p.id) === i);
}

// A nearby town is a label, never the device's forecast point or station.
export async function devicePlace({ latitude, longitude }: Pick<GeolocationCoordinates, 'latitude' | 'longitude'>): Promise<LivePlace> {
  const point = { id: 'here', latitude, longitude, isCurrent: true };
  const { places } = await towns();
  let best = -1, distance = 12;
  for (let i = 0; i < cityRows(places); ++i) {
    if (Math.abs(latitude - places.latitude[i]!) > 0.2) continue;
    const miles = milesBetween(latitude, longitude, places.latitude[i]!, places.longitude[i]!);
    if (miles < distance) { best = i; distance = miles; }
  }
  return { ...point, name: places.name[best] ?? 'My location', state: places.state[best] ?? null };
}
