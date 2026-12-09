// The page's ground before its first frame (fault 154; kit/03-METHOD.md line 381, "a sky colour from the sun's
// height by formula, so the first paint is already the right hour"; the lead's rulings of Dec 6, 2026, 10:48 PM MT).
//
// THE RULE. Where an opening will play (a first launch, a later launch, reduced motion's one-beat fade) the ground
// is the opening's own flat blue, `OPENING_BLUE`: the preloader and the opening's first frame are one colour. Where
// none plays (a return within 30 minutes) it is the hour's sky in two stops, by the sky's own formula `skyAir`, and
// the first frame comes over it by a fade.
//
// WHO PAINTS IT. The first paint is before any script of the program has loaded, so it cannot work a formula out:
// one inline line of index.html reads what the device keeps (`visited`, `ground`) and sets it. This file makes
// what is kept: at each instant the page writes `visited` it writes the hour's sky of the frame drawn last beside
// it. A return within 30 minutes finds a sky at most 30 minutes old (the sun has moved 7.5 degrees at the most);
// a later launch plays an opening and never reads it.
//
// THE TWO STOPS. The clear sky's colour at the frame's upper edge and at the horizon, looking at right angles to
// the sun's bearing, so the colour is a formula of the sun's height alone. Each is brought to the screen as the
// world's last pass brings a pixel (src/world/light/post.ts): the exposure of the sun's height, the AgX curve of
// three.js, the grade's saturation and contrast, the sRGB curve. The night's own ground enters as the sky's shader
// enters it (src/world/sky/shaders.ts), less its glow to one side. No cloud, deck or kind is in it.
import { OPENING_BLUE } from '../motion/settings';
import { GRADE } from '../world/light/settings';
import { exposureOf, skyAir } from '../world/sky/air';
import { NIGHT } from '../world/sky/constants';

