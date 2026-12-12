// The ring where Humidity's bead lands (kit/spec/MOTION.md 6.2: "The bead falls under gravity at the page's S and
// starts a ring on the sea"; 2.2). A FIRST FORM: one packet of rings leaves the place straight under the drop's foot
// at the instant the falling bead (src/world/glass/drop.ts, dropDrip: the glass's own) meets the sea. No crown yet.
// The packet is drawn by the sea's own text (./shaders.ts, uBeadRing), not by a stamp: a stamp's height is its class's
// and a foot's packets already ring there sixteen to a loop, so the landing's ring could not be told from them.
// No state and no clock: the same objects and the same share of the loop give the same ring.
import { DROP } from '../glass/drop';
import { MOTION } from '../shared/motion';
import { RAIN } from '../weather/settings';
import { RINGS } from './settings';

export const BEAD_RING = {
  // The packet: its front stands startM from the landing at its birth and leaves at the rings' own speed; crests
  // crests lie behind the front, gapM apart.
  startM: 0.02, gapM: 0.12, crests: 3,
  // The steepest slope of the packet's waves at its birth. It falls as the front widens (halved at wideM) and over
  // the last share (fade) of the ring's life. The life is lifeS real seconds, or the time to the next landing if that
  // is sooner: one ring at a time.
  slope: 0.8, wideM: 0.25, lifeS: 3.0, fade: 0.5,
};

type V3 = readonly [number, number, number];
interface Stood { part: string; at: { position: V3; scale: V3 }; box: V3; values?: Readonly<Record<string, unknown>> }

/** How many beads fall in a loop for the drop's water at the share level of its box's height: the drop's own law (DROP.drip), none under reduced motion (still). */
export function beadCount(level: number, still: boolean): number {
  const D = DROP.drip, percent = (level - DROP.bubbles.floor) / (DROP.marks.to - DROP.bubbles.floor);
  return still || percent < D.one ? 0 : percent < D.two ? 1 : 2;
}

/**
 * The ring of the last bead that met the sea, at the loop's share loop (0 to 1): [x, z of the landing on the resting
 * water, m; the ring's age, real seconds; its strength, 0 to 1]. Strength 0 where no drop stands, where none falls,
 * and once the ring is spent. The bead's times are the drop's own (dropDrip): born at DROP.drip.at of the loop, it
 * swells for swellBeats, then falls from rest from the hanging bead's middle under g at the shown speed S.
 */
export function beadRing(objects: readonly Stood[], loop: number, loopSec: number, still: boolean, g: number = MOTION.g, S: number = RAIN.S): [number, number, number, number] {
  const drop = objects.find((o) => o.part === 'drop');
  if (!drop) return [0, 0, 0, 0];
  const level = typeof drop.values?.level === 'number' ? drop.values.level : DROP.water.noLevel, count = beadCount(level, still);
  const tall = drop.box[1] * drop.at.scale[1], high = drop.at.position[1] - tall / 2 + DROP.bead * tall;
  const x = drop.at.position[0] + (typeof drop.values?.asideM === 'number' ? drop.values.asideM : 0), z = drop.at.position[2];
  if (count === 0 || high <= 0) return [x, z, 0, 0];
  const D = DROP.drip, turn = loop * count - D.at, period = loopSec / count;
  const since = (turn - Math.floor(turn)) * period, swell = (D.swellBeats * loopSec) / D.loopBeats;
  let age = (since - swell) * S - Math.sqrt((2 * high) / g);
  if (age < 0) age += period * S; // the bead of this turn has not landed: the ring is the one before's
  const life = Math.min(BEAD_RING.lifeS, period * S), t = Math.min(Math.max((age / life - (1 - BEAD_RING.fade)) / BEAD_RING.fade, 0), 1);
  return [x, z, age, age < life ? 1 - t * t * (3 - 2 * t) : 0];
}

const f = (v: number) => v.toFixed(4);

/** The sea's text for the bead's ring: the packet's slope added to the waves' (sl) and to the slow part (slow) at the place p. uBeadRing: x, z, age, strength. */
export const BEAD_RING_GLSL = /* glsl */ `
    if(uBeadRing.w > 0.0){
      vec2 bq = p.xz - uBeadRing.xy; float br = max(length(bq), 1e-4);
      float bFront = ${f(BEAD_RING.startM)} + ${f(RINGS.speedMS)} * uBeadRing.z;
      float bBack = (bFront - br) / ${f(BEAD_RING.gapM)};
      float bIn = smoothstep(0.0, 0.5, bBack) * (1.0 - smoothstep(${f(BEAD_RING.crests - 0.5)}, ${f(BEAD_RING.crests)}, bBack));
      vec2 bead = (bq / br) * (uBeadRing.w * ${f(BEAD_RING.slope)} * ${f(BEAD_RING.wideM)} / (${f(BEAD_RING.wideM)} + bFront) * bIn * sin(6.2831853 * bBack));
      sl += bead; slow += bead;
    }
`;
