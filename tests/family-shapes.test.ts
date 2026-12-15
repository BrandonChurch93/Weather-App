// The small family's shapes, on numbers (kit/03-METHOD.md part 11): every mesh is closed, since glass needs closed
// bodies; its faces turn outward; and every icon stays under the table's triangles and draws at its scale.
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { boltMesh, cloudMesh, dropCollarMesh, dropMesh, hangingDropMesh, openEdges, plateMesh, plateTop, sunBallMesh, sunMesh, sunRaysMesh, sunReach, triangleCount, volume, type FamilyMesh, type Scale } from '../src/world/family/geometry';
import { dressOf, dropJoins, iconPieces, makeOf, plateSparkleAmount } from '../src/world/family';
import { glassFrag } from '../src/world/glass/shaders';
import { GLASS } from '../src/world/glass/settings';
import { BOLT, BUDGET, BUILT_CODES, CLOUD, DROPS, GRADE, ICON, KIND_SUNS, PLATE, RAINS, SMALL_GLASS, NO_CODE, ROW_DAYS, SUN } from '../src/world/family/settings';
import { PLATE_THICK_SHARE } from '../src/scenes/now/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const plates = (config.camera as unknown as { plates: Record<string, { widthM: number; pitchM: number; distanceM: number }> }).plates;
const focal = (config.camera as unknown as { focalPx: Record<string, number> }).focalPx;
const SCALES: Scale[] = ['medium', 'small'];
const finite = (mesh: FamilyMesh) => [...mesh.positions, ...mesh.normals, ...mesh.radius].every(Number.isFinite);
const unit = (mesh: FamilyMesh) => { let worst = 0; for (let v = 0; v < mesh.normals.length; v += 3) worst = Math.max(worst, Math.abs(Math.hypot(mesh.normals[v], mesh.normals[v + 1], mesh.normals[v + 2]) - 1)); return worst; };
/** The share of triangles whose face turns the way its corners' normals point. */
const outward = (mesh: FamilyMesh) => {
  const P = mesh.positions, N = mesh.normals, I = mesh.indices; let good = 0;
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
    const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], w = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
    const face = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const n = [N[a] + N[b] + N[c], N[a + 1] + N[b + 1] + N[c + 1], N[a + 2] + N[b + 2] + N[c + 2]];
    if (face[0] * n[0] + face[1] * n[1] + face[2] * n[2] > 0) good += 1;
  }
  return good / (I.length / 3);
};