/** The key the hour's sky is kept under on the device, beside `visited`. index.html reads both by these names. */
export const KEPT_GROUND = 'ground';
/** The ground where an opening will play, as CSS: the opening's blue. index.html holds the same six digits. */
export const GROUND_OPENING = `#${OPENING_BLUE.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
/** How far over the horizon the upper stop looks, degrees: the frame's upper edge stands 18 (iPad), 25 (Desktop) and 29 (iPhone) degrees over it. */
export const GROUND_TOP_DEG = 25;
/** How far over the horizon the lower stop looks, degrees: just over the line, where the long way through the air is brightest. */
export const GROUND_FOOT_DEG = 1.5;

type Rgb = readonly [number, number, number];
const RAD = Math.PI / 180;
const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const smoothstep = (a: number, b: number, x: number): number => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** A matrix of GLSL (three columns) times a vector. */
const times = (m: readonly (readonly number[])[], v: Rgb): Rgb => [0, 1, 2].map((row) => m[0]![row]! * v[0] + m[1]![row]! * v[1] + m[2]![row]! * v[2]) as unknown as Rgb;

// The AgX curve as three.js 0.187 writes it (ShaderChunk/tonemapping_pars_fragment.glsl.js, `AgXToneMapping`, after
// Filament and Blender), number for number; the renderer's own exposure there is 1.
const TO_REC2020 = [[0.6274, 0.0691, 0.0164], [0.3293, 0.9195, 0.088], [0.0433, 0.0113, 0.8956]] as const;
const FROM_REC2020 = [[1.6605, -0.1246, -0.0182], [-0.5876, 1.1329, -0.1006], [-0.0728, -0.0083, 1.1187]] as const;
const AGX_INSET = [[0.856627153315983, 0.137318972929847, 0.11189821299995], [0.0951212405381588, 0.761241990602591, 0.0767994186031903], [0.0482516061458583, 0.101439036467562, 0.811302368396859]] as const;
const AGX_OUTSET = [[1.1271005818144368, -0.1413297634984383, -0.14132976349843826], [-0.11060664309660323, 1.157823702216272, -0.11060664309660294], [-0.016493938717834573, -0.016493938717834257, 1.2519364065950405]] as const;
const AGX_MIN_EV = -12.47393;
const AGX_MAX_EV = 4.026069;
const agxContrast = (x: number): number => {
  const x2 = x * x, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
};
function agx(colour: Rgb): Rgb {
  const inset = times(AGX_INSET, times(TO_REC2020, colour));
  const curved = inset.map((value) => agxContrast(clamp01((Math.log2(Math.max(value, 1e-10)) - AGX_MIN_EV) / (AGX_MAX_EV - AGX_MIN_EV)))) as unknown as Rgb;
  const out = times(AGX_OUTSET, curved).map((value) => Math.pow(Math.max(0, value), 2.2)) as unknown as Rgb;
  return times(FROM_REC2020, out).map(clamp01) as unknown as Rgb;
}

/** A colour of the scene (linear, before the exposure) as the world's last pass shows it, in bytes; no grain, no dither. */
export function seen(linear: Rgb, exposure: number): [number, number, number] {
  let c = agx([Math.max(0, linear[0] * exposure), Math.max(0, linear[1] * exposure), Math.max(0, linear[2] * exposure)]);
  const light = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  c = c.map((value) => Math.pow(Math.max(0, light + (value - light) * GRADE.saturation), GRADE.contrast)) as unknown as Rgb;
  return c.map((value) => Math.round(255 * clamp01(value <= 0.0031308 ? value * 12.92 : 1.055 * Math.pow(value, 1 / 2.4) - 0.055))) as [number, number, number];
}

/** The clear sky `upDeg` over the horizon, at right angles to the sun's bearing, with the night's own ground: linear. */
export function skyAt(upDeg: number, sunAltitudeDeg: number, heightM: number): [number, number, number] {
  const up = upDeg * RAD, alt = sunAltitudeDeg * RAD;
  const dir = [Math.cos(up), Math.sin(up), 0];
  const sun = [0, Math.sin(alt), -Math.cos(alt)];
  const air = skyAir(dir, sun, heightM);
  const share = 1 - smoothstep(NIGHT.full, NIGHT.from, sun[1]!);
  const band = Math.exp(-Math.max(0, dir[1]!) / NIGHT.bandUp);
  return [0, 1, 2].map((i) => air[i]! + share * (NIGHT.zenith[i]! + (NIGHT.horizon[i]! - NIGHT.zenith[i]!) * band)) as [number, number, number];
}

/** The hour's two stops in bytes: the sky at the frame's upper edge and at the horizon. */
export function skyStops(sunAltitudeDeg: number, heightM: number): { top: [number, number, number]; foot: [number, number, number] } {
  const exposure = exposureOf(sunAltitudeDeg);
  return { top: seen(skyAt(GROUND_TOP_DEG, sunAltitudeDeg, heightM), exposure), foot: seen(skyAt(GROUND_FOOT_DEG, sunAltitudeDeg, heightM), exposure) };
}

const GROUND_FORM = /^linear-gradient\(rgb\((\d{1,3}), (\d{1,3}), (\d{1,3})\), rgb\((\d{1,3}), (\d{1,3}), (\d{1,3})\) (\d{1,3})%\)$/;

/**
 * The hour's sky as the ground, CSS: the upper stop at the frame's top, the lower at the horizon's row
 * (`horizonShare` of the frame's height from its top; the middle where the horizon is off the frame), and the lower
 * stop's colour from there down.
 */
export function skyGround(sunAltitudeDeg: number, heightM: number, horizonShare: number | null): string {
  const { top, foot } = skyStops(sunAltitudeDeg, heightM);
  const at = Math.round(100 * clamp01(horizonShare === null || !Number.isFinite(horizonShare) ? 0.5 : horizonShare));
  return `linear-gradient(rgb(${top.join(', ')}), rgb(${foot.join(', ')}) ${Math.max(1, at)}%)`;
}

/** Whether a text is a ground this file writes: what is kept on a device is read back as CSS, so nothing else is taken. */
export function isSkyGround(text: unknown): text is string {
  const found = typeof text === 'string' ? GROUND_FORM.exec(text) : null;
  return found !== null && found.slice(1, 7).every((byte) => Number(byte) <= 255) && Number(found[7]) <= 100;
}

/**
 * The sky to keep, from the runtime's readout after a frame (`window.drawn.info().world`): the sun's height and the
 * horizon's row of the frame drawn last, where the world's pipeline drew it (`warmReady`). Null where it did not (no frame yet,
 * the stand-in drawer alone): nothing is kept then, and what was kept before stands.
 */
export function groundOfWorld(world: unknown, heightM: number): string | null {
  const read = world as { warmReady?: unknown; pipeline?: { sun?: { altitudeDeg?: unknown }; horizonRowShare?: { middle?: unknown } } | null } | null;
  // `warmReady` is the world's own word that a frame was drawn: before one the pipeline's sun reads 0 degrees, which is no hour.
  const pipeline = read?.warmReady === true ? read.pipeline ?? null : null;
  const altitude = pipeline?.sun?.altitudeDeg;
  if (typeof altitude !== 'number' || !Number.isFinite(altitude)) return null;
  const row = pipeline?.horizonRowShare?.middle;
  return skyGround(altitude, heightM, typeof row === 'number' ? row : null);
}

/** How many rows and how many places along each row a frame is read at for a step's ground. */
export const STEP_ROWS = 8;
export const STEP_PLACES = 9;

/**
 * The horizon's row of the frame drawn last, a share of its height from its top, from the runtime's readout as
 * `groundOfWorld` reads it; 1, the frame's foot, where the frame holds no horizon (the Map from above, a sky alone).
 */
export function footOfSky(world: unknown): number {
  const row = (world as { pipeline?: { horizonRowShare?: { middle?: unknown } } | null } | null)?.pipeline?.horizonRowShare?.middle;
  return typeof row === 'number' && row > 0 && row < 1 ? row : 1;
}

/** One stop of a step's ground: a row's colour in bytes and the row's share of the frame's height from its top. */
export interface GroundStop { rgb: number[]; at: number }
/** A block of type that stands on the open scene, as the frame hands it to the world's shade (src/ui/frame/shade.ts): its rows in CSS px of the frame and the limit of its ink. */
export interface GroundBlock { rect: { y: number; height: number }; limit: number }

/**
 * The frame a canvas holds, as the stops of a ground (a step of layout on a live page; the lead's ruling of Dec 8,
 * 2026, 11:50 AM MT): `STEP_ROWS` stops from the frame's top to `foot` (a share of its height: the horizon's row, so
 * the sky alone is read, which the two layouts share, and not the land, whose rows they do not), each at its row's own
 * share of the height, each the middle value of `STEP_PLACES` places along that row and then of the three rows about
 * it, so a sculpture or a panel that crosses less than half a row, or one row whole, is not in it. The frame's own
 * colours and not the clear sky's formula above: under a deck at night the formula is black within one step of 255
 * where the frame drawn is not. Null where the canvas cannot be read.
 */
export function stopsOfFrame(canvas: HTMLCanvasElement, foot: number): GroundStop[] | null {
  try {
    const small = document.createElement('canvas');
    small.width = STEP_PLACES; small.height = STEP_ROWS;
    const pen = small.getContext('2d');
    if (pen === null) return null;
    pen.drawImage(canvas, 0, 0, canvas.width, canvas.height * foot, 0, 0, STEP_PLACES, STEP_ROWS);
    const data = pen.getImageData(0, 0, STEP_PLACES, STEP_ROWS).data;
    const middle = (values: number[]): number => values.sort((a, b) => a - b)[values.length >> 1]!;
    const rows = Array.from({ length: STEP_ROWS }, (_, row) => [0, 1, 2].map((channel) => middle(Array.from({ length: STEP_PLACES }, (_, place) => data[4 * (row * STEP_PLACES + place) + channel]!))));
    // And down the rows, each with the row above and the row below: a shape wider than half of one row is not in it either.
    return rows.map((own, row) => ({ rgb: own.map((value, channel) => middle([rows[Math.max(0, row - 1)]![channel]!, value, rows[Math.min(STEP_ROWS - 1, row + 1)]![channel]!])), at: (foot * (row + 0.5)) / STEP_ROWS }));
  } catch {
    return null;
  }
}

/**
 * Those stops as a ground, CSS, under the type of the layout arrived at (the lead's rulings of Dec 8, 2026, 1:11 and
 * 1:22 PM MT; kit/spec/SCREENS.md 8): a stop within one stop's reach of a block of type is brought down to the limit of
 * that block's ink, in its own colour, as the scene's soft shade does on a frame drawn; a stop no type stands by is the
 * frame's own. The last stop's colour stands from its row down to the frame's foot, so it answers for every block
 * under it. `height`: the frame's, CSS px.
 */
export function groundOfStops(stops: readonly GroundStop[], blocks: readonly GroundBlock[], height: number): string {
  const reach = stops[1]!.at - stops[0]!.at;
  const linear = (byte: number): number => (byte <= 10 ? byte / 3294.6 : Math.pow((byte / 255 + 0.055) / 1.055, 2.4));
  return `linear-gradient(${stops.map(({ rgb, at }, row) => {
    const limit = Math.min(1, ...blocks.filter(({ rect }) => rect.y + rect.height >= (at - reach) * height && (row === stops.length - 1 || rect.y <= (at + reach) * height)).map((block) => block.limit));
    const fall = limit / (0.2126 * linear(rgb[0]!) + 0.7152 * linear(rgb[1]!) + 0.0722 * linear(rgb[2]!));
    // Down, never up: a byte brought down is cut to the whole byte under it, so the stop stands at its limit or under.
    return `rgb(${rgb.map((byte) => (fall < 1 ? Math.max(0, Math.floor(255 * (1.055 * Math.pow(linear(byte) * fall, 1 / 2.4) - 0.055))) : byte)).join(', ')}) ${(100 * at).toFixed(2)}%`;
  }).join(', ')})`;
}
