// The weather of the kind in view, for every screen (the lead's ruling D47,
// Dec 5, 2026): every `world.*` object of the kind beyond the sky and the
// water, staged about the origin as the kind's Now stages it, so a screen that
// is not Now carries the same objects, field for field. The screens' stager
// calls `worldWeather` at one place. The kinds' folders do not import this
// file, and src/scenes/now/stage.ts does not import the screens' shared file,
// so there is no ring of imports.

import type { SceneDefinition, SceneInput, WorldObject } from '../contract';
import { SHOWCASE_KIND } from '../settings';
import { WORLD_SKY, WORLD_WATER, isWorldId } from './world';
import sunny from '../sunny/index';
import partlyCloudy from '../partly_cloudy/index';
import cloudy from '../cloudy/index';
import rain from '../rain/index';
import showers from '../showers/index';
import rainbow from '../rainbow/index';
import heavyRain from '../heavy_rain/index';
import thunderstorm from '../thunderstorm/index';
import snow from '../snow/index';
import blizzard from '../blizzard/index';
import ice from '../ice/index';
import fog from '../fog/index';
import haze from '../haze/index';
import smoke from '../smoke/index';
import dust from '../dust/index';
import windy from '../windy/index';
import hot from '../hot/index';
import cold from '../cold/index';
import tornado from '../tornado/index';
import hurricane from '../hurricane/index';
import clearNight from '../clear_night/index';
import stars from '../stars/index';
import partlyCloudyNight from '../partly_cloudy_night/index';
import fullMoon from '../full_moon/index';
import northernLights from '../northern_lights/index';

/** The 25 kinds' scenes by kind. */
const KIND_SCENES: Readonly<Record<string, SceneDefinition>> = {
  sunny,
  partly_cloudy: partlyCloudy,
  cloudy,
  rain,
  showers,
  rainbow,
  heavy_rain: heavyRain,
  thunderstorm,
  snow,
  blizzard,
  ice,
  fog,
  haze,
  smoke,
  dust,
  windy,
  hot,
  cold,
  tornado,
  hurricane,
  clear_night: clearNight,
  stars,
  partly_cloudy_night: partlyCloudyNight,
  full_moon: fullMoon,
  northern_lights: northernLights,
};

/** The kind in view: the address's where the config has it, else the showcase moment's. */
export function kindInView(input: SceneInput): string {
  const asked = input.address.kind;
  return asked !== null && input.config.kinds[asked] && KIND_SCENES[asked] ? asked : SHOWCASE_KIND;
}

/** Every `world.*` object of the kind in view beyond the sky and the water; the same for every route of one layout. */
export function worldWeather(input: SceneInput): WorldObject[] {
  const { objects } = KIND_SCENES[kindInView(input)].stage(input);
  return objects.filter((object) => isWorldId(object.id) && object.id !== WORLD_SKY && object.id !== WORLD_WATER);
}
