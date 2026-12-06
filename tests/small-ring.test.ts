import { describe, expect, it } from 'vitest';
import { merge, ringMesh, triangleCount } from '../src/world/family/geometry';
import { bandRingMesh, edgeRingMesh, ringGlintsMesh, ringTicksMesh } from '../src/world/small/geometry';
import { coreSide, heldPx, nightOut, sunWay } from '../src/world/small/index';
import { CLEAR, KEPT_PX_STEP, RING, SILVER, THIN_EDGE_PX } from '../src/world/small/settings';

// First look, fault 68: the hour ring's tube is clear glass with a bright edge and fine pale ticks, not a dark matte tube.
describe('the hour ring\'s tube and ticks (first look, fault 68)', () => {
  it('the tube is clear: it shows what is behind it no less than this folder\'s clear solids, with a line no weaker than theirs that falls where the face turns from the sun', () => {
    expect(RING.tube.blur).toBeLessThanOrEqual(CLEAR.blur);
    // What this test pinned before, in its own words to the head `a1df09f9` (Dec 6, 2026, 2:20 AM MT): "with a line no
    // stronger than theirs", `RING.tube.rim` over 0 and not over `CLEAR.rim` (8). The lead's ruling 2 of 3:00 AM MT
    // (the lines on the left arcs back to the picture's bright cream) took the line to 9, over the clear solids', so
    // the pin turned: no weaker than theirs. The head `9b0e7320` (3:10 AM MT) pinned beside it a facing share under
    // 0.5; the top arc's lines stood over the picture's (152 and 204 against 82 and 148), so the share is 0.9 now and
    // the pin is what holds of it: the line falls where the face turns from the sun, and is never gone there.
    expect(RING.tube.rim).toBeGreaterThanOrEqual(CLEAR.rim);
    expect(RING.tube.rimFacing.share).toBeGreaterThan(0);
    expect(RING.tube.rimFacing.floor).toBeGreaterThan(0);
    expect(RING.tube.edgeCoverPx).toBe(THIN_EDGE_PX);
  });
  it('its body is pale, lit by the zenith and the horizon both, and it takes the sun by where it faces: one mass toward the sun, smaller than the ring, and one wide mass about the ring that makes it glass all the way round', () => {
    // Dec 6, 2026, 1:31 AM MT order, item 5: the fill was the horizon's over the zenith's (fault 68) and the top arc stood mauve, (69, 64, 89) where the picture's is (47, 77, 107); the measure is in src/world/small/settings.ts.
    expect(SILVER.tube[0]).toBeGreaterThan(0);
    expect(SILVER.tube[1]).toBeGreaterThan(0);
    expect(RING.tubeBody.evenTimes).toBeGreaterThan(RING.tubeBody.massTimes);
    expect(RING.tubeBody.evenTimes).toBeLessThan(1);
    // The split of the core's one light (the lead's ruling 2 of Dec 6, 2026, 5:59 AM MT): the glass gives a milk the sun on its masses' sunward side. The mass of the arc toward the sun stands inside the ring and the far arc's past it, each a mass's radius or more from its arc on the side away from the sun, so both arcs take the sun; the masses of the arcs along the light stand toward the sun from the ring's middle, so those arcs keep the sky's fill; and the core takes no share of the sun evenly.
    expect(1 - RING.core.body.at).toBeGreaterThanOrEqual(RING.core.body.massTimes - 1e-9);
    expect(RING.core.body.back - 1).toBeGreaterThanOrEqual(RING.core.body.massTimes - 1e-9);
    expect(RING.core.body.along.at).toBeGreaterThan(0.5);
    expect(RING.core.body.along.up).toBeGreaterThan(0.5);
    expect((RING.core.body as { sunEven?: number }).sunEven ?? 0).toBe(0);
    expect(RING.tube.rimFacing.share).toBeGreaterThan(0);
    expect(RING.tube.rimFacing.floor).toBeGreaterThan(0);
    // The middle's tone (the lead's order of Dec 6, 2026, 7:54 AM MT): the wall takes the sun by its side too, as the core does, no longer evenly (`sunEven` was 1 here): its own shade keeps the sun off the top arc and the far arc, and the mass toward the sun stands a mass's radius inside the ring so the arc toward the sun is on its sunward side. The measures are in src/world/small/settings.ts.
    expect(RING.tubeBody.sunEven).toBe(0);
    expect(RING.tubeBody.shade).toBeGreaterThan(0);
    expect(1 - RING.tubeBody.at).toBeGreaterThanOrEqual(RING.tubeBody.massTimes - 1e-9);
    expect(RING.tubeBody.cover).toBeLessThanOrEqual(0.5);
    expect(RING.tubeBody.at).toBeGreaterThan(0);
    expect(RING.tubeBody.massTimes).toBeLessThan(1);
    expect(RING.core.body.massTimes).toBeLessThan(1);
    expect(RING.core.body.at).toBeGreaterThan(0);
    expect(RING.core.body.back).toBeGreaterThanOrEqual(RING.core.body.at);
    // The way to the sun is stepped as the core's side is, and points to the sun.
    const way = sunWay([-0.6, 0.13, -0.78]);
    expect(way.x).toBeLessThan(-0.9);
    expect(way.y).toBeGreaterThan(0);
    expect(Math.hypot(way.x, way.y)).toBeCloseTo(1, 9);
    expect(sunWay([-1, 0.001, 0]).step).toBe(sunWay([-1, 0.002, 0]).step);
  });
  it('a clear night\'s body stands outside the tube\'s line at 11, 12 and 1 of the clock face and on it elsewhere (a table fitted to the pictures)', () => {
    const at = (hour: number): [number, number] => [Math.sin((hour / 12) * 2 * Math.PI), Math.cos((hour / 12) * 2 * Math.PI)];
    for (const table of [RING.nightOut.medium, RING.nightOut.small]) {
      for (const hour of [11, 0, 1]) { expect(nightOut(...at(hour), table), String(hour)).toBeGreaterThan(0); expect(nightOut(...at(hour), table)).toBeLessThan(2.5); }
      for (const hour of [2, 3, 4, 5, 6, 7, 8, 9, 10]) expect(nightOut(...at(hour), table), String(hour)).toBe(0);
    }
    expect(nightOut(...at(12), RING.nightOut.medium)).toBe(RING.nightOut.medium[0]);
    expect(RING.nightOut.codes).toEqual(['I06', 'clear-night', 'I07']);
  });
  it('every tick starts inside the tube and ends inside the ring, the hour ticks the longer, and is finer than the tube', () => {
    const inner = 1 - RING.tubeShare;
    expect(RING.ticks.from).toBeGreaterThan(inner);
    expect(RING.ticks.from).toBeLessThan(1);
    expect(RING.ticks.to).toBeLessThan(inner);
    expect(RING.ticks.hourTo).toBeLessThan(RING.ticks.to);
    expect(RING.ticks.tube).toBeLessThan(RING.tubeShare / 4);
  });
  it('the tube\'s lit core lies on the tube, leaning to the side away from the light all round with its edge on the wall\'s bright line, and the ring is two draws under the medium budget', () => {
    // The lead's ruling 3 of Dec 6, 2026, 6:29 AM MT: on the arc away from the sun the wall's outer line stays, the band never covers it. That ruling is later than the pin accepted the same hour ("passes the outline by at most a tenth of the tube's radius") and takes its place: the band ends inside the tube's outline, and within a fifth of the tube's radius of it (the measure is in src/world/small/settings.ts, RING.core).
    expect(RING.core.off + RING.core.radius).toBeLessThan(1);
    expect(RING.core.off + RING.core.radius).toBeGreaterThanOrEqual(0.8);
    for (const cover of RING.core.covers) { expect(cover).toBeGreaterThan(0); expect(cover).toBeLessThanOrEqual(1); }
    expect(RING.core.rim).toBe(0);
    // The side: away from the sun of light() in the ring's plane, turned by the named angle, held to steps of a turn.
    const turned = (sun: readonly [number, number, number]) => Math.atan2(-sun[1], -sun[0]) + (RING.core.turnDeg * Math.PI) / 180;
    for (const sun of [[-1, 0.1, 0.3], [1, 0, 0], [0, -1, 0]] as const) {
      const side = coreSide(sun), want = turned(sun);
      expect(Math.hypot(side.x, side.y)).toBeCloseTo(1, 9);
      expect(side.x * Math.cos(want) + side.y * Math.sin(want)).toBeGreaterThan(Math.cos((2 * Math.PI) / RING.core.turns));
    }
    // The picture's light stands upper left: the side is the lower right.
    expect(coreSide([-1, 0.1, 0.3]).x).toBeGreaterThan(0);
    expect(coreSide([-1, 0.1, 0.3]).y).toBeLessThan(0);
    expect(coreSide([-1, 0.001, 0]).step).toBe(coreSide([-1, 0.002, 0]).step);
    const radius = 1, tube = radius * RING.tubeShare, side = coreSide(RING.core.sunWhenNone);
    const wall = ringMesh(radius, tube, RING.steps, RING.sides), lean = bandRingMesh(radius, tube * RING.core.radius, tube * RING.core.off, side, RING.core.sharp, RING.core.steps, RING.core.thin, side, RING.core.covers, 2 * tube * RING.core.fade, RING.core.facing.low, RING.core.facing.high);
    // The glints at the ticks' ends ride in the wall's draw (ruling 4 of 5:59 AM MT: white points): wall, ticks, glints and core together stay under the medium budget, each glint sits at its tick's inner end, and every face of one glint looks one way.
    const glints = ringGlintsMesh(radius, RING.ticks, radius * RING.glint.size, RING.glint.steps, RING.glint.rings, { x: side.x, y: side.y, toEye: RING.glint.toEye });
    // The two edge lines (the lead's order of Dec 6, 2026, 7:54 AM MT: "the two edge lines are the picture's strongest marks") are ribbons of the band's make in the core's draw: one on the tube's edge toward the light on both arcs that run across the light, one on its other edge on the arc toward the light only. They stand for the glass's own lines (the lead's ruling of 8:35 AM MT) and fade by cover, not by width: whatever way the light stands, the ring stays under the medium budget.
    const fadeM = 2 * tube * RING.core.fade, edges = (to: { readonly x: number; readonly y: number }) => [edgeRingMesh(radius, tube, RING.edge, to, false, RING.core.steps, fadeM, RING.edge.low, RING.core.facing.high), edgeRingMesh(radius, tube, RING.edgeFar, to, true, RING.core.steps, fadeM, RING.edgeFar.low, RING.core.facing.high)];
    for (const set of [RING.edge, RING.edgeFar]) {
      expect(set.covers.length).toBe(set.widths.length);
      expect(set.coversOut.length).toBe(set.widths.length);
      // The line itself is its strongest strip, and it straddles the tube's own edge where it stands whole.
      const line = (set.covers as readonly number[]).indexOf(Math.max(...set.covers)), before = set.widths.slice(0, line).reduce((sum: number, w: number) => sum + w, 0);
      expect(line).toBeGreaterThan(0);
      expect(line).toBeLessThan(set.covers.length - 1);
      expect(before).toBeLessThan(set.inside);
      expect(before + set.widths[line] + set.widths[line + 1]).toBeGreaterThan(set.inside);
      expect(set.floors.length).toBe(set.widths.length);
      expect(set.haze).toBeGreaterThan(line);
      // A line with a shoulder on each side, not a bar: its first and its last strip hide under half of what its strongest hides.
      expect(Math.max(set.covers[0], set.covers[set.covers.length - 1])).toBeLessThan(Math.max(...set.covers) / 2);
      // It has left the wall's line before it is gone, and it is gone before the tube runs along the light, where the edge toward the light changes sides.
      expect(set.whole).toBeGreaterThan(set.clear);
      expect(set.clear).toBeGreaterThanOrEqual(set.gone);
      expect(set.gone).toBeGreaterThan(0);
      expect(set.beyond).toBeGreaterThan(0);
      // The facing only falls outward (no ridge inside the ribbon: a ridge drew as crumbs where the line was faint), and it never comes to its floor, where a strip's cover would no longer be the one named: the whole fall at the least cover stays over low / high.
      expect(set.widths.reduce((f: number, w: number, k: number) => f / (1 + (w * tube) / (2 * fadeM * set.floors[k])), 1)).toBeGreaterThan(set.low / RING.core.facing.high);
      // Where the line is faint its own strips never turn far from the eye: on the top arc a face turned that far toward the light mirrors the sun (MEASURED on iPad's top arc, column 1090: an orange row of pixels 31 to 57 over the sky where the facing fell to between 0.21 and 0.26).
      expect(set.widths.reduce((f: number, w: number, k: number) => (k >= set.haze ? f : f / (1 + (w * tube) / (2 * fadeM * set.floors[k]))), RING.core.facing.high)).toBeGreaterThan(0.3);
    }
    let edgeMost = 0;
    for (let k = 0; k < RING.core.turns; k++) {
      const a = (2 * Math.PI * (k + 0.37)) / RING.core.turns, to = { x: Math.cos(a), y: Math.sin(a) }, [near, far] = edges(to);
      edgeMost = Math.max(edgeMost, triangleCount(near) + triangleCount(far));
      for (const [mesh, set, isFar] of [[near, RING.edge, false], [far, RING.edgeFar, true]] as const) {
        const rows = set.widths.length + 1, seen = new Set<number>(Array.from(mesh.indices));
        for (let v = 0; v < mesh.radius.length; v++) {
          if (!seen.has(v)) continue;
          const x = mesh.positions[v * 3], y = mesh.positions[v * 3 + 1], r = Math.hypot(x, y), toSun = (x * to.x + y * to.y) / r, across = isFar ? toSun : Math.abs(toSun);
          // No face where the line is gone (a step past it at most), every face a unit way and toward the eye, and the far line on the arc toward the light only.
          expect(across).toBeGreaterThan(set.gone - (2 * Math.PI) / RING.core.steps);
          expect(Math.hypot(mesh.normals[v * 3], mesh.normals[v * 3 + 1], mesh.normals[v * 3 + 2])).toBeCloseTo(1, 5);
          expect(mesh.normals[v * 3 + 2]).toBeGreaterThan(set.low);
          if (v % rows !== (isFar === toSun > 0 ? rows - 1 : 0)) expect(mesh.normals[v * 3 + 2]).toBeLessThanOrEqual(mesh.normals[(isFar === toSun > 0 ? v + 1 : v - 1) * 3 + 2] + 1e-6);
          // Whole: it straddles the tube's edge. Past `clear`: it lies wholly outside the tube, off the wall's own line.
          const off = Math.abs(r - radius) / tube;
          if (across < set.clear) expect(off).toBeGreaterThan(1);
          if (across >= set.whole && v % rows === (isFar === toSun > 0 ? rows - 1 : 0)) expect(off).toBeCloseTo(1 - set.inside, 5);
        }
      }
    }
    expect(triangleCount(merge([wall, ringTicksMesh(radius, RING.ticks), glints])) + triangleCount(lean) + edgeMost).toBeLessThanOrEqual(6000);
    const perGlint = glints.normals.length / RING.ticks.count;
    for (let k = 3; k < perGlint; k += 3) for (let c = 0; c < 3; c++) expect(glints.normals[k + c]).toBeCloseTo(glints.normals[c], 6);
    for (let k = 0; k < glints.positions.length; k += 3) { const r = Math.hypot(glints.positions[k], glints.positions[k + 1]); expect(r).toBeGreaterThan(radius * RING.ticks.hourTo - radius * RING.glint.size * 1.01); expect(r).toBeLessThan(radius * RING.ticks.to + radius * RING.glint.size * 1.01); }
    expect(RING.core.thin).toBeGreaterThan(0); expect(RING.core.thin).toBeLessThanOrEqual(1);
    // Every place of the core is inside the wall; on the side it leans to its middle line is outside the tube's, on the other inside.
    let least = Infinity, most = 0, out = 0, inn = 0;
    for (let k = 0; k < lean.positions.length; k += 3) {
      const x = lean.positions[k], y = lean.positions[k + 1], r = Math.hypot(x, y), toSide = (x * side.x + y * side.y) / r;
      least = Math.min(least, r); most = Math.max(most, r);
      if (toSide > 0.7) out = Math.max(out, r); if (toSide < -0.7) inn = Math.max(inn, r);
    }
    expect(least).toBeGreaterThan(radius - tube);
    expect(most).toBeLessThan(radius + tube);
    // Every face of the band is turned from the sight by no more than its named facings allow, and none is square to it or edge on.
    for (let k = 2; k < lean.normals.length; k += 3) { expect(lean.normals[k]).toBeGreaterThanOrEqual(RING.core.facing.low - 1e-9); expect(lean.normals[k]).toBeLessThanOrEqual(RING.core.facing.high + 1e-9); }
    expect(out).toBeGreaterThan(radius + tube * RING.core.off * 0.9);
    expect(inn).toBeLessThan(radius + tube * (RING.core.radius - RING.core.off * 0.9));
    // The wall is clear: its body is thinner than the core's, and hides less. (The head `c3c665dc` of Dec 6, 2026, 3:47 AM MT pinned only that the wall is paler than the core, for a wide shallow core that was not taken; with the core back the first pin is back, by the lead's ruling of 4:06 AM MT.)
    expect(RING.tubeBody.depthAcross).toBeLessThan(RING.core.body.depthAcross);
    expect(RING.tubeBody.cover).toBeLessThan(RING.core.body.cover);
    // The ticks are hairlines: finer than the core.
    expect(RING.ticks.tube).toBeLessThan(RING.tubeShare * RING.core.radius);
  });
  it('a kept thing is made with a stepped width: frame 0 and frame 500 of iPhone make the same one (MEASURED widths of the 10 PM glyph)', () => {
    expect(heldPx(32.17716755846038)).toBe(heldPx(32.17597908637303));
    expect(heldPx(32.17716755846038)).toBe(32);
    expect(Math.abs(heldPx(47.3) - 47.3)).toBeLessThanOrEqual(KEPT_PX_STEP / 2);
  });
});
