// THE KEPT THING AND ITS JAR, ROW BY ROW (LAB; the lead's D1662, D1693, D1711 and D1713; src/motion/kept.ts and LAND's lines in src/motion/stageMove.ts):
// Now's sculpture kept on the jar's side of the half between Now and Places, read in the staging on every frame of the move, both ways, on three sizes under
// rain, fog and thunderstorm, on two pages: the five saved places of tests/motion-chosen.test.ts and ONE saved place (D1713 item 6: the one-place page is in the law).
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { SceneValues, Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { boltUnder } from '../src/world/land/dome-inside';

const config = loadConfig();
const FRAMES_PER_BAR = 60 * config.motion.liveBeatSeconds * 4, START_BARS = 3.37;
const FIVE = ['boise-id', 'denver-co', 'seattle-wa', 'miami-fl', 'chicago-il'];
/** The most a frame may change the opacity or the glass share of either name (the lead's D1693 a). */
const MOST_CHANGE = 0.1;
/** The most the thing may pass its rest seat's height by, in metres (D1693 b). */
const MOST_RISE_STEP = 0.033;
const MOST_OVER_SEAT_M = 0.05;
/** The most the thing may go in one frame on the five-place page, in metres (D1711). The one-place page's is the lead's to set (D1713 item 6): not read here. */
const MOST_STEP_M: Readonly<Record<Layout, number>> = { desktop: 0.0092, ipad: 0.0092, iphone: 0.0103 };
/** tests/motion-chosen.test.ts line 157's bound on the jar's lift: this many times its even pace over the whole move. */
const FASTEST = 4.2;
let saved = FIVE;
let kindNow = 'rain';
const values: SceneValues = { get: ((key: string) => (key.startsWith('place[') ? { raw: key.endsWith('.now.icon') ? 'rain' : kindNow } : undefined)) as unknown as SceneValues['get'], count: (of) => (of === 'place' ? saved.length : 0), ids: (of) => (of === 'place' ? saved : []) };
const address = (path: string): Address => parseAddress(path + '&mode=capture', config);
const real = (state: motion.Shown): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({ address: state.address, format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: START_BARS, worldMs: 0, place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 }, values, config });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const wide = (one: motion.MovedObject): number => one.box[0] * one.at.scale[0], high = (one: motion.MovedObject): number => one.box[1] * one.at.scale[1];
const opacity = (one: motion.MovedObject | undefined): number => (one ? (one.arrival ? one.arrival.opacity : 1) : 0);

