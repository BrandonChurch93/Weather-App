// THE SNOW'S LIGHT UNDER A PLACE'S CLOUD (kit/FAULTS.md row 599; LAB, a first form).
//
// SEEN on the recorded night of Saturday, December 5 (Map, FORECAST SAT 6 PM and 7 PM): the rain's light, wide and bright
// and cyan, south of Denver under a chip that reads "Denver 33° Light snow". The land knows the hour's rain by its rate
// alone (./field.ts, `rainOver`), and a rate cannot tell a snow from a rain. The stage can: what falls of the kind in view
// stands among the frame's objects (src/scenes/map/hour.ts, `fallsAt`: "a snow or a sleet of the kind in view stays as the
// kind has it"), a part `snow` where it snows. That is the word read here, the frame's own; no second rule of the land's.
//
// WHAT IS DRAWN THEN (./settings.ts, SNOW_LIGHT): no rain glow and no rain grain. One matte light in their place: the
// land's own colour lifted, wide and low, with no core, no arms and no streaks.
import type { NightGlow } from './night';
import { MAP_CLOUDS, SNOW_LIGHT } from './settings';

/** Whether what falls in the frame is a snow: a part of `set.parts` stands among its objects and none of `set.not`. */
export function fallIsSnow(objects: readonly { readonly part: string }[], set: { readonly parts: readonly string[]; readonly not: readonly string[] } = SNOW_LIGHT): boolean {
  let snow = false;
  for (const object of objects) {
    if (set.not.includes(object.part)) return false;
    if (set.parts.includes(object.part)) snow = true;
  }
  return snow;
}

/**
 * A Map cloud's rain glow (./clouds.ts, `cloudGlows`) as the snow's: there as far as the rain's was (its share over the
 * rain glow's own for the layout), toward the snow's light, as much wider as the setting says, at the same place.
 */
export function snowGlow(glow: NightGlow, layout = '', set: typeof SNOW_LIGHT = SNOW_LIGHT): NightGlow {
  const own = MAP_CLOUDS.cloud.glow, rain = own.by?.[layout]?.share ?? own.share;
  return { ...glow, to: set.to, share: rain > 0 ? (set.share * glow.share) / rain : 0, radius: glow.radius * set.radiusTimes };
}
