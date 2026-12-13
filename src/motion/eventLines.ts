// 2c. The event lines of the 25 kinds (kit/spec/MOTION.md, the Events line of
// each block in section 3, with 2.3 and 2.4 for the events every kind shares).
// A table and nothing else: what fires, how many times per schedule, how long
// it is written, and which of its instants a cue of the film can stand on a
// beat (kit/spec/FILM.md, the column Instant).
//
// The format of one kind's lines, for whoever builds that kind's weather:
//   name               one of EVENT_NAMES (src/motion/clock.ts)
//   timesPerSchedule   starts per 8 bars on the natural schedule; 0 for an
//                      event that is cue only or comes once on arrival
//   lengthBeats        the written length, start to rest
//   instants           beats from the start to each named instant
//                      (`peak`, `let-go`, `overshoot`, `touch`, `launch`,
//                      `landing`); the start itself is never written
//   arrival            true: it fires once, on the first beat after the move
//                      that brings the kind, and never on the schedule
//   starts             where the kind's line says where its starts stand:
//                      `bar` (a bar line), `other-bar` (the first beat of
//                      every other bar); left out: any whole beat
//   neverInside        the event its rise and hold stay out of (3.5)
//   apartBeats         the least beats between two of its starts (3.21)
//   apartWith          the lines (by the start of their names) whose starts count
//                      as its own for apartBeats (2.1: a screen's flashes)

import type { Beats, EventInstant, EventLine, EventName } from './clock';
import {
  CROWN_EVENT_BEATS, DRIP_BEATS, FROST_GROW_BEATS, FUNNEL_BURST_BEATS, GUST_BEATS, LIGHTNING_EVENT_BEATS, LIGHTNING_GAP_BEATS, RAINBOW_DRIPS, RAINBOW_GUSTS, RAINBOW_SUNBREAKS,
  RING_EVENT_BEATS, STORM_PAGE_FLASHES, STORM_STRIKE_APART_BEATS, SUNBREAK_BEATS, SUNBREAK_UP_BEATS, TWINKLE_APART_BEATS,
} from './settings';

type Instants = Partial<Record<EventInstant, Beats>>;
const line = (name: EventName, timesPerSchedule: number, lengthBeats: Beats, instants: Instants | null = null, arrival = false): EventLine => ({
  name, timesPerSchedule, lengthBeats, ...(instants ? { instants } : {}), ...(arrival ? { arrival } : {}),
});

/** The written form of an event where a kind's own line says nothing else. */
export const EVENT_FORMS: Readonly<Record<EventName, EventLine>> = {
  // 2.4: a small star of light, rising over 0.25 beat and fading over 0.5 beat.
  glint: line('glint', 0, 0.75, { peak: 0.25 }),
  // 2.4: one large bead swells over 1 beat, lets go, falls.
  drip: line('drip', 0, DRIP_BEATS, { 'let-go': 1 }),
  // 3.9: a point flashes for half a beat.
  twinkle: line('twinkle', 0, 0.5),
  ring: line('ring', 0, RING_EVENT_BEATS),
  crown: line('crown', 0, CROWN_EVENT_BEATS),
  // 3.6: rises over 1 beat, holds 2, eases back over 3.
  gust: line('gust', 0, GUST_BEATS, { peak: 1 }),
  // 3.10: 4 beats.
  lull: line('lull', 0, 4),
  // 3.1: brightens over 2 beats and fades over 2.
  flare: line('flare', 0, 4, { peak: 2 }),
  // 3.3: brighter over 1 beat, held 1, easing back over 2.
  pulse: line('pulse', 0, 4, { peak: 1 }),
  // 3.5: rises over 2 beats, holds 4, falls over 4.
  burst: line('burst', 0, 10, { peak: 2 }),
  // 3.7: crosses over 4 beats.
  sheet: line('sheet', 0, 4),
  // 2.3.
  sunbreak: line('sunbreak', 0, SUNBREAK_BEATS),
  // 3.25: runs along the curtain over 1 bar, eases over 1 bar.
  'aurora.surge': line('aurora.surge', 0, 8, { peak: 4 }),
  // 3.19: the funnel lowers over 3 beats and the spray ring bursts out as it touches.
  'funnel.touch': line('funnel.touch', 0, 3 + FUNNEL_BURST_BEATS, { touch: 3 }, true),
  // 3.9: in the bar after the sculpture arrives.
  'frost.grow': line('frost.grow', 0, FROST_GROW_BEATS, null, true),
  // 3.17: climbs over 2 beats, passes its level by 3% and settles in 1 beat.
  'mercury.set': line('mercury.set', 0, 3, { overshoot: 2 }, true),
  // 3.8.
  'lightning.glow': line('lightning.glow', 0, LIGHTNING_EVENT_BEATS),
  'lightning.strike': line('lightning.strike', 0, LIGHTNING_EVENT_BEATS),
  // 3.6: launches on one beat, lands on the next, at rest on the third.
  'bow.shoot': line('bow.shoot', 0, 2, { launch: 0, landing: 1 }),
};
const of = (name: EventName, timesPerSchedule: number, more: Partial<EventLine> = {}): EventLine => ({ ...EVENT_FORMS[name], timesPerSchedule, ...more });
/**
 * A showcase's flashes (2.1, line 126; row 119 of kit/FAULTS.md): its glows and its strikes are one timetable, on which no two start within
 * `LIGHTNING_GAP_BEATS` of each other, round the schedule. The schedule is in whole beats and knows no tempo: where 3 beats are shorter than
 * 1.1 s the world's guard (src/world/light/lightning.ts, `flashGapBeats`) still keeps the seconds.
 */