describe('family shapes: closed bodies for the one glass', () => {
  const width = plates.desktop.widthM, span = width * ICON.spanShare;
  const shapes: [string, () => FamilyMesh][] = [['plate', () => plateMesh(width, width * PLATE_THICK_SHARE)], ['bolt', () => boltMesh(span * BOLT.heightShare)]];
  for (const scale of SCALES) shapes.push([`sun ${scale}`, () => sunMesh(span, scale)], [`sun ball ${scale}`, () => sunBallMesh(span, scale)], [`sun rays ${scale}`, () => sunRaysMesh(span, scale)], [`cloud ${scale}`, () => cloudMesh(span, scale)], [`drop ${scale}`, () => dropMesh(span * DROPS.heightShare, scale)]);
  for (const lane of DROPS.lanes) shapes.push([`hanging drop, reach ${lane.reach}`, () => hangingDropMesh(span * DROPS.heightShare * lane.reach, span * DROPS.headShare, span * DROPS.neckShare, 'medium')]);
  for (const lane of DROPS.lanes) shapes.push([`a hanging drop's join with the cloud, reach ${lane.reach}`, () => dropCollarMesh(span * DROPS.heightShare * lane.reach, span * DROPS.headShare, span * DROPS.neckShare, 'medium')]);
  for (const [name, make] of shapes) {
    it(`${name}: every edge is shared by two triangles, once each way; the faces turn outward; no number is missing`, () => {
      const mesh = make();
      expect(openEdges(mesh)).toBe(0);
      expect(volume(mesh)).toBeGreaterThan(0);
      expect(finite(mesh)).toBe(true);
      expect(unit(mesh)).toBeLessThan(1e-3);
      expect(outward(mesh)).toBeGreaterThan(0.99);
      expect(mesh.radius.every((r) => r > 0)).toBe(true);
    });
  }
  it('a hanging drop ends in a point above its neck: nothing above the narrowest is wider than the neck, so a drop let go falls as a teardrop and not as a flask (LAB, D1471)', () => {
    for (const lane of DROPS.lanes) {
      const height = span * DROPS.heightShare * lane.reach, neck = span * DROPS.neckShare, mesh = hangingDropMesh(height, span * DROPS.headShare, neck, 'medium');
      const P = mesh.positions, neckY = -height / 2 + height * DROPS.neckAtShare;
      let widest = 0, top = -Infinity, topR = Infinity;
      for (let v = 0; v < P.length; v += 3) {
        const r = Math.hypot(P[v], P[v + 2]);
        if (P[v + 1] > neckY + 1e-9) widest = Math.max(widest, r);
        if (P[v + 1] > top + 1e-7) { top = P[v + 1]; topR = r; } else if (Math.abs(P[v + 1] - top) <= 1e-7) topR = Math.max(topR, r);
      }
      expect(widest).toBeLessThanOrEqual(neck * (1 + 1e-5));
      expect(top).toBeLessThan(height / 2); // the point stops short of the cloud's foot: the thread above it is the join's
      expect(top).toBeGreaterThan(neckY);
      expect(topR).toBeLessThan(1e-7);
      // The widening is a body of its own at the cloud's foot: its top is its origin, it is the neck's width where the neck is narrowest and `joinTimes` that at its widest.
      const J = dropCollarMesh(height, span * DROPS.headShare, neck, 'medium').positions;
      let high = -Infinity, most = 0;
      for (let v = 0; v < J.length; v += 3) { high = Math.max(high, J[v + 1]); most = Math.max(most, Math.hypot(J[v], J[v + 2])); }
      expect(high).toBeCloseTo(0, 7);
      expect(most / neck).toBeCloseTo(DROPS.joinTimes, 4);
    }
  });
  it('the joins are the last pieces of the drops\' one mesh, one for each lane, where the glass has pieces for them; an icon of more lanes, a small icon, flakes and beads have none', () => {
    const last = (code: 'I12' | 'I13' | 'I20' | 'I23', scale: 'medium' | 'small') => { const of = iconPieces(code, span, scale, 'one').find((piece) => piece.place === 'drop')!.mesh.piece!; return of[of.length - 1]; };
    expect(dropJoins('I12', 'medium')).toBe(true);
    expect(last('I12', 'medium')).toBe(2 * DROPS.lanes.length - 1);
    expect(last('I12', 'small')).toBe(DROPS.lanes.length - 1);
    expect(dropJoins('I13', 'medium')).toBe(false);
    expect(last('I13', 'medium')).toBe(RAINS.I13.lanes.length - 1);
    expect(dropJoins('I20', 'medium')).toBe(false);
    expect(dropJoins('I23', 'medium')).toBe(false);
  });

  it('the plate is as wide and as thick as the object it is drawn for, and its rim is round', () => {
    for (const layout of LAYOUTS) {
      const w = plates[layout].widthM, t = w * PLATE_THICK_SHARE, mesh = plateMesh(w, t);
      let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
      for (let v = 0; v < mesh.positions.length; v += 3) { x0 = Math.min(x0, mesh.positions[v]); x1 = Math.max(x1, mesh.positions[v]); y0 = Math.min(y0, mesh.positions[v + 1]); y1 = Math.max(y1, mesh.positions[v + 1]); }
      expect(x1 - x0).toBeCloseTo(w, 6);
      expect(y1 - y0).toBeCloseTo(t, 6);
      // A round rim: the widest ring is neither at the top nor at the foot.
      const widest = [...mesh.positions].findIndex((_, i) => i % 3 === 0 && Math.abs(mesh.positions[i] - x1) < 1e-9);
      expect(Math.abs(mesh.positions[widest + 1])).toBeLessThan(t / 2 - 1e-6);
    }
  });

  it('the plate has a wide rolled lip standing over a sunk flat top, with no crease and nothing standing on the top', () => {
    const w = plates.desktop.widthM, t = w * PLATE_THICK_SHARE, mesh = plateMesh(w, t), top = plateTop(w, t);
    expect(top.lip - top.floor).toBeCloseTo(w * PLATE.dishDepthShare, 9);
    // The icons' stand is unmoved by the dish's depth: a named share under the crown, over the floor.
    expect(top.lip - top.dish).toBeCloseTo(w * PLATE.standDepthShare, 9);
    expect(top.dish).toBeGreaterThanOrEqual(top.floor);
    // Heights on the top face by distance from the middle: the rim's crown, and the flat floor everywhere inside the lip (nothing stands on it).
    let crown = -Infinity, inside = -Infinity, low = Infinity;
    for (let v = 0; v < mesh.positions.length; v += 3) {
      const r = Math.hypot(mesh.positions[v], mesh.positions[v + 2]), y = mesh.positions[v + 1];
      if (r > w / 2 - w * PLATE.rimWidthShare) crown = Math.max(crown, y);
      if (y > 0 && r <= w / 2 - w * PLATE.ringAtShare + 1e-9) { inside = Math.max(inside, y); low = Math.min(low, y); }
    }
    expect(crown).toBeCloseTo(t / 2, 6);
    expect(inside).toBeCloseTo(top.floor, 6);
    expect(low).toBeCloseTo(top.floor, 6);
    // The rolled lip hollows into the top with no crease: it ends flat on the floor, inside the reach the drops and the icons keep.
    const rr = (w * PLATE.rimWidthShare) / 2, turn = PLATE.lipTurnDeg * (Math.PI / 180), hollow = (w * PLATE.dishDepthShare) / (1 - Math.sin(turn)) - rr;
    expect(hollow).toBeGreaterThan(0);
    expect(rr - (rr + hollow) * Math.cos(turn)).toBeLessThan(w * PLATE.ringAtShare);
    // The plate takes no cover at its outline: that cover fades the rim's edge-on crown into the sea behind the glass, inside the plate (the dashed dark line of the lead's order of Dec 6, 2026, 4:11 AM MT).
    expect(PLATE.edgeCoverPx).toBe(0);
  });

  it('the wall\'s warm points are Desktop\'s and iPad\'s: none on a plate whose icon is small, the iPhone\'s (gate 18\'s iPhone still: coarse crumbs where approved iPhone 01 has clean plates)', () => {
    expect(PLATE.sparkle.smallAmount).toBe(0);
    expect(PLATE.sparkle.amount).toBeGreaterThan(0);
    for (const layout of LAYOUTS) {
      const widthPx = (plates[layout].widthM * focal[layout]) / plates[layout].distanceM;
      expect(plateSparkleAmount(widthPx)).toBe(layout === 'iphone' ? PLATE.sparkle.smallAmount : PLATE.sparkle.amount);
    }
    // The iPhone's plate itself is over 48 CSS px wide (medium): the plate's own scale would not tell it from the others (the first mend's fault).
    expect((plates.iphone.widthM * focal.iphone) / plates.iphone.distanceM).toBeGreaterThan(BUDGET.smallPx);
    // No points on the top anywhere.
    expect(PLATE.sparkle.top.times).toBe(0);
    // The points stand as upright ticks (the lead's order 1 of 1:59 PM MT, (b)): a cell taller than wide, by the glass's one number, which stands in the slab's point line.
    expect(PLATE.sparkle.tall).toBeGreaterThan(1);
    expect(glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabMore: true })).toContain('q.y /= uSlabSparkTall;');
  });

  it('the plate\'s wall carries its named shallow rounds one over the other, each widest at its middle and drawn in where two meet, and the plate is no wider for them', () => {
    const w = plates.desktop.widthM, t = w * PLATE_THICK_SHARE, mesh = plateMesh(w, t), rounds = PLATE.wallRounds;
    const h = t / 2, from = -(h - t * PLATE.footRoundShare), to = h - (w * PLATE.rimWidthShare) / 2, each = (to - from) / rounds.count;
    // The lead's order of Dec 6, 2026, 4:47 AM MT, A (two or three level lines on the wall), then his six points of 8:27 AM MT, (1) "the mid wall line OUT": one round, so no two meet on the wall.
    expect(rounds.count).toBeGreaterThanOrEqual(1); expect(rounds.count).toBeLessThanOrEqual(3);
    expect(rounds.steps % 2).toBe(0); expect(to).toBeGreaterThan(from);
    const widestAt = (y: number): number => {
      let r = 0;
      for (let v = 0; v < mesh.positions.length; v += 3) if (Math.abs(mesh.positions[v + 1] - y) < 1e-7) r = Math.max(r, Math.hypot(mesh.positions[v], mesh.positions[v + 2]));
      return r;
    };
    let widest = 0;
    for (let v = 0; v < mesh.positions.length; v += 3) widest = Math.max(widest, Math.hypot(mesh.positions[v], mesh.positions[v + 2]));
    expect(widest).toBeCloseTo(w / 2, 7);
    const turn = rounds.turnDeg * (Math.PI / 180), drawnIn = (each / (2 * Math.sin(turn))) * (1 - Math.cos(turn));
    for (let k = 0; k < rounds.count; k++) expect(widestAt(from + each * (k + 0.5))).toBeCloseTo(w / 2, 7);
    for (let k = 1; k < rounds.count; k++) expect(widestAt(from + each * k)).toBeCloseTo(w / 2 - drawnIn, 7);
    // Shallow: each turns less than a quarter turn from the level, and what it is drawn in by is finer than the rim's bead.
    expect(rounds.turnDeg).toBeLessThan(60); expect(drawnIn).toBeLessThan((w * PLATE.rimWidthShare) / 2);
  });

  it('the icon\'s sun has the 12 rays of FRI\'s sun on the three approved Now pages (counted by lab/family/rays.py, T 12; the lead\'s ruling of Dec 8, 2026, 10:58 PM MT, item 4: RAYS TWELVE; 14 before, fault 260), built alike, each the one reach of the box of the sun taken of the reaches read off I01 (sunReach) and none bent (the lead\'s ruling D1188 of Dec 13, 2026: before it of unequal reach, the longest to the sun\'s whole width)', () => {
    expect(SUN.rays).toBe(12);
    expect(SUN.reach.length).toBe(SUN.rays); expect('bend' in SUN).toBe(false);
    expect(new Set(SUN.reach).size).toBeGreaterThan(4);
    const mesh = sunRaysMesh(1, 'medium');
    let widest = 0;
    for (let v = 0; v < mesh.positions.length; v += 3) widest = Math.max(widest, Math.hypot(mesh.positions[v], mesh.positions[v + 1]));
    expect(widest).toBeCloseTo(SUN.rayToShare * sunReach(), 6);
  });

  it('the row\'s small sun alone has the longer rays (the lead\'s rule of Dec 8, 2026, 8:18 PM MT): `iconPieces` asked without a shape has the one reach at both sizes, as the small icons\' seat asks it; with `SUN.rowSmall` the rays are longer and the ball is the same', () => {
    const far = (mesh: { positions: ArrayLike<number> }): number => { let widest = 0; for (let v = 0; v < mesh.positions.length; v += 3) widest = Math.max(widest, Math.hypot(mesh.positions[v], mesh.positions[v + 1])); return widest; };
    const plain = iconPieces('I01', 1, 'small', 'one')[0], row = iconPieces('I01', 1, 'small', 'one', undefined, undefined, SUN.rowSmall)[0];
    expect(far(plain.mesh)).toBeCloseTo(far(iconPieces('I01', 1, 'medium', 'one')[0].mesh), 6);
    expect(far(row.mesh) / far(plain.mesh)).toBeCloseTo(SUN.rowSmall.rayToShare / SUN.rayToShare, 2);
    expect(row.acrossM).toBe(plain.acrossM);
  });

  it('ruling D77: medium bodies are drawn at the full grade and small ones at light; the ball is amber and the thunder cloud\'s body is darker than the white cloud\'s', () => {
    expect(GRADE.medium).toBe('full'); expect(GRADE.small).toBe('light');
    const of = (code: 'I01' | 'I12' | 'I17', name: string) => dressOf(iconPieces(code, 0.05, 'medium').find((piece) => piece.name === name)!, 'medium');
    expect(of('I01', 'sun').absorbPerM![2]).toBeGreaterThan(of('I01', 'sun').absorbPerM![0]);
    expect(of('I17', 'cloud').milk!.bright).toBeLessThan(of('I12', 'cloud').milk!.bright);
  });

  it('ruling D80, the small bodies\' glass: every solid bends by its true radius, the ball\'s amber is told along its own chord, the plate is a slab', () => {
    const span = 0.05, of = (code: 'I01' | 'I12' | 'I17', name: string) => dressOf(iconPieces(code, span, 'medium').find((piece) => piece.name === name)!, 'medium');
    for (const one of [of('I01', 'sun'), of('I12', 'drop0'), of('I17', 'bolt')]) {
      expect(one).toMatchObject({ body: 'solid', grade: 'full', floorM: SMALL_GLASS.floorM });
      expect(one.floorM!).toBeLessThan(span * DROPS.neckShare);
    }
    // Across the amber body's own middle the glass takes SUN.amberAcross.
    const ball = of('I01', 'sun'), middle = 2 * span * SUN.aloneShare * SUN.ballShare * SUN.bodyShare;
    ball.absorbPerM!.forEach((v, c) => expect(v * middle).toBeCloseTo(SUN.amberAcross[c], 6));
    expect(ball.reachM).toBe(SUN.rayReachM); expect(SUN.rayReachM).toBeLessThan(SMALL_GLASS.fingerReachM);
    // The bolt is a thick solid that bends by half its narrowest arm.
    expect(of('I17', 'bolt').slabM).toBeUndefined(); expect(boltMesh(span * BOLT.heightShare).radius[0]).toBeCloseTo((span * BOLT.heightShare * BOLT.narrowShare) / 2, 6);
    // A flat face carries the flat radius, so the glass reads it as a slab's; the plate's rolled rim keeps its own.
    const plate = plateMesh(0.1, 0.012);
    let flats = 0, rounds = 0;
    for (const r of plate.radius) { if (r === SMALL_GLASS.flatRadiusM) flats += 1; else if (r < 0.01) rounds += 1; }
    expect(flats).toBeGreaterThan(0); expect(rounds).toBeGreaterThan(0);
    expect(PLATE.body).toBe('solid');
  });

  it('glass with a body (the lead\'s ruling of 3:48 AM): the cloud is clear glass with a white body summed through its own balls, the ball keeps no image and glows, nothing but the sun glows', () => {
    const span = 0.05, of = (code: 'I01' | 'I12' | 'I17', name: string) => dressOf(iconPieces(code, span, 'medium').find((piece) => piece.name === name)!, 'medium');
    const cloud = of('I12', 'cloud'), mesh = cloudMesh(span * CLOUD.aloneShare, 'medium');
    expect(cloud.body).toBe('solid'); expect(cloud.milk!.lobes.length).toBe(CLOUD.lobes.length);
    // Each soft mass of the vapour stands drawn in from its lobe's middle, its soft radius leaves the clear rim, and all lie inside the mesh's box.
    cloud.milk!.lobes.forEach((mass, n) => {
      const W = span * CLOUD.aloneShare, lobe = mesh.lobes[n];
      expect(mass[3]).toBeCloseTo(CLOUD.milk.softShare * Math.max(lobe[3] - W * CLOUD.milk.rimShare, W * CLOUD.milk.leastShare), 9);
      expect(mass[0]).toBeCloseTo(lobe[0] * CLOUD.milk.drawIn, 9); expect(mass[1]).toBeCloseTo(lobe[1] * CLOUD.milk.drawIn, 9);
      expect(mass[3]).toBeGreaterThan(0); expect(Math.abs(mass[0]) + mass[3]).toBeLessThan(W / 2);
    });
    // Across the widest mass's middle the light is taken to 1/e `depthAcross` times, and it never closes: a third of what is behind shows through.
    expect(cloud.milk!.sigmaPerM * Math.sqrt(Math.PI) * Math.max(...cloud.milk!.lobes.map((mass) => mass[3]))).toBeCloseTo(CLOUD.milk.depthAcross, 6);
    // The lead's D165 had the mass opaque enough to be the palest thing in the row (0.8 at least); the lead's order of Dec 5, 2026, 10:18 PM MT overrules it ("the mass no longer matte and opaque: the sea and sky show
    // through its thin parts"): never wholly closed; the thunder cloud's covers more. The lead's seventh order, item 4 (Dec 6, 2026: "the clouds' faces: clear, not pale") takes the floor from two fifths to three tenths.
    expect(cloud.milk!.cover).toBeGreaterThanOrEqual(0.3); expect(cloud.milk!.cover).toBeLessThan(1); expect(of('I17', 'cloud').milk!.cover).toBeGreaterThan(cloud.milk!.cover);
    // The sun: one body, one draw; its fire is the one inner light, about a ball of the sun's own radius; nothing else carries one.
    const ball = of('I01', 'sun');
    expect(iconPieces('I01', span, 'medium').length).toBe(1); expect(iconPieces('I01', span, 'small').length).toBe(1);
    // The lead's order eight, item 2 (Dec 6, 2026: "flat beige rays that read as paper; the picture's are rays of clear glass with bright edges"): the sun keeps most of the picture behind it, so a ray is seen through; the ball's amber body covers its own middle.
    expect(ball.blur).toBe(SUN.blur); expect(SUN.blur).toBeLessThan(0.5); expect(ball.fire!.rgb[0]).toBe(SUN.glow); expect(ball.fire!.radiusM).toBeCloseTo(span * SUN.aloneShare * SUN.ballShare, 9);
    expect(ball.fire!.bodyShare).toBeLessThan(1); // The first look's fault 67 (Dec 5, 2026, 8:27 PM MT): the rays carry a named share of the ball's ONE inner light again (the glass's `fire.root`), under a third of it; no second lamp.
    expect(ball.fire!.root).toBe(SUN.rayLight); expect(SUN.rayLight).toBeGreaterThan(0); expect(SUN.rayLight).toBeLessThan(1 / 3); expect(ball.fire!.rootReach).toBe(SUN.rayLightReach);
    // The lead's order of Dec 5, 2026, 9:12 PM MT: the led light is pale (a named share left uncoloured) and gathered at a ray's edges (a named share), both shares of one.
    expect(ball.fire!.rootPale).toBe(SUN.rayPale); expect(ball.fire!.rootEdge).toBe(SUN.rayEdge); expect(SUN.rayPale).toBeGreaterThan(0); expect(SUN.rayPale).toBeLessThanOrEqual(1); expect(SUN.rayEdge).toBeGreaterThanOrEqual(0); expect(SUN.rayEdge).toBeLessThanOrEqual(1);
    // The lead's seventh order (Dec 6, 2026): the ball's seed bubbles stand inside its coloured body, at most four, their peak no over the small glint's (item 3); the fire stands off the middle, inside the body, as a soft star (item 7);
    // the cloud's own glint at the medium scale is the small scale's, under the other bodies' (item 5: the haze past the outline).
    expect(ball.bubbles!.at.length).toBeGreaterThan(0); expect(ball.bubbles!.at.length).toBeLessThanOrEqual(4);
    for (const b of ball.bubbles!.at) { expect(Math.hypot(b[0], b[1], b[2]) + b[3]).toBeLessThan(ball.fire!.radiusM * SUN.bodyShare); expect(b[3]).toBeGreaterThan(0); }
    expect(ball.bubbles!.gain * Math.max(1, ball.bubbles!.rim + ball.bubbles!.fill)).toBeLessThanOrEqual(SMALL_GLASS.glint.gain * 1.1 + 1e-9);
    expect(of('I12', 'cloud').bubbles).toBeUndefined();
    expect(ball.fire!.coreAt).toEqual(KIND_SUNS.sunny.fire.coreAt); expect(Math.hypot(...SUN.coreAt)).toBeGreaterThan(0); expect(Math.hypot(...SUN.coreAt)).toBeLessThan(SUN.bodyShare);
    expect(ball.fire!.arms).toEqual(KIND_SUNS.sunny.fire.arms); expect(ball.fire!.swirl).toEqual(SUN.swirl); expect(SUN.arms.share).toBeGreaterThan(0); expect(SUN.arms.share).toBeLessThan(1);
    expect(of('I12', 'cloud').glint).toEqual(CLOUD.glint); expect(CLOUD.glint.gain).toBeLessThan(SMALL_GLASS.glint.gain); expect(ball.glint).toEqual(SMALL_GLASS.glint);
    // The lead's piece 16 item 1: the sun's glow reaches what stands by it through light() only: the plate's wet top reads light()'s nearby by a named share, at its own point and normal.
    expect(PLATE.topNear).toBeGreaterThan(0); expect(glassFrag(0, false, 'solid', false, { floorM: SMALL_GLASS.floorM, small: true })).toContain('if(uSlabNear > 0.0) refl += L.nearby * (uSlabNear * slabUp * slabWet);');
    expect(glassFrag(0, false, 'solid', false)).not.toContain('uSlabNear');
    for (const one of [cloud, of('I17', 'cloud'), of('I12', 'drop0'), of('I17', 'bolt')]) expect(one.fire).toBeUndefined();
    // The shader carries a body's words only where a dress names one.
    const clear = glassFrag(0, false, 'solid', false, { floorM: SMALL_GLASS.floorM, small: true });
    expect(clear).not.toContain('uBodyRead'); expect(clear).not.toContain('uMilk');
    const bodied = glassFrag(0, false, 'solid', false, { floorM: SMALL_GLASS.floorM, small: true, body: 0 });
    expect(bodied).toContain('uBodyRead'); expect(bodied).not.toContain('uMilkLobe'); expect(bodied).not.toContain('uFire');
    expect(glassFrag(0, false, 'solid', false, { floorM: SMALL_GLASS.floorM, small: true, body: 0, fire: true })).toContain('uFireBody');
    expect(glassFrag(1, false, 'solid', false, { small: true, body: 7 })).toContain('uniform vec4 uMilkLobe[7]');
  });

  it('the small bodies\' glass leaves every large body\'s shader as it was: no word of it where a dress names none of its settings', () => {
    for (const src of [glassFrag(0, true), glassFrag(1, false), glassFrag(0, false, 'solid', false), glassFrag(1, false, 'shell', false)]) {
      expect(src).toContain('float R = max(vR, uFloorM);'); expect(src).not.toContain('uSlabM'); expect(src).not.toContain('isSlab');
    }
    expect(GLASS.floorM).toBe(0.02);
    const small = glassFrag(0, false, 'solid', false, { floorM: SMALL_GLASS.floorM, small: true });
    expect(small).toContain('float R = max(vR, uFloorM);'); expect(small).toContain('isSlab ? uSlabReach : uOwnReach');
    // One glass still: the small solid differs from the large one between the two marks of the solid branch, and by
    // its own cover at the outline (D127 item 4: one block before the colour is written, behind `uEdgeCover`), only.
    // A leaned body's own normal matrix (D111, D127 item 5): one line after the normal, taken only where the model is sheared.
    const lean = small.slice(small.indexOf('  if(abs(dot(modelMatrix[0].xyz, modelMatrix[2].xyz))'), small.indexOf('  float ci = max(dot(-V, N), 0.0);'));
    expect(lean).toContain('transpose(leanInv)'); expect(lean.length).toBeLessThan(220);
    const cover = small.slice(small.indexOf('  if(uEdgeCover > 0.0){'), small.indexOf('  gl_FragColor = vec4(col, 1.0);'));
    expect(cover).toContain('fwidth'); expect(cover.length).toBeLessThan(400);
    const large = glassFrag(0, false, 'solid', false), cut = (text: string) => text.slice(0, text.indexOf('#if SOLID == 1')) + text.slice(text.indexOf('#else\n  float Ri = R - w;'));
    expect(cut(small).replace(cover, '').replace(lean, '').replace('uniform float uTubeSun; uniform float uSlabM, uSlabReach, uOwnReach, uSlabMirror, uSlabDew, uSlabNear, uEdgeCover; uniform vec3 uSlabEdge; uniform vec4 uSlabLine; uniform vec2 uSlabLineMore; uniform vec3 uSlabRipple; uniform vec4 uSlabDrops; uniform vec4 uSlabFill; uniform vec2 uSmallGlint; uniform mat4 modelMatrix;\n', '').replace(/\/\/ The glint of a small body[^\n]*\nfloat smallGlint[^\n]*\n/, '')).toBe(cut(large));
    expect(large).not.toContain('uEdgeCover');
    // Seed bubbles (the lead's seventh order, item 3; agreed with the world's builder): their uniforms, their function and their one line stand only in the text of a dress that names them; every other text is the same to the letter.
    const bubbled = glassFrag(0, false, 'solid', false, { floorM: SMALL_GLASS.floorM, small: true, bubbles: true });
    expect(small).not.toContain('uSmallBubble'); expect(large).not.toContain('uSmallBubble');
    expect(bubbled).toContain('uniform vec4 uSmallBubble[4]; uniform vec4 uSmallBubbleLook;');
    const line = '  refl += sunNow * smallBubbles(vWp, V, L.sunDir);\n';
    expect(bubbled.split(line).length).toBe(2);
    expect(bubbled.indexOf(line)).toBe(bubbled.indexOf('  refl += sunNow * smallGlint(rdSmall, L.sunDir);\n') + '  refl += sunNow * smallGlint(rdSmall, L.sunDir);\n'.length);
    const own = bubbled.slice(bubbled.indexOf('uniform vec4 uSmallBubble[4]'), bubbled.indexOf('\n}\n', bubbled.indexOf('float smallBubbles(')) + 3);
    expect(bubbled.replace(own, '').replace(line, '')).toBe(small);
    expect(own).not.toContain('uBehind'); expect(own).not.toContain('texture2D');
    // The fire off its axis and its arms (the seventh order, item 7; agreed with the world's builder): two uniforms beside uFireCore, declared only where a fire is compiled, read only inside the core's own line.
    const fired = glassFrag(0, false, 'solid', false, { floorM: SMALL_GLASS.floorM, small: true, body: 0, fire: true }), plain = glassFrag(0, false, 'solid', false, { floorM: SMALL_GLASS.floorM, small: true, body: 0 });
    expect(fired).toContain('uniform vec3 uFireCore, uFireCoreAt, uFireArms, uFireGold; uniform vec4 uFireEdge;');
    expect(plain).not.toContain('uFireCoreAt'); expect(small).not.toContain('uFireArms'); expect(large).not.toContain('uFireCoreAt');
    const core = fired.split('\n').filter((row) => !row.trim().startsWith('//') && (row.includes('uFireCoreAt') || row.includes('uFireArms')));
    expect(core.length).toBe(2);
    expect(core[1].trim().startsWith('if(uFireCore.x > 0.0){')).toBe(true);
    expect(core[1]).toContain('mat3(modelMatrix) * uFireCoreAt * fRb'); expect(core[1]).toContain('if(uFireArms.y != 0.0 && fcd.x * fcd.x + fcd.y * fcd.y > 1e-12)');
  });

  it('prints the exact triangles and draws of every object (the readout the lead asked for)', () => {
    const w = plates.desktop.widthM, rows: string[] = [`plate: ${triangleCount(plateMesh(w, w * PLATE_THICK_SHARE))} triangles, 1 draw`];
    for (const scale of SCALES) for (const code of BUILT_CODES) {
      const pieces = iconPieces(code, w * ICON.spanShare, scale);
      rows.push(`${code} ${scale}: ${pieces.reduce((sum, p) => sum + triangleCount(p.mesh), 0)} triangles, ${pieces.length} draws (${pieces.map((p) => `${p.name} ${triangleCount(p.mesh)}`).join(', ')})`);
    }
    console.log(`family triangles and draws\n${rows.join('\n')}`);
    expect(rows.length).toBe(1 + SCALES.length * BUILT_CODES.length);
  });
});

