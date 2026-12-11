// The sky's own parts of parts/PARTS.json: the things of a screen that are the sky itself. Each is drawn by the one
// sky (./shaders.ts, lit by ./index.ts setSky for the kind on the screen), so its drawer here draws nothing of its
// own: registering it tells the world that the part is built, and the stand-in drawer no longer draws its box.
// The pipeline calls registerSkyParts once, inside registerWorldParts (src/world/pipeline.ts).
import type { PartFactory } from '..';

/**
 * The parts and what of the sky makes each.
 * overcast: the sheet of `cloudy` and `rain`, the deck lit from above by the sun through it (DECK_SHEET, constants.ts).
 * heavy-rain-dark-sky: the same sheet at the top of the scale of optical depth, for `heavy_rain`.
 * northern-lights-curtains: the curtains of light of `northern_lights`, sheets in the high air (AURORA, shaders.ts skyAurora).
 * northern-lights-shoreline: the dark far land on the line under them (SHORE, shaders.ts skyShore).
 * sunny-horizon-cloud: the far banks of small heaped cloud low over the line of `sunny` (DAY_HEAPS, constants.ts).
 * windy-high-cloud: the streaks of high ice cloud in the blue sky of `windy` (CIRRUS, constants.ts).
 * partly-cloudy-night-sky-cloud: the small broken cloud in the night sky of `partly_cloudy_night` (NIGHT_BROKEN, constants.ts).
 * milky-way: the band of light in the stars of `clear_night` and `stars` (MILKY, shaders.ts skyMilky), a first form.
 */
export const SKY_PARTS = {
  overcast: 'DECK_SHEET.depthByKind.cloudy, DECK_SHEET.depthByKind.rain',
  'heavy-rain-dark-sky': 'DECK_SHEET.depthByKind.heavy_rain',
  'northern-lights-curtains': 'AURORA',
  'northern-lights-shoreline': 'SHORE',
  'sunny-horizon-cloud': 'DAY_HEAPS',
  'windy-high-cloud': 'CIRRUS',
  'partly-cloudy-night-sky-cloud': 'NIGHT_BROKEN',
  'milky-way': 'MILKY',
} as const satisfies Record<string, string>;

/** Gives the registry the sky's own parts. Called once, inside registerWorldParts (src/world/pipeline.ts). */
export function registerSkyParts(register: (name: string, factory: PartFactory) => void): void {
  for (const part of Object.keys(SKY_PARTS)) register(part, () => ({ passes: [], draw() {}, dispose() {} }));
}
