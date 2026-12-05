// The registry: one screen per route. A screen's owner changes its own file
// and never this one.
import type { Route, ScreenDefinition } from './contract';
import now from './now';
import tonight from './tonight';
import week from './week';
import wind from './wind';
import humidity from './humidity';
import pressure from './pressure';
import sun from './sun';
import moon from './moon';
import map from './map';
import storm from './storm';
import warning from './warning';
import search from './search';
import places from './places';
import sources from './sources';

export const SCREENS: Record<Route, ScreenDefinition> = { now, tonight, week, wind, humidity, pressure, sun, moon, map, storm, warning, search, places, sources };

/** The 16 screens and the Sources page as addresses: the Map's four layers are one route. */
export const EVERY_ADDRESS: readonly string[] = [
  '/', '/tonight', '/week', '/wind', '/humidity', '/pressure', '/sun', '/moon',
  '/map?layer=rain', '/map?layer=temperature', '/map?layer=wind', '/map?layer=cloud',
  '/storm', '/warning', '/search', '/places', '/sources',
];