const FLASH = { apartBeats: LIGHTNING_GAP_BEATS, apartWith: 'lightning.' } as const;

/** The event lines of each kind's showcase, from its block in section 3. */
export const KIND_EVENT_LINES: Readonly<Record<string, readonly EventLine[]>> = {
  // 3.1: 4 per schedule on the first beat of every other bar.
  sunny: [of('flare', 4, { starts: 'other-bar' }), of('glint', 8)],
  partly_cloudy: [of('sunbreak', 2), of('glint', 6)],
  cloudy: [of('glint', 4), of('pulse', 2)],
  rain: [of('drip', 8), of('crown', 0), of('ring', 0)],
  // 3.5: `sunbreak` never inside a `burst`.
  showers: [of('burst', 2), of('sunbreak', 2, { neverInside: { name: 'burst', clearBeats: SUNBREAK_UP_BEATS } }), of('drip', 4)],
  rainbow: [of('gust', RAINBOW_GUSTS), of('drip', RAINBOW_DRIPS), of('sunbreak', RAINBOW_SUNBREAKS)],
  heavy_rain: [of('sheet', 2), of('drip', 8)],
  thunderstorm: [of('lightning.glow', 5, FLASH), of('lightning.strike', 1, FLASH)],
  snow: [of('frost.grow', 0), of('twinkle', 12)],
  // 3.10: speed and density up for 3 beats.
  blizzard: [of('gust', 3, { lengthBeats: 3, instants: {} }), of('lull', 1), of('frost.grow', 0)],
  ice: [of('drip', 8), of('frost.grow', 0), of('twinkle', 8)],
  // 3.12: a thinner patch crosses over 6 beats.
  fog: [of('lull', 2, { lengthBeats: 6 }), of('drip', 2)],
  // 3.13: brightens over 1 beat, holds 1, dulls over 2.
  haze: [of('glint', 2), of('flare', 2, { instants: { peak: 1 } })],
  smoke: [of('flare', 3, { instants: { peak: 1 } }), of('gust', 2, { lengthBeats: 3, instants: {} })],
  dust: [of('gust', 3, { lengthBeats: 3, instants: {} }), of('lull', 1)],
  windy: [of('gust', 3), of('lull', 1), of('glint', 6)],
  hot: [of('mercury.set', 0), of('flare', 3)],
  // 3.18: brighten over 1 beat and ease back over 2.
  cold: [of('mercury.set', 0), of('glint', 8), of('twinkle', 8), of('pulse', 2, { lengthBeats: 3 })],
  tornado: [of('funnel.touch', 0), of('lightning.glow', 3, FLASH), of('gust', 2, { lengthBeats: 3, instants: {} })],
  hurricane: [of('gust', 4, { lengthBeats: 3, instants: {} }), of('sheet', 2)],
  // 3.21: light runs out over half a beat and fades over 1 beat.
  clear_night: [of('twinkle', 8, { lengthBeats: 1.5, instants: { peak: 0.5 }, apartBeats: TWINKLE_APART_BEATS }), of('glint', 4)],
  // 3.22: rising over 1 beat and easing back over 3.
  stars: [of('pulse', 2, { starts: 'bar' }), of('twinkle', 6)],
  // 3.23, 3.24: swells over 2 beats and eases over 2.
  partly_cloudy_night: [of('pulse', 2, { instants: { peak: 2 } }), of('twinkle', 6)],
  full_moon: [of('glint', 6), of('twinkle', 4), of('pulse', 1, { instants: { peak: 2 } })],
  // 3.25: the patches swell and fade for 2 bars.
  northern_lights: [of('aurora.surge', 2, { starts: 'bar' }), of('pulse', 1, { lengthBeats: 8, instants: {} }), of('twinkle', 8)],
};
/**
 * A screen's own lines, in a table of their own beside the kinds' (MOTION 8.2). The Map: its city lights take turns to brighten, 8 per schedule, never two in one beat.
 * The Storm page (MOTION 8.3): `lightning.strike` 8 per schedule, never two within 3 beats; `lightning.glow` 8 per schedule, the violet light climbing the tower.
 */
export const SCREEN_EVENT_LINES: Readonly<Record<string, readonly EventLine[]>> = {
  map: [of('twinkle', 8, { lengthBeats: 1.5, instants: { peak: 0.5 }, apartBeats: TWINKLE_APART_BEATS })],
  storm: [of('lightning.strike', STORM_PAGE_FLASHES, { apartBeats: STORM_STRIKE_APART_BEATS }), of('lightning.glow', STORM_PAGE_FLASHES)],
};

/** The written form of an event on a kind: the kind's own line, or the shared form. */
export function eventForm(name: EventName, kind: string | null): EventLine {
  const own = kind === null ? undefined : KIND_EVENT_LINES[kind]?.find((one) => one.name === name);
  return own ?? EVENT_FORMS[name];
}