describe('family-count: the table of METHOD part 11', () => {
  it('a plate is a medium object: under 6,000 triangles, one draw', () => {
    const mesh = plateMesh(plates.desktop.widthM, plates.desktop.widthM * PLATE_THICK_SHARE);
    expect(triangleCount(mesh)).toBeLessThanOrEqual(BUDGET.medium.triangles);
    expect(PLATE.steps).toBeGreaterThanOrEqual(32);
  });

  for (const scale of SCALES) for (const code of BUILT_CODES) {
    it(`${code} at ${scale} size is under the table's triangles`, () => {
      const pieces = iconPieces(code, plates.desktop.widthM * ICON.spanShare, scale);
      const triangles = pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh) * piece.draws, 0);
      expect(triangles).toBeLessThanOrEqual(BUDGET[scale].triangles);
    });
  }

  for (const code of BUILT_CODES) {
    it(`${code} at medium size is at most 2 draws, as the platforms' drawer draws it`, () => {
      expect(iconPieces(code, 0.05, 'medium', 'one').reduce((sum, piece) => sum + piece.draws, 0)).toBeLessThanOrEqual(BUDGET.medium.draws);
    });
  }
  it('the rain icon is its cloud and one draw for all its drops: one mesh that names a piece a lane (the glass takes a place for each)', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I12', 0.05, scale, 'one'), each = iconPieces('I12', 0.05, scale);
      expect(pieces.map((piece) => piece.name)).toEqual(['cloud', 'drops']);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBe(2);
      const drops = pieces[1].mesh;
      // A piece a lane, in the lanes' order, each drop whole and about its own middle: the same triangles and the same vertices as the drops drawn one by one.
      expect(drops.piece!.length).toBe(drops.radius.length);
      // Restated Dec 14, 2026 (LAB, D1471; until then: the lanes' count, its last number, and the triangles of the drops drawn one by one): where the icon has its joins with the cloud's foot
      // (`dropJoins`: the medium scale) each lane has one more piece after the lanes' own, the join's closed body, and the mesh holds their triangles too.
      const joins = !dropJoins('I12', scale) ? [] : DROPS.lanes.map((lane) => dropCollarMesh(0.05 * DROPS.heightShare * lane.reach, 0.05 * DROPS.headShare * lane.head, 0.05 * DROPS.neckShare, scale));
      expect(new Set(drops.piece!).size).toBe(DROPS.lanes.length + joins.length);
      expect(Math.max(...drops.piece!)).toBe(DROPS.lanes.length + joins.length - 1);
      expect(triangleCount(drops)).toBe(each.slice(1).reduce((sum, piece) => sum + triangleCount(piece.mesh), 0) + joins.reduce((sum, join) => sum + triangleCount(join), 0));
      let v = 0;
      each.slice(1).forEach((piece, lane) => {
        for (let k = 0; k < piece.mesh.radius.length; k++) expect(drops.piece![v + k]).toBe(lane);
        expect(Array.from(drops.positions.subarray(v * 3, (v + piece.mesh.radius.length) * 3))).toEqual(Array.from(piece.mesh.positions));
        v += piece.mesh.radius.length;
      });
      joins.forEach((join, lane) => { for (let k = 0; k < join.radius.length; k++) expect(drops.piece![v + k]).toBe(DROPS.lanes.length + lane); v += join.radius.length; });
      expect(v).toBe(drops.radius.length);
      // One dress for them all: the lanes wear the same glass.
      for (const piece of each.slice(1)) expect(dressOf(piece, scale)).toEqual(dressOf(pieces[1], scale));
    }
    // The small icons' drawer still takes a drop a piece (its builder's to move): the old form stays the default until it does.
    expect(iconPieces('I12', 0.05, 'medium').length).toBe(1 + DROPS.lanes.length);
  });
  it('the sun behind a cloud is two draws at medium size: the sun is one body, one draw', () => {
    expect(iconPieces('I03', 0.05, 'medium').reduce((sum, piece) => sum + piece.draws, 0)).toBe(2);
  });
  it.todo('small icons at 1 draw each: waits for the kit\'s answer to Q9 of kit/sheets/rainbow.md (a shell and a solid are two dresses today)');

  it('the row is 7 plates and 7 icons at most: 14 medium objects, the table\'s cap', () => {
    // Restated Dec 11, 2026: the count was the stand-in list's length (STAND_IN_SHOWCASE_CODES, ended); it is the row's own most.
    expect(ROW_DAYS).toBe(7);
    expect(ROW_DAYS * 2).toBeLessThanOrEqual(BUDGET.medium.onScreen);
    expect(makeOf(NO_CODE)).toBeNull();
  });
});

