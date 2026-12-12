// The jar of the place chosen keeps its glass through its lift (kit/spec/MOTION.md 9.4, Places to Now: "The chosen
// dome's glass lifts off its plate and clears away", and the same move run the other way). The stage tells a lifting jar
// clear glass and no vapour (vapour 0, glass 1) and an opacity that falls as it rises (tests/motion-chosen.test.ts);
// the jars' drawer (src/world/land/domes.ts) read the vapour beat alone, so that jar had no glass at all through the
// move (MEASURED on a draw of the move, Dec 12, 2026). Its share is now the further of the two beats times the opacity.
// Through the real stage, as tests/motion-chosen.test.ts walks it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { SceneValues, Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { DOMES } from '../src/world/land/settings';

const config = loadConfig();
const FRAMES_PER_BAR = 60 * config.motion.liveBeatSeconds * 4;
const START_BARS = 3.37;
const SAVED = ['boise-id', 'denver-co', 'seattle-wa', 'miami-fl', 'chicago-il'];
const CHOSEN_PLACE = 'seattle-wa';
const DOME = `places.dome.${SAVED.indexOf(CHOSEN_PLACE)}`;
const isJar = (id: string) => /^places\.dome\.\d+$/.test(id);

const values: SceneValues = { get: () => undefined, count: (of) => (of === 'place' ? SAVED.length : 0), ids: (of) => (of === 'place' ? SAVED : []) };
const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string, layout: Layout = 'desktop'): motion.Shown => ({ address: address(path), layout });
const real = (state: motion.Shown): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: START_BARS,
    worldMs: 0,
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 },
    values,
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const arrivalOf = (object: WorldObject | undefined) => (object as motion.MovedObject | undefined)?.arrival;
/** The share the jars' drawer gives a jar's glass (src/world/land/domes.ts, draw). */
const shareOf = (object: WorldObject): number => { const a = arrivalOf(object); return a ? Math.max(a.vapour, a.glass) ** DOMES.ease * a.opacity : 1; };

function frames(from: motion.Shown, to: motion.Shown): { share: number; staged: motion.StagedMove }[] {
  const mover = motion.moverOfMove(from, to, START_BARS);
  const lengthBars = motion.barsOfBeats(mover.legs[0]!.move.lengthBeats);
  const count = Math.round(lengthBars * FRAMES_PER_BAR);
  return Array.from({ length: count + 1 }, (_, i) => ({ share: i / count, staged: motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, real) }));
}

describe('the jar of the place chosen through its lift', () => {
  const places = shown(`/places?place=${CHOSEN_PLACE}`), now = shown(`/now?place=${CHOSEN_PLACE}`);

  it('the drawer gives a jar the further of its two beats times its opacity', () => {
    const text = readFileSync(new URL('../src/world/land/domes.ts', import.meta.url), 'utf8');
    expect(text).toContain('body.arrival(1, 1, a ? Math.max(a.vapour, a.glass) ** DOMES.ease * a.opacity : 1);');
  });

  for (const [name, walk] of [['Places to Now', frames(places, now)], ['Now to Places', frames(now, places)]] as const) {
    it(`${name}: the lifting jar's glass is drawn on every frame it is handed, and its share never steps`, () => {
      let handed = 0, before: number | null = null;
      for (const { share, staged } of walk.slice(1, -1)) {
        const jar = staged.objects.find((one) => one.id === DOME);
        if (!jar) { before = null; continue; }
        handed += 1;
        const by = shareOf(jar);
        expect(by, `share ${share}`).toBeGreaterThan(0);
        if (before !== null) expect(Math.abs(by - before), `share ${share}`).toBeLessThan(0.1);
        before = by;
      }
      expect(handed).toBeGreaterThan((walk.length - 2) * 0.9);
    });

    it(`${name}: for every other jar the glass beat is never ahead of the vapour beat, so its share is the vapour beat as before`, () => {
      let read = 0;
      for (const { share, staged } of walk) {
        for (const jar of staged.objects) {
          if (!isJar(jar.id) || jar.id === DOME) continue;
          const a = arrivalOf(jar);
          if (!a) continue;
          read += 1;
          expect(a.glass, `${jar.id} share ${share}`).toBeLessThanOrEqual(a.vapour + 1e-12);
        }
      }
      expect(read).toBeGreaterThan(0);
    });
  }
});
