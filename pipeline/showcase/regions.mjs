// The regions named in sentences (DATA.md 7.5): lists of states, judged cell by cell.
// The state lines are the Census Bureau's cartographic boundary file, 1 : 20,000,000 (states.json).
import { join } from 'node:path';
import { ROOT, readJson } from './lib.mjs';

const STATES = readJson(join(ROOT, 'pipeline', 'showcase', 'states.json')).states;
// 7.5, the table. Texas is split at longitude 103 west; Front Range lies inside Rockies and is not judged here.
export const REGIONS = {
  Northwest: ['WA', 'OR', 'ID'], California: ['CA'], Southwest: ['AZ', 'NM', 'NV', 'UT'], Rockies: ['MT', 'WY', 'CO'], Plains: ['ND', 'SD', 'NE', 'KS', 'OK'], Texas: [],
  Midwest: ['IA', 'MO'], 'Great Lakes': ['MN', 'WI', 'MI', 'IL', 'IN', 'OH'], South: ['AR', 'LA', 'MS', 'AL', 'TN', 'KY'], Southeast: ['GA', 'FL', 'SC', 'NC'],
  'Mid-Atlantic': ['VA', 'WV', 'MD', 'DE', 'DC', 'PA', 'NJ'], Northeast: ['NY', 'CT', 'RI', 'MA', 'VT', 'NH', 'ME'],
};
export const TEXAS_SPLIT_LONGITUDE = -103;
const REGION_OF_STATE = Object.fromEntries(Object.entries(REGIONS).flatMap(([region, states]) => states.map((s) => [s, region])));
const SHAPES = Object.entries(STATES).map(([code, rings]) => ({ code, rings: rings.map((ring) => ({ ring, west: Math.min(...ring.map((p) => p[0])), east: Math.max(...ring.map((p) => p[0])), south: Math.min(...ring.map((p) => p[1])), north: Math.max(...ring.map((p) => p[1])) })) }));
function inRing(ring, lon, lat) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) if (ring[i][1] > lat !== ring[j][1] > lat && lon < ((ring[j][0] - ring[i][0]) * (lat - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) hit = !hit;
  return hit;
}
/** The state that holds a point, by its two letters, or null over the sea, the lakes and other countries. */
export function stateAt(lon, lat) {
  for (const s of SHAPES) for (const r of s.rings) if (lon >= r.west && lon <= r.east && lat >= r.south && lat <= r.north && inRing(r.ring, lon, lat)) return s.code;
  return null;
}
/** The region of 7.5 that holds a point, or null. */
export function regionAt(lon, lat) {
  const state = stateAt(lon, lat);
  if (state === 'TX') return lon < TEXAS_SPLIT_LONGITUDE ? 'Southwest' : 'Texas';
  return state ? REGION_OF_STATE[state] ?? null : null;
}
