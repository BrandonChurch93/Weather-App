// The rings that leave the rain's field on the sea (the approved showcases Rain, Heavy Rain and Showers: broad rings
// lie round the place where the rain lands and reach far over the water; ours showed none that could be made out).
// A FIRST FORM: one train of level rings drawn by the sea's own text (./shaders.ts, uRainField). They begin at the rim
// of the fall's own box on the water, keep its rounded outline, travel outward and die away with the distance.
// They stand for the sum of the many rings the landings raise (./rings.ts stamps each one, inside its square only).
// No state and no clock: the same objects, births and share of the loop give the same rings; the turn is a whole
// number of turns in the loop, so the loop closes.
import { Vector4 } from 'three';
import { veilShare, type RainBirths } from '../weather/births';
import { RAIN } from '../weather/settings';
import { FEET, RINGS, WATER } from './settings';
import { STRAY_RINGS, strayRingsNow } from './strays';

export const RAIN_FIELD = {
  // The rings begin inside the box's rim by this share of its half sides, and rise over riseM from there.
  inner: 0.85, riseM: 0.12,
  // The crests' gap, the steepest slope at the rim, the distance at which it is halved, and where the rings end
  // (they fade over the last endShare of the reach).
  gapM: 0.24, slope: 0.12, wideM: 0.8, reachM: 3.0, endShare: 0.5,
  // The train is broken by a pattern that stands on the water: patch is the share of their slope the rings lose in
  // its thin places, shift the most their turn is moved by, in turns.
  patch: 0.7, shift: 0.3,
  // The rings die away toward a plate: none at its rim, whole clearM out from it. A plate's own image in the water is
  // read there, and the rings' slope pushed it into a second rim under the plate.
  clearM: 0.25,
  // Under reduced motion the rings keep this share (the count of drops is halved there too).
  reduced: 0.5,
};

type V3 = readonly [number, number, number];
interface Stood { part: string; at: { position: V3; scale: V3 }; box: V3; arrival?: { way?: string; opacity: number; glass: number; vapour?: number } }

/** D1411 (a head by D1449): how far a leaving fall still stands for its marks on the sea, 0 to 1 (FEET.fallSeen); 1 for a rain that is not leaving and with none. */
export function fallSeen(rain: Pick<Stood, 'arrival'> | undefined): number {
  const a = rain?.arrival; if (!a || a.way !== 'unform') return 1;
  const share = Math.min(Math.max(a.opacity, 0), 1) * Math.min(Math.max(Math.max(a.vapour ?? 0, a.glass), 0), 1), [from, to] = FEET.fallSeen;
  const t = Math.min(Math.max((share - from) / (to - from), 0), 1); return t * t * (3 - 2 * t);
}

/** How many whole turns the rings make in one loop of loopSec shown seconds: the rings' own speed (RINGS.speedMS) at the shown speed S, to the nearest whole turn, never none. */
export const fieldTurns = (loopSec: number, S: number = RAIN.S): number => Math.max(1, Math.round((RINGS.speedMS * S * loopSec) / RAIN_FIELD.gapM));

/**
 * The field's rings at the loop's share loop (0 to 1): [the half width and the half depth of the place they leave, m;
 * their strength, 0 to 1; their turn, 0 to 1]. Strength 0 with no rain, with a rain that lands on its box's floor
 * (births.atSea false), and it gathers and thins with the veil (veilShare), so it never cuts in a frame.
 */
export function rainFieldNow(rain: Stood | undefined, births: RainBirths, loop: number, loopSec: number, S: number = RAIN.S): [number, number, number, number] {
  if (!rain || births.atSea === false) return [0, 0, 0, 0];
  const halfW = (rain.box[0] * rain.at.scale[0] * RAIN_FIELD.inner) / 2, halfD = (rain.box[2] * rain.at.scale[2] * RAIN_FIELD.inner) / 2;
  const count = Math.sqrt(Math.min(Math.max(births.countK, 0), 1)) * (births.reduced ? RAIN_FIELD.reduced : 1);
  const turn = fieldTurns(loopSec, S) * loop;
  return [halfW, halfD, veilShare(births) * count, turn - Math.floor(turn)];
}

/** The sea's holder of the field (uRainField) and of the far rings round it (uStrayRings, ./strays.ts), and their writer, called once a frame where the rain's births are known. */
export function rainField(): { u: Vector4; far: Vector4[]; set(rain: Stood | undefined, births: RainBirths, loop: number, loopSec: number): void } {
  const u = new Vector4(), far = Array.from({ length: STRAY_RINGS.most }, () => new Vector4());
  return {
    u, far,
    set(rain, births, loop, loopSec) {
      const now = rainFieldNow(rain, births, loop, loopSec);
      now[2] *= fallSeen(rain); // D1411 (a head by D1449): the field and its far rings thin with the leaving fall
      const rings = strayRingsNow(now, loop, loopSec, RAIN.S);
      u.fromArray(now);
      for (let i = 0; i < far.length; i += 1) far[i].fromArray(rings, i * 4);
    },
  };
}

const f = (v: number) => v.toFixed(4);

/** The sea's text for the field's rings: their slope added to the waves' (sl) and to the slow part (slow) at the place p, about the rain's place (uRingRect.xy). uRainField: half width, half depth, strength, turn. None on a storm's sea (uStorm). */
export const RAIN_FIELD_GLSL = /* glsl */ `
    if(uRainField.z > 0.0){
      vec2 fq = p.xz - uRingRect.xy; vec2 fo = max(abs(fq) - uRainField.xy, 0.0); float fd = length(fo);
      if(fd > 1e-4 && fd < ${f(RAIN_FIELD.reachM)}){
        float fIn = smoothstep(0.0, ${f(RAIN_FIELD.riseM)}, fd) * (1.0 - smoothstep(${f(RAIN_FIELD.reachM * (1 - RAIN_FIELD.endShare))}, ${f(RAIN_FIELD.reachM)}, fd));
        // Broken, not a ruled train: a slow pattern that stands on the water thins the rings in patches and shifts their turn.
        float fPatch = 1.0 - ${f(RAIN_FIELD.patch)} * (0.5 + 0.5 * sin(1.7 * fq.x + 2.3 * fq.y + 2.0 * sin(0.8 * fq.y - 1.1 * fq.x)));
        float fShift = ${f(RAIN_FIELD.shift)} * sin(2.9 * fq.x - 1.3 * fq.y + 1.5 * sin(1.9 * fq.y));
        float fClear = 1.0;
        for(int i = 0; i < ${WATER.platesMost}; i++){
          if(uPlates[i].z > 1e-5) fClear = min(fClear, smoothstep(0.0, ${f(RAIN_FIELD.clearM)}, length(p.xz - uPlates[i].xy) - uPlates[i].z));
        }
        vec2 field = sign(fq) * (fo / fd) * (uRainField.z * (1.0 - uStorm) * ${f(RAIN_FIELD.slope)} * ${f(RAIN_FIELD.wideM)} / (${f(RAIN_FIELD.wideM)} + fd) * fIn * fPatch * fClear * sin(6.2831853 * (fd / ${f(RAIN_FIELD.gapM)} - uRainField.w + fShift)));
        sl += field; slow += field;
      }
    }
`;
