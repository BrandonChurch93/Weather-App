// The small things' shapes, on numbers: every mesh made in src/world/small/ is closed (glass needs closed bodies),
// its faces turn outward, and every code this piece draws has its pieces at both scales.
import { describe, expect, it } from 'vitest';
import { openEdges, volume, type FamilyMesh, type Scale } from '../src/world/family/geometry';
import { arrowMesh, ball, fogBarMesh, crescentMesh, crescentMiddle, crescentOutline, domeMesh, dropBodyMesh, gaugeMesh, gaugeOutline, mirrorMesh, needleMesh, pointOn, ribbonPath, starMesh, sunsetFrameMesh, tearMesh, tube, windMesh } from '../src/world/small/geometry';
import { clearDress, drawsOf, nightHourLine, nightLine, piecesOf, type Moment } from '../src/world/small';
import { iconPieces } from '../src/world/family';
import { gaugePlateMesh } from '../src/world/small/glyphs';
import { crescentBody, crescentMake } from '../src/world/small/moon';
import { DROPS, SMALL_GLASS } from '../src/world/family/settings';
import { GLASS } from '../src/world/glass/settings';
import { MOTION } from '../src/world/shared/motion';
import { FOG, FROST, HAZE, RIM_LIGHT, BOX_FILL, CLOUDY, DRAWN_CODES, FALL_SHARE, FINEST_PX, STILL_PIN_PX, FLAKE, UNDER, NIGHT_LINE, NIGHT_HOUR, MOON_LINE, GLYPH_NAMES, EDGE_PX, EDGE_RING_PX, GAUGE, GLEAM, THIN_EDGE_PX, LAB_BOXES, MOON, MOON_SHAPES, LIST_CLOUD, CLEAR_CLOUD, NIGHT_CLOUD, RING_JOIN, RING_LOW, SILVER, SMALL_PX, ICON_BOX_DRAWS, TEAR, WIND } from '../src/world/small/settings';

const SPAN = 0.02;
const finite = (mesh: FamilyMesh) => [...mesh.positions, ...mesh.normals, ...mesh.radius].every(Number.isFinite);
const SHAPES: Record<string, () => FamilyMesh> = {
  crescent: () => crescentMesh(SPAN), star: () => starMesh(SPAN), wind: () => windMesh(SPAN), drop: () => dropBodyMesh(SPAN), gauge: () => gaugeMesh(SPAN),
  needle: () => needleMesh(SPAN), sunsetFrame: () => sunsetFrameMesh(SPAN), dome: () => domeMesh(SPAN * 0.2), arrow: () => arrowMesh(SPAN), ball: () => ball(SPAN * 0.07, 8, 4),
};