describe('family-fine: nothing finer than 1.5 px at the drawn size, as far as geometry can say (law M9)', () => {
  for (const layout of LAYOUTS) {
    it(`${layout}: the thinnest part of each icon is at least 1.5 CSS px`, () => {
      const px = (m: number) => (m * focal[layout]) / plates[layout].distanceM;
      const span = plates[layout].widthM * ICON.spanShare;
      const scale: Scale = px(span) <= BUDGET.smallPx ? 'small' : 'medium';
      expect(scale).toBe(layout === 'iphone' ? 'small' : 'medium');
      // A ray's foot (the sun behind a cloud is the smallest sun), a drop at its widest, the bolt's narrowest arm, the plate's thickness.
      expect(px(2 * SUN.rayFootShare[scale] * SUN.behindShare * span)).toBeGreaterThanOrEqual(BUDGET.finestPx);
      expect(px(scale === 'small' ? 2 * DROPS.radiusShare * DROPS.heightShare * Math.min(...DROPS.lanes.map((lane) => lane.reach)) * span : 2 * DROPS.neckShare * span)).toBeGreaterThanOrEqual(BUDGET.finestPx);
      expect(px(BOLT.narrowShare * BOLT.heightShare * span)).toBeGreaterThanOrEqual(BUDGET.finestPx);
      expect(px(plates[layout].widthM * PLATE_THICK_SHARE * (1 - PLATE.draughtShare))).toBeGreaterThanOrEqual(BUDGET.finestPx);
    });
  }
  it.todo('family-fine on pixels: waits for a drawn icon box cut from a still (the thinnest lit run of pixels of each small icon)');
});
