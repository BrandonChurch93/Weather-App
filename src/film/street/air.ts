// The rain in the air over the street (the lead's ruling of Dec 6, 2026; kit/spec/FILM.md lines 212, 216, 224).
// One weather with the phone's: the drops are the rain part's own slot list (src/world/weather), read at the film's
// own motion time and the film's seed, so a slot is born on the same frame on the phone and in the street. The fall
// speed and the lean are the rain part's own functions. A frame alone gives the picture: no state and no clock.
//
// How many fall is one share, read by the air and by the ground's rings alike (`rainShare`): 1 is the steady rain of
// the kind `rain`. The shares after it are the config's rates through the rain part's own table, never typed here.
import { loadConfig } from '../../core/config';
import { parseInstant } from '../../core/time';
import { sunPosition } from '../../data/astro';
import type { Lobe } from '../../world/glass/shape';
import { GLASS } from '../../world/glass/settings';
import { SHOWCASE_PLACE } from '../../world/light/settings';
import { MOTION } from '../../world/shared/motion';
import { stream } from '../../world/shared/seed';
import { bornAtRate, slotAgeS, slotRank } from '../../world/weather/births';
import { leanTan, rainLean, terminalMS } from '../../world/weather/lean';
import { RAIN } from '../../world/weather/settings';
import { buildSlots, type Slot } from '../../world/weather/slots';
import { filmBlock } from '../config';
import { motionBars } from '../moves';
import { FILM_GATE_HEIGHT_MM, FILM_PAGE } from '../settings';
import { CUTLIST, cueFrame } from '../timeline';
import { GROUND_RINGS, RAIN_COURSE, STREET, STREET_AIR } from './settings';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const frac = (v: number) => v - Math.floor(v);

/** A kind's rate in mm/h, read from config/showcase.json by the kind's name. */
function rateOf(kind: string): number {
  const rate = loadConfig().kinds[kind]?.rateMmH;
  if (typeof rate !== 'number' || !(rate > 0)) throw new Error(`config/showcase.json names no rate for the kind ${kind}.`);
  return rate;
}

let shares: { withSun: number; last: number } | null = null;

/**
 * The two shares the rain thins to, against the steady rain: `withSun`, rain with sun (the kind `rainbow` over the
 * kind `rain`, by the rain part's table), and `last`, the table's first row over the kind `rain`: the least rain
 * the table knows, which the hold ends on and never goes under.
 */
export function rainShares(): { withSun: number; last: number } {
  if (!shares) {
    const steady = bornAtRate(rateOf(RAIN_COURSE.steadyKind));
    shares = { withSun: bornAtRate(rateOf(RAIN_COURSE.withSunKind)) / steady, last: bornAtRate(RAIN.rate.table[0]![0]) / steady };
  }
  return shares;
}

let cues: { drops: number; rain: number; thinsFrom: number; withSunOn: number; last: number } | null = null;
function courseCues() {
  if (!cues) {
    cues = {
      drops: cueFrame('street:drops'),
      rain: cueFrame('street:rain'),
      thinsFrom: cueFrame(RAIN_COURSE.thinsFromCue),
      withSunOn: cueFrame(RAIN_COURSE.withSunOnCue),
      last: CUTLIST.frames - 1,
    };
  }
  return cues;
}

/**
 * The share of the steady rain that is born on a frame: one function, read by the air's drops and by the ground's
 * rings and splashes. None before `street:drops`; the first drops until `street:rain`; whole from there; thinning
 * from `return:hand` so that it has reached rain with sun ON `return:bow`; then on down in a straight line to the
 * table's first row on the film's last frame. It never reaches 0 once it has begun.
 */
export function rainShare(frame: number): number {
  const at = courseCues();
  if (frame < at.drops) return 0;
  if (frame < at.rain) return RAIN_COURSE.firstDrops;
  if (frame <= at.thinsFrom) return 1;
  const { withSun, last } = rainShares();
  if (frame <= at.withSunOn) return lerp(1, withSun, ease(clamp01((frame - at.thinsFrom) / (at.withSunOn - at.thinsFrom))));
  return lerp(withSun, last, clamp01((frame - at.withSunOn) / (at.last - at.withSunOn)));
}