describe('the small things: shapes', () => {
  for (const [name, make] of Object.entries(SHAPES)) {
    it(`${name} is a closed mesh with finite numbers and its faces outward`, () => {
      const mesh = make();
      expect(finite(mesh)).toBe(true);
      expect(openEdges(mesh)).toBe(0);
      expect(volume(mesh)).toBeGreaterThan(0);
      for (let v = 0; v < mesh.radius.length; v++) expect(mesh.radius[v]).toBeGreaterThan(0);
    });
  }
  it('the crescent is a simple counter-clockwise outline with two horns', () => {
    const o = crescentOutline();
    let area = 0;
    for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; area += a[0] * b[1] - b[0] * a[1]; }
    expect(area / 2).toBeGreaterThan(0.05);
    for (const p of o) expect(Math.hypot(p[0], p[1])).toBeLessThanOrEqual(0.5);
  });
  it('each wind ribbon stays inside the square and runs from its tail into its curl', () => {
    WIND.ribbons.forEach((ribbon, index) => {
      const path = ribbonPath(index);
      for (const p of path) { expect(Math.abs(p[0])).toBeLessThanOrEqual(0.5); expect(Math.abs(p[1])).toBeLessThanOrEqual(0.5); }
      const from = pointOn(path, 0), to = pointOn(path, 1), end = path[path.length - 1];
      expect(from[0]).toBeCloseTo(ribbon.tail[0], 9); expect(from[1]).toBeCloseTo(ribbon.tail[1], 9);
      expect(to[0]).toBeCloseTo(end[0], 9); expect(to[1]).toBeCloseTo(end[1], 9);
    });
  });
  it('every code this piece draws has pieces at both scales; a name that is no made code has none (tests/small-standin.test.ts)', () => {
    for (const code of DRAWN_CODES) for (const scale of ['small', 'medium'] as Scale[]) {
      const pieces = piecesOf(code, SPAN, scale, scale === 'small' ? 30 : 96);
      expect(pieces, code).not.toBeNull();
      expect(pieces!.length).toBeGreaterThan(0);
      // At 48 CSS px and under the glass is light (ruling D77).
      for (const piece of pieces!) expect(piece.dress.grade).toBe(scale === 'small' ? 'light' : 'full');
    }
    expect(piecesOf('I40', SPAN, 'small', 30)).toBeNull();
    expect(piecesOf('no-such-glyph', SPAN, 'small', 20)).toBeNull();
  });
  it('the ten boxes of Desktop Now are small, and every one has a code this piece draws', () => {
    expect(LAB_BOXES.length).toBe(10);
    for (const box of LAB_BOXES) { expect(box.size).toBeLessThanOrEqual(SMALL_PX); expect(DRAWN_CODES as readonly string[]).toContain(box.code); }
    expect(LAB_BOXES.map((box) => box.code)).toEqual(['I12', 'I09', 'I06', 'I06', 'I07', 'I07', 'wind', 'drop', 'gauge', 'sunset']);
  });
  it('the caps on triangles hold (METHOD part 15: a small thing 1,200, an hour sculpture 6,000), and the draw counts are said', () => {
    const counts: string[] = [];
    for (const [where, scale, px, cap] of [['box', 'small', 30, 1200], ['ring', 'medium', 96, 6000]] as const) for (const code of DRAWN_CODES) {
      const pieces = piecesOf(code, SPAN, scale, px, where)!;
      const triangles = pieces.reduce((sum, piece) => sum + piece.mesh().indices.length / 3, 0);
      counts.push(`${where} ${code}: ${triangles} triangles, ${pieces.length} draws`);
      expect(triangles, `${where} ${code}`).toBeLessThanOrEqual(cap);
    }
    console.log(counts.join('\n'));
  });
  it('a mirrored mesh is the same body turned left for right: closed, faces outward, the same volume', () => {
    const moon = crescentMesh(SPAN), turned = mirrorMesh(moon);
    expect(openEdges(turned)).toBe(0);
    expect(volume(turned)).toBeCloseTo(volume(moon), 12);
    expect(volume(turned)).toBeGreaterThan(0);
    for (let v = 0; v < moon.positions.length; v += 3) { expect(turned.positions[v]).toBe(-moon.positions[v]); expect(turned.positions[v + 1]).toBe(moon.positions[v + 1]); }
  });
  it('every hour sculpture is 2 draws or fewer at both scales (METHOD part 15, Medium): a piece is a draw, pieces joined are one together', () => {
    for (const [scale, px] of [['medium', 96], ['small', 40]] as const) for (const code of DRAWN_CODES) {
      expect(drawsOf(piecesOf(code, SPAN, scale, px, 'ring')!), `ring ${scale} ${code}`).toBeLessThanOrEqual(2);
    }
  });
  it('the icon boxes\' draws are a table that names the truth for every code (restated Dec 11, 2026; before: the flag ICON_BOX_DRAWS true): 1 draw, but the codes of `two` and of `three`; a piece is a draw, pieces joined are one together', () => {
    const over = [...ICON_BOX_DRAWS.two, ...ICON_BOX_DRAWS.three] as readonly string[];
    expect(new Set(over).size).toBe(over.length);
    for (const code of over) expect(DRAWN_CODES as readonly string[], code).toContain(code);
    for (const [scale, px] of [['medium', 96], ['small', 30]] as const) for (const code of DRAWN_CODES as readonly string[]) {
      const table = (ICON_BOX_DRAWS.three as readonly string[]).includes(code) ? 3 : (ICON_BOX_DRAWS.two as readonly string[]).includes(code) ? 2 : ICON_BOX_DRAWS.each;
      expect(drawsOf(piecesOf(code, SPAN, scale, px)!), `box ${scale} ${code}`).toBe(table);
    }
    // The showcase's Desktop Now (the hours list and the readings; MEASURED Dec 11, 2026) is inside the table's draws for one screen's small things.
    const now = ['I12', 'I09', 'I06', 'I06', 'I07', 'I07', 'wind', 'drop', 'gauge', 'sunset'];
    expect(now.reduce((sum, code) => sum + drawsOf(piecesOf(code, SPAN, 'small', 30)!), 0)).toBeLessThanOrEqual(ICON_BOX_DRAWS.screen.desktop * ICON_BOX_DRAWS.each);
    const draws = (code: string): number => piecesOf(code, SPAN, 'small', 30)!.length;
    for (const code of ['I01', 'I06', 'I07', 'clear-night', 'wind', 'I25', 'drop']) expect(draws(code), code).toBe(1);
    for (const code of ['I03', 'I09', 'I12', 'I17', 'I27', 'sunset', 'sunrise']) expect(draws(code), code).toBe(2);
    // The gauge has three looks: its lines, its amber needle and the clear plate of its band and hub (Dec 6, 2026, 10:40 PM MT).
    expect(draws('gauge')).toBe(3);
  });
  it('the gauge is the picture\'s clear band: a closed outline between its inner and outer radius, the ticks on the band, and the needle\'s one light a thin band along the needle that stops short of the glass beside it', () => {
    const outline = gaugeOutline(), far = outline.map((p) => Math.hypot(p[0] - GAUGE.at[0], p[1] - GAUGE.at[1]));
    expect(outline.length).toBe(2 * (GAUGE.steps + 1) + 2 * (GAUGE.capSteps - 1));
    for (const r of far) { expect(r).toBeGreaterThanOrEqual(GAUGE.inner - 1e-9); expect(r).toBeLessThanOrEqual(GAUGE.outer + 1e-9); }
    expect(Math.max(...far)).toBeCloseTo(GAUGE.outer, 9);
    expect(Math.min(...far)).toBeCloseTo(GAUGE.inner, 9);
    expect(GAUGE.tickFrom).toBeGreaterThan(GAUGE.inner);
    expect(GAUGE.tickTo).toBeLessThan(GAUGE.outer);
    expect(openEdges(gaugeMesh(SPAN))).toBe(0);
    expect(openEdges(gaugePlateMesh(SPAN))).toBe(0);
    const pieces = piecesOf('gauge', SPAN, 'small', 30)!;
    expect(pieces.map((piece) => piece.key)).toEqual(['gauge', 'needle', 'gauge-plate']);
    const [light] = pieces[1].lights!({ loop: 0.3, px: 30, windMph: 9 } as Moment);
    expect(light.along).toBeDefined();
    expect(Math.hypot(...light.along!) / SPAN).toBeCloseTo(GAUGE.needle / 2, 9);
    // Thin: the light's radius is under a fifth of the needle's length, so it lights the needle and not the band (a round light as wide as the needle is long filled the band tan).
    expect(light.radiusM / SPAN).toBeLessThan(GAUGE.needle / 5);
  });
  it('no light is a bead of glass: every gleam, sliding light and swelling core is a light the body holds for the draw', () => {
    const moment = { loop: 0.3, px: 30, windMph: 9 } as Moment;
    for (const [code, key, count] of [['I06', `moon${MOON_SHAPES.box.size}`, 1 + GLEAM.listMoonGlow.length], ['I07', 'star', 5], ['I09', 'cloud', 1 + GLEAM.listCloudGlow.lights.length], ['I03', 'cloud', 1 + GLEAM.listCloudGlow.lights.length], ['I17', 'bolt', 1], ['wind', 'ribbons', 3], ['drop', 'drop', 1]] as const) {
      const pieces = piecesOf(code, SPAN, 'small', 30)!, piece = pieces.find((one) => one.key === key)!;
      expect(pieces.some((one) => one.key.startsWith('bead')), code).toBe(false);
      expect(piece.dress.inner, code).toBeDefined();
      const lights = piece.lights!(moment);
      expect(lights.length, code).toBe(count);
      // Every light at 1.5 CSS px or over, but the cloud's two still pins, at the floor their rows name (settings: STILL_PIN_PX; the lead's ruling of Dec 8, 2026, 3:29 PM MT: Law M9 binds what moves).
      for (const [k, light] of lights.entries()) { expect(light.amount).toBeGreaterThan(0); expect(light.radiusM, `${code} ${k}`).toBeGreaterThanOrEqual(((key === 'cloud' && k < 2 ? STILL_PIN_PX : 1.5) / 2 / 30) * SPAN - 1e-12); }
    }
    // The moon's gleam is a band along the rim line, never a ball (D206): it has a length, longer than it is wide.
    const gleam = piecesOf('I06', SPAN, 'small', 30)![0].lights!(moment).at(-1)!;
    expect(Math.hypot(...gleam.along!)).toBeGreaterThan(2 * gleam.radiusM);
    // The bolt's light is its own colour (the kit says it glows), and the list's moon's gleam by the lead's ruling 5 of Dec 6, 2026, 2:22 AM MT (no orange patch at dusk, by a named setting); the others are the scene's sun.
    expect(piecesOf('I17', SPAN, 'small', 30)!.find((one) => one.key === 'bolt')!.dress.inner!.own).toBeDefined();
    expect(piecesOf('I06', SPAN, 'small', 30)![0].dress.inner!.own).toEqual(GLEAM.listMoon.own);
    expect(piecesOf('I06', SPAN, 'small', 30, 'title')![0].dress.inner!.own).toBeUndefined();
    // RESTATED Dec 12, 2026 (the ring by night, settings RING_NIGHT; before: the ring moon's own colour `toBeUndefined()`): the ring's moon is lit in the list moon's cream, so it is lit by night.
    expect(piecesOf('I06', SPAN, 'small', 30, 'ring')![0].dress.inner!.own).toEqual(GLEAM.listMoon.own);
    // Its own colour is cream, never the dusk sun's orange (red not over twice the blue), and it is held to the hour: half the share, half the light.
    expect(GLEAM.listMoon.own[0] / GLEAM.listMoon.own[2]).toBeLessThan(2);
    const full = piecesOf('I06', SPAN, 'small', 30)![0].lights!({ ...moment, ownShare: 1 })[0], half = piecesOf('I06', SPAN, 'small', 30)![0].lights!({ ...moment, ownShare: 0.5 })[0];
    expect(half.amount).toBeCloseTo(full.amount / 2, 9);
  });
  it('gives each of the list\'s drops its own size and a white point with its foot that goes with the drop and is held to the hour (Desktop 01 Now, by a cut)', () => {
    const drops = piecesOf('I12', SPAN, 'small', 30)!.find((piece) => piece.key === 'drops')!, mesh = drops.mesh();
    // The centre drop the tallest, the side drops the same: each lane's share of it, in the family's lanes' order.
    const tall = DROPS.lanes.map((_, n) => { const ys = [...mesh.positions].filter((__, i) => i % 3 === 1 && mesh.piece![Math.floor(i / 3)] === n); return (Math.max(...ys) - Math.min(...ys)) / SPAN; });
    tall.forEach((h, n) => expect(h).toBeCloseTo(TEAR.list.height * TEAR.list.reach[n], 6));
    expect(TEAR.list.reach[0]).toBe(1);
    expect(TEAR.list.reach[1]).toBe(TEAR.list.reach[2]);
    for (let k = 0; k < 40; k++) {
      const moment = { loop: k / 40, px: 30, windMph: 0 } as Moment, poses = drops.lanes!(moment), out = poses.filter((pose) => pose !== null), lights = drops.lights!(moment);
      // A point and its foot a drop that is out, never more than the glass holds, each inside its own drop.
      expect(lights.length).toBe(2 * out.length);
      expect(lights.length).toBeLessThanOrEqual(GLASS.innerMost);
      let at = 0;
      poses.forEach((pose, n) => {
        if (!pose) return;
        for (const light of [lights[at], lights[at + 1]]) {
          expect(Math.abs(light.at[0] / SPAN - pose.x)).toBeLessThan((TEAR.list.height * TEAR.list.reach[n]) / 2);
          expect(Math.abs(light.at[1] / SPAN - pose.y)).toBeLessThan((TEAR.list.height * TEAR.list.reach[n]) / 2);
        }
        at += 2;
      });
      // Held to the hour: with half of the own light shown, half of each.
      const half = drops.lights!({ ...moment, ownShare: 0.5 } as Moment);
      half.forEach((light, i) => expect(light.amount).toBeCloseTo(lights[i].amount / 2, 9));
    }
    // The hour ring's drops at both its sizes are the same tears at the ring's own sizes, leaning, each with its warm light held to the hour (settings: TEAR.ring).
    for (const [scale, px, joined] of [['small', 30, false], ['medium', 96, false], ['small', 30, true], ['medium', 96, true]] as const) { // `joined`: the drops as they stand in one draw with their cloud (settings: RING_JOIN; the lead's ruling of Dec 7, 2026, 3:19 AM MT)
      const ring = piecesOf('I12', SPAN, scale, px, 'ring', 1, joined)!.find((piece) => piece.key === 'drops')!, ringMesh = ring.mesh();
      const ringTall = DROPS.lanes.map((_, n) => { const ys = [...ringMesh.positions].filter((__, i) => i % 3 === 1 && ringMesh.piece![Math.floor(i / 3)] === n); return (Math.max(...ys) - Math.min(...ys)) / SPAN; });
      ringTall.forEach((h, n) => expect(h).toBeCloseTo(TEAR.ring.height[scale] * TEAR.ring.reach[n], 6));
      expect(ring.dress.inner?.own).toEqual(TEAR.ring.light.own);
      // Joined (the low level alone for rain) a tear is the coarser cut of `RING_LOW.tear` and fewer triangles; a draw of its own, `TEAR.ring.shape`'s (kit/FAULTS.md 185; the lead's ruling of Dec 7, 2026, 7:59 AM MT).
      { const own = tearMesh(SPAN, TEAR.ring.shape).indices.length / 3, low = tearMesh(SPAN, { ...TEAR.ring.shape, ...RING_LOW.tear }).indices.length / 3; expect([ringMesh.indices.length / 3, low < own]).toEqual([DROPS.lanes.length * (joined ? low : own), true]); }
      // And joined, the rain hour's cloud and the sun's are the family's own at `RING_LOW.cloudDetail`, fewer triangles than its scale's own; not joined, the family's as it stands (the lead's rulings of Dec 7, 2026, 8:08 and 8:51 AM MT: low alone).
      if (scale === 'small') { const count = (mesh: FamilyMesh) => mesh.indices.length / 3, ours = (code: 'I12' | 'I03') => count(piecesOf(code, SPAN, scale, px, 'ring', 1, joined)!.find((piece) => piece.key === 'cloud')!.mesh()), family = (code: 'I12' | 'I03', detail?: number) => count(iconPieces(code, SPAN, scale, 'one', detail).find((piece) => piece.name === 'cloud')!.mesh); const cut = joined ? RING_LOW.cloudDetail : undefined; expect([ours('I12'), ours('I03'), family('I12', RING_LOW.cloudDetail) < family('I12'), family('I03', RING_LOW.cloudDetail) < family('I03')]).toEqual([family('I12', cut), family('I03', cut), true, true]); }
      for (let k = 0; k < 40; k++) {
        const moment = { loop: k / 40, px, windMph: 0 } as Moment, poses = ring.lanes!(moment), out = poses.filter((pose) => pose !== null), lights = ring.lights!(moment);
        expect(lights.length).toBe((joined ? 1 : 2) * out.length); // two lights a drop (its point and its foot) where it is a draw of its own; one, the point, where it is joined
        expect(lights.length).toBeLessThanOrEqual(GLASS.innerMost);
        out.forEach((pose) => expect(pose!.turn).toBe(TEAR.ring.lean));
        const half = ring.lights!({ ...moment, ownShare: 0.5 } as Moment);
        half.forEach((light, i) => expect(light.amount).toBeCloseTo(lights[i].amount / 2, 9));
      }
    }
  });
  it('a joined body never holds more lights than the glass\'s most, at any moment of a loop, at either size (settings: RING_JOIN; the most is the glass\'s own number, read)', () => {
    expect(Object.keys(RING_JOIN.upTo).length).toBeGreaterThan(0);
    for (const code of Object.keys(RING_JOIN.upTo)) for (const [scale, px] of [['small', 30], ['medium', 96]] as const) {
      const pieces = piecesOf(code, SPAN, scale, px, 'ring', 1, true)!;
      for (let k = 0; k < 40; k++) {
        const moment = { loop: k / 40, px, windMph: 0 } as Moment;
        expect(pieces.reduce((sum, piece) => sum + (piece.lights ? piece.lights(moment).length : 0), 0), `${code} ${scale} at ${k}`).toBeLessThanOrEqual(GLASS.innerMost);
      }
    }
  });
  it('makes the list\'s drops this folder\'s own tears: round below, drawn to a point, soft at the outline, clear of the cloud\'s foot; the ring\'s are the same make in their own shape with no grown ring (settings: TEAR.list.shape, TEAR.frost, TEAR.ring)', () => {
    const shape = TEAR.list.shape, one = tearMesh(SPAN * TEAR.list.height, shape);
    expect(openEdges(one)).toBe(0);
    const xs = [...one.positions].filter((_, i) => i % 3 === 0), ys = [...one.positions].filter((_, i) => i % 3 === 1);
    // As tall as it is told, `widest` of that across, and fattest under its middle (a point above, round below).
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(SPAN * TEAR.list.height, 9);
    expect((Math.max(...xs) - Math.min(...xs)) / (SPAN * TEAR.list.height)).toBeCloseTo(shape.widest, 2);
    expect(ys[xs.indexOf(Math.max(...xs))]).toBeLessThan(0);
    // The list's three are these tears in one mesh; the ring's drops at both its sizes are tears in the ring's own shape, with no grown ring.
    const drops = (where: 'box' | 'ring', scale: Scale, px: number) => piecesOf('I12', SPAN, scale, px, where)!.find((piece) => piece.key === 'drops')!;
    const list = drops('box', 'small', 30);
    expect(list.mesh().indices.length).toBe(DROPS.lanes.length * one.indices.length);
    for (const ring of [drops('ring', 'small', 30), drops('ring', 'medium', 96)]) {
      expect(ring.mesh().indices.length).toBe(DROPS.lanes.length * tearMesh(SPAN * TEAR.ring.height.small, TEAR.ring.shape).indices.length);
      expect(ring.dress.edgeRingPx ?? 0).toBe(0);
    }
    // The outline: a thinner fade than the folder's other bodies (the line of a body 7 px wide stands in it) and the glass's grown ring.
    expect(list.dress.edgeCoverPx).toBe(TEAR.frost.edgePx);
    expect(TEAR.frost.edgePx).toBeLessThan(EDGE_PX);
    expect(list.dress.edgeRingPx).toBe(TEAR.frost.ringPx);
    expect(TEAR.frost.ringPx).toBeGreaterThan(0);
    // Clear of the cloud's foot: a drop that has just come stands `gap` of the span under where the ring's small drop does.
    const come = { loop: 0, px: 30, windMph: 0 } as Moment;
    expect(TEAR.list.gap).toBeGreaterThan(TEAR.gap);
    expect(list.lanes!(come).length).toBe(DROPS.lanes.length);
  });
  it('stands the list\'s moon in the middle of its box, with three still glows inside its glass that never move and are held to the hour (Desktop 01 Now, by a cut)', () => {
    const piece = piecesOf('I06', SPAN, 'small', 30)![0], mesh = piece.mesh(), pose = piece.pose({ loop: 0, px: 30, windMph: 0 } as Moment)!;
    const middle = (axis: number): number => { const all = [...mesh.positions].filter((_, i) => i % 3 === axis); return (Math.min(...all) + Math.max(...all)) / 2 / SPAN; };
    // The pale pixels' box of the picture's list moon stands on the middle of the icons' column: the body's own box does, to a twentieth of the span.
    expect(Math.abs(middle(0) + pose.x)).toBeLessThan(0.05);
    expect(Math.abs(middle(1) + pose.y)).toBeLessThan(0.05);
    expect([pose.x, pose.y, pose.z]).toEqual([...MOON_SHAPES.box.at]);
    // The ring's and the title's moons keep the moon's own place.
    expect(piecesOf('I06', SPAN, 'small', 30, 'title')![0].pose({ loop: 0, px: 30, windMph: 0 } as Moment)!.x).toBe(MOON.at[0]);
    expect(piecesOf('I06', SPAN, 'small', 30, 'ring')![0].pose({ loop: 0, px: 30, windMph: 0 } as Moment)!.x).toBe(MOON.at[0]);
    // The glows: bands, weaker than the gleam, at one place whatever the loop; none on the ring's or the title's moon.
    const at = (loop: number, more: Partial<Moment> = {}) => piece.lights!({ loop, px: 30, windMph: 0, ...more } as Moment).slice(0, GLEAM.listMoonGlow.length);
    expect(at(0.1).length).toBe(GLEAM.listMoonGlow.length);
    expect(at(0.1)).toEqual(at(0.6));
    expect(at(0.1, { reduced: true })).toEqual(at(0.6));
    for (const [k, glow] of at(0.1).entries()) { expect(glow.along !== undefined, `glow ${k}`).toBe(GLEAM.listMoonGlow[k].half > 0); expect(glow.amount).toBeLessThan(GLEAM.listMoon.amount); expect(glow.amount).toBeCloseTo(GLEAM.listMoonGlow[k].amount, 9); }
    expect(at(0.1, { ownShare: 0.5 })[0].amount).toBeCloseTo(at(0.1, { ownShare: 1 })[0].amount / 2, 9);
    // RESTATED Dec 12, 2026 (the ring by night, settings RING_NIGHT; before: the ring moon's lights `.length` at most 1): the ring's moon names the glows and lights none of them by day; by night tests/small-ring-night.test.ts.
    for (const where of ['title', 'ring'] as const) expect(piecesOf('I06', SPAN, 'small', 30, where)![0].lights!({ loop: 0.3, px: 30, windMph: 0 } as Moment).filter((light) => light.amount > 0).length).toBeLessThanOrEqual(1);
    // The moon behind the list's cloud has its own share and place; the ring's keeps the moon's.
    expect(piecesOf('I09', SPAN, 'small', 30)!.map((one) => one.key)).toContain(`moonCut${MOON_SHAPES.box.behindCut.steps}x${MOON_SHAPES.box.behindCut.sides}`);
    expect(piecesOf('I09', SPAN, 'medium', 96, 'ring')!.map((one) => one.key)).toContain(`moon${MOON.behindShare}`);
  });
  it('holds still warm lights in the list\'s cloud, most of them low in it, held to the hour, and in the ring\'s the still glints of its own table (the lead\'s rulings of Dec 6, 2026, 10:14 AM MT and 4:14 PM MT, 3c)', () => {
    const still = GLEAM.listCloudGlow.lights.length;
    expect(still).toBeGreaterThanOrEqual(3);
    // Most stand low in the cloud; one stands above its middle, the faint upright streak (the lead's order of Dec 6, 2026, 1:10 PM MT). The line's bright place on the dome's upper left is out (the lead's ruling of Dec 7, 2026, 1:14 PM MT, 1: a light that fell outside the outline's line).
    expect(GLEAM.listCloudGlow.lights.filter((light) => light.at[1] < 0).length, 'low in the cloud').toBeGreaterThanOrEqual(3);
    expect(GLEAM.listCloudGlow.lights.filter((light) => light.at[1] >= 0).length, 'above its middle').toBe(1);
    for (const [code, sliding] of [['I03', 1], ['I05', 1], ['I09', 1], ['I11', 1], ['I12', 0], ['I17', 0], ['I20', 1], ['I23', 1], ['I27', 0]] as const) {
      const cloud = piecesOf(code, SPAN, 'small', 30)!.find((one) => one.key === 'cloud')!;
      const at = (loop: number, more: Partial<Moment> = {}) => cloud.lights!({ loop, px: 30, windMph: 0, ...more } as Moment);
      expect(at(0.1).length, code).toBe(still + sliding);
      expect(at(0.1).length).toBeLessThanOrEqual(8);
      expect(at(0.1).slice(0, still), code).toEqual(at(0.6).slice(0, still));
      expect(at(0.1, { reduced: true }).slice(0, still), code).toEqual(at(0.6).slice(0, still));
      // Every light of the list's cloud, the sliding one too, is held to the hour (./ownlight.ts), in the gleam's own colour.
      for (const [k, light] of at(0.3, { ownShare: 0.5 }).entries()) expect(light.amount, `${code} ${k}`).toBeCloseTo(at(0.3, { ownShare: 1 })[k].amount / 2, 9);
      expect(cloud.dress.inner?.own, code).toEqual([...GLEAM.listMoon.own]);
      // Silver's green is the glass's own colour: it takes a little of the red and the blue across the cloud and none of the green.
      const takes = cloud.dress.absorbPerM!;
      expect(takes[1], code).toBe(0); expect(takes[0], code).toBeGreaterThan(0); expect(takes[2], code).toBeGreaterThan(0);
    }
    // The ring's clouds hold the still glints of their own table (settings: CLEAR_CLOUD.ring.glints; glints as the list's, the lead's ruling of 4:14 PM MT, 3c) and the one sliding light (or none); I09's keeps the family's glass and the sliding light alone.
    expect(piecesOf('I03', SPAN, 'medium', 96, 'ring')!.find((one) => one.key === 'cloud')!.lights!({ loop: 0.3, px: 96, windMph: 0 } as Moment).length).toBe(CLEAR_CLOUD.ring.glints.length + 1);
    expect(piecesOf('I12', SPAN, 'medium', 96, 'ring')!.find((one) => one.key === 'cloud')!.lights!({ loop: 0.3, px: 96, windMph: 0 } as Moment).length).toBe(CLEAR_CLOUD.ring.glints.length);
    expect(piecesOf('I09', SPAN, 'medium', 96, 'ring')!.find((one) => one.key === 'cloud')!.lights!({ loop: 0.3, px: 96, windMph: 0 } as Moment).length).toBe(1);
    // The ring's glints are the cut's own pair of pins, close together on the left lump (the lead's ruling of Dec 8, 2026, 3:29 PM MT, form C: a level pair of round lights wide apart read as a face): two, low, left of the middle,
    // nearer each other than a tenth of the cloud's width, and they hold through the night (the cut is a night cut) at a share of their own, more than nothing and less than the whole (`night`, fitted to the cut's pins against its body), by NIGHT_LINE's ramp; from the horizon up every one is exactly the table's.
    const pins = CLEAR_CLOUD.ring.glints;
    expect(pins.map((light) => light.at[1] < 0 && light.at[0] < 0 && light.night! > 0 && light.night! < 1)).toEqual([true, true]);
    expect(Math.hypot(pins[0].at[0] - pins[1].at[0], pins[0].at[1] - pins[1].at[1])).toBeLessThan(0.1);
    // Law M9's floor binds what moves (kit/spec/MOTION.md line 53): the pins name a floor of their own (settings: STILL_PIN_PX), so they stand still: the same light at every instant of the loop, on the ring and in the list, with motion reduced too, and never under their floor;
    // every light that names none keeps FINEST_PX.
    expect(STILL_PIN_PX).toBeLessThan(FINEST_PX);
    for (const [where, scale, px] of [['ring', 'medium', 96], ['ring', 'small', 32], [undefined, 'small', 30], [undefined, 'small', 17]] as const) {
      const cloud = piecesOf('I12', SPAN, scale, px, where)!.find((one) => one.key === 'cloud')!, table = where ? pins : GLEAM.listCloudGlow.lights;
      const at = (loop: number, more: Partial<Moment> = {}) => cloud.lights!({ loop, px, windMph: 7, ...more } as Moment);
      for (const loop of [0, 0.25, 0.5, 0.75, 0.999]) { expect(at(loop), `${where} ${px} ${loop}`).toEqual(at(0.1)); expect(at(loop, { reduced: true })).toEqual(at(0.1)); }
      // The list's cloud: its still lights and the one light that slides are no more than the glass takes (a ninth fails here).
      if (!where) expect(GLEAM.listCloudGlow.lights.length + 1, 'the list cloud\'s lights').toBeLessThanOrEqual(GLASS.innerMost);
      for (const [k, light] of at(0.1).entries()) {
        const fine = (table[k] as { fine?: number }).fine;
        expect(fine, `${where} ${k}`).toBe(where && k < 2 ? STILL_PIN_PX : undefined);
        expect(light.radiusM, `${where} ${px} ${k}`).toBeGreaterThanOrEqual(((fine ?? FINEST_PX) / 2 / px) * SPAN - 1e-12);
      }
    }
    const amounts = (sunDeg?: number): number[] => piecesOf('I12', SPAN, 'medium', 96, 'ring')!.find((one) => one.key === 'cloud')!.lights!({ loop: 0.3, px: 96, windMph: 0, sunDeg } as Moment).map((light) => light.amount);
    for (const sunDeg of [0, 0.01, 30, undefined]) expect(amounts(sunDeg), `${sunDeg}`).toEqual(CLEAR_CLOUD.ring.glints.map((light) => light.amount));
    // (To nine places: a share that is not 0 or 1 does not multiply out to the last bit.)
    for (const [k, amount] of amounts(-20).entries()) expect(amount).toBeCloseTo(pins[k].amount * (pins[k].night ?? 1), 9);
    for (const [k, amount] of amounts(NIGHT_LINE.fullDeg / 2).entries()) expect(amount).toBeCloseTo(pins[k].amount * (1 + ((pins[k].night ?? 1) - 1) / 2), 9);
  });
  it('slides the list cloud\'s band across the cloud once a loop, never twice (MOTION 4.4), behind the still lights', () => {
    expect(NIGHT_CLOUD.passes).toBe(1);
    const still = GLEAM.listCloudGlow.lights.length;
    for (const code of ['I03', 'I09'] as const) {
      const cloud = piecesOf(code, SPAN, 'small', 30)!.find((one) => one.key === 'cloud')!;
      const band = (loop: number) => cloud.lights!({ loop, px: 30, windMph: 0 } as Moment)[still];
      const xs = Array.from({ length: 99 }, (_, k) => band((k + 1) / 100).at[0]);
      // One crossing: it goes one way through the whole loop and never starts again inside it.
      for (let k = 1; k < xs.length; k++) expect(xs[k], `${code} ${k}`).toBeGreaterThan(xs[k - 1]);
      expect(xs[0], code).toBeCloseTo(-xs[98], 9);
      // It fades to nothing where the loop turns over, and stands at the same place a whole loop later.
      expect(band(0.005).amount, code).toBeLessThan(band(0.5).amount / 5);
      expect(band(1.3).at[0], code).toBeCloseTo(band(0.3).at[0], 9);
      expect(band(0.5).along, code).toBeDefined();
    }
  });
  it('makes the cloudy hour (I05) the rain hour\'s cloud alone, at the icon\'s middle as the cut has it and in the rain hour\'s dress (settings: CLOUDY; MOTION 4.5: the light slides in it)', () => {
    const rest = { loop: 0, px: 30, windMph: 0 } as Moment;
    for (const [where, scale, px] of [['box', 'small', 30], ['ring', 'small', 30], ['ring', 'medium', 96]] as const) {
      const own = piecesOf('I05', SPAN, scale, px, where)!, rain = piecesOf('I12', SPAN, scale, px, where)!.find((one) => one.key === 'cloud')!, at = own[0].pose(rest)!, theirs = rain.pose(rest)!;
      expect([own.map((one) => one.key), drawsOf(own)], where).toEqual([['cloud'], 1]);
      expect([own[0].mesh().positions, own[0].dress], where).toEqual([rain.mesh().positions, rain.dress]);
      expect([at.x, at.y, at.z], where).toEqual([theirs.x * CLOUDY.cloud, CLOUDY.cloudUp, theirs.z]);
    }
  });
  it('makes snow (I20), sleet (I23) and drizzle (I11) the rain hour\'s cloud with the cut\'s things under it, ONE draw on the ring and two in the list as the fog is: each thing a lane that falls and fades, and once a period all stand as the cut has them (settings: UNDER; MOTION 4.4 `flakes`, `pellets`, `beads`)', () => {
    for (const [code, U] of Object.entries(UNDER)) for (const [where, scale, px] of [['box', 'small', 30], ['ring', 'small', 30], ['ring', 'medium', 96]] as const) {
      // (A row that names `first` has that piece before its cloud, a draw of its own: tests/small-codes.test.ts reads it; here the cloud and the things alone.)
      const own = piecesOf(code, SPAN, scale, px, where)!.slice('first' in U ? 1 : 0), rain = piecesOf('I12', SPAN * U.cloud, scale, px, where)!.find((one) => one.key === 'cloud')!, under = own[1];
      const at = (loop: number, reduced = false) => under.lanes!({ loop, px, windMph: 0, reduced } as Moment), cloudAt = own[0].pose({ loop: 0, px, windMph: 0 } as Moment)!;
      expect([own.map((one) => one.key), drawsOf(own)], code).toEqual([['cloud', 'under'], where === 'ring' ? 1 : 2]);
      // The cloud is the rain hour's at the cut's width and height; at the small scale the whole thing keeps the table's count for a Small thing (kit/03-METHOD.md: 1,200 triangles).
      expect([own[0].mesh().positions, cloudAt.y], code).toEqual([rain.mesh().positions, U.up]);
      if (scale === 'small') expect(own.reduce((sum, one) => sum + one.mesh().indices.length / 3, 0), code).toBeLessThanOrEqual(1200);
      expect([openEdges(under.mesh()), volume(under.mesh()) > 0], code).toEqual([0, true]);
      // The cut's moment, once a period (the loop's start is one): every thing whole at its own height, and a ball at its own place across (a flake within its sway).
      for (const loop of [0, 1 / (MOTION.loopBars * MOTION.beatsPerBar)]) for (const [n, pose] of at(loop).entries()) {
        // (A tear's third number is its own size, in times the row's: the showers' three drops are the cut's three sizes; a rod's is its length.)
        const times = (U.at[n] as readonly (number | string)[])[2];
        expect([pose!.size, pose!.y], `${code} ${n}`).toEqual(['drop' in U && !('rod' in U.drop) && typeof times === 'number' ? times : 1, expect.closeTo(U.at[n][1], 6)]);
        // (A leaned drop has slid along its lean by then: heavy rain's rods, MOTION 4.5.)
        const slid = 'drop' in U && !('flake' in U) ? (Math.max(...U.at.map((place) => place[1])) - U.at[n][1]) * Math.tan(U.drop.lean) : 0;
        expect(Math.abs(pose!.x - U.at[n][0] - slid), `${code} ${n}`).toBeLessThanOrEqual('flake' in U ? FLAKE.sway : 1e-9);
      }
      // It falls the kit's fall and no further, fades at its foot, and with the reduced-motion word a period is twice as long.
      const top = Math.max(...U.at.map((p) => p[1])), high = U.at.findIndex((p) => p[1] === top), seen = Array.from({ length: 200 }, (_, k) => at(k / 200 / (MOTION.loopBars * MOTION.beatsPerBar))[high]);
      expect(Math.min(...seen.map((pose) => pose?.y ?? top)), code).toBeGreaterThanOrEqual(top - FALL_SHARE);
      expect(seen.some((pose) => pose !== null && pose.size < 1 && pose.y < top - FALL_SHARE / 2), code).toBe(true);
      // (A row that names its own period in beats, heavy rain's, is read at that period: MOTION 4.5.)
      const per = 'drop' in U && 'beat' in U.drop ? (MOTION.loopBars * MOTION.beatsPerBar) / U.drop.beat : MOTION.loopBars * MOTION.beatsPerBar; // MOTION 4.4: lane period 1 beat
      // (Read a fifth of a period in, inside every row's fall: under the hang the highest thing lets go at the period's start and at half a period has come in again; the lead's ruling of Dec 7, 2026, 5:46 PM MT, 6.)
      expect(at(0.2 / per, true)[high]!.y, code).toBeGreaterThan(at(0.2 / per)[high]!.y);
      // A flake turns a sixth of a turn as it falls and sways; a ball does neither; a drop (a row's `drop`, and beside flakes a place with a third word) keeps its lean.
      const turns = seen.map((pose) => pose?.turn ?? 0), D = (U as { drop?: { lean: number } }).drop;
      if (D && (!('flake' in U) || U.at[high].length > 2)) expect([...new Set(seen.filter((pose) => pose !== null).map((pose) => pose!.turn))], code).toEqual([D.lean]);
      else expect(Math.max(...turns), code).toBeCloseTo('flake' in U ? Math.PI / 3 : 0, 1);
    }
  });
  it('keeps sleet\'s balls apart through the whole fall (the lead\'s ruling of Dec 7, 2026, 11:03 AM MT: the list\'s three read as one lump), and lifts the thin glyphs\' line by night alone, exactly 1 from the horizon up and never the drop\'s body (settings: UNDER.I23, NIGHT_LINE)', () => {
    const U = UNDER.I23, under = piecesOf('I23', SPAN, 'small', 30, 'box')![1];
    for (let k = 0; k < 400; k += 1) {
      const live = under.lanes!({ loop: k / 400, px: 30, windMph: 0 } as Moment).filter((pose) => pose !== null && pose.size > 0) as { x: number; y: number; size: number }[];
      for (const [n, a] of live.entries()) for (const b of live.slice(n + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y), `loop ${k / 400}`).toBeGreaterThan(U.size * (a.size + b.size));
    }
    expect([NIGHT_LINE.fullDeg < 0, NIGHT_LINE.times > 1, NIGHT_LINE.of.every((name) => (GLYPH_NAMES as readonly string[]).includes(name)), (NIGHT_LINE.of as readonly string[]).includes('drop')]).toEqual([true, true, true, false]);
  });
  it('lifts the night moon\'s own line by night alone (the lead\'s ruling of Dec 8, 2026, 7:36 AM MT: ring 6, list 72, no light added), exactly 1 from the horizon up, and no other icon code\'s (settings: MOON_LINE)', () => {
    expect(MOON_LINE).toEqual({ ring: 6, list: 72, behind: { I15: 'moon', I19: 'joined' } });
    // Whole from the sun NIGHT_LINE.fullDeg under the horizon downward, half way at half that depth, exactly 1 at the horizon and by day.
    for (const [where, most] of [['ring', MOON_LINE.ring], ['box', MOON_LINE.list]] as const) {
      expect([NIGHT_LINE.fullDeg, -20, -90].map((sunDeg) => nightLine('I06', where, sunDeg)), where).toEqual([most, most, most]);
      expect(nightLine('I06', where, NIGHT_LINE.fullDeg / 2), where).toBeCloseTo(1 + (most - 1) / 2, 12);
      expect([0, 0.01, 12, 60, undefined].map((sunDeg) => nightLine('I06', where, sunDeg)), where).toEqual([1, 1, 1, 1, 1]);
    }
    // The title's moon and every other icon code have no row (0: the drawer leaves their line alone); a thin glyph keeps its own.
    expect(nightLine('I06', 'title', -20)).toBe(0);
    for (const code of DRAWN_CODES) if (code !== 'I06' && !(code in MOON_LINE.behind) && !(NIGHT_LINE.of as readonly string[]).includes(code)) expect(nightLine(code, 'box', -20) + nightLine(code, 'ring', -20), code).toBe(0);
    // The crescent behind a cloud (the lead's ruling of Dec 8, 2026, 10:08 AM MT: showers at night and thunder at night together, the list's number at either place, on the crescent's draw alone):
    // a row names the draw that holds the piece `moon`, the piece's own where it stands alone and the joined one where it is joined; the moon and cloud hours have no row.
    for (const [code, draw] of Object.entries(MOON_LINE.behind)) for (const where of ['box', 'ring'] as const) {
      expect([nightLine(code, where, -20), nightLine(code, where, NIGHT_LINE.fullDeg / 2), nightLine(code, where, 0), nightLine(code, where, 30)], `${code} ${where}`).toEqual([MOON_LINE.list, 1 + (MOON_LINE.list - 1) / 2, 1, 1]);
      expect(piecesOf(code, SPAN, 'small', 30, where)!.find((piece) => piece.key === 'moon')!.join ? 'joined' : 'moon', `${code} ${where}`).toBe(draw);
    }
    expect(['I09', 'I08', 'I10'].map((code) => code in MOON_LINE.behind)).toEqual([false, false, false]);
    // The moon and cloud hour by night (settings: NIGHT_HOUR; KINDS' and FAMILY's fault of Dec 11, 2026: dark on dark, near unseen on the ring and the list): no row here, its own line by the draw's key,
    // the moon's draws by the night moon's number of the place, the cloud's by its own (under the 6 that turned an outline white), any other draw and the day exactly 1.
    expect(NIGHT_HOUR.code in MOON_LINE.behind).toBe(false);
    expect([nightHourLine('moon0.72', 'ring', -20), nightHourLine('moonCut3x24', 'box', -20), nightHourLine('cloud', 'ring', -20), nightHourLine('cloud', 'box', -20), nightHourLine('rain', 'ring', -20)]).toEqual([MOON_LINE.ring, MOON_LINE.list, NIGHT_HOUR.cloud.ring, NIGHT_HOUR.cloud.box, 1]);
    expect([nightHourLine('moon0.72', 'ring', NIGHT_LINE.fullDeg / 2), nightHourLine('moon0.72', 'ring', 0), nightHourLine('cloud', 'ring', 30), nightHourLine('cloud', 'title', -20)]).toEqual([1 + (MOON_LINE.ring - 1) / 2, 1, 1, 1]);
    expect(NIGHT_HOUR.cloud.ring).toBeLessThan(NIGHT_LINE.times);
    // The list's moon behind its cloud holds lights of its own by night (the list moon's still glows that the cloud does not cover), none by day.
    // RESTATED Dec 12, 2026 (the ring's moon behind its cloud by night; before: `behind('ring').lights` undefined, the ring's kept none): the ring's holds all the glows by night and lights none by day (tests/small-ring-night.test.ts).
    const behind = (where: 'box' | 'ring') => piecesOf(NIGHT_HOUR.code, SPAN, 'small', 30, where)!.find((piece) => piece.key.startsWith('moon'))!;
    const kept = GLEAM.listMoonGlow.filter((glow) => glow.along <= NIGHT_HOUR.glowUpTo), amounts = (sunDeg: number) => behind('box').lights!({ loop: 0.3, px: 30, windMph: 9, sunDeg } as Moment).map((light) => light.amount);
    expect([amounts(-20).length, amounts(-20).every((amount) => amount > 0), amounts(30).every((amount) => amount === 0), behind('ring').lights!({ loop: 0.3, px: 30, windMph: 9, sunDeg: 30 } as Moment).every((light) => light.amount === 0)]).toEqual([kept.length, true, true, true]);
    expect([nightLine('wind', 'box', -20), nightLine('wind', 'box', 0)]).toEqual([NIGHT_LINE.times, 1]);
  });
  it('draws a thing under a cloud by its own kind: heavy rain\'s five are rods leaned as the cut\'s, rain and snow\'s two upright tears stand beside one flake (settings: UNDER.I13, UNDER.I22; the lead\'s rulings of Dec 7, 2026, 11:03 AM and 1:00 PM MT)', () => {
    const kept = new Map<string, ReturnType<typeof piecesOf>>(), under = (code: string) => (kept.get(code) ?? kept.set(code, piecesOf(code, SPAN, 'small', 30, 'box')).get(code))![1], lanes = (code: string, loop: number, reduced = false) => under(code).lanes!({ loop, px: 30, windMph: 0, reduced } as Moment);
    for (const loop of [0.1, 0.3, 0.7]) {
      expect(lanes('I13', loop).map((pose) => pose?.turn ?? UNDER.I13.drop.lean)).toEqual(UNDER.I13.at.map(() => UNDER.I13.drop.lean));
      expect(lanes('I22', loop).slice(0, 2).map((pose) => pose?.turn ?? 0)).toEqual([0, 0]);
    }
    expect(UNDER.I22.at.map((place) => (place as readonly unknown[])[2])).toEqual(['drop', 'drop', undefined]);
    // A rod is this folder's tube over two points: round at both ends, as long from end to end as its place's third number (the cut's length by lane: the second the longest) and twice `rod` across, and never thinner than 1.5 px in the list's smallest box (MOTION 4.4). Heavy rain's row alone names it: the others keep their tears.
    const D = UNDER.I13.drop, rods = UNDER.I13.at.map((place) => tube([[0, SPAN * (D.rod - place[2] / 2)], [0, SPAN * (place[2] / 2 - D.rod)]], SPAN * D.rod, D.sides)), mesh = under('I13').mesh(), spanOf = (one: FamilyMesh, axis: number): number => { const at = Array.from(one.positions).filter((_, n) => n % 3 === axis); return (Math.max(...at) - Math.min(...at)) / SPAN; };
    expect([mesh.indices.length, mesh.positions.length]).toEqual([rods.reduce((sum, one) => sum + one.indices.length, 0), rods.reduce((sum, one) => sum + one.positions.length, 0)]);
    for (const [n, one] of rods.entries()) expect([spanOf(one, 1), spanOf(one, 0)], `lane ${n}`).toEqual([expect.closeTo(UNDER.I13.at[n]![2], 6), expect.closeTo(2 * D.rod, 6)]);
    expect(Math.max(...UNDER.I13.at.map((place) => place[2]))).toBe(UNDER.I13.at[1][2]);
    expect(2 * D.rod * 30 * BOX_FILL.icon).toBeGreaterThanOrEqual(1.5);
    expect(Object.entries(UNDER).filter(([, row]) => 'drop' in row && 'rod' in row.drop).map(([code]) => code)).toEqual(['I13']);
    // ALONG ITS LEAN (MOTION 4.5, I13: slanted as drawn): as a rod falls it goes sideways by the fall times the lean's tangent, so it slides along its own length; an upright drop falls plumb.
    for (const loop of [0.01, 0.02, 0.04]) for (const [n, pose] of lanes('I13', loop).entries()) { const first = lanes('I13', 0)[n]!, top = Math.max(...UNDER.I13.at.map((place) => place[1])); if (pose && first && pose.size === 1 && first.size === 1) expect(pose.x - UNDER.I13.at[n]![0], `lane ${n} at ${loop}`).toBeCloseTo((top - pose.y) * Math.tan(D.lean), 9); }
    for (const loop of [0.1, 0.3, 0.7]) expect(lanes('I22', loop).slice(0, 2).map((pose) => pose?.x)).toEqual([UNDER.I22.at[0][0], UNDER.I22.at[1][0]]);
    // THE LANES APART (MOTION 4.4: lanes start a seeded fraction apart, held fixed; its test: no two lanes on an icon let go on the same frame, no frame-to-frame change of a lane's offsets): counted at 60 frames a beat over one loop, the frame each lane lets go on (its size full for the first time after it came in) is its own, no two nearer than a tenth of a period, and the same frames at every asking.
    const frames = MOTION.loopBars * MOTION.beatsPerBar * 60, period = D.beat * 60, letsGo = (lane: number): number[] => Array.from({ length: frames }, (_, k) => k).filter((k) => (lanes('I13', k / frames)[lane]?.size ?? 0) === 1 && (lanes('I13', (k + frames - 1) / frames)[lane]?.size ?? 0) < 1);
    const first = UNDER.I13.at.map((_, lane) => letsGo(lane));
    for (const lane of first) expect(lane.length).toBe(frames / period);
    const inPeriod = first.map((lane) => lane[0]! % period).sort((a, b) => a - b), gaps = inPeriod.map((at, n) => (n === 0 ? at + period - inPeriod[inPeriod.length - 1]! : at - inPeriod[n - 1]!));
    expect(new Set(inPeriod).size).toBe(UNDER.I13.at.length);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(period / 10);
    expect(UNDER.I13.at.map((_, lane) => letsGo(lane))).toEqual(first);
    // THE KIT'S PERIOD (MOTION 4.5, I13: lane period 0.5 beat; 4.4: 16 a lane a loop, the period doubled with the reduced-motion word): a lane's rod comes in that many times a loop, the loop closes, and
    // within a period it only falls. The other rows run the kit's 1 beat (MOTION 4.4 `drops`, `beads`, `flakes`: 8 a lane a loop, the period doubled with the word; settings: TEAR.times), whatever the family's count.
    const births = (code: string, reduced: boolean): number => { let count = 0; for (let k = 0; k < 800; k += 1) { const now = lanes(code, k / 800, reduced)[0], next = lanes(code, (k + 1) / 800, reduced)[0]; if ((next?.y ?? -9) > (now?.y ?? -9) + 1e-9) count += 1; } return count; };
    const loopBeats = MOTION.loopBars * MOTION.beatsPerBar;
    expect([births('I13', false), births('I13', true)]).toEqual([loopBeats / D.beat, loopBeats / D.beat / 2]);
    expect([births('I22', false), births('I23', false), births('I20', false), births('I11', false), births('I20', true)]).toEqual([loopBeats, loopBeats, loopBeats, loopBeats, loopBeats / 2]);
    // THE LANES APART (MOTION 4.4: lanes start a seeded fraction apart, held fixed; the lead's ruling of Dec 7, 2026, 2:54 PM MT, (b)): of a row's things no two are coming in or fading together, so the icon never blinks. (Heavy rain's five stand nearer in time: its own line above.)
    for (const code of ['I20', 'I23']) for (let k = 0; k < 800; k += 1) expect(lanes(code, k / 800 / loopBeats).filter((pose) => pose === null || pose.size < 0.999).length, `${code} ${k}`).toBeLessThanOrEqual(1);
    // THE HANG (the lead's rulings of Dec 7, 2026, 5:03 and 5:46 PM MT): a lane starts by its thing's height in the cut, so once a beat all stand as the cut has them. Drizzle's five heights and the mix's three stand too near for every lane to clear the next: two are coming in or fading together for a short share of the beat (MEASURED 0.106 and 0.065 of 800 instants of a beat: 6.4 and 3.9 frames of 60), never three. Carried as a difference from the kit's "held apart".
    for (const [code, share] of [['I11', 0.12], ['I22', 0.07]] as const) {
      const away = Array.from({ length: 800 }, (_, k) => lanes(code, k / 800 / loopBeats).filter((pose) => pose === null || pose.size < 0.999).length);
      expect([Math.max(...away) <= 2, away.filter((count) => count > 1).length / 800 <= share], code).toEqual([true, true]);
    }
    for (const reduced of [false, true]) for (const [n, pose] of lanes('I13', 1, reduced).entries()) { const first = lanes('I13', 0, reduced)[n]!; expect([pose!.x, pose!.y, pose!.size]).toEqual([expect.closeTo(first.x, 9), expect.closeTo(first.y, 9), expect.closeTo(first.size, 9)]); }
  });
  it('makes the list\'s cloud this folder\'s own plate over the picture\'s forms, as wide as the family\'s cloud and on its top, and leaves the ring\'s cloud the family\'s (settings: LIST_CLOUD.outline)', () => {
    const cloudOf = (code: string, where: 'box' | 'ring', scale: Scale, px: number) => piecesOf(code, SPAN, scale, px, where)!.find((one) => one.key === 'cloud')!.mesh();
    const box = (mesh: FamilyMesh) => { let x0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (let i = 0; i < mesh.positions.length; i += 3) { x0 = Math.min(x0, mesh.positions[i]); x1 = Math.max(x1, mesh.positions[i]); y1 = Math.max(y1, mesh.positions[i + 1]); } return { wide: x1 - x0, top: y1 }; };
    for (const code of ['I03', 'I05', 'I09', 'I11', 'I12', 'I17', 'I20', 'I23', 'I27'] as const) {
      const list = cloudOf(code, 'box', 'small', 30);
      expect(list.indices.length / 3, code).toBe(8 * LIST_CLOUD.outline.steps);
      expect(volume(list), code).toBeGreaterThan(0);
      expect((list as FamilyMesh & { lobes: readonly unknown[] }).lobes.length, code).toBe(LIST_CLOUD.outline.of.filter((form) => form[4] > 0).length);
    }
    // The family's cloud gives the width and the top, read from its own mesh; the plate's outline is cut in `steps` points, so its box is the forms' to within a step's chord.
    const family = iconPieces('I12', SPAN, 'small', 'one').find((piece) => piece.name === 'cloud')!.mesh, own = box(cloudOf('I12', 'box', 'small', 30)), theirs = box(family);
    expect(own.wide / theirs.wide).toBeGreaterThan(0.97);
    expect(own.wide / theirs.wide).toBeLessThanOrEqual(1 + 2 * LIST_CLOUD.outline.grow + 1e-6);
    expect(Math.abs(own.top - theirs.top) / theirs.wide).toBeLessThan(0.01 + LIST_CLOUD.outline.grow);
    // The ring's cloud is the family's own mesh: it carries the family's balls, more than the list's forms.
    expect(cloudOf('I12', 'ring', 'medium', 96).indices.length / 3).not.toBe(8 * LIST_CLOUD.outline.steps);
    // I09 (the lead's trial of Dec 6, 2026, 12:08 PM MT, ruled in at 12:17 PM MT): the moon behind the list's cloud is this folder's own crescent cut coarser, which frees the triangles the finer cloud takes; the whole icon stays under 1,200, and the ring's moon behind its cloud keeps the moon's own cut.
    const count = (code: string, where: 'box' | 'ring', scale: Scale, px: number, key: (k: string) => boolean) => piecesOf(code, SPAN, scale, px, where)!.filter((one) => key(one.key)).reduce((sum, one) => sum + one.mesh().indices.length / 3, 0);
    const alone = count('I06', 'box', 'small', 30, () => true), behind = count('I09', 'box', 'small', 30, (k) => k.startsWith('moon'));
    expect(behind).toBe(2 * MOON_SHAPES.box.behindCut.sides * (MOON_SHAPES.box.behindCut.steps + 1));
    console.log(`I09 in the list: the moon behind ${behind} (alone ${alone}), the whole icon ${count('I09', 'box', 'small', 30, () => true)}`);
    expect(behind).toBeLessThan(alone);
    expect(count('I09', 'box', 'small', 30, () => true)).toBeLessThanOrEqual(1200);
    expect(count('I09', 'ring', 'medium', 96, (k) => k.startsWith('moon'))).toBe(alone);
    expect(count('I09', 'ring', 'small', 30, (k) => k.startsWith('moon'))).toBe(alone);
  });
  it('fills the list-size cloud with an even field of masses, paler where it is thin, and dresses the ring\'s cloud itself as clear glass over the family\'s mesh and dress (D164, D232; the lead\'s leave of Dec 6, 2026, 3:00 PM MT)', () => {
    for (const code of ['I12', 'I03', 'I09']) {
      const list = piecesOf(code, SPAN, 'small', 30)!.find((piece) => piece.key === 'cloud')!, ring = piecesOf(code, SPAN, 'medium', 96, 'ring')!.find((piece) => piece.key === 'cloud')!;
      expect(list.dress.milk?.bright, code).toBe(LIST_CLOUD.bright);
      // The masses are the round forms the list's cloud is made of, read from the mesh, and the glass's tube draws its inner line in from them (settings: LIST_CLOUD.forms).
      const balls = (list.mesh() as FamilyMesh & { lobes: readonly (readonly number[])[] }).lobes;
      expect(balls.length, code).toBeGreaterThan(2);
      expect(list.dress.milk?.lobes.length, code).toBe(balls.length);
      expect(list.dress.milk!.lobes.map((mass) => mass[0]), code).toEqual(balls.map((ball) => ball[0] * LIST_CLOUD.forms.drawIn));
      expect(list.dress.tube?.lobes?.radiusTimes, code).toBeCloseTo(1 / LIST_CLOUD.forms.soft, 9);
      expect(list.dress.tube?.widthM, code).toBeGreaterThan(0);
      // The list's cloud in the clear dress (settings: CLEAR_CLOUD.list): a part of what is behind seen through it, the rim's width and the vapour's cover from that table.
      expect(list.seeThrough, code).toBe(CLEAR_CLOUD.list.stands); expect(list.dress.arrival?.plain, code).toBe(true); expect(list.dress.milk?.cover, code).toBe(CLEAR_CLOUD.list.cover); expect(list.dress.tube?.bandShare, code).toBe(CLEAR_CLOUD.list.band);
      expect(ring.dress.tube?.widthM, code).not.toBe(list.dress.tube?.widthM);
      expect(ring.dress.milk?.bright, code).not.toBe(LIST_CLOUD.bright);
      // The ring's cloud is the family's mesh in this folder's clear dress (settings: CLEAR_CLOUD): a breath of vapour, never the family's cover; I09's keeps the family's until its moon is seen through it.
      if (code !== 'I09') { expect(ring.dress.milk?.cover, code).toBe(ring.dress.grade === 'light' ? CLEAR_CLOUD.ring.coverLight : CLEAR_CLOUD.ring.cover); expect(ring.dress.rim, code).toBe(CLEAR_CLOUD.ring.rim); expect(ring.seeThrough, code).toBeUndefined(); expect(ring.dress.milk?.billow, code).toBe(CLEAR_CLOUD.ring.billow); }
    }
  });
  it('gives the iPad ring\'s moon no gleam, and every moon the lean of its own picture (D164)', () => {
    expect(piecesOf('I06', SPAN, 'medium', 96, 'ring')!.map((piece) => piece.key)).toEqual([`moon${MOON_SHAPES.ringMedium.size}`]);
    expect(piecesOf('I06', SPAN, 'small', 30)!.map((piece) => piece.key)).toEqual([`moon${MOON_SHAPES.box.size}`]);
    // The line from horn to horn stands off upright by the lean measured on the moon's own picture.
    const lean = (shape: { tiltDeg: number; thick: number }): number => { const line = crescentMiddle(shape), a = line[0], b = line[line.length - 1]; return (Math.atan2(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 180) / Math.PI; };
    for (const shape of Object.values(MOON_SHAPES)) expect(lean(shape)).toBeCloseTo(shape.tiltDeg, 6);
  });
  it('asks the glass\'s grown ring (fault 97, way B) only where its setting names one: the list\'s cloud, the moons by their own number, and no other body', () => {
    const moon = (scale: Scale, px: number, where: 'box' | 'ring' | 'title') => piecesOf('I06', SPAN, scale, px, where)!.find((piece) => piece.key.startsWith('moon'))!;
    const asked = (px: number): number | undefined => (px > 0 ? px : undefined); // 0: the body asks none (the lead's ruling 1 of Dec 6, 2026, 3:33 AM MT: the moons' ring is smooth or off)
    expect(moon('small', 30, 'box').dress.edgeRingPx).toBe(asked(EDGE_RING_PX.moon));
    expect(moon('medium', 96, 'ring').dress.edgeRingPx).toBe(asked(EDGE_RING_PX.moon));
    expect(moon('small', 30, 'box').dress.edgeCoverPx).toBe(EDGE_PX); // the cover inside the outline stays
    expect(piecesOf('I12', SPAN, 'small', 30)!.find((piece) => piece.key === 'cloud')!.dress.edgeRingPx).toBe(asked(EDGE_RING_PX.listCloud));
    expect(moon('medium', 96, 'title').dress.edgeRingPx).toBeUndefined();
    expect(crescentMake(SPAN, 'medium').dress.edgeRingPx).toBeUndefined(); // the make handed out of this folder stays as it was
    for (const piece of piecesOf('I01', SPAN, 'small', 30)!) expect(piece.dress.edgeRingPx, piece.key).toBeUndefined();
  });
  it('fades its own bodies over more pixels than the family does, and its thin bodies over fewer (D174 item 2)', () => {
    expect(EDGE_PX).toBeGreaterThan(SMALL_GLASS.edgeCoverPx);
    expect(THIN_EDGE_PX).toBeLessThan(EDGE_PX);
    expect(clearDress('small', SPAN).edgeCoverPx).toBe(EDGE_PX);
    // To `8bd42ccb` this line pinned `ringMedium.skew` over 1 (a swept body thickest below its middle). The iPad ring's moon is now two discs' crescent, as the picture's is by cut: the inner disc reaches past the outer's outline, so the horns end in points on it.
    const lune = MOON_SHAPES.ringMedium.lune;
    expect(lune.inner + lune.offset).toBeGreaterThan(lune.outer);
    expect(lune.inner - lune.offset).toBeLessThan(lune.outer);
    expect(MOON_SHAPES.ringMedium.thick).toBeCloseTo((lune.outer - (lune.inner - lune.offset)) / 2, 6); // the half thickness at the back is the discs' own
    expect(MOON_SHAPES.ringMedium.size).toBeLessThan(1);
  });
  it('lights its pale bodies by the horizon, not by the vapour\'s zenith fill, and cuts its stars in facets (D185)', () => {
    for (const fill of [SILVER.cloud, SILVER.thin, SILVER.moon, SILVER.star, SILVER.sparkle]) expect(fill[1] * 0.2).toBeGreaterThan(fill[0] * 0.016);
    expect(clearDress('small', SPAN).milk?.fill).toEqual(SILVER.thin);
    const star = piecesOf('I07', SPAN, 'small', 30)!.find((piece) => piece.key === 'star')!;
    expect(star.dress.milk?.fill).toEqual(SILVER.star);
    expect(star.dress.milk?.facet).toBeGreaterThan(0);
  });
});

