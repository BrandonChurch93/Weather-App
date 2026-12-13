// The codes this folder made after the first fifteen (the lead's order of Dec 7, 2026, 8:08 PM MT, 4): each code's one motion at the small size (kit/spec/MOTION.md 4.5) and its count of draws.
import { describe, expect, it } from 'vitest';
import { drawsOf, piecesOf, type Moment } from '../src/world/small';
import { MOTION } from '../src/world/shared/motion';
import { AURORA, BALL_MOONS, BLIZZARD, COLD, DUST, FOG, FULL_MOON, GLYPH, HAZE, HOT, HURRICANE, TROPICAL, ICICLES, ON_SIGHT, REDUCED, RING_JOIN, SMOKE, SUN_BEHIND, TORNADO, UNDER, WIND_CLOUD } from '../src/world/small/settings';
import { triangleCount } from '../src/world/family/geometry';
import { MOON as BALL_MOON } from '../src/world/family/settings';
import { moonGleam } from '../src/world/family/motion';
import { bandAcross, ribbonPasses } from '../src/world/small/motion';

const SPAN = 0.02, PX = 25.5, BEATS = MOTION.loopBars * MOTION.beatsPerBar;
const moment = (loop: number, reduced = false): Moment => ({ loop, px: PX, windMph: null, reduced });
const piece = (code: string, key: string, where: 'box' | 'ring' = 'box') => piecesOf(code, SPAN, 'small', PX, where)!.find((one) => one.key === key)!;