/**
 * The slot list without the sculpture. `buildSlots` hangs every bead under the cloud's glass; the street has no
 * cloud, so it is handed ONE flat lobe: a ball so wide that its underside is level over the whole fall. Only the
 * birth, the place and the size of a slot are read here. Q50 replaces this helper: the rain's builder is to export
 * the slots' birth, x, z and size without the sculpture. Until then the street's list and the phone's are drawn from
 * the same seed and the same stream but not the same tries, so a slot's birth agrees with the phone's to within one
 * slot's step of the loop, and its place and size are its own.
 */
export function streetSlots(): Slot[] {
  const config = loadConfig();
  const loopSeconds = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
  const count = Math.round(RAIN.bornPerShownSecond * loopSeconds);
  const flat: Lobe = [0, STREET_AIR.flatLobe.underM + STREET_AIR.flatLobe.radiusM, 0, STREET_AIR.flatLobe.radiusM];
  return buildSlots(config.seed, count, [flat], GLASS.smoothK, RAIN, MOTION.g, MOTION.S).list;
}

/** One drop of the street's air: a slot, laid across the street and into its depth. */
interface AirDrop {
  slot: Slot;
  /** Across the frame and past it, 0 to 1; into the depth, 0 (the focus) to 1 (the far end). */
  across: number;
  deep: number;
  /** Its place in the order the rate thins by, 0 to 1: a drop is kept while `keep` is at or over 1 less the share. */
  keep: number;
}

let drops: AirDrop[] | null = null;

/**
 * Every drop the street's air can hold: each slot `STREET_AIR.tiles` times, each copy at its own place across the
 * street and in its depth (offsets from the film's seed, stream `street.rain`), born with its slot. The order they
 * thin by is the rain part's own `slotRank` of each copy's place and size, so the same drops stay as the rain thins.
 */
function airDrops(): AirDrop[] {
  if (drops) return drops;
  const slots = streetSlots();
  const rnd = stream(loadConfig().seed, 'street.rain');
  const [wide, deepM] = RAIN.areaM;
  const [midX, midZ] = RAIN.areaMidM;
  const list: Array<AirDrop & { rank: number; n: number }> = [];
  for (const slot of slots) {
    for (let copy = 0; copy < STREET_AIR.tiles; copy += 1) {
      const across = frac((slot.x - midX) / wide + 0.5 + rnd());
      const deep = frac((slot.z - midZ) / deepM + 0.5 + rnd());
      const placed: Slot = { ...slot, x: midX + (across - 0.5) * wide, z: midZ + (deep - 0.5) * deepM };
      list.push({ slot, across, deep, keep: 0, rank: slotRank(placed), n: list.length });
    }
  }
  const order = [...list].sort((a, b) => a.rank - b.rank || a.n - b.n);
  order.forEach((drop, place) => { drop.keep = (place + 0.5) / order.length; });
  drops = list.map(({ slot, across, deep, keep }) => ({ slot, across, deep, keep }));
  return drops;
}

/** How many drops the street's air holds in all, and how many of them are born at a frame's share of the rain. */
export function airCount(frame?: number): number {
  const all = airDrops();
  if (frame === undefined) return all.length;
  const from = 1 - rainShare(frame);
  let kept = 0;
  for (const drop of all) if (drop.keep >= from) kept += 1;
  return kept;
}

/**
 * The street camera's compass heading: it looks down the street at the bow, so the sun is behind the walker. The
 * bow's middle stands opposite the sun, so the heading is the sun's azimuth at the film's instant and place, turned
 * half round. (Not the sculpture's heading: that is the app's own camera.)
 */
export function streetHeadingDeg(): number {
  const sun = sunPosition(parseInstant(loadConfig().showcase.moment), SHOWCASE_PLACE);
  return (sun.azimuthDeg + 180) % 360;
}

/**
 * The lean of the street's rain, as the rain part's `rainLean` gives it: the wind of the kind that is falling (the
 * steady rain's, turning to the rain with sun's as it thins), against the street camera's heading.
 */