describe('the small things: the fog\'s bars and the list moon\'s streak (the lead\'s rulings of Dec 8, 2026, 11:48 and 11:53 PM MT)', () => {
  it('a bar of the fog and of the haze is a capsule: closed, every point on its round skin, its normals the capsule\'s own, its ends round and no point', () => {
    for (const bar of [...FOG.bars, ...HAZE.bars]) {
      const mesh = fogBarMesh(SPAN, bar.half, bar.tube), r = bar.tube * SPAN, c = (bar.half - bar.tube) * SPAN;
      expect(openEdges(mesh)).toBe(0);
      expect(volume(mesh)).toBeGreaterThan(0);
      let far = 0;
      for (let i = 0; i < mesh.positions.length; i += 3) {
        const [x, y, z] = [mesh.positions[i], mesh.positions[i + 1], mesh.positions[i + 2]], dx = x - Math.max(-c, Math.min(c, x)), d = Math.hypot(dx, y, z);
        far = Math.max(far, Math.abs(x));
        // On the skin: the capsule's radius from the nearest point of its axis (the closing point of each end stands a hair outside: under a tenth of the radius).
        expect(d).toBeLessThan(r * 1.1);
        expect(d).toBeGreaterThan(r * 0.99 * Math.cos(Math.PI / FOG.sides));
        // The normal looks from the axis's nearest point, on the round ends too.
        expect(mesh.normals[i] * dx + mesh.normals[i + 1] * y + mesh.normals[i + 2] * z).toBeCloseTo(d, 9);
      }
      expect(far / SPAN).toBeGreaterThan(bar.half);
      expect(far / SPAN).toBeLessThan(bar.half + bar.tube * 0.1);
    }
  });
  it('I27: the three bars stand inside the cloud\'s width at rest, at both places; in an icon box they carry the table\'s dimmer light and on the ring the frost\'s own', () => {
    for (const where of ['box', 'ring'] as const) {
      const [cloud, bars] = piecesOf('I27', SPAN, 'small', 30, where)!, made = cloud.mesh();
      let left = Infinity, right = -Infinity;
      for (let i = 0; i < made.positions.length; i += 3) { left = Math.min(left, made.positions[i]); right = Math.max(right, made.positions[i]); }
      for (const bar of FOG.bars) {
        const at = where === 'box' ? FOG.list.cloudAt : FOG.cloudAt;
        expect((bar.x - bar.half - bar.tube * 0.1) * SPAN, where).toBeGreaterThan(left + at[0] * SPAN);
        expect((bar.x + bar.half + bar.tube * 0.1) * SPAN, where).toBeLessThan(right + at[0] * SPAN);
      }
      const look = where === 'box' ? FOG.list : FROST;
      expect([bars.dress.milk?.bright, bars.dress.milk?.sun], where).toEqual([look.bright, look.sun]);
      expect(bars.dress.milk?.cover, where).toBe(FROST.cover);
      // In a box each bar's light is a row of masses of its own, low in the bar and as far as the bar slides; on the ring the frost's one mass.
      const low = bars.dress.milk!.lobes.filter((lobe) => FOG.bars.some((bar) => Math.abs(lobe[1] - (bar.y - FOG.list.low * bar.tube) * SPAN) < 1e-9 && lobe[0] >= (bar.x - bar.half - FOG.slide) * SPAN - 1e-9 && lobe[0] <= (bar.x + bar.half + FOG.slide) * SPAN + 1e-9));
      expect(low.length, where).toBe(where === 'box' ? bars.dress.milk!.lobes.length : 0);
      if (where === 'box') expect(low.length).toBeGreaterThanOrEqual(3 * FOG.bars.length);
    }
    expect(FOG.list.bright).toBeLessThan(FROST.bright);
  });
  it('the list moon\'s streak: the inner row\'s masses swell to the table\'s peak at the table\'s place and stand as before at the horns; the outer row is even; no other place\'s moon has it', () => {
    const look = RIM_LIGHT.list, lobes = crescentBody(SPAN, 'small', 'box', 1).dress.milk!.lobes, outer = lobes.slice(0, look.outer), inner = lobes.slice(look.outer, look.outer + look.inner), second = lobes.slice(look.outer + look.inner);
    expect(inner.length).toBe(look.inner);
    // The second row (Dec 9, 2026: the lab's m14) stands after the two rows: the table's count, no mass over the table's share of the rows' size, thinning to both ends.
    expect(second.length).toBe(look.second.count);
    const base = outer[0][3] / look.outerTimes, mid = second[Math.floor(look.second.count / 2)][3];
    expect(Math.max(...second.map((lobe) => lobe[3]))).toBeLessThanOrEqual(base * look.second.mass);
    expect(second[0][3]).toBeLessThan(mid);
    expect(second[look.second.count - 1][3]).toBeLessThan(mid);
    expect(new Set(outer.map((lobe) => lobe[3])).size).toBe(1);
    const sizes = inner.map((lobe) => lobe[3] / base / look.innerTimes), peak = Math.round(look.swell[0] * look.inner - 0.5);
    expect(Math.max(...sizes)).toBe(sizes[peak]);
    expect(sizes[peak]).toBeGreaterThan(1 + look.swell[2] * 0.99);
    expect(sizes[peak]).toBeLessThanOrEqual(1 + look.swell[2]);
    expect(sizes[0]).toBeCloseTo(1, 3);
    expect(sizes[look.inner - 1]).toBeCloseTo(1, 3);
    for (const [name, other] of Object.entries(RIM_LIGHT)) expect('swell' in other, name).toBe(name === 'list');
    // One glint stands on the inner line at the streak's place; two fainter lights stand between the line and the middle, each side of it, for the second streak.
    const [first] = GLEAM.listMoonGlow, between = GLEAM.listMoonGlow.filter((light) => light.rim < 0 && light.rim > -look.inset);
    expect(Math.abs(first.along - look.swell[0])).toBeLessThan(first.half);
    expect(first.rim).toBe(-look.inset);
    expect(between.length).toBe(2);
    expect(between[0].along).toBeLessThan(first.along);
    expect(between[1].along).toBeGreaterThan(first.along);
    for (const light of between) expect(light.amount).toBeLessThan(first.amount);
  });
});