describe('the kept thing and its jar, on every frame of the move between Now and Places', () => {
  for (const page of ['five', 'one'] as const) for (const layout of ['iphone', 'ipad', 'desktop'] as Layout[]) for (const kind of ['rain', 'fog', 'thunderstorm']) for (const there of [true, false]) {
    it(`${page} ${layout} ${kind} ${there ? 'Now to Places' : 'Places to Now'}`, () => {
      kindNow = kind; saved = page === 'five' ? FIVE : ['denver-co'];
      const chosen = page === 'one' ? 'denver-co' : layout === 'iphone' ? 'boise-id' : 'seattle-wa', JAR = 'places.dome.' + saved.indexOf(chosen), BODY = JAR + '.weather', SCULPTURE = 'now.sculpture';
      const places: motion.Shown = { address: address(`/places?place=${chosen}&kind=${kind}`), layout }, now: motion.Shown = { address: address(`/now?place=${chosen}&kind=${kind}`), layout };
      const [from, to] = there ? [now, places] : [places, now];
      const mover = motion.moverOfMove(from, to, START_BARS), bars = motion.barsOfBeats(mover.legs[0].move.lengthBeats), count = Math.round(bars * FRAMES_PER_BAR);
      const rest = real(places).objects.find((each) => each.id === JAR)!, seat = real(places).objects.find((each) => each.id === BODY)!, start = real(now).objects.find((each) => each.id === SCULPTURE)!;
      const top = Math.max(seat.at.position[1], start.at.position[1]);
      let before: { sculpture: number; body: number; glass: number; at: readonly number[] | null; jar: number | null } | null = null;
      let beforeRise: number | null = null;
      for (let i = 0; i <= count; i++) {
        const all = motion.moverStaged(mover, START_BARS + (i / count) * bars, real).objects as motion.MovedObject[], f = `frame ${i}`;
        const glass = all.find((each) => each.id === JAR), sculpture = all.find((each) => each.id === SCULPTURE), body = all.find((each) => each.id === BODY), kept = all.find((each) => each.arrival?.kept === true);
        const thing = sculpture ?? body;
        // Handed on every frame, and where both names are there they stand in one place.
        expect(thing, f).toBeDefined();
        if (sculpture && body) expect(body.at.position, f).toEqual(sculpture.at.position);
        // It never passes its rest seat's height (D1693 b, D1713 item 1: no raise).
        expect(thing!.at.position[1], f).toBeLessThanOrEqual(top + MOST_OVER_SEAT_M);
        // The jar comes empty: nothing of its own under a lifted glass, or with no glass (D1713 item 2). The fall's box may stay in the list at the number 1, where it draws nothing.
        const lifted = !glass || glass.at.position[1] - rest.at.position[1] > 1e-9;
        // The lead's D1758 governs for the jar's body of vapour: its `.cloud` is in the list from where its own number `rise` is over 0, under a glass still coming down.
        if (lifted) expect(all.filter((each) => each.id.startsWith(JAR + '.') && !(each.id === JAR + '.fall' && each.values.kept === 1) && !(each.id === JAR + '.cloud' && (each.values.rise as number) > 0)).map((each) => each.id), f).toEqual([]);
        // That number steps by at most 0.033 a frame (D1758 item 2), and is on the cloud on every frame a thing is kept and the cloud is in the list.
        const cloud = all.find((each) => each.id === JAR + '.cloud'), rise = cloud && typeof cloud.values.rise === 'number' ? cloud.values.rise : null;
        if (kept && cloud) expect(rise, f).not.toBeNull();
        if (rise !== null && beforeRise !== null) expect(Math.abs(rise - beforeRise), f).toBeLessThanOrEqual(MOST_RISE_STEP);
        beforeRise = rise;
        // While the thing is whole the storm's bolt is none (the fall's box is in the list at the number 1 then, and no cloud of the jar's is).
        const fall = all.find((each) => each.id === JAR + '.fall');
        if (kept && fall && fall.values.kept === 1) expect(boltUnder(fall, all), f).toBe(0);
        if (kept && glass && opacity(glass) > 0) {
          // No seen wall and no foot rim across the kept thing (D1662 b, term 1).
          const d = Math.hypot(kept.at.position[0] - glass.at.position[0], kept.at.position[2] - glass.at.position[2]);
          expect(d + wide(kept) / 2, f).toBeLessThanOrEqual(wide(glass) / 2 + 1e-9);
        }
        // The jar's own body is never ahead of its glass (D1605 a).
        if (glass && body) expect(opacity(glass) - (body.arrival ? body.arrival.glass : 1), f).toBeGreaterThanOrEqual(-1e-9);
        // What the jar's own things are staged by is one number, the kept share, and the jar's own body is there at 1 less it. LAB (the vapour seat's ask of Dec 14, 2026, 10:33 AM MT):
        // the jar's body of vapour alone bears the kept thing's own number, how much of that thing is there, which falls with that body's rise from before the glass is down.
        if (kept && body) for (const own of all.filter((each) => each.id.startsWith(JAR + '.') && each !== body)) expect(own.values.kept as number, `${f} ${own.id}`).toBeCloseTo(own.id === JAR + '.cloud' ? opacity(kept) : 1 - opacity(body), 9);
        const here = { sculpture: opacity(sculpture), body: opacity(body), glass: body ? (body.arrival ? body.arrival.glass : 1) : 0, at: thing!.at.position, jar: glass ? glass.at.position[1] : null };
        if (before) {
          // Neither name steps: not its opacity, not the body's glass share (D1693 a).
          expect(Math.abs(here.sculpture - before.sculpture), f).toBeLessThanOrEqual(MOST_CHANGE);
          expect(Math.abs(here.body - before.body), f).toBeLessThanOrEqual(MOST_CHANGE);
          expect(Math.abs(here.glass - before.glass), f).toBeLessThanOrEqual(MOST_CHANGE);
          // The thing's step in the world, on the five-place page (D1711).
          if (page === 'five') expect(Math.hypot(...here.at.map((n, k) => n - before!.at![k])), f).toBeLessThanOrEqual(MOST_STEP_M[layout]);
          // The jar's lift, inside line 157's bound (D1693 c).
          if (here.jar !== null && before.jar !== null) expect(Math.abs(here.jar - before.jar), f).toBeLessThanOrEqual((high(rest) * motion.motionSettings.LIFT_HEIGHT_SHARE * FASTEST) / count);
        }
        before = here;
      }
      // The move ends at the rest it goes to (D1662 b, term 3).
      expect(motion.moverStaged(mover, START_BARS + bars, real).objects).toEqual(real(to).objects);
    });
  }
});