export function streetLean(frame: number): [number, number] {
  const kinds = loadConfig().kinds;
  const steady = kinds[RAIN_COURSE.steadyKind]!;
  const withSun = kinds[RAIN_COURSE.withSunKind]!;
  const at = courseCues();
  const t = ease(clamp01((frame - at.thinsFrom) / (at.withSunOn - at.thinsFrom)));
  // The bearing turns the short way round.
  const turn = ((withSun.windFromDeg - steady.windFromDeg + 540) % 360) - 180;
  return rainLean({ windFromDeg: steady.windFromDeg + turn * t, windMph: lerp(steady.windMph, withSun.windMph, t), headingDeg: streetHeadingDeg() });
}

/** One streak of rain, film px: its head (the lower end), its tail, its width, and its share of light (1: whole). */
export interface StreetStreak {
  x: number;
  y: number;
  tailX: number;
  tailY: number;
  width: number;
  light: number;
  /** Into the depth, 0 (the focus) to 1 (the far end). */
  deep: number;
}

const BAR_FRAMES = CUTLIST.tail.from_frame / CUTLIST.totals.bars;

/**
 * The streaks in the air on a frame. A drop's age is the rain part's `slotAgeS` at the loop's share the pipeline
 * itself is handed (`motionBars / MOTION.loopBars`), in the film's own seconds. It falls from the frame's top at the
 * rain part's `terminalMS` of its size, seen through the street's lens at its depth, leans by the rain part's
 * `leanTan`, and is drawn over the way it goes while the film's shutter is open. It ends where the ground is at its
 * depth. A drop is kept by the share of the rain on the frame it was born on, so nothing in the air is removed as
 * the rain thins (law M11). `pane`: no streak that lies wholly inside it is given (the phone's glass).
 */
export function airAt(frame: number, pane: { x: number; y: number; width: number; height: number } | null = null): StreetStreak[] {
  const film = filmBlock() as { fps: number; shutterDegrees?: number };
  const loop = frac(motionBars(frame) / MOTION.loopBars);
  const loopSeconds = (MOTION.loopBars * BAR_FRAMES) / film.fps;
  const shutterSeconds = (film.shutterDegrees ?? 360) / 360 / film.fps;
  const focalPx = (FILM_PAGE.height * STREET.lensMm) / FILM_GATE_HEIGHT_MM;
  const lean = streetLean(frame);
  const farEndY = GROUND_RINGS.ground.top * FILM_PAGE.height;
  const streaks: StreetStreak[] = [];
  for (const drop of airDrops()) {
    const ageSeconds = slotAgeS(drop.slot, loop, loopSeconds);
    if (drop.keep < 1 - rainShare(frame - ageSeconds * film.fps)) continue;
    const pxPerM = focalPx / lerp(STREET_AIR.depthM[0], STREET_AIR.depthM[1], drop.deep);
    const speed = terminalMS(drop.slot.sizeMm);
    const fallen = speed * ageSeconds * pxPerM;
    const length = Math.max(speed * shutterSeconds * pxPerM, STREET_AIR.leastLongPx);
    const groundY = Math.min(farEndY + STREET_AIR.cameraHeightM * pxPerM, FILM_PAGE.height);
    if (fallen - length >= groundY) continue;
    const tan = leanTan(drop.slot.sizeMm, STREET_AIR.fallM, lean, MOTION.g);
    const y = Math.min(fallen, groundY);
    const x = (drop.across * (1 + 2 * STREET_AIR.pastFrame) - STREET_AIR.pastFrame) * FILM_PAGE.width + tan * y;
    const tailY = fallen - length;
    const tailX = x - tan * (y - tailY);
    if (pane) {
      const inside = (px: number, py: number) => px >= pane.x && px <= pane.x + pane.width && py >= pane.y && py <= pane.y + pane.height;
      if (inside(x, y) && inside(tailX, tailY)) continue;
    }
    const wide = (drop.slot.sizeMm / 1000) * pxPerM * STREET_AIR.widen;
    const width = Math.max(wide, STREET_AIR.leastWidePx);
    streaks.push({ x, y, tailX, tailY, width, light: Math.min(wide / width, 1), deep: drop.deep });
  }
  return streaks;
}
