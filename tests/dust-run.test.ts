// The dust's run along the glass (MOTION 3.15, Leading; src/world/dust/run.ts): what is pure of it.
import { describe, expect, it } from 'vitest';
import { STREAMS } from '../src/world/glass/streams';
import { plumeLong, runDrift, runMesh, runPatterns, runTravel, streamWay, veilHalves } from '../src/world/dust/run';
import { HEAP, RUN } from '../src/world/dust/settings';
import { RUN_FRAG, RUN_VERT } from '../src/world/dust/shaders';
import { SHADE_GLSL, shadeSceneLine } from '../src/world/shared/shade';
import { VAPOUR } from '../src/world/vapour/settings';

describe("the dust's run along the glass", () => {
  it('travels a whole number of pattern lengths a loop, never none, and more in a stronger wind', () => {
    for (const mph of [0, 3, 10, 30, 62, 200]) {
      const patterns = runPatterns(mph, 1, 8);
      expect(Number.isInteger(patterns)).toBe(true);
      expect(patterns).toBeGreaterThanOrEqual(1);
      expect(patterns).toBeLessThanOrEqual(RUN.mostPatterns);
    }
    expect(runPatterns(30, 4, 8)).toBeGreaterThan(runPatterns(10, 4, 8));
    expect(runPatterns(Number.NaN, 1, 8)).toBe(1);
  });

  it("follows each stream's own path: it begins at the tail and ends at the curl's tip, and the way gone only grows", () => {
    STREAMS.three.forEach((stream, index) => {
      const way = streamWay(2, index, RUN.cut[0], RUN.cut[1]);
      expect(way).toHaveLength(RUN.cut[0] + RUN.cut[1]);
      expect(way[0].x).toBeCloseTo(2 * stream.tail[0], 9);
      expect(way[0].y).toBeCloseTo(2 * stream.tail[1], 9);
      expect(way[0].here).toBe(0);
      for (let i = 1; i < way.length; i++) expect(way[i].s).toBeGreaterThan(way[i - 1].s);
      // Round the curl the dust stays within the curl's own reach of where the curl begins.
      const reach = 2 * 2 * Math.max(stream.r0, stream.r1) + 1e-9;
      for (const p of way.slice(RUN.cut[0])) expect(Math.hypot(p.x - 2 * stream.end[0], p.y - 2 * stream.end[1])).toBeLessThanOrEqual(reach);
    });
  });

  it('is one mesh of finite numbers whose plumes lie downwind of their curls and are longer in a stronger wind', () => {
    const mesh = runMesh(2, 30);
    expect([...mesh.positions, ...mesh.run].every(Number.isFinite)).toBe(true);
    expect(Math.max(...mesh.indices)).toBe(mesh.positions.length / 3 - 1);
    expect(plumeLong(60)).toBeGreaterThan(plumeLong(30));
    expect(plumeLong(5)).toBeLessThan(plumeLong(30));
    expect(plumeLong(1000)).toBe(RUN.plume.long * RUN.plume.most);
    // The mesh's rightmost point is a plume's end: past every curl.
    let right = -Infinity;
    for (let i = 0; i < mesh.positions.length; i += 3) right = Math.max(right, mesh.positions[i]);
    const curls = Math.max(...STREAMS.three.map((s) => 2 * (s.end[0] + 2 * Math.max(s.r0, s.r1))));
    expect(right).toBeGreaterThan(curls);
  });

  it('has a second size of billow that drifts a whole number of patterns a loop, never none and never more than the first', () => {
    for (const patterns of [1, 2, 3, 6, 12]) {
      const drift = runDrift(patterns);
      expect(Number.isInteger(drift)).toBe(true);
      expect(drift).toBeGreaterThanOrEqual(1);
      expect(drift).toBeLessThanOrEqual(patterns);
    }
  });

  it("knows how far along its plume each plume's point lies (0 at the curl, 1 at its end), and nothing on a veil; a plume carries less than all its dust", () => {
    const mesh = runMesh(2, 30), points = mesh.positions.length / 3;
    expect(mesh.off).toHaveLength(points);
    let far = 0;
    for (let i = 0; i < points; i++) {
      const row = mesh.run[4 * i + 3]!, off = mesh.off[i]!;
      if (row < STREAMS.three.length || row >= 2 * STREAMS.three.length) expect(off).toBeLessThanOrEqual(0);
      else { expect(off).toBeGreaterThanOrEqual(0); expect(off).toBeLessThanOrEqual(1); far = Math.max(far, off); expect(mesh.run[4 * i + 2]!).toBeLessThanOrEqual(RUN.plume.full * Math.max(RUN.dark.dust, RUN.dark.lesser.dust)); }
    }
    expect(far).toBe(1);
    expect(RUN.plume.full * Math.max(RUN.dark.dust, RUN.dark.lesser.dust)).toBeLessThan(1);
    expect(RUN.tear).toBeGreaterThan(1);
    expect(RUN.clump.at).toBeLessThan(RUN.clump.to);
  });

  it('has a wide soft cloud along each run, begun upwind of the tail, wider than the veil, thinner than it, and gone by the run\'s end', () => {
    const mesh = runMesh(2, 30), points = mesh.positions.length / 3, n = STREAMS.three.length;
    for (let stream = 0; stream < n; stream++) {
      const tail = streamWay(2, stream, RUN.cut[0], RUN.cut[1])[0]!;
      let count = 0, left = Infinity, most = 0, first = -1, last = -1;
      for (let i = 0; i < points; i++) {
        if (mesh.run[4 * i + 3] !== stream + 2 * n) continue;
        if (first < 0) first = i;
        last = i; count++;
        left = Math.min(left, mesh.positions[3 * i]!);
        most = Math.max(most, mesh.run[4 * i + 2]!);
      }
      expect(count).toBe(2 * (RUN.cloud.steps + RUN.cut[0]));
      expect(left).toBeLessThan(tail.x - 0.5 * RUN.cloud.before * 2);
      expect(most).toBeCloseTo(RUN.cloud.full, 5);
      expect(mesh.run[4 * first + 2]).toBe(0);
      expect(mesh.run[4 * last + 2]).toBeLessThan(0.2 * RUN.cloud.full);
      // Upwind of the tail its dust rises evenly, step by step: an eased rise stood as a wall where it was steepest.
      for (let k = 0; k < RUN.cloud.steps; k++) expect(mesh.run[4 * (first + 2 * k) + 2]).toBeCloseTo((RUN.cloud.full * k) / RUN.cloud.steps, 5);
      // It blows in level, from screen left, and bends onto the glass: its upwind end runs level, its last step before the tail runs at the tail's own slant.
      const mid = (k: number): [number, number] => [(mesh.positions[3 * (first + 2 * k)]! + mesh.positions[3 * (first + 2 * k + 1)]!) / 2, (mesh.positions[3 * (first + 2 * k) + 1]! + mesh.positions[3 * (first + 2 * k + 1) + 1]!) / 2];
      const slantOf = (a: [number, number], b: [number, number]): number => Math.atan2(b[1] - a[1], b[0] - a[0]);
      const way = streamWay(2, stream, RUN.cut[0], RUN.cut[1]), tailSlant = Math.atan2(way[1]!.y - way[0]!.y, way[1]!.x - way[0]!.x);
      expect(Math.abs(slantOf(mid(0), mid(1)))).toBeLessThan(0.01);
      expect(mid(1)[0]).toBeGreaterThan(mid(0)[0]);
      expect(slantOf(mid(RUN.cloud.steps - 1), mid(RUN.cloud.steps))).toBeCloseTo(tailSlant * (1 - (0.5 / RUN.cloud.steps / RUN.cloud.turn) ** 2 * (3 - 1 / RUN.cloud.steps / RUN.cloud.turn)), 5);
      for (let k = 0; k < RUN.cloud.steps; k++) expect(Math.abs(slantOf(mid(k), mid(k + 1)))).toBeLessThanOrEqual(Math.abs(tailSlant) + 1e-9);
    }
    expect(RUN.cloud.wide).toBeGreaterThan(RUN.wideLeast);
    // Thinner than the veil: what its thickest place hides (its cover of the veil's thin dust) is less than the veil's thickest.
    expect(RUN.cloud.cover * RUN.thin).toBeLessThan(1);
    // It is as thick as its dust and is not torn, so it comes from nothing evenly and has no front; its thinnest billow keeps a share of it.
    expect(RUN.cloud.least).toBeGreaterThan(0);
    expect(RUN.cloud.least).toBeLessThan(1);
    // Its billows lean and bend, and tear it less than the veil's: no cell's wall stands upright in it.
    // It comes in by streaks: more cells across than its billows have, and some of its dust apart, so its upwind end is no line.
    expect(RUN.cloud.streaks).toBeGreaterThan(RUN.cloud.cells);
    expect(RUN.cloud.reach).toBeGreaterThan(0);
    expect(RUN.cloud.lean).toBeGreaterThan(0);
    expect(RUN.cloud.turn).toBeGreaterThan(0);
    // Its dust is threads finer than its streaks, with some dust left between them, and warmer than the veil's tan (sunlit gold: less green and less blue for its red).
    expect(RUN.cloud.threads).toBeGreaterThan(RUN.cloud.streaks);
    expect(RUN.cloud.fine).toBeGreaterThanOrEqual(1);
    expect(RUN.cloud.between).toBeGreaterThan(0);
    expect(RUN.cloud.between).toBeLessThan(1);
    expect(RUN.cloud.gold[1] / RUN.cloud.gold[0]).toBeLessThan(RUN.albedo[1] / RUN.albedo[0]);
    expect(RUN.cloud.gold[2] / RUN.cloud.gold[0]).toBeLessThan(RUN.albedo[2] / RUN.albedo[0]);
    expect(RUN.cloud.turn).toBeLessThanOrEqual(1);
    expect(RUN.cloud.bend).toBeGreaterThan(0);
    expect(RUN.cloud.tear).toBeLessThan(RUN.tear);
    // The mesh's first points are the wall's one cut pair twice (four points), then the bank's lowest card, then the clouds: drawn first, under the veils and the plumes.
    expect(mesh.run[3]).toBe(RUN.wall.row);
    expect(mesh.run[4 * 4 + 3]).toBe(3 * n + RUN.bank.cards - 1);
  });

  it('has a bank under the lowest stream: the cloud\'s own cards, each lower and thinner than the one before, begun further upwind, back on the stream\'s line by the run\'s end, drawn first', () => {
    const mesh = runMesh(2, 30), points = mesh.positions.length / 3, n = STREAMS.three.length, B = RUN.bank, C = RUN.cloud;
    const lowest = STREAMS.three.reduce((least, stream, index) => (stream.tail[1] < STREAMS.three[least]!.tail[1] ? index : least), 0);
    const of = (row: number): { first: number; last: number; count: number; most: number } => {
      let first = -1, last = -1, count = 0, most = 0;
      for (let i = 0; i < points; i++) if (mesh.run[4 * i + 3] === row) { if (first < 0) first = i; last = i; count++; most = Math.max(most, mesh.run[4 * i + 2]!); }
      return { first, last, count, most };
    };
    const mid = (i: number): [number, number] => [(mesh.positions[3 * i]! + mesh.positions[3 * (i + 1)]!) / 2, (mesh.positions[3 * i + 1]! + mesh.positions[3 * (i + 1) + 1]!) / 2];
    const own = of(lowest + 2 * n);
    expect(B.cards).toBeGreaterThanOrEqual(1);
    expect(B.apart).toBeGreaterThan(0);
    expect(B.before).toBeGreaterThanOrEqual(1);
    expect(B.dust).toBeGreaterThan(0);
    expect(B.dust).toBeLessThanOrEqual(1);
    let before = own.first;
    for (let j = 1; j <= B.cards; j++) {
      const card = of(3 * n + j - 1);
      expect(card.count).toBe(2 * (C.steps + RUN.cut[0]));
      expect(card.most).toBeCloseTo(C.full * B.dust ** j, 5);
      expect(mesh.run[4 * card.first + 2]).toBe(0);
      expect(mesh.run[4 * card.first]).toBeCloseTo(-B.before * C.before, 5);
      // At the tail it lies so far under the stream's own cloud; at the run's end it is on the stream's own line.
      const atTail = mid(card.first + 2 * C.steps), ownTail = mid(own.first + 2 * C.steps);
      expect(atTail[0]).toBeCloseTo(ownTail[0], 5);
      expect(ownTail[1] - atTail[1]).toBeCloseTo(j * B.apart * C.wide * 2, 5);
      const atEnd = mid(card.last - 1), ownEnd = mid(own.last - 1);
      expect(atEnd[0]).toBeCloseTo(ownEnd[0], 5);
      expect(atEnd[1]).toBeCloseTo(ownEnd[1], 5);
      // Drawn before the clouds, the lowest card first of all.
      expect(card.first).toBeLessThan(before);
      before = card.first;
    }
    // Only the wall's four points stand before the bank's lowest card.
    expect(before).toBe(4);
    // The shader takes every row past the plumes' as cloud (`step(5.5, vRun.w)` for three streams).
    expect(RUN_FRAG).toContain('float cloud = step(5.5, vRun.w);');
  });

  it('has a wall behind every other card: far wider than the box, dark in its own shade past a leaning torn line, lit where it faces the light, ended under the horizon', () => {
    const mesh = runMesh(2, 30), points = mesh.positions.length / 3, n = STREAMS.three.length, W = RUN.wall;
    // Its own row, past every other card's, and its four points first of all.
    expect(W.row).toBeGreaterThan(3 * n + RUN.bank.cards - 1);
    let count = 0;
    for (let i = 0; i < points; i++) if (mesh.run[4 * i + 3] === W.row) { count++; expect(i).toBeLessThan(4); }
    expect(count).toBe(4);
    // It reaches from and to its settings, in widths of the box, and is far wider and taller than the box.
    const xs = [0, 1, 2, 3].map((i) => mesh.positions[3 * i]! / 2), ys = [0, 1, 2, 3].map((i) => mesh.positions[3 * i + 1]! / 2);
    expect(Math.min(...xs)).toBeCloseTo(W.x[0], 5);
    expect(Math.max(...xs)).toBeCloseTo(W.x[1], 5);
    expect(Math.min(...ys)).toBeCloseTo(W.y[0], 5);
    expect(Math.max(...ys)).toBeCloseTo(W.y[1], 5);
    expect(W.x[1] - W.x[0]).toBeGreaterThan(12);
    expect(W.y[1] - W.y[0]).toBeGreaterThan(12);
    // It lies behind the glass as the veils do.
    expect(mesh.positions[2]).toBeCloseTo(2 * (STREAMS.three[0]!.z - RUN.behind), 5);
    // Its pattern travels whole lengths a cycle and its billows' periods are whole, so the loop closes.
    expect(Number.isInteger(W.laps)).toBe(true);
    expect(W.laps).toBeGreaterThanOrEqual(1);
    expect(Number.isInteger(W.cells)).toBe(true);
    // Its billows are the vapour's own tile, whole tiles a pattern and a whole number of times finer, so the pattern that travels whole lengths is the one it began with.
    expect(Number.isInteger(W.cells / VAPOUR.noise.bodyPeriods[0]!)).toBe(true);
    expect(W.cells / VAPOUR.noise.bodyPeriods[0]!).toBeGreaterThanOrEqual(1);
    expect(Number.isInteger(W.tile.fine)).toBe(true);
    expect(W.tile.fine).toBeGreaterThan(1);
    expect(RUN_FRAG).toContain('vec4 wide = texture(uVapourNoise, vec3(w, uRunWallTile.w));');
    expect(RUN_FRAG).toContain('uniform highp sampler3D uVapourNoise;');
    // The square cells are gone from the wall: its place is read from the tile alone.
    expect(RUN_FRAG.slice(RUN_FRAG.indexOf('vec3 wallPast('), RUN_FRAG.indexOf('void main(')).includes('runNoise(')).toBe(false);
    // The line's tear is shared whole among the three billows, the widest the most; the forms in the shade are mostly the soft billow's.
    expect(W.tile.tear[0] + W.tile.tear[1] + W.tile.tear[2]).toBeCloseTo(1, 9);
    expect(W.tile.tear[0]).toBeGreaterThan(W.tile.tear[1]);
    expect(W.tile.tear[1]).toBeGreaterThan(W.tile.tear[2]);
    expect(W.tile.grain).toBeLessThan(0.5);
    expect(RUN_FRAG).toContain('dot(uRunWallShare.xyz, vec3(w1, w2, w3)) - 0.5), mix(w2, w3, uRunWallShare.w)');
    // Darker in its shade than on its fringe, hiding more there, and never all.
    expect(W.shade).toBeLessThan(W.lit);
    expect(W.thin).toBeLessThan(W.thick);
    expect(W.thick).toBeLessThanOrEqual(1);
    expect(W.lean).toBeGreaterThan(0);
    // The billows move the line half of `tear` to either side; the dust comes in over more than that, so a fold of the line is no island with an edge (D1005 term 4), and over less than twice `tear`, so the line is still torn and not level.
    expect(W.soft).toBeGreaterThan(W.tear / 2); expect(W.soft).toBeLessThan(2 * W.tear);
    // A fold is in shade only farther past the line than the way the dust comes in by, never nearer: its rim is lit dust.
    expect(W.deep).toBeGreaterThanOrEqual(W.soft);
    expect(W.forms[0]).toBeLessThan(W.forms[1]);
    // Its light is from the upper right, and it is read again a step that way.
    expect(W.toLight[0]).toBeGreaterThan(0);
    expect(W.toLight[1]).toBeGreaterThan(0);
    expect(W.step).toBeGreaterThan(0);
    expect(RUN_FRAG).toContain('vec3 here = wallPast(at), toward = wallPast(at + uRunWallUnit.zw);');
    // Past its line the air is pale dust in wide soft billows: it hides most of what is behind and never all, is lighter on the side facing the light, and lies under the wall where both stand.
    expect(W.air.hides).toBeGreaterThan(0.5);
    expect(W.air.hides).toBeLessThan(1);
    expect(W.air.shade).toBeLessThan(W.air.lit);
    expect(W.air.gain).toBeGreaterThan(0);
    for (let i = 0; i < 3; i++) expect(W.air.pale[i]!).toBeLessThanOrEqual(1);
    expect(W.air.pale[0]).toBeGreaterThan(W.air.pale[2]);
    expect(RUN_FRAG).toContain('float aCover = uRunWallAir.x * (1.0 - mass)');
    // Over the two of them lie the plume's sprayed grains alone (see the foot's case).
    expect(RUN_FRAG).toContain('float wAll = wCover + aCover * (1.0 - wCover);');
    expect(RUN_FRAG).toContain('gl_FragColor = vec4(mix(wLit * wCover + aLit * aCover * (1.0 - wCover), sLit, sGrain), wAll + sGrain * (1.0 - wAll));');
    // Behind type the air gives up what the scene's one field asks, in the one line every layer there uses, before it is laid under the wall.
    expect(RUN_FRAG).toContain(SHADE_GLSL);
    expect(RUN_FRAG.indexOf(shadeSceneLine('aLit'))).toBeGreaterThan(0);
    expect(RUN_FRAG.indexOf(shadeSceneLine('aLit'))).toBeLessThan(RUN_FRAG.indexOf('gl_FragColor = vec4(mix(wLit * wCover + aLit'));
    // Where type stands (the blocks' own nearness, with no depth in it), the lit fringe and the air each give up a share of their light: whatever the frame of the loop and whatever the sky behind asks.
    expect(W.word.fringe).toBeGreaterThan(0);
    expect(W.word.fringe).toBeLessThan(1);
    expect(W.word.air).toBeGreaterThan(0);
    expect(W.word.air).toBeLessThan(1);
    expect(W.pxLeast).toBeGreaterThan(0);
    expect(RUN_FRAG).toContain('float word = softShadeStands(vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, uRunWallWord.z));');
    // Where type stands the lit fringe gives up `fringe` of its own light; no part of it turns to the wall's shade there (D1047: a fold turned to shade behind type was a dark blot).
    expect(RUN_FRAG).toContain('inShade = smoothstep(0.0, uRunWallLook.y, toward.x);');
    expect(RUN_FRAG).toContain('vec3 wLit = mix(uRunWallPale * (wFill * (uRunWallLight.x * (1.0 - uRunWallWord.x * word))), uRunBrown.rgb');
    expect(RUN_FRAG).not.toContain('max(smoothstep(0.0, uRunWallLook.y, toward.x)');
    expect(RUN_FRAG).toContain('aLit *= 1.0 - uRunWallWord.y * word;');
    // Its measure is the frame's height at the glass, not the box's width.
    expect(RUN_FRAG).toContain('vec2 at = vec2(vRunAt.x, vWide.y + uRunWallUnit.y) / uRunWallUnit.x;');
    // The picture: the wall's rows are told by a uniform and leave the text before any other card's read; no event carries its travel.
    expect(RUN_FRAG).toContain('if (vRunAt.w > uRunWall.x) {');
    expect(RUN_FRAG).toContain('vec2 w = vec2(at.x / uRunWall.z - uRunWall.y * uRunWall.w, at.y / uRunWall.z) * uRunWallTile.x;');
    expect(RUN_FRAG.indexOf('if (vRunAt.w > uRunWall.x) {')).toBeLessThan(RUN_FRAG.indexOf('float cloud = step(5.5, vRun.w);'));
    // It ends under the horizon, and a lull does not thin it: it is here by its own share, not the dust's on the glass.
    expect(RUN_FRAG).toContain('smoothstep(uRunWallLight.z, uRunWallLight.z + uRunWallLight.w, at.y) * uRunWallForm.z;');
  });

  it('the wall\'s foot is pale: along the sea the mass is the air\'s own pale lit dust, on a line the wide billows move, and it gives up what the air gives up behind type', () => {
    // The lead's rows of 3:29 PM MT, Dec 12, 2026: dark down to the horizon, with an upright side near the frame's middle.
    const L = RUN.wall.low;
    expect(L.rise[0]).toBeGreaterThanOrEqual(0);
    expect(L.rise[1]).toBeGreaterThan(L.rise[0]);
    expect(L.share).toBeGreaterThan(0);
    expect(L.share).toBeLessThanOrEqual(1);
    expect(L.tear).toBeGreaterThan(0);
    // The line moves by less than the reach it is eased over, so no dark island stands under it.
    expect(L.tear * 0.5).toBeLessThan(L.rise[1] - L.rise[0]);
    // Counted from the horizon (the height the wall is whole at), after the air's light has given up its share behind type.
    // The foot's line, lower under the frame's left (`left`, from `from` to `to`), so the dark mass stands down to the sea there (the lead's D690, row 2).
    expect(RUN_FRAG).toContain('float fHigh = mix(uRunWallLowLeft.x, 1.0, smoothstep(uRunWallLowLeft.y, uRunWallLowLeft.z, at.x));');
    expect(RUN_FRAG).toContain('float fUp = at.y - uRunWallLight.z - uRunWallLight.w, fTall = clamp(fUp / uRunWallPlumeUp.x, 0.0, 1.0);');
    expect(RUN_FRAG).toContain('float fBand = 1.0 - smoothstep(uRunWallLow.x * fHigh, uRunWallLow.y * fHigh, fUp + uRunWallLow.w * fHigh * (here.z - 0.5));');
    // ONE plume (the lead's D718): a soft density that rises out of the band at the frame's left, wider at the sea, leaning as it rises, gone at its height; never a cut edge (no step in it).
    const P = L.plume;
    expect(RUN_FRAG).toContain('float fOff = (at.x - uRunWallPlume.x - uRunWallPlume.z * fUp) / (uRunWallPlume.y * mix(uRunWallPlumeUp.w, 1.0, fTall));');
    expect(RUN_FRAG).toContain('float fPlume = clamp(uRunWallPlume.w * exp2(-fOff * fOff) * (1.0 - fTall) * mix(1.0 - uRunWallPlumeUp.y, 1.0 + uRunWallPlumeUp.y, here.y), 0.0, 1.0);');
    expect(RUN_FRAG).toContain('float foot = uRunWallLow.z * clamp(fBand + fPlume, 0.0, 1.0);');
    expect(P.at).toBeLessThan(L.from);
    expect(P.wide).toBeGreaterThan(0);
    expect(P.spray).toBeGreaterThanOrEqual(1);
    expect(P.tall).toBeGreaterThan(L.rise[1]);
    expect(P.high).toBeGreaterThan(0);
    expect(P.wisp).toBeGreaterThanOrEqual(0);
    expect(P.wisp).toBeLessThan(1);
    // The plume is the foot's brightest dust and its matter is a deeper gold than the fringe's.
    expect(P.lit).toBeGreaterThan(L.lit);
    expect(P.gold[0]).toBeGreaterThan(P.gold[1]);
    expect(P.gold[1]).toBeGreaterThan(P.gold[2]);
    expect(P.gold[2] / P.gold[0]).toBeLessThan(RUN.wall.fringe[2] / RUN.wall.fringe[0]);
    // Its core at the sea (the approved picture's gold splash): narrower than the plume, lower than it, with more light.
    expect(RUN_FRAG).toContain('fLit *= 1.0 + uRunWallCore.z * fPlume * exp2(-fOff * fOff * uRunWallCore.y * uRunWallCore.y) * (1.0 - smoothstep(0.0, uRunWallCore.x, fUp));');
    expect(P.core.narrow).toBeGreaterThan(1);
    expect(P.core.tall).toBeLessThan(P.tall);
    expect(P.core.gain).toBeGreaterThan(0);
    // Its spray (the picture's fine grains about the splash): single round grains, each smaller than its own cell and kept inside it, most at the plume's middle and at the sea, none over `tall`; they rise a whole number of cells a cycle and the pattern comes round in as many, so the loop closes; they give up their place behind type.
    const G = P.grains;
    expect(G.size[0]).toBeGreaterThan(0);
    expect(G.size[1]).toBeGreaterThan(G.size[0]);
    expect(G.size[1]).toBeLessThanOrEqual(0.5);
    expect(Number.isInteger(G.rise)).toBe(true);
    expect(G.rise).toBeGreaterThan(0);
    expect(G.most).toBeGreaterThan(0);
    expect(G.most).toBeLessThanOrEqual(1);
    expect(G.tall).toBeLessThan(P.tall);
    expect(G.ease).toBeGreaterThan(0);
    expect(G.lit).toBeGreaterThan(P.lit);
    // Its stipple: a grain has from `tone[0]` to `tone[1]` of that light, so in the plume's pale body some stand darker than it and some brighter; a grain is whole inside `whole` of its radius and soft from there out.
    expect(G.tone[0]).toBeGreaterThan(0);
    expect(G.tone[0]).toBeLessThan(1);
    expect(G.tone[1]).toBeGreaterThan(1);
    expect(G.whole).toBeGreaterThan(0);
    expect(G.whole).toBeLessThan(1);
    expect(RUN_FRAG).toContain('sCell.y = mod(sCell.y, uRunWallSprayLook.w);');
    expect(RUN_FRAG).toContain('- vec2(0.0, uRunWall.y * uRunWallSprayLook.w);');
    expect(RUN_FRAG).toContain('length(sIn - 0.5 - (1.0 - 2.0 * sWide) * (sOne.yz - 0.5))');
    expect(RUN_FRAG).toContain('* (1.0 - word) * uRunWallForm.z;');
    expect(L.left).toBeGreaterThan(0);
    expect(L.left).toBeLessThan(1);
    expect(L.from).toBeLessThan(L.to);
    // Its dust is the wall's own amber (the fringe's matter), not the air's pale grey, and it is lit by its billows' sides, so it rolls (D690, row 1).
    expect(RUN_FRAG).toContain('vec3 fLit = mix(uRunWallPale, uRunWallPlumeGold, fPlume) * (wFill * mix(mix(uRunWallLowLight.x, uRunWallLowLight.y, clamp(0.5 + uRunWallLowLight.z * (here.z - toward.z), 0.0, 1.0)), uRunWallPlumeUp.z, fPlume));');
    expect(L.shade).toBeGreaterThan(0);
    expect(L.lit).toBeGreaterThan(L.shade);
    expect(L.gain).toBeGreaterThan(0);
    // It gives up its share behind type as the air's light does, and the air past the line takes a share of it.
    expect(RUN_FRAG).toContain('fLit *= 1.0 - uRunWallWord.y * word;');
    expect(L.air).toBeGreaterThanOrEqual(0);
    expect(L.air).toBeLessThanOrEqual(1);
    const line = 'wLit = mix(wLit, fLit, foot);';
    expect(RUN_FRAG).toContain(line);
    expect(RUN_FRAG.indexOf(line)).toBeLessThan(RUN_FRAG.indexOf('aLit = mix(aLit, fLit, uRunWallLowLeft.w * foot);'));
    expect(RUN_FRAG.indexOf('aLit *= 1.0 - uRunWallWord.y * word;')).toBeLessThan(RUN_FRAG.indexOf(line));
    expect(RUN_FRAG.indexOf(line)).toBeLessThan(RUN_FRAG.indexOf('gl_FragColor = vec4(mix(wLit * wCover + aLit'));
    // What it hides is as it was: the foot changes the mass's matter and light, not its cover.
    expect(RUN_FRAG).toContain('float wCover = mass * mix(uRunWallLook.z, uRunWallLook.w, inShade) * smoothstep(uRunWallLight.z, uRunWallLight.z + uRunWallLight.w, at.y) * uRunWallForm.z;');
  });

  it('draws the bank as a mass: the thin dust between its threads filled in, more cover than the cloud, its under side in its own shade', () => {
    const B = RUN.bank;
    expect(B.body).toBeGreaterThan(0);
    expect(B.body).toBeLessThanOrEqual(1);
    expect(B.weight).toBeGreaterThanOrEqual(1);
    expect(B.shade).toBeGreaterThan(0);
    expect(B.shade).toBeLessThan(1);
    expect(B.shadeFrom).toBeGreaterThanOrEqual(0);
    expect(B.shadeFrom).toBeLessThan(1);
    // The bank's rows are told from the cloud's by the row a uniform names, never by a number in the text.
    expect(RUN_FRAG).toContain('float bank = step(uRunBank.x, vRun.w);');
    expect(RUN_FRAG).toContain('wisp = mix(wisp, 1.0, bank * uRunBank.y);');
    expect(RUN_FRAG).toContain('uRunCloud.z * share * mix(1.0, uRunBank.w, bank)');
    expect(RUN_FRAG).toContain('lit *= mix(1.0, uRunBank.z, bank * smoothstep(uRunBankShade, 1.0, vRun.y));');
  });

  it('has dark specks that are round and smaller than their cells, fewer toward a plume\'s end', () => {
    const [least, most] = RUN.grain.round;
    expect(least).toBeGreaterThan(0);
    expect(least).toBeLessThan(most);
    expect(most).toBeLessThanOrEqual(1);
    expect(RUN.grain.plumeSpecks).toBeLessThan(1);
    expect(RUN.grain.specks).toBeLessThan(0.5);
  });

  it('has a veil that never folds over itself round a curl and never steps in width', () => {
    const [nRun, nCurl] = RUN.cut, widthM = 1;
    STREAMS.three.forEach((stream, index) => {
      const way = streamWay(widthM, index, nRun, nCurl), halves = veilHalves(way, widthM);
      for (let i = nRun + 1; i < way.length - 1; i++) {
        // The bend's radius here, by the circle through three points of the way.
        const a = way[i - 1]!, b = way[i]!, c = way[i + 1]!;
        const ab = Math.hypot(b.x - a.x, b.y - a.y), bc = Math.hypot(c.x - b.x, c.y - b.y), ca = Math.hypot(a.x - c.x, a.y - c.y);
        const twice = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
        expect(halves[i]!, `stream ${index} (narrow ${stream.narrow}) at ${i}`).toBeLessThan((ab * bc * ca) / (2 * twice));
      }
      for (let i = 1; i < way.length; i++) expect(Math.abs(halves[i]! - halves[i - 1]!)).toBeLessThanOrEqual(RUN.narrowBy * (way[i]!.s - way[i - 1]!.s) * widthM + 1e-9);
      // Along the run, far from the curl, it is as wide as it was.
      expect(halves[Math.round(nRun / 2)]).toBeCloseTo(Math.max(RUN.wideTubes * way[Math.round(nRun / 2)]!.r, RUN.wideLeast * widthM), 9);
    });
  });

  it('hands each point its half width, so a streak runs straight where a veil widens', () => {
    const mesh = runMesh(1.6, 30), points = mesh.positions.length / 3;
    expect(mesh.wide).toHaveLength(points);
    for (let i = 0; i < points; i += 2) {
      expect(mesh.wide[i]).toBeGreaterThan(0);
      expect(mesh.wide[i + 1]).toBe(mesh.wide[i]);
      // The two points of a cut stand that half width from its middle, each way.
      const dx = mesh.positions[3 * i]! - mesh.positions[3 * i + 3]!, dy = mesh.positions[3 * i + 1]! - mesh.positions[3 * i + 4]!;
      expect(Math.hypot(dx, dy) / (2 * 1.6)).toBeCloseTo(mesh.wide[i]!, 5);
    }
    expect(RUN_FRAG).toContain('vec4 vRun = vec4(vWide.xy / max(vWide.z, 1e-6), vRunAt.zw);');
  });

  it('has one dark plume off one curl: longer, wider at its end, with more dust, rising at its end, turned over by small billows, a dark core in a pale edge; the other two are lesser', () => {
    const n = STREAMS.three.length, mesh = runMesh(2, 30), points = mesh.positions.length / 3;
    const ends = STREAMS.three.map(() => ({ px: 0, py: 0, half: 0, most: 0 }));
    for (let i = 0; i < points; i++) {
      const row = mesh.run[4 * i + 3]!;
      if (row < n || row >= 2 * n) continue;
      const end = ends[row - n]!;
      end.most = Math.max(end.most, mesh.run[4 * i + 2]!);
      if (mesh.off[i] === 1) { end.px = mesh.plume[2 * i]!; end.py = mesh.plume[2 * i + 1]!; end.half = mesh.wide[i]!; }
    }
    const dark = ends[RUN.dark.stream]!;
    ends.forEach((end, index) => {
      if (index === RUN.dark.stream) return;
      // Downwind of its curl, shorter than the dark one, narrower at its end, with less dust, and sagging.
      expect(end.px).toBeGreaterThan(0);
      expect(end.px).toBeLessThan(dark.px);
      expect(end.half).toBeCloseTo(RUN.plume.wide, 5);
      expect(end.half).toBeLessThan(dark.half);
      expect(end.most).toBeLessThan(dark.most);
    });
    expect(dark.half).toBeCloseTo(RUN.dark.wide, 5);
    expect(dark.px).toBeCloseTo(Math.cos(RUN.dark.leanDeg * (Math.PI / 180)) * plumeLong(30) * RUN.dark.long * 2, 4);
    // It rises at its end: its sag is under nothing.
    expect(RUN.dark.sag).toBeLessThan(0);
    // The dark plume leaves the curl where the curl's load is whole, past where the other plumes leave theirs.
    expect(RUN.dark.leave).toBeGreaterThan(RUN.leave);
    expect(RUN.dark.leave).toBeGreaterThanOrEqual(HEAP.load.from[1]);
    expect(RUN.dark.leave).toBeLessThanOrEqual(HEAP.load.gone[0]);
    expect(RUN.dark.long).toBeGreaterThan(1);
    // A lesser plume is longer than the pale plumes' own now (it is a torn plume off its stream, D1258), and still shorter than the dark one.
    expect(RUN.dark.lesser.long).toBeLessThan(RUN.dark.long);
    expect(RUN.dark.lesser.dust).toBeLessThan(RUN.dark.dust);
    expect(RUN.dark.brown).toBeGreaterThan(RUN.plumeBrown);
    // It is smoke: it shows softly over a span of its dust and the billows' lift, its dark core begins inside that span and returns less light than the thick brown, its thin edge hides less than all.
    const S = RUN.dark.smoke;
    expect(S.from).toBeLessThan(S.to);
    expect(S.core).toBeGreaterThan(0);
    expect(S.core).toBeLessThan(1);
    expect(S.least).toBeGreaterThan(0);
    expect(S.least).toBeLessThan(1);
    expect(S.thin).toBeGreaterThan(0);
    expect(S.thin).toBeLessThan(1);
    expect(S.deep).toBeGreaterThan(0);
    expect(S.deep).toBeLessThanOrEqual(1);
    // Where type stands it gives up a share of its light, never all of it (a black bar behind the hours), and it hides as much as it did.
    expect(S.word).toBeGreaterThan(0);
    expect(S.word).toBeLessThan(1);
    expect(RUN_FRAG).toContain('float stands = softShadeStands(');
    expect(RUN_FRAG).toContain('shown *= 1.0 - uRunSmokeWord * stands;');
    expect(S.sweep).toBeGreaterThan(0);
    expect(S.sweep).toBeLessThan(1);
    expect(S.tear).toBeGreaterThan(0);
    // It ends softly before its card's sides and its own swept sides; its dark core keeps to a band about a line under its middle, inside its half width.
    for (const share of S.feather) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    expect(S.band[0]).toBeGreaterThan(0);
    expect(S.band[0]).toBeLessThan(S.band[1]);
    expect(S.band[1]).toBeLessThanOrEqual(1);
    expect(Math.abs(S.under)).toBeLessThan(S.band[1]);
    expect(RUN_FRAG).toContain('float feather = smoothstep(0.0, uRunSmokeForm.x, 1.0 - vRun.y * vRun.y) * smoothstep(0.0, uRunSmokeForm.y, 1.0 - sy * sy);');
    expect(RUN_FRAG).toContain('* feather;');
    // Since Dec 13, 2026 its dark is strands about that line, not the band itself (was: '(1.0 - smoothstep(uRunSmokeForm.z, uRunSmokeForm.w, abs(sy + uRunSmokeOff)))'): the first bent by the widest billow and the next, a lesser second beside it.
    expect(RUN_FRAG).toContain('float bent = sy + uRunSmokeOff + uRunStrand.x / wider * (f1 - 0.5 + uRunTear.w * (f2 - 0.5));');
    expect(RUN_FRAG).toContain('float near = max(1.0 - smoothstep(uRunSmokeForm.z * wider, uRunSmokeForm.w * wider, abs(bent)), uRunStrand.w * (1.0 - clumped) * (1.0 - smoothstep(uRunSmokeForm.z * wider, uRunSmokeForm.w * wider, abs(second))));');
    const T = S.strand;
    expect(T.bend).toBeGreaterThan(0);
    expect(T.lesser).toBeGreaterThan(0);
    expect(T.lesser).toBeLessThanOrEqual(1);
    expect(T.span).toBeGreaterThan(0);
    expect(S.core + T.span).toBeLessThanOrEqual(1);
    // A strand's dark shows over a span of its nearness to its line; the finer billows' shares in tearing it are a whole.
    expect(T.tear[0]).toBeLessThan(T.tear[1]);
    expect(T.mix[0] + T.mix[1] + T.mix[2]).toBeCloseTo(1, 9);
    // Its fibres are long along the flow and finer across it; its powder is finer than its fibres, and a grain keeps some of the thin dust, never none.
    expect(T.fibre[1]).toBeGreaterThan(T.fibre[0]);
    expect(T.powder[0]).toBeGreaterThan(T.fibre[0]);
    expect(T.powder[3]).toBeGreaterThan(0);
    expect(T.powder[3]).toBeLessThanOrEqual(1);
    // Both come round in a pattern's length (whole cells along it), so the loop closes.
    expect(Number.isInteger(T.fibre[0])).toBe(true);
    expect(Number.isInteger(T.powder[0])).toBe(true);
    expect(RUN_FRAG).toContain('cx * uRunFibre.x);');
    expect(RUN_FRAG).toContain('cx * uRunPowder.x);');
    // Its root is the strands' own dark drawn wide, not a filled slab: short (gone before the pale plumes' clump is), in over a share of the clump's rise, whole at a share of its dust.
    expect(RUN_FRAG).toContain('near = max(near, clumped * uRunRoot.x * (1.0 - abs(sy + uRunSmokeOff) / uRunRoot.y));');
    expect(RUN.dark.smoke.rootWide).toBeGreaterThan(0);
    expect(RUN.dark.smoke.rootWide).toBeLessThanOrEqual(1);
    expect(S.rootTo).toBeGreaterThan(RUN.clump.at);
    expect(S.rootTo).toBeLessThanOrEqual(RUN.clump.to);
    expect(S.rootIn).toBeGreaterThan(0);
    expect(S.rootIn).toBeLessThanOrEqual(1);
    expect(S.rootFull).toBeGreaterThan(0);
    expect(S.rootFull).toBeLessThanOrEqual(1);
    // The fibres move the dark's light up and down, never to nothing; its thin dust returns at least the cloud's light.
    expect(S.toneFibre).toBeGreaterThan(0);
    expect(S.toneFibre).toBeLessThan(1);
    expect(S.pale).toBeGreaterThanOrEqual(1);
    // The shader knows the dark plume by its row and by its place past the curl; its four billows each come round in a pattern's length (whole multiples of the first billow's cells), so the loop closes; the veils keep their own way.
    expect(RUN_FRAG).toContain('float dark = 1.0 - step(0.5, abs(vRun.w - uRunDark.x));');
    expect(RUN_FRAG).toContain('if (dark > 0.5 && vOff > 0.0) {');
    for (const size of ['1.5', '3.0', '6.0', '12.0']) expect(RUN_FRAG).toContain(`cx * ${size});`);
    expect(RUN_FRAG).toContain('float dust = vRun.z * (1.0 - vRun.y * vRun.y) * (1.0 + uRunEnd.z);');
    expect(RUN_FRAG).toContain('thick *= mix(1.0, uRunPale, smoothstep(uRunClump.x, uRunClump.y, vOff));');
    // Its curl holds its dust: the points of the dark stream's curl know how far round it they lie, under nothing, and keep all their dust to `held[1]`; no other veil's point has any.
    const [, nCurl] = [RUN.cut[0], RUN.cut[1]];
    let under = 0, least = 0;
    for (let i = 0; i < points; i++) {
      const row = mesh.run[4 * i + 3]!, off = mesh.off[i]!;
      if (off < 0) { expect(row).toBe(RUN.dark.stream); under++; least = Math.min(least, off); if (-off <= RUN.dark.held[1]) expect(mesh.run[4 * i + 2]!).toBe(1); }
    }
    expect(under).toBe(2 * (nCurl - 1));
    expect(least).toBe(-1);
    expect(RUN.dark.held[0]).toBeLessThan(RUN.dark.held[1]);
    expect(RUN.dark.root).toBeLessThan(RUN.dark.wide);
    expect(RUN_FRAG).toContain('float onCurl = max(-vOff, 0.0);');
  });

  it('travels its torn plumes as one body, slower than the stream, and a lull takes none of their dust: never carried off, never bare, never faded where they stand', () => {
    // They go whole pattern lengths a cycle (the loop closes), fewer than the stream's and never none.
    expect(RUN.dark.travel).toBeGreaterThan(0);
    expect(RUN.dark.travel).toBeLessThan(1);
    expect(RUN_FRAG).toContain('float sx = (way - uRunTravel.x) * cx,');
    expect(RUN_VERT).toContain('(aRun.x / uRunMove.z - uRunTravel.x));');
    for (const patterns of [1, 2, 5, 8, RUN.mostPatterns]) {
      const slow = runTravel(patterns);
      expect(Number.isInteger(slow)).toBe(true);
      expect(slow).toBeGreaterThanOrEqual(1);
      expect(slow).toBeLessThanOrEqual(patterns);
    }
    expect(runTravel(RUN.mostPatterns)).toBeLessThan(RUN.mostPatterns);
    // No event is in the smoke's own measure, and what the plume hides is not faded by one.
    expect(RUN_FRAG).toContain('float smoke = smoothstep(uRunSmoke.x, uRunSmoke.y, body + ');
    expect(RUN_FRAG).toContain(' * uRunPlumeHere, 0.0, 1.0);');
    expect(RUN_FRAG).not.toContain('carried *');
    // Its far end keeps its dust longer than a pale plume's; its grit is thrown under the root; behind type its pale body hides nothing.
    expect(RUN.dark.thin).toBeGreaterThan(0);
    expect(RUN.dark.thin).toBeLessThan(RUN.plume.thin);
    expect(RUN.dark.smoke.thrownUnder[0]).toBeLessThan(RUN.dark.smoke.thrownUnder[1]);
    // The thrown grit is the spray's chips alone: no stipple is thrown under the root.
    expect(RUN_FRAG).not.toContain('uRunThrown.');
    // The mass is grainy inside: the powder thins the dark, never below the share it keeps.
    expect(RUN.dark.smoke.strand.powder[3]).toBeGreaterThan(0.5);
    expect(RUN.dark.smoke.strand.powder[3]).toBeLessThanOrEqual(1);
    expect(RUN.dark.smoke.thrownUnder[1]).toBeLessThanOrEqual(1);
    expect(RUN_FRAG).toContain('* (1.0 - stands), haze), 1.0, core * (1.0 - uRunSpray.y * smoothstep(uRunGrit.z, 1.0, stands)))');
    // A spray of coarser grit under the root: fewer grains outward (a grain's cut rises), each as dark as the next, within the root's length.
    const S = RUN.dark.smoke;
    expect(S.spray.to).toBeGreaterThan(0);
    expect(S.spray.to).toBeLessThanOrEqual(S.rootTo);
    expect(S.spray.cells[0]).toBeLessThan(S.strand.powder[0]);
    expect(S.spray.cells[1]).toBeLessThan(S.strand.powder[1]);
    expect(S.spray.cut).toBeGreaterThan(0);
    expect(S.spray.cut).toBeLessThan(1);
    expect(RUN_FRAG).toContain('float cut = mix(1.0, uRunSpray.z, sprayed * sprayed * (1.0 - smoothstep(uRunThrownUnder.x, uRunThrownUnder.y, sy)));');
    // No dark stain behind the words: near type the dark gives up a share of what it hides, and none of it away from type.
    expect(S.stain[0]).toBeGreaterThan(0);
    expect(S.stain[0]).toBeLessThan(1);
    expect(S.stain[1]).toBeGreaterThan(0);
    expect(S.stain[1]).toBeLessThan(1);
    expect(S.word).toBe(0.5);
    // The root keeps all its dark to a share of the way and is gone at its end; the strands' band is wider at the far end.
    expect(S.rootFrom).toBeGreaterThan(0);
    expect(S.rootFrom).toBeLessThan(S.rootTo);
    expect(S.strand.wider).toBeGreaterThanOrEqual(1);
    // The far end is no fold: sweep and bends fall as the band widens, and the plume's wave grows no higher past a share of a plain plume's length.
    expect(RUN_FRAG).toContain('float sy = vRun.y + uRunDark.z / wider * (sweep - 0.5) * smoothstep(0.0, uRunPlume.y, vOff);');
    expect(RUN_VERT).toContain('float wave = uRunWave.x * min(length(aPlume), uRunWave.z) * sin(');
    expect(RUN.dark.waveTo).toBeGreaterThan(0);
    expect(RUN.dark.waveTo).toBeLessThanOrEqual(1);
    // A spray grain is a chip in its own cell: a slant four sided flake between the least and the largest size (few are large), whole inside its cell; a cell whose own number is under the cut holds none, and past the spray's reach the cut is 1.
    expect(S.spray.chip[0]).toBeGreaterThan(0);
    expect(S.spray.chip[1]).toBeGreaterThan(S.spray.chip[0]);
    expect(S.spray.chip[1]).toBeLessThanOrEqual(0.5);
    expect(S.spray.soft).toBeGreaterThan(0);
    expect(S.spray.soft).toBeLessThan(1);
    expect(S.lull).toBeGreaterThan(0);
    expect(S.lull).toBeLessThanOrEqual(1);
    expect(RUN_FRAG).toContain('uRunDark.y * (1.0 - uRunTravel.w)');
    expect(RUN_FRAG).toContain('chipSize = mix(uRunSpray.w, uRunTravel.y, fract(chip * 57.0) * fract(chip * 57.0));');
    expect(RUN_FRAG).toContain('core = max(core, step(cut, chip) * (1.0 - smoothstep(chipSize * uRunTravel.z, chipSize, length(inChip + (fract(chip * vec2(91.0, 37.0)) - 0.5) * (1.0 - chipSize - chipSize)))) * feather * (1.0 - lesser));');
  });

  it('has pale grains that glint and few dark ones, a veil of threads, and little thick brown along a tail', () => {
    expect(RUN.speck.pale).toBeGreaterThan(0.5);
    expect(RUN.speck.pale).toBeLessThan(1);
    expect(RUN.speck.glint).toBeGreaterThan(1);
    expect(RUN.veil.between).toBeGreaterThan(0);
    expect(RUN.veil.between).toBeLessThan(1);
    expect(RUN.veil.grain).toBeLessThanOrEqual(1);
    expect(RUN.veil.brown).toBeLessThan(1);
    // A pale grain is never in the thick brown, and only a dark one takes the brown's colour.
    expect(RUN_FRAG).toContain('float pale = step(fract(grain * 131.0), uRunGlint.x) * (1.0 - max(thick, clump));');
    expect(RUN_FRAG).toContain('float brown = max(max(thick, speck * (1.0 - pale)), clump);');
    expect(RUN_FRAG).toContain('lit *= mix(1.0, uRunGlint.y, speck * pale);');
    // The veil's threads thin its thin dust alone; its thick brown is a mass; the cloud keeps its own threads.
    expect(RUN_FRAG).toContain('float fine = mix(mix(1.0 - uRunVeil.z, 1.0, safePow(thread, uRunVeil.y)), 1.0, max(thick, clump));');
    expect(RUN_FRAG).toContain('thick *= mix(uRunGlint.z, 1.0, step(2.5, vRun.w));');
  });
});