describe('the small things: the later codes', () => {
  it('I32 Cold is ONE draw and its one motion is the crystal\'s turn (MOTION 4.5): a sixth of a turn a loop, so the loop closes; still with the reduced-motion word; the liquid stands', () => {
    expect(drawsOf(piecesOf('I32', SPAN, 'small', PX)!)).toBe(1);
    const crystal = piece('I32', 'crystal'), liquid = piece('I32', 'liquid');
    expect([crystal.pose(moment(0))!.turn, crystal.pose(moment(0.5))!.turn, crystal.pose(moment(1))!.turn]).toEqual([0, expect.closeTo(Math.PI / 6, 9), expect.closeTo((2 * Math.PI) / GLYPH.crystal.arms, 9)]);
    expect(crystal.pose(moment(0.5, true))!.turn).toBe(0);
    expect([crystal.pose(moment(0.3))!.x, crystal.pose(moment(0.3))!.y]).toEqual([...COLD.crystal.at]);
    for (const loop of [0.1, 0.37, 0.9]) expect(liquid.lanes!(moment(loop))).toEqual(liquid.lanes!(moment(0)));
  });
  it('I24 Freezing rain: five icicles that never move, point down, and ONE bead that runs down them in turn, one icicle a beat (MOTION 4.5), one per 2 beats with the reduced-motion word; the loop closes', () => {
    const under = piece('I24', 'under'), lanes = (loop: number, reduced = false) => under.lanes!(moment(loop, reduced)), count = ICICLES.at.length;
    expect([count, lanes(0).length]).toEqual([5, 6]);
    const frames = BEATS * 60, on: number[] = [];
    for (let k = 0; k < frames; k++) {
      const all = lanes(k / frames), bead = all[count];
      expect(all.slice(0, count)).toEqual(lanes(0).slice(0, count));
      if (!bead) continue;
      // The bead stands on its beat's icicle, between that icicle's head and its tip, and nearer the tip the later in the beat.
      const n = Math.floor(k / 60) % count, [x, head, tall] = ICICLES.at[n];
      expect([bead.x, bead.y <= head, bead.y >= head - tall], `frame ${k}`).toEqual([x, true, true]);
      on.push(n);
    }
    for (const pose of lanes(0).slice(0, count)) expect(pose!.turn).toBeCloseTo(Math.PI, 9);
    // Every icicle has the bead in its beats of the loop, and the bead is whole in the middle of a beat.
    expect([...new Set(on)].sort()).toEqual([0, 1, 2, 3, 4]);
    expect(lanes(0.5 / BEATS)[count]!.size).toBe(1);
    // With the reduced-motion word: one beat with the bead, the next without.
    expect([lanes(0.5 / BEATS, true)[count] !== null, lanes(1.5 / BEATS, true)[count]]).toEqual([true, null]);
    // On the ring the cloud and its icicles are ONE draw; on the list two.
    expect([drawsOf(piecesOf('I24', SPAN, 'small', PX, 'ring')!), drawsOf(piecesOf('I24', SPAN, 'small', PX)!)]).toEqual([1, 2]);
  });
  it('I21 Blizzard: the cloud and ONE mesh of three ribbons and three flakes that never move; a light runs along each ribbon, 8 passes a loop (MOTION 4.5), the reduced-motion word\'s passes with that word; the loop closes', () => {
    const ribbons = piece('I21', 'ribbons'), round = (lights: readonly { at: readonly number[]; amount: number }[]) => lights.map((light) => [...light.at, light.amount].map((v) => Math.round(v * 1e9) / 1e9));
    const lights = (loop: number, reduced = false) => round(ribbons.lights!(moment(loop, reduced)));
    expect(lights(0.3).length).toBe(BLIZZARD.ribbons.length);
    // A pass is an eighth of the loop: the lights stand where they stood a pass before, and not where they stood half a pass before; so the loop closes too.
    for (const loop of [0, 0.21, 0.5]) expect(lights(loop + 1 / BLIZZARD.passes)).toEqual(lights(loop));
    expect(lights(0.21 + 0.5 / BLIZZARD.passes)).not.toEqual(lights(0.21));
    expect(lights(1)).toEqual(lights(0));
    expect(lights(0.21 + 1 / REDUCED.ribbonPasses, true)).toEqual(lights(0.21, true));
    expect(lights(0.21 + 1 / BLIZZARD.passes, true)).not.toEqual(lights(0.21, true));
    // The ribbons and the flakes rest: the piece stands in one place at every share of the loop.
    for (const loop of [0.1, 0.37, 0.9]) expect(ribbons.pose(moment(loop))).toEqual(ribbons.pose(moment(0)));
    // On the ring the cloud and what is under it are ONE draw; on the list two.
    expect([drawsOf(piecesOf('I21', SPAN, 'small', PX, 'ring')!), drawsOf(piecesOf('I21', SPAN, 'small', PX)!)]).toEqual([1, 2]);
  });
  it('I28 Haze is ONE draw on the list and on the ring: the sun stands still and the two bars before it slide, each opposite to the other, once a loop (MOTION 4.5); half as far with the reduced-motion word; the loop closes', () => {
    for (const where of ['box', 'ring'] as const) expect(drawsOf(piecesOf('I28', SPAN, 'small', PX, where)!), where).toBe(1);
    const sun = piece('I28', 'sun'), bars = piece('I28', 'bars'), slide = (loop: number, reduced = false) => bars.lanes!(moment(loop, reduced)).map((pose, n) => pose!.x - HAZE.bars[n].x);
    for (const loop of [0.1, 0.25, 0.9]) expect(sun.pose(moment(loop))).toEqual({ x: HAZE.sunAt[0], y: HAZE.sunAt[1], z: 0, turn: 0, size: 1 });
    // At a quarter of the loop each bar is at its farthest, the fog's own reach (MOTION 4.4 `bars`), one right and one left; at the loop's ends they are at rest.
    expect(slide(0.25).map((v) => Math.round(v * 1e9) / 1e9)).toEqual([FOG.slide, -FOG.slide]);
    for (const loop of [0, 0.5, 1]) for (const v of slide(loop)) expect(v).toBeCloseTo(0, 9);
    expect(slide(0.25, true)[0]).toBeCloseTo(FOG.slide * REDUCED.barsShare, 9);
    // The bars stand before the sun's ball, and only their x moves.
    for (const pose of bars.lanes!(moment(0.3))) expect([pose!.z, pose!.turn, pose!.size]).toEqual([HAZE.before, 0, 1]);
  });
  const rounded = (lights: readonly { at: readonly number[]; amount: number }[]) => lights.map((light) => [...light.at, light.amount].map((v) => Math.round(v * 1e9) / 1e9));
  it('I30 Dust is ONE draw of ONE mesh that never moves; a light runs along each of its four ribbons, the wind\'s passes a loop (MOTION 4.5), the reduced-motion word\'s passes with that word; two embers stand; the loop closes', () => {
    for (const where of ['box', 'ring'] as const) expect(drawsOf(piecesOf('I30', SPAN, 'small', PX, where)!), where).toBe(1);
    const ribbons = piece('I30', 'ribbons'), lights = (loop: number, reduced = false) => rounded(ribbons.lights!(moment(loop, reduced))), passes = ribbonPasses(null), count = DUST.ribbons.length + 1;
    expect([lights(0.3).length, triangleCount(ribbons.mesh()) <= 1200]).toEqual([count + DUST.embers.length, true]);
    for (const loop of [0, 0.21, 0.5]) expect(lights(loop + 1 / passes)).toEqual(lights(loop));
    expect(lights(0.21 + 0.5 / passes).slice(0, count)).not.toEqual(lights(0.21).slice(0, count));
    expect(lights(1)).toEqual(lights(0));
    expect(lights(0.21 + 1 / REDUCED.ribbonPasses, true)).toEqual(lights(0.21, true));
    // The embers stand: the same at every share of the loop.
    expect(lights(0.6).slice(count)).toEqual(lights(0.1).slice(count));
    for (const loop of [0.1, 0.37, 0.9]) expect(ribbons.pose(moment(loop))).toEqual(ribbons.pose(moment(0)));
  });
  it('I36 Northern lights is ONE draw of ONE mesh that never moves: the curtain\'s panels in one green glass; a light slides up each, in the curtain\'s own green (MOTION 4.5, small: light slides along the curtain), one pass a loop with or without the reduced-motion word; the loop closes', () => {
    for (const where of ['box', 'ring'] as const) expect(drawsOf(piecesOf('I36', SPAN, 'small', PX, where)!), where).toBe(1);
    const curtain = piece('I36', 'curtain'), lights = (loop: number, reduced = false) => rounded(curtain.lights!(moment(loop, reduced))), mesh = curtain.mesh();
    // The mesh: a panel of `sides` faces round, four steps from foot to top and a point at each end; it reaches from the lowest foot to the curtain's top, and is wider at its foot than at its top.
    expect(triangleCount(mesh)).toBe(AURORA.panels.length * AURORA.sides * 10);
    const ys = Array.from(mesh.positions).filter((_, n) => n % 3 === 1), wide = (low: boolean) => { const xs = Array.from(mesh.positions).filter((_, n) => n % 3 === 0 && (mesh.positions[n + 1] < 0) === low); return Math.max(...xs) - Math.min(...xs); };
    expect([Math.max(...ys) / SPAN, Math.min(...ys) / SPAN]).toEqual([expect.closeTo(AURORA.top + AURORA.end, 6), expect.closeTo(Math.min(...AURORA.panels.map((p) => p[3])) - AURORA.end, 6)]);
    expect(wide(true)).toBeGreaterThan(wide(false));
    // The glass takes green least; the lights are in the curtain's own colour (held to the hour: tests/small-glyphs.test.ts, GLYPH.hourHeld).
    const takes = curtain.dress.absorbPerM!;
    expect(takes[1] < takes[0] && takes[1] < takes[2]).toBe(true);
    expect(curtain.dress.inner).toEqual({ own: AURORA.own });
    // A light to a panel; it slides, and comes round once a pass; the curtain itself stands.
    expect([lights(0.3).length, AURORA.passes, REDUCED.ribbonPasses]).toEqual([AURORA.panels.length, 1, 1]);
    expect(lights(0.21 + 0.5 / AURORA.passes)).not.toEqual(lights(0.21));
    for (const loop of [0, 0.21, 0.5]) expect(lights(loop + 1 / AURORA.passes)).toEqual(lights(loop));
    expect(lights(0.21 + 1 / REDUCED.ribbonPasses, true)).toEqual(lights(0.21, true));
    for (const loop of [0.1, 0.37, 0.9]) expect(curtain.pose(moment(loop))).toEqual(curtain.pose(moment(0)));
  });
  it('I33 Tornado: the cloudy hour\'s cloud, and under and behind it the funnel and its rings as ONE mesh that never moves; a light crosses each ring in turn, `turns` a loop (MOTION 4.5, small: funnel turns), the reduced-motion word\'s passes with that word; ONE draw on the ring, the list\'s 2 said; the loop closes', () => {
    const T = TORNADO;
    for (const where of ['box', 'ring'] as const) {
      const made = piecesOf('I33', SPAN, 'small', PX, where)!, [cloud, funnel] = made;
      expect([made.map((one) => one.key), drawsOf(made)], where).toEqual([['cloud', 'bars'], where === 'ring' ? 1 : 2]);
      // The funnel: `sides` faces round along its middle line with a point at each end, and each ring a bar of `ringSides` faces; with the cloud within the table's 1,200 triangles.
      expect(triangleCount(funnel.mesh())).toBe(T.sides * 2 * T.funnel.length + T.rings.length * T.ringSides * 4);
      expect(made.reduce((sum, one) => sum + triangleCount(one.mesh()), 0)).toBeLessThanOrEqual(1200);
      // It hangs behind the cloud and never moves.
      expect(funnel.pose(moment(0))).toMatchObject({ x: 0, y: T.low, z: T.behind });
      expect(funnel.pose(moment(0))!.z).toBeLessThan(cloud.pose(moment(0))!.z);
      for (const loop of [0.1, 0.37, 0.9]) expect(funnel.pose(moment(loop))).toEqual(funnel.pose(moment(0)));
      // A light to a ring; it crosses, and comes round once a turn.
      const lights = (loop: number, reduced = false) => rounded(funnel.lights!(moment(loop, reduced)));
      expect(lights(0.3).length, where).toBe(T.rings.length);
      expect(lights(0.21 + 0.5 / T.turns)).not.toEqual(lights(0.21));
      for (const loop of [0, 0.21, 0.5]) expect(lights(loop + 1 / T.turns)).toEqual(lights(loop));
      expect(lights(0.21 + 1 / REDUCED.ribbonPasses, true)).toEqual(lights(0.21, true));
    }
    // The funnel narrows to its tail, and its rings with it, from the top down.
    expect(T.wide[0]).toBeGreaterThan(T.wide[1]);
    for (const [n, ring] of T.rings.entries()) if (n) expect([ring[1] < T.rings[n - 1][1], ring[2] < T.rings[n - 1][2]], `ring ${n}`).toEqual([true, true]);
  });
  it('I29 Smoke is ONE draw on the list and on the ring: the sun stands still, the three strands stand before it and never move, and a light climbs each, 2 climbs a loop (MOTION 4.4 `strands`), 1 with the reduced-motion word; the loop closes', () => {
    for (const where of ['box', 'ring'] as const) expect(drawsOf(piecesOf('I29', SPAN, 'small', PX, where)!), where).toBe(1);
    const sun = piece('I29', 'sun'), strands = piece('I29', 'strands'), lights = (loop: number, reduced = false) => rounded(strands.lights!(moment(loop, reduced)));
    expect([lights(0.3).length, SMOKE.climbs, REDUCED.ribbonPasses]).toEqual([SMOKE.strands.length, 2, 1]);
    // SMALL, Dec 12, 2026 (the lead's form B at row size): the sun keeps its whole amber and none of the pale mass; the strands wear a share of each, so the sun is seen through them.
    expect([sun.join?.look, strands.join?.look, SMOKE.look[0] < 1, SMOKE.look[1] > 0]).toEqual([[0, 1], SMOKE.look, true, true]);
    for (const loop of [0.1, 0.37, 0.9]) {
      expect(sun.pose(moment(loop))).toEqual({ x: SMOKE.sunAt[0], y: SMOKE.sunAt[1], z: 0, turn: 0, size: 1 });
      expect(strands.pose(moment(loop))).toEqual({ x: 0, y: 0, z: SMOKE.before, turn: 0, size: 1 });
      expect(lights(loop + 1 / SMOKE.climbs)).toEqual(lights(loop));
      expect(lights(loop + 0.5 / SMOKE.climbs)).not.toEqual(lights(loop));
      expect(lights(loop + 0.5, true)).not.toEqual(lights(loop, true));
    }
    expect([lights(1), lights(1, true)]).toEqual([lights(0), lights(0, true)]);
  });
  it('I34 Hurricane is ONE draw of ONE mesh of two arms that turns as one piece, counter-clockwise, half a turn a loop (MOTION 4.4 `spiral`): its second arm is its first turned half round, so the loop closes; still with the reduced-motion word', () => {
    for (const where of ['box', 'ring'] as const) expect(drawsOf(piecesOf('I34', SPAN, 'small', PX, where)!), where).toBe(1);
    const spiral = piece('I34', 'spiral'), turn = (loop: number, reduced = false) => spiral.pose(moment(loop, reduced))!.turn;
    expect([turn(0), turn(0.25), turn(1), turn(0.4, true)]).toEqual([0, expect.closeTo(Math.PI / 4, 9), expect.closeTo(Math.PI, 9), 0]);
    expect([spiral.pose(moment(0.3))!.x, spiral.pose(moment(0.3))!.y]).toEqual([...HURRICANE.at]);
    // The second arm is the first turned half round about the body's own middle: every point of the mesh has its opposite in the other half.
    const mesh = spiral.mesh(), spots = mesh.positions, half = spots.length / 2;
    expect(triangleCount(mesh) <= 1200).toBe(true);
    for (let k = 0; k < half; k += 3) expect([spots[half + k] + spots[k], spots[half + k + 1] + spots[k + 1], spots[half + k + 2] - spots[k + 2]].map((v) => Math.abs(v) < 1e-9), `point ${k / 3}`).toEqual([true, true, true]);
  });
  it('I26 Wind and cloud: the blizzard\'s making with its own row: the cloud and ONE mesh of two ribbons, no flake; a light runs along each ribbon, its passes the wind\'s as the windy hour\'s (MOTION 4.5), the reduced-motion word\'s with that word; ONE draw on the ring, two in the list', () => {
    const ribbons = piece('I26', 'ribbons'), windy = piece('I25', 'ribbons'), round = (lights: readonly { at: readonly number[]; amount: number }[]) => lights.map((light) => [...light.at, light.amount].map((v) => Math.round(v * 1e9) / 1e9));
    const lights = (loop: number, reduced = false) => round(ribbons.lights!(moment(loop, reduced)));
    expect([WIND_CLOUD.ribbons.length, WIND_CLOUD.flakes.length, WIND_CLOUD.passes, lights(0.3).length]).toEqual([2, 0, 0, 2]);
    // The passes are the wind's: the lights close at the same share of the loop as the windy hour's do, and the loop closes.
    let passes = 64; while (passes > 1 && JSON.stringify(round(windy.lights!(moment(0.21 + 1 / passes)))) !== JSON.stringify(round(windy.lights!(moment(0.21))))) passes -= 1;
    expect(passes).toBeGreaterThan(1);
    expect(lights(0.21 + 1 / passes)).toEqual(lights(0.21));
    expect(lights(0.21 + 0.5 / passes)).not.toEqual(lights(0.21));
    expect(lights(1)).toEqual(lights(0));
    expect(lights(0.21 + 1 / REDUCED.ribbonPasses, true)).toEqual(lights(0.21, true));
    for (const loop of [0.1, 0.37, 0.9]) expect(ribbons.pose(moment(loop))).toEqual(ribbons.pose(moment(0)));
    // The upper ribbon curls up and the lower down, both at the right, under a cloud that stands up and to the left.
    expect(WIND_CLOUD.ribbons.map((r) => [r.up, r.end[0] > r.tail[0]])).toEqual([[true, true], [false, true]]);
    expect(WIND_CLOUD.x < 0 && WIND_CLOUD.up > 0 && WIND_CLOUD.low < 0).toBe(true);
    expect(triangleCount(ribbons.mesh()) <= 1200).toBe(true);
    expect([drawsOf(piecesOf('I26', SPAN, 'small', PX, 'ring')!), drawsOf(piecesOf('I26', SPAN, 'small', PX)!)]).toEqual([1, 2]);
    // On the ring the ribbons' own pale mass in the joined draw is the row's, smaller than the table's (so it stands under the cloud and not in it); the blizzard's is its own row's the same way.
    const lastMass = (code: string): number => { const lobes = piecesOf(code, SPAN, 'small', PX, 'ring')![0].join!.dress.milk!.lobes; return lobes[lobes.length - 1][3] / SPAN; };
    expect([lastMass('I26'), lastMass('I21')]).toEqual([expect.closeTo(WIND_CLOUD.mass, 9), expect.closeTo(BLIZZARD.mass, 9)]);
    expect([WIND_CLOUD.mass < RING_JOIN.mass.ribbons, BLIZZARD.mass < RING_JOIN.mass.ribbons]).toEqual([true, true]);
  });
  it('I37 Half moon and I38 Gibbous: rows of BALL_MOONS: TWO draws, the clear ball in the family\'s own dress and before it the family\'s pearl for the code, turned to the eye, with the moon\'s own light; they stand still and the gleam crosses once a loop (MOTION 4.5), kept with the reduced-motion word', () => {
    for (const code of ['I37', 'I38'] as const) {
      const M = BALL_MOONS[code];
      for (const where of ['box', 'ring'] as const) {
        const made = piecesOf(code, SPAN, 'small', PX, where)!;
        expect(made.map((one) => [one.key, one.join === undefined, one.faced === true]), `${code} ${where}`).toEqual([['moon-wall', true, false], ['moon-pearl', true, true]]);
        expect(drawsOf(made)).toBe(2);
        const [wall, pearl] = made;
        for (const loop of [0.1, 0.37, 0.9]) { expect(wall.pose(moment(loop))).toEqual({ x: M.at[0], y: M.at[1], z: 0, turn: 0, size: 1 }); expect(pearl.pose(moment(loop))).toEqual({ x: M.at[0], y: M.at[1], z: M.before, turn: 0, size: 1 }); }
        // The wall is the cut's ball; the pearl is a part of a ball inside it: no wider than 0.845 of the wall (the full moon's share) and, being a part, narrower across than it is tall.
        const box = (mesh: { positions: ArrayLike<number> }) => { const b = [Infinity, -Infinity, Infinity, -Infinity]; for (let k = 0; k < mesh.positions.length; k += 3) { b[0] = Math.min(b[0], mesh.positions[k]); b[1] = Math.max(b[1], mesh.positions[k]); b[2] = Math.min(b[2], mesh.positions[k + 1]); b[3] = Math.max(b[3], mesh.positions[k + 1]); } return b; };
        const w = box(wall.mesh()), p = box(pearl.mesh());
        expect((w[1] - w[0]) / 2 / SPAN).toBeCloseTo(M.wall, 3);
        expect((p[3] - p[2]) / (w[3] - w[2])).toBeCloseTo(0.845, 2);
        expect(p[1] - p[0]).toBeLessThan(p[3] - p[2]);
        // The wall holds no light; the pearl's lights are its own colour, and the gleam moves with the loop and closes with it; kept, not still, with the reduced-motion word.
        expect(wall.lights).toBeUndefined();
        const lights = (loop: number, reduced = false) => JSON.stringify(pearl.lights!({ ...moment(loop, reduced), sunDeg: -30 }));
        expect(pearl.dress.inner?.own).toBeDefined();
        expect(lights(0.3)).not.toBe(lights(0.5));
        expect(lights(1)).toBe(lights(0));
        expect(lights(0.3, true)).not.toBe(lights(0.5, true));
        expect(triangleCount(wall.mesh()) + triangleCount(pearl.mesh()), `${code} ${where} triangles`).toBeLessThanOrEqual(1200);
      }
      expect((ON_SIGHT as readonly string[]).includes(code) && 'two' in M).toBe(true);
    }
    // The half is narrower than the gibbous, the gibbous than the full moon's pearl (each at its own size).
    const across = (code: string) => { const mesh = piecesOf(code, SPAN, 'small', PX)!.find((one) => one.key === 'moon-pearl')!.mesh(); let lo = Infinity, hi = -Infinity, top = -Infinity, foot = Infinity; for (let k = 0; k < mesh.positions.length; k += 3) { lo = Math.min(lo, mesh.positions[k]); hi = Math.max(hi, mesh.positions[k]); top = Math.max(top, mesh.positions[k + 1]); foot = Math.min(foot, mesh.positions[k + 1]); } return (hi - lo) / (top - foot); };
    expect(across('I37')).toBeLessThan(across('I38'));
    expect(across('I38')).toBeLessThan(across('I39'));
  });
  it('I35 Tropical storm is the hurricane\'s wheel with its own measures (MOTION 4.5, "the same wheel, lighter"): ONE draw of ONE mesh of two arms round a clear eye wider than the hurricane\'s, half a turn a loop, still with the reduced-motion word', () => {
    for (const where of ['box', 'ring'] as const) expect(drawsOf(piecesOf('I35', SPAN, 'small', PX, where)!), where).toBe(1);
    const spiral = piece('I35', 'spiral'), turn = (loop: number, reduced = false) => spiral.pose(moment(loop, reduced))!.turn;
    expect([turn(0), turn(0.25), turn(1), turn(0.4, true)]).toEqual([0, expect.closeTo(Math.PI / 4, 9), expect.closeTo(Math.PI, 9), 0]);
    expect([spiral.pose(moment(0.3))!.x, spiral.pose(moment(0.3))!.y]).toEqual([...TROPICAL.at]);
    const mesh = spiral.mesh(), spots = mesh.positions, half = spots.length / 2;
    expect(triangleCount(mesh) <= 1200).toBe(true);
    for (let k = 0; k < half; k += 3) expect([spots[half + k] + spots[k], spots[half + k + 1] + spots[k + 1], spots[half + k + 2] - spots[k + 2]].map((v) => Math.abs(v) < 1e-9), `point ${k / 3}`).toEqual([true, true, true]);
    // The eye stays clear: no point of the body stands nearer its middle than the eye's radius (less the tube's own flattening, none in the plane), and the eye is wider than the hurricane's.
    let nearest = Infinity; for (let k = 0; k < spots.length; k += 3) nearest = Math.min(nearest, Math.hypot(spots[k], spots[k + 1]) / SPAN);
    expect(nearest).toBeGreaterThan(TROPICAL.eye - 1e-6);
    expect(TROPICAL.eye).toBeGreaterThan(HURRICANE.eye);
    // "Lighter": its frost is thinner and no brighter than the hurricane's, by its own row, and its body's line is its row's; the hurricane keeps the frost's cover and the clear glass's lines.
    const worn = spiral.dress, storm = piece('I34', 'spiral').dress;
    expect([worn.milk!.bright, worn.milk!.cover, worn.blur, worn.rim, worn.rimThin]).toEqual([TROPICAL.bright, TROPICAL.cover, TROPICAL.glass.blur, TROPICAL.glass.rim, TROPICAL.glass.rimThin]);
    expect([storm.milk!.bright, storm.milk!.cover]).toEqual([HURRICANE.bright, HURRICANE.cover]);
    expect(worn.milk!.cover < storm.milk!.cover && worn.milk!.bright <= storm.milk!.bright && worn.rim! > storm.rim!).toBe(true);
  });
  it('I39 Full moon is ONE draw, a clear ball and before it the family\'s pearl with the moon\'s own light: it stands still and the gleam crosses it once a loop (MOTION 4.5), kept and half as bright with the reduced-motion word', () => {
    for (const where of ['box', 'ring'] as const) expect(drawsOf(piecesOf('I39', SPAN, 'small', PX, where)!), where).toBe(1);
    const pearl = piece('I39', 'moon-pearl'), lights = (loop: number, reduced = false) => pearl.lights!(moment(loop, reduced));
    for (const loop of [0.1, 0.37, 0.9]) expect(pearl.pose(moment(loop))).toEqual({ x: FULL_MOON.at[0], y: FULL_MOON.at[1], z: FULL_MOON.before, turn: 0, size: 1 });
    // The wall (the cut's clear rim round the pearl): a ball behind the pearl, about the same middle, wider than the pearl by the cut's share, and the pearl stands before the ball's front face.
    const wall = piece('I39', 'moon-wall'), wide = (mesh: { positions: ArrayLike<number> }) => { let most = 0; for (let k = 0; k < mesh.positions.length; k += 3) most = Math.max(most, Math.hypot(mesh.positions[k], mesh.positions[k + 1])); return most; };
    expect(wall.pose(moment(0.37))).toEqual({ x: FULL_MOON.at[0], y: FULL_MOON.at[1], z: 0, turn: 0, size: 1 });
    expect(wide(wall.mesh()) / SPAN).toBeCloseTo(FULL_MOON.wall, 6);
    expect(wide(pearl.mesh()) / wide(wall.mesh())).toBeCloseTo(0.845, 2); // the cut's share, MEASURED on it at 512 px
    expect(FULL_MOON.before > 0 && (ON_SIGHT as readonly string[]).includes('I39')).toBe(true);
    // Two lights: the pearl's standing light, the same at every share of the loop, and the gleam, which goes from left of the pearl to right of it as the loop goes.
    expect(lights(0.3).length).toBe(2);
    expect(lights(0.8)[0]).toEqual(lights(0.3)[0]);
    const across = [0.05, 0.3, 0.6, 0.95].map((loop) => lights(loop)[1].at[0]);
    expect([across[0] < across[1], across[1] < across[2], across[2] < across[3], across[0] < 0, across[3] > 0, moonGleam(0.3) > moonGleam(0.1)]).toEqual([true, true, true, true, true, true]);
    // The band is twice the family's wide (the lead's ruling of Dec 7, 2026, 11:36 PM MT: a soft band with no edge) and is WHOLLY OFF the body at the loop's two ends, so nothing jumps once a loop:
    // at the loop's first frame and its last the band's bell at the wall's nearer edge is under 1 of 255 of its own most, and so is the step from the last frame to the first at either edge.
    const edge = wide(wall.mesh()), bell = (x: number, at: number, radiusM: number): number => Math.exp(-(((x - at) / radiusM) ** 2)), first = lights(0)[1], last = lights(1 - 1 / (60 * BEATS))[1];
    expect(first.radiusM / (BALL_MOON.gleam.width * wide(pearl.mesh()))).toBeCloseTo(FULL_MOON.bandWide, 2);
    expect([bell(-edge, first.at[0], first.radiusM), bell(edge, last.at[0], last.radiusM)].map((b) => b < 1 / 255)).toEqual([true, true]);
    for (const x of [-edge, edge]) expect(Math.abs(bell(x, last.at[0], last.radiusM) - bell(x, first.at[0], first.radiusM)) < 1 / 255, `step at ${x}`).toBe(true);
    // The family's own carry (its `moonGleam`, 2.5 of ITS width past each side) would leave the wider band on the wall at the loop's start: the reason this folder carries it farther (motion.ts: bandAcross).
    const perWay = (lights(0.75)[1].at[0] - lights(0.25)[1].at[0]) / (bandAcross(0.75, FULL_MOON.bandOff) - bandAcross(0.25, FULL_MOON.bandOff));
    expect(bell(-edge, first.at[0] + (moonGleam(0) - bandAcross(0, FULL_MOON.bandOff)) * perWay, first.radiusM) > 1 / 255).toBe(true);
    expect(lights(0.3, true)[1].amount / lights(0.3)[1].amount).toBeCloseTo(BALL_MOON.gleam.reducedShare, 9);
    expect(lights(0.3, true)[1].at).toEqual(lights(0.3)[1].at);
    expect(triangleCount(pearl.mesh()) + triangleCount(wall.mesh()) <= 1200).toBe(true);
  });
  it('I14 Showers, I15 Showers at night and I16 Rain and rainbow: a row of the clouds with things under them, whose `first` is the sun of the sun and cloud hour (the moon of the moon and cloud hour; this folder\'s bow) behind its cloud, at rest; the three drops fall (MOTION 4.5, small: drops fall); 2 draws on the ring, the list\'s 3 said', () => {
    for (const code of ['I14', 'I15', 'I16'] as const) for (const where of ['box', 'ring'] as const) {
      const U = UNDER[code], [of, times, x, y, z] = U.first;
      const made = piecesOf(code, SPAN, 'small', PX, where)!, sun = made[0], own = piecesOf(of, SPAN * times, 'small', PX, where)![0], rest = own.pose(moment(0))!;
      expect(made.map((one) => one.key)).toEqual([own.key, 'cloud', 'under']);
      // The sun stands where its own code has it at its loop's start, smaller and set by the row, at every share of the loop; its lights stand with it.
      for (const loop of [0, 0.3, 0.8]) { expect(sun.pose(moment(loop))).toEqual({ ...rest, x: rest.x * times + x, y: rest.y * times + y, z: rest.z * times + z }); expect(sun.lights?.(moment(loop))).toEqual(own.lights?.(moment(0))); }
      // It stands as far behind this cloud as behind its own code's (the family's own places, read here), so the cloud covers it as it does there; the bow, which has no cloud of its own, by the row's depth alone.
      const ownCloud = piecesOf(of, SPAN * times, 'small', PX, where)![1];
      expect(sun.pose(moment(0))!.z - made[1].pose(moment(0))!.z).toBeCloseTo(ownCloud ? (rest.z - ownCloud.pose(moment(0))!.z) * times : z, 3);
      // The drops fall: four moments are not all alike, and once a period they stand as the cut has them (the row's places), as every row's things do.
      const under = made[2], lanes = (loop: number) => under.lanes!({ ...moment(loop), lane: loop });
      expect(new Set([0.05, 0.3, 0.55, 0.8].map((loop) => JSON.stringify(lanes(loop)))).size).toBeGreaterThan(1);
      expect(lanes(0)).toEqual(lanes(1).map((pose) => ({ ...pose!, y: expect.closeTo(pose!.y, 9) })));
      // The three drops are of the cut's three sizes, the middle one whole and the lowest.
      expect([lanes(0).map((pose) => pose!.size), Math.min(...U.at.map((p) => p[1]))]).toEqual([[1, U.at[1][2], U.at[2][2]], U.at[0][1]]);
      // The table's caps (METHOD part 15): a small thing 1,200 triangles; an hour sculpture 2 draws, the sun and the joined cloud and drops. The list's 3 draws are over the table's 1: the table of ICON_BOX_DRAWS says so (restated Dec 11, 2026; before: the flag STAND_IN_ICON_BOX_DRAWS true).
      expect(made.reduce((sum, one) => sum + triangleCount(one.mesh()), 0)).toBeLessThanOrEqual(1200);
      expect(drawsOf(made)).toBe(where === 'ring' ? 2 : 3);
      expect([sun.join, made[1].join !== undefined, under.join !== undefined]).toEqual([undefined, where === 'ring', where === 'ring']);
    }
  });
  it('I18 Thunderstorm with sun and I19 Thunderstorm at night: rows of SUN_BEHIND with a `bolt`: the cloud, and ONE draw of the thunder hour\'s own bolt with the sun (the moon) behind the cloud; the bolt\'s glow swells (MOTION 4.5, small) and nothing else moves; 2 draws on the list and on the ring', () => {
    for (const code of ['I18', 'I19'] as const) for (const where of ['box', 'ring'] as const) {
      const B = SUN_BEHIND[code], [of, times, x, y, z] = B.first;
      const made = piecesOf(code, SPAN, 'small', PX, where)!, own = piecesOf(of, SPAN * times, 'small', PX, where)![0], rest = own.pose(moment(0))!;
      expect(made.map((one) => one.key), code).toEqual(['cloud', own.key, 'bolt']);
      expect(drawsOf(made), `${code} ${where}`).toBe(2);
      const [cloud, first, bolt] = made;
      // The cloud stands alone and still: the cloudy hour's own mesh at the row's size and place, its lights the same at every share of the loop.
      const cloudy = piecesOf('I05', SPAN * B.cloud, 'small', PX, where)![0];
      expect(cloud.join).toBeUndefined();
      expect(cloud.mesh().positions).toEqual(cloudy.mesh().positions);
      expect(cloud.pose(moment(0.4))).toEqual({ ...cloudy.pose(moment(0))!, x: cloudy.pose(moment(0))!.x * B.cloud + B.x, y: B.up });
      expect(cloud.lights?.(moment(0.1))).toEqual(cloud.lights?.(moment(0.6)));
      // The body behind is its own code's first piece at rest, behind the cloud, on the line of sight (settings: ON_SIGHT); it is the joined body's anchor.
      for (const loop of [0, 0.3, 0.8]) expect(first.pose(moment(loop))).toEqual({ ...rest, x: rest.x * times + x, y: rest.y * times + y, z: rest.z * times + z });
      expect(first.mesh().positions).toEqual(own.mesh().positions);
      expect(first.pose(moment(0))!.z).toBeLessThan(cloud.pose(moment(0))!.z);
      expect([first.join?.anchor, bolt.join?.anchor, ON_SIGHT.includes(code)]).toEqual([true, false, true]);
      // The bolt is the thunder hour's own at the row's size, under the cloud; its one light swells and falls with the loop and is the least with the reduced-motion word at the loop's start.
      const theirs = piecesOf('I17', SPAN * B.bolt[0], 'small', PX, where)!.find((one) => one.key === 'bolt')!;
      expect(bolt.mesh().positions).toEqual(theirs.mesh().positions);
      expect(bolt.pose(moment(0.5))).toEqual({ x: B.bolt[1], y: B.bolt[2], z: 0, turn: 0, size: 1 });
      expect(B.bolt[2]).toBeLessThan(B.up);
      const glow = (loop: number) => bolt.lights!(moment(loop))[0].amount, one = bolt.lights!(moment(0.3));
      expect(one).toEqual(theirs.lights!(moment(0.3)));
      expect(new Set([0, 0.01, 0.02, 0.03].map((loop) => glow(loop).toFixed(6))).size).toBeGreaterThan(1);
    }
  });
  it('I10 Mostly cloudy night: a row of SUN_BEHIND whose `first` is the moon of the moon and cloud hour, at rest behind the cloudy hour\'s cloud, each at the row\'s size and place; the light slides in the cloud (MOTION 4.5, small); no piece of its own; 2 draws on the list and on the ring', () => {
    for (const code of ['I10'] as const) for (const where of ['box', 'ring'] as const) {
      // The list's moon is another shape than the ring's (settings: MOON_SHAPES.box), so the row gives it a size and a place of its own (`list`), from the same cut; the ring's are the row's first.
      const B = SUN_BEHIND[code], of = B.first[0], z = B.first[4], [times, x, y] = where === 'box' ? B.list : [B.first[1], B.first[2], B.first[3]];
      const made = piecesOf(code, SPAN, 'small', PX, where)!, [moon, cloud] = made, own = piecesOf(of, SPAN * times, 'small', PX, where)![0], rest = own.pose(moment(0))!;
      expect(made.map((one) => one.key), code).toEqual([own.key, 'cloud']);
      expect(own.key.startsWith('moon')).toBe(true);
      expect(B.list as readonly number[]).not.toEqual(B.first.slice(1, 4));
      expect(moon.mesh().positions).toEqual(own.mesh().positions);
      expect(moon.dress).toEqual(own.dress);
      for (const loop of [0, 0.3, 0.8]) expect(moon.pose(moment(loop))).toEqual({ ...rest, x: rest.x * times + x, y: rest.y * times + y, z: rest.z * times + z });
      const cloudy = piecesOf('I05', SPAN * B.cloud, 'small', PX, where)![0], theirs = cloudy.pose(moment(0))!;
      expect(cloud.mesh().positions).toEqual(cloudy.mesh().positions);
      expect(cloud.pose(moment(0.4))).toEqual({ ...theirs, x: theirs.x * B.cloud + B.x, y: B.up });
      // The moon stands behind the cloud, both on the line of sight (settings: ON_SIGHT), up and to the right of the cloud's middle as the cut has it.
      expect(moon.pose(moment(0))!.z).toBeLessThan(cloud.pose(moment(0))!.z);
      expect([moon.pose(moment(0))!.x > B.x, moon.pose(moment(0))!.y > B.up, (ON_SIGHT as readonly string[]).includes(code)]).toEqual([true, true, true]);
      const lit = (one: typeof cloud, loop: number) => JSON.stringify(one.lights?.(moment(loop)));
      // The light slides in the cloud, the cloudy hour's own; the moon's lights, where it has any, stand.
      expect(new Set([0.05, 0.3, 0.55, 0.8].map((loop) => lit(cloud, loop))).size, code).toBeGreaterThan(1);
      for (const loop of [0.05, 0.55]) { expect(lit(cloud, loop)).toBe(lit(cloudy, loop)); expect(lit(moon, loop)).toBe(lit(own, 0)); }
      expect(made.reduce((sum, one) => sum + triangleCount(one.mesh()), 0)).toBeLessThanOrEqual(1200);
      expect([drawsOf(made), moon.join, cloud.join]).toEqual([2, undefined, undefined]);
    }
  });
  it('I08 Mostly clear night: a row of SUN_BEHIND whose `first` is the clear night\'s own moon, `live` and turned by the row: its gleam crosses as in its own hour (MOTION 4.5, small: gleam crosses), kept with the reduced-motion word; the cloudy hour\'s cloud stands small and low before it and its light stands; 2 draws on the list and on the ring', () => {
    for (const where of ['box', 'ring'] as const) {
      const B = SUN_BEHIND.I08, [of, times, x, y, z, turnDeg] = B.first;
      const made = piecesOf('I08', SPAN, 'small', PX, where)!, [moon, cloud] = made, own = piecesOf(of, SPAN * times, 'small', PX, where)![0];
      expect([of, B.live, made.map((one) => one.key)]).toEqual(['I06', true, [own.key, 'cloud']]);
      expect(moon.mesh().positions).toEqual(own.mesh().positions);
      expect(moon.dress).toEqual(own.dress);
      // The moon keeps its own hour's motion: at every share of the loop its pose is its own at that share, at the row's size and place and turned by the row; its lights are its own at that share.
      for (const loop of [0, 0.3, 0.8]) for (const reduced of [false, true]) {
        const theirs = own.pose(moment(loop, reduced))!;
        expect(moon.pose(moment(loop, reduced))).toEqual({ ...theirs, x: theirs.x * times + x, y: theirs.y * times + y, z: theirs.z * times + z, turn: theirs.turn + (turnDeg * Math.PI) / 180 });
        expect(moon.lights!(moment(loop, reduced))).toEqual(own.lights!(moment(loop, reduced)));
      }
      const gleam = (loop: number, reduced = false) => JSON.stringify(moon.lights!(moment(loop, reduced)));
      expect(new Set([0.2, 0.35, 0.5, 0.65].map((loop) => gleam(loop))).size).toBeGreaterThan(1);
      expect(gleam(1)).toBe(gleam(0));
      expect(new Set([0.2, 0.35, 0.5, 0.65].map((loop) => gleam(loop, true))).size).toBeGreaterThan(1);
      // The cloud: the cloudy hour's own mesh at the row's size, smaller than the moon is tall, low and to the right, before the moon; its lights the same at every share of the loop.
      const cloudy = piecesOf('I05', SPAN * B.cloud, 'small', PX, where)![0], theirs = cloudy.pose(moment(0))!;
      expect(cloud.mesh().positions).toEqual(cloudy.mesh().positions);
      expect(cloud.pose(moment(0.4))).toEqual({ ...theirs, x: theirs.x * B.cloud + B.x, y: B.up });
      expect(cloud.lights?.(moment(0.1))).toEqual(cloud.lights?.(moment(0.6)));
      expect([B.cloud < SUN_BEHIND.I10.cloud, B.up < 0, B.x > 0, moon.pose(moment(0))!.z < cloud.pose(moment(0))!.z, (ON_SIGHT as readonly string[]).includes('I08')]).toEqual([true, true, true, true, true]);
      expect(made.reduce((sum, one) => sum + triangleCount(one.mesh()), 0)).toBeLessThanOrEqual(1200);
      expect([drawsOf(made), moon.join, cloud.join]).toEqual([2, undefined, undefined]);
    }
  });
  it('I04 Mostly cloudy and I02 Mostly sunny: a row (settings: SUN_BEHIND) whose `first` is the sun of the sun and cloud hour behind the cloudy hour\'s cloud, each at the row\'s size and place; the sun at rest, the light slides in the cloud (MOTION 4.5, small: light slides in the cloud); no piece of its own; 2 draws on the list and on the ring, within the table\'s 1,200 triangles', () => {
    for (const code of ['I04', 'I02'] as const) for (const where of ['box', 'ring'] as const) {
      const B = SUN_BEHIND[code], [of, times, x, y, z] = B.first;
      const made = piecesOf(code, SPAN, 'small', PX, where)!, sun = made[0], cloud = made[1], own = piecesOf(of, SPAN * times, 'small', PX, where)![0], rest = own.pose(moment(0))!;
      expect(made.map((one) => one.key), code).toEqual([own.key, 'cloud']);
      // The sun stands where its own code has it at its loop's start, at the row's size and place, at every share of the loop; its lights stand with it. Its mesh is that code's own.
      for (const loop of [0, 0.3, 0.8]) { expect(sun.pose(moment(loop))).toEqual({ ...rest, x: rest.x * times + x, y: rest.y * times + y, z: rest.z * times + z }); expect(sun.lights?.(moment(loop))).toEqual(own.lights?.(moment(0))); }
      expect(sun.mesh().positions).toEqual(own.mesh().positions);
      // The cloud is the cloudy hour's own at the row's size, set by the row: the same mesh, its middle at `x` and `up`.
      const cloudy = piecesOf('I05', SPAN * B.cloud, 'small', PX, where)![0], theirs = cloudy.pose(moment(0))!;
      expect(cloud.mesh().positions).toEqual(cloudy.mesh().positions);
      expect(cloud.pose(moment(0))).toEqual({ ...theirs, x: theirs.x * B.cloud + B.x, y: B.up });
      // The sun stands behind the cloud, and both on the line of sight through the icon's middle (settings: ON_SIGHT), so the cloud covers the sun as on the cut wherever the box lies in the frame.
      expect(sun.pose(moment(0))!.z).toBeLessThan(cloud.pose(moment(0))!.z);
      expect(ON_SIGHT as readonly string[]).toContain(code);
      // The light slides in the cloud: its lights at four moments are not all alike, and at every moment they are the cloudy hour's own.
      const lit = (one: typeof cloud, loop: number) => JSON.stringify(one.lights?.(moment(loop)));
      expect(new Set([0.05, 0.3, 0.55, 0.8].map((loop) => lit(cloud, loop))).size, code).toBeGreaterThan(1);
      for (const loop of [0.05, 0.55]) expect(lit(cloud, loop)).toBe(lit(cloudy, loop));
      // The table's caps (METHOD part 15): a small thing 1,200 triangles; an hour sculpture 2 draws. The list's 2 draws are over the table's 1: the flag says so.
      expect(made.reduce((sum, one) => sum + triangleCount(one.mesh()), 0)).toBeLessThanOrEqual(1200);
      expect([drawsOf(made), sun.join, cloud.join]).toEqual([2, undefined, undefined]);
    }
    // Mostly sunny's sun is the larger and its cloud the smaller, as the cuts have them.
    expect(SUN_BEHIND.I02.first[1] > SUN_BEHIND.I04.first[1] && SUN_BEHIND.I02.cloud < SUN_BEHIND.I04.cloud).toBe(true);
  });
  it('I31 Hot is ONE draw on the list and on the ring: the family\'s sun, its rays turning as its own code\'s do (MOTION 4.5, small: rays turn), set where the cut has it, and the thermometer beside it, whose liquid stands high; within the table\'s 1,200 triangles', () => {
    for (const where of ['box', 'ring'] as const) {
      const made = piecesOf('I31', SPAN, 'small', PX, where)!, sun = made[0], own = piecesOf('I01', SPAN * HOT.sun, 'small', PX, where)![0], liquid = made.find((one) => one.key === 'liquid')!;
      expect([drawsOf(made), made.map((one) => one.key)]).toEqual([1, [own.key, 'thermometer', 'thermometer-plate', 'liquid']]);
      // The sun is its own code's at every moment, the reduced-motion word's too, but for its place; so its rays turn and the loop closes as there.
      for (const at of [moment(0), moment(0.3), moment(0.8), moment(1), moment(0.3, true)]) expect(sun.pose(at)).toEqual({ ...own.pose(at)!, x: HOT.sunAt[0], y: HOT.sunAt[1] });
      expect(sun.pose(moment(0.3))!.turn).not.toBe(sun.pose(moment(0))!.turn);
      for (const loop of [0.1, 0.37, 0.9]) expect(liquid.lanes!(moment(loop))).toEqual(liquid.lanes!(moment(0)));
      // The liquid's top stands over the icon's middle (the cut's), where Cold's stands under it.
      expect([HOT.thermo.level > 0, COLD.thermo.level < 0]).toEqual([true, true]);
      expect(made.reduce((sum, one) => sum + triangleCount(one.mesh()), 0)).toBeLessThanOrEqual(1200);
    }
  });
});
