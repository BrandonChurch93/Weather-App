// What every scene of a screen shares: the air of the kind in view, the sky
// and the water, and the short way to write one box.

import type { Address } from '../app/address';
import type { AppConfig } from '../core/config';
import type { ObjectValue, Vec3, WorldAir, WorldObject } from '../core/frame';
import type { SceneInput } from './contract';
import { kindInView, worldWeather } from './now/weather';
import { WORLD_AFLOAT, WORLD_FALLING } from './now/world';
import { FALLS_ON, FALLS_ON_MAP_LAYERS, MAP_ROUTE, SHOWCASE_KIND, WORLD_SKY_ID, WORLD_WATER_ID } from './settings';

const NO_TURN: Vec3 = [0, 0, 0];
const TRUE_SIZE: Vec3 = [1, 1, 1];

/** The kind in view and its showcase figures: the address's, or the showcase moment's. */
export function kindOf(address: Address, config: AppConfig) {
  const name = address.kind !== null && config.kinds[address.kind] ? address.kind : SHOWCASE_KIND;
  return { name, kind: config.kinds[name] };
}

/** The air of the kind in view, from the config's own figures until the value map is wired. */
export function airOf(address: Address, config: AppConfig): WorldAir {
  const { name, kind } = kindOf(address, config);
  return {
    kind: name,
    windFromDeg: kind.windFromDeg,
    windMph: kind.windMph,
    gustMph: kind.gustMph,
    rateMmH: kind.rateMmH ?? null,
    snowWord: null,
    cloudCoverPct: null,
    visibilityM: null,
    temperatureF: null,
    humidityPct: null,
  };
}

/** One box: its centre, its size at scale 1, and what its part needs. */
export function box(unit: string, id: string, part: string, centre: Vec3, size: Vec3, values: Record<string, ObjectValue> = {}, rotation: Vec3 = NO_TURN): WorldObject {
  return { id, part, unit, at: { position: centre, rotation, scale: TRUE_SIZE }, box: size, values };
}

/**
 * The world's own objects, the same on every screen of one kind (D47): the
 * sky, the water and the kind's weather; whatever falls (`WORLD_FALLING`: rain, snow, sleet) only where the screen's
 * approved picture shows rain falling (`fallsOn`, the lead's rulings narrowing D47), and whatever floats on the sea
 * (`WORLD_AFLOAT`: the ice's plate) on every screen but the Map, whose place is land. They belong to the kind in view,
 * not to the screen, and carry nothing of the screen's name, so a move
 * between two screens holds each as one object. The weather is read from the
 * one list of src/scenes/now/ (`worldWeather`), staged about the origin as
 * the kind's Now stages it; this is the one place it is called.
 */
export function worldOf(input: SceneInput): WorldObject[] {
  const unit = kindInView(input);
  const weather = worldWeather(input).filter((object) => (!WORLD_FALLING.includes(object.id) || fallsOn(input.address)) && (!WORLD_AFLOAT.includes(object.id) || input.address.route !== MAP_ROUTE));
  return [box(unit, WORLD_SKY_ID, 'sky', [0, 0, 0], [0, 0, 0]), box(unit, WORLD_WATER_ID, 'water', [0, 0, 0], [0, 0, 0]), ...weather];
}

/** Whether what falls of the kind (rain, snow, sleet) falls on the screen an address shows: only where the approved picture shows rain falling (`FALLS_ON`). */
export function fallsOn(address: Pick<Address, 'route' | 'layer'>): boolean {
  if (!FALLS_ON[address.route]) return false;
  return address.route !== MAP_ROUTE || FALLS_ON_MAP_LAYERS.includes(address.layer);
}
