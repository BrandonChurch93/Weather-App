// The curtains' image on the sea of `northern_lights`: the sea gives the sky back, and the curtains are the sky's own,
// so the image is the sky's read at the mirrored ray's own height with the camera close; no copy of the curtains.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { acrossKinds, closeOf, curtainsAcross, curtainsRead, swellLow } from '../src/world/water/curtains';
import { FOOT_SEA } from '../src/world/water/sunny';
import { AURORA, PANORAMA } from '../src/world/sky/constants';

describe('the curtains\' image on the sea', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const frag = readFileSync('src/world/water/shaders.ts', 'utf8');
  it('is of the kind whose sky holds the curtains, by the sky\'s own name', () => {
    expect(WATER.curtainsImage.kind).toBe(AURORA.kind);
  });
  it('reads the sky at the mirrored ray\'s own height, higher than the low sky of the other kinds', () => {
    expect(WATER.curtainsImage.skyLow).toBe(1);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) expect(WATER.curtainsImage.skyLow).toBeGreaterThan(WATER.skyLow[layout]);
  });
  it('is one set line of the background material\'s own uniforms, every frame, by the frame\'s kind and the camera\'s nearness', () => {
    const line = '{ const close = closeOf(cam.position.x, cam.position.z, standM), [skyLow, fallOver, farLift, skyLift] = acrossKinds(frame.air, (kind) => byLayout((l) => { const read = curtainsRead(kind, l, close); return [read.skyLow, read.fallOver, read.farLift, read.skyLift]; })); bgMat.uniforms.uSkyLow.value = skyLow; bgMat.uniforms.uSkyLift.value = skyLift; (bgMat.uniforms.uSteep.value as THREE.Vector2).y = fallOver; (bgMat.uniforms.uFarLift.value as THREE.Vector3).x *= Math.max(farLift, 0); }';
    expect(pipeline.split(line).length - 1).toBe(1);
    expect(pipeline.split('uSkyLow').length - 1).toBe(2); // where the uniform is made and this line
    expect(pipeline.split('uSteep.').length - 1).toBe(2); // the fall's width here, and the cosine it begins from by kind with the camera close (tests/water-sunny.test.ts)
  });
  // Restated Dec 11, 2026 (the frame's foot, ./water-sunny.test.ts): the fall's width is the layout's own times FOOT_SEA's, 1 on iPad and iPhone.
  it('gives every other kind the layout\'s own numbers at any nearness, the fall wider at the foot on Desktop, and this kind that fall on a screen', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      for (const close of [0, 0.3, 1]) {
        for (const kind of ['cloudy', 'cold', 'snow', 'clear_night']) expect(curtainsRead(kind, layout, close)).toEqual({ skyLow: WATER.skyLow[layout], fallOver: WATER.steepFall[layout][1] * FOOT_SEA.fallOverTimes[layout], farLift: 1, skyLift: WATER.skyLift[layout] });
      }
      expect(curtainsRead(WATER.curtainsImage.kind, layout, 0).fallOver).toBe(WATER.steepFall[layout][1] * FOOT_SEA.fallOverTimes[layout]);
      expect(curtainsRead(WATER.curtainsImage.kind, layout, 1).fallOver).toBeCloseTo(WATER.curtainsImage.fallOver, 12);
    }
  });
  // The lead's ruling of Dec 8, 2026, 3:59 PM MT (northern lights K, fault 4: "one row of the sky stretched across
  // the frame"): under the curtains the night's dark band under the line read one bright row of them, a flat strip
  // of green and rose about 25 rows deep. The band's rise falls to nothing under the curtains, by kind, at any
  // nearness, and is whole under every other kind. The pipeline's line takes it after the frame's state has set the
  // rise by the sun's height (`uFarLift.value as THREE.Vector3).x = lift`), so it crosses a change of kind with the
  // air's own share and steps on no frame (tests/water-kind-cross.test.ts).
  it('lets the night\'s dark band fall to nothing under the curtains, and leaves it whole under every other kind', () => {
    expect(WATER.curtainsImage.farLift).toBeLessThanOrEqual(0); // under 0: out of the band by 1 / (1 - farLift) of a change of kind (the pipeline holds it at 0)
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const close of [0, 0.3, 1]) {
      expect(curtainsRead(WATER.curtainsImage.kind, layout, close).farLift).toBe(WATER.curtainsImage.farLift);
      for (const kind of ['clear_night', 'full_moon', 'partly_cloudy_night', 'rainbow', 'sunny']) expect(curtainsRead(kind, layout, close).farLift).toBe(1);
    }
    expect(pipeline.split('uFarLift.value as THREE.Vector3).x').length - 1).toBe(2); // the frame's state sets it, this line takes the kind's share of it
    expect(pipeline.indexOf('uFarLift.value as THREE.Vector3).x = lift;')).toBeLessThan(pipeline.indexOf('uFarLift.value as THREE.Vector3).x *= Math.max(farLift, 0);'));
    expect(pipeline.indexOf('uFarLift.value as THREE.Vector3).x = lift;')).toBeGreaterThan(0);
  });
  // The lead, Dec 8, 2026, 7:46 and 10:59 PM MT: the sky's lift by kind. Under the curtains the sea reads the sky
  // by the kind's own lift (iPhone 0.03 for the layout's 0.08; iPad and Desktop as they were); every other kind
  // keeps the layout's, to the bit. It rides the same set line, so it crosses a change of kind with the air's share.
  it('reads the sky by the kind\'s own lift under the curtains, and by the layout\'s under every other kind', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const close of [0, 0.3, 1]) {
      expect(curtainsRead(WATER.curtainsImage.kind, layout, close).skyLift).toBe(WATER.curtainsImage.skyLift[layout]);
      for (const kind of ['clear_night', 'full_moon', 'rainbow', 'sunny', 'dust']) expect(curtainsRead(kind, layout, close).skyLift).toBe(WATER.skyLift[layout]);
    }
    expect(WATER.curtainsImage.skyLift.desktop).toBe(WATER.skyLift.desktop); expect(WATER.curtainsImage.skyLift.ipad).toBe(WATER.skyLift.ipad);
    expect(WATER.curtainsImage.skyLift.iphone).toBeGreaterThan(0); expect(WATER.curtainsImage.skyLift.iphone).toBeLessThan(WATER.skyLift.iphone);
    expect(pipeline.split('uSkyLift').length - 1).toBe(2); // where the uniform is made and the set line
  });
  it('reads the nearness as the sea\'s program does: 0 at the screen\'s stand, whole when close, no step', () => {
    expect(closeOf(0, 10, 10)).toBe(0);
    expect(closeOf(0, 10 * (1 - WATER.closeNear[0]), 10)).toBe(0);
    expect(closeOf(0, 10 * (1 - WATER.closeNear[1]), 10)).toBeCloseTo(1, 12);
    expect(closeOf(3, 4, 10)).toBe(1);
    expect(frag).toContain('float close = smoothstep(uClose.y, uClose.z, 1.0 - min(length(uCamPos.xz) / max(uClose.x, 1e-4), 1.0));');
    let last = 0;
    for (let i = 0; i <= 400; i++) { const now = closeOf(0, 10 - (i / 400) * 10, 10); expect(Math.abs(now - last)).toBeLessThan(0.02); last = now; }
  });
  it('is read by the sea only with the camera close: a screen\'s bytes cannot move', () => {
    expect(frag.split('uSkyLow').length - 1).toBe(3); // the uniform, its one read for the sky, and the close join (times exactly 1 with the camera at rest); before the close join: the uniform and its one read
    expect(frag).toContain('vec3 rSky = close > 0.0 ? safeNormalize(vec3(r.x, r.y * mix(1.0, uSkyLow, close) + uSkyLift * (1.0 - close), r.z))');
  });
  it('makes no copy of the curtains: the sea\'s program does not name them', () => {
    expect(frag.includes('skyAurora(')).toBe(false);
    expect(frag.includes('uAuroraMap')).toBe(false);
  });
  // KINDS, Dec 11, 2026, 3:41 PM MT (live Desktop): "the lights' image on the water is flat green blocks with straight
  // edges". Under the curtains the sky given back is read softly across the bearing; under every other kind the
  // width is 0 and the sea's program takes the old read.
  it('reads the sky softly across the bearing under the curtains, and takes the old read under every other kind', () => {
    expect(curtainsAcross(WATER.curtainsImage.kind)).toBe(WATER.curtainsImage.across.soft);
    expect(WATER.curtainsImage.across.soft).toBeGreaterThan(0);
    for (const kind of ['sunny', 'cloudy', 'stars', 'clear_night', 'full_moon', 'hurricane']) expect(curtainsAcross(kind)).toBe(0);
    expect(frag.split('if(uSkyAcross > 0.0){').length - 1).toBe(1);
    expect(frag.indexOf('vec3 sky = skySpan(rSky, uSkySpan)')).toBeLessThan(frag.indexOf('if(uSkyAcross > 0.0){')); // the old read stands first, as it was
    expect(pipeline.split('bgMat.uniforms.uSkyAcross.value = acrossKinds(frame.air, (kind) => [curtainsAcross(kind)])[0];').length - 1).toBe(1);
  });
  it('crosses the width with the air\'s own share in a change of kind, so it steps on no frame', () => {
    const half = acrossKinds({ kind: 'stars', kindFrom: 'stars', kindTo: WATER.curtainsImage.kind, kindShare: 0.5 }, (kind) => [curtainsAcross(kind)])[0];
    expect(half).toBeCloseTo(WATER.curtainsImage.across.soft / 2, 12);
  });
  // The lead, Dec 11, 2026, 5:09 PM MT: in the picture "the lights' image is broken into level dashes"; ours was one
  // soft wash. A long swell (the long set read larger) dims the image on its faces turned from the eye. It stands
  // inside the curtains' own read, so no other kind draws it, and its strength goes with the width that the air
  // crosses in a change of kind, so it steps on no frame.
  it('breaks the image into level dashes by a long swell, under the curtains alone', () => {
    const dash = WATER.curtainsImage.dash;
    expect(dash.swell).toBeGreaterThan(1);
    expect(dash.share).toBeGreaterThan(0); expect(dash.share).toBeLessThan(1); // never to black
    expect(dash.toward[0]).toBeLessThan(0); expect(dash.toward[1]).toBeGreaterThan(0);
    expect(dash.seen[0]).toBeGreaterThan(0); expect(dash.seen[1]).toBeGreaterThan(dash.seen[0]); // a flat far sea keeps the whole image
    const at = frag.indexOf('if(uSkyAcross > 0.0){'); const end = frag.indexOf('\n    }\n', at);
    const block = frag.slice(at, end);
    expect(block.split('vec2 slD = (textureLod(uSea, p.xz * (uTile.x / ').length - 1).toBe(1);
    expect(block.split('* (uSkyAcross / ${f(WATER.curtainsImage.across.soft, 5)})').length - 1).toBe(1);
    expect(frag.split('slD').length - 1).toBe(block.split('slD').length - 1); // nowhere outside the curtains' read
  });
  // The lead, Dec 11, 2026, 6:41 PM MT: "the head's sea shows level dark and green bands where approved has upright
  // columns broken by ripples". The image is scaled by the low curtains at the bearing, near over wide. It stands
  // inside the curtains' own read, its strength goes with the width the air crosses, far water keeps the whole image.
  it('stands the image in upright columns by the low curtains at the bearing, under the curtains alone', () => {
    const columns = WATER.curtainsImage.columns;
    expect(columns.low).toBeGreaterThan(0); expect(columns.low).toBeLessThan(1); // the sine of a height in the sky
    expect(columns.soft).toBeGreaterThan(0); expect(columns.wide).toBeGreaterThan(columns.soft);
    expect(columns.taps).toBeGreaterThanOrEqual(3);
    expect(columns.over[1]).toBeGreaterThan(columns.over[0]);
    expect(columns.gap).toBeGreaterThan(0); expect(columns.gap).toBeLessThan(1); expect(columns.lift).toBeGreaterThan(1); // never to black
    expect(columns.from[0]).toBeGreaterThan(0); expect(columns.from[1]).toBeGreaterThan(columns.from[0]); // far water keeps the whole image
    expect(columns.sway).toBeGreaterThanOrEqual(0); expect(columns.sway).toBeLessThan(1);
    const at = frag.indexOf('if(uSkyAcross > 0.0){'); const end = frag.indexOf('\n    }\n', at);
    const block = frag.slice(at, end);
    expect(block.split('float lowNear = 0.0, lowWide = 0.0;').length - 1).toBe(1);
    expect(block.split('(uSkyAcross / ${f(WATER.curtainsImage.across.soft, 5)}) * smoothstep(${f(WATER.curtainsImage.columns.from[0])}, ${f(WATER.curtainsImage.columns.from[1])}, -d.y));').length - 1).toBe(1);
    expect(frag.split('lowNear').length - 1).toBe(block.split('lowNear').length - 1); // nowhere outside the curtains' read
    expect(block.indexOf('(lowNear - lowWide) / max(lowNear + lowWide, 1e-5)')).toBeGreaterThan(0);
    expect(block.indexOf('(lowNear - lowWide) / max(lowNear + lowWide, 1e-5)')).toBeLessThan(block.indexOf('vec2 slD = ')); // the columns stand first, the dashes break them
  });
  // SKY, Dec 11, 2026, 8:27 PM MT: "the sea right of the last small sculpture has a hard upright edge, dark left of
  // it and bright green right". The ratio of near to wide crossed its span in a pixel beside a dark gap in the
  // curtains; the measure is bounded, and the near read is wide enough to cross more than one texel of the copy.
  it('measures the columns by a bounded contrast, so a dark gap beside a bright curtain gives no hard side', () => {
    const columns = WATER.curtainsImage.columns;
    expect(columns.over[0]).toBeGreaterThanOrEqual(-1); expect(columns.over[0]).toBeLessThan(0); // the measure runs from -1 to 1
    expect(columns.over[1]).toBeGreaterThan(0); expect(columns.over[1]).toBeLessThanOrEqual(1);
    expect(columns.soft * PANORAMA.softWidth).toBeGreaterThanOrEqual(1); // the near read spans a texel of the blurred copy or more to each side
    const at = frag.indexOf('if(uSkyAcross > 0.0){'); const end = frag.indexOf('\n    }\n', at);
    const block = frag.slice(at, end);
    expect(block.split('(lowNear - lowWide) / max(lowNear + lowWide, 1e-5)').length - 1).toBe(1);
    expect(block.indexOf('/ max(lowWide, 1e-5)')).toBe(-1); // no unbounded ratio
    // The measure itself: nought on even curtains, bounded at a gap's side.
    const measure = (near: number, wide: number) => (near - wide) / Math.max(near + wide, 1e-5);
    expect(measure(0.2, 0.2)).toBe(0); expect(measure(0, 0)).toBe(0);
    expect(measure(1, 1e-4)).toBeLessThanOrEqual(1); expect(measure(0, 0.3)).toBe(-1);
  });
});

// The lead, Dec 11, 2026, 5:09 PM MT: "Stars' flat dark foot". MEASURED on approved Clear Night Moon Down: the sea's
// foot is 4,9,22 with level streaks (the luma's spread across a band of rows 6 to 10); ours was 8,15,29, spread 1.
describe('the night\'s level streaks on the sea', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const frag = readFileSync('src/world/water/shaders.ts', 'utf8');
  const night = WATER.nightSwell;
  it('scales the sea\'s colour under the kinds named and takes the old colour under every other kind', () => {
    expect(swellLow('stars')).toBe(night.share.stars); expect(night.share.stars).toBeGreaterThan(0);
    for (const kind of ['sunny', 'cloudy', 'fog', 'rainbow', 'hurricane', WATER.curtainsImage.kind]) expect(swellLow(kind)).toBe(0);
    expect(frag.split('if(uSwellLow > 0.0){').length - 1).toBe(1);
    expect(frag.indexOf('    col = (uDeep + uDeepFar * steep) * (1.0 - Fs - (F - Fs) * m.a) + sky * (Fs * (1.0 - m.a)) + m.rgb * F;')).toBeLessThan(frag.indexOf('if(uSwellLow > 0.0){')); // the old colour stands first, as it was
    expect(pipeline.split('bgMat.uniforms.uSwellLow.value = acrossKinds(frame.air, (kind) => [swellLow(kind)])[0] * byLayout((l) => [WATER.nightSwell.by[l]])[0];').length - 1).toBe(1); // Dec 11, 2026: restated, the layout's share follows the air's read
  });
  it('reads the marks across the camera\'s view with no seam, never to black, and leaves a mirrored thing\'s image as it is', () => { // Dec 11, 2026: restated, was "round the eye"
    expect(Number.isInteger(night.across)).toBe(true); expect(night.across).toBeGreaterThan(0); // whole tiles round the bearing
    expect(night.down).toBeGreaterThan(night.across); // the marks lie level: longer across than down
    for (const share of Object.values(night.share)) { expect(share).toBeGreaterThan(0); expect(share * night.dark).toBeLessThan(1); }
    expect(night.lift).toBeGreaterThan(0); expect(night.light[1]).toBeGreaterThan(night.light[0]);
    const at = frag.indexOf('if(uSwellLow > 0.0){'); const block = frag.slice(at, frag.indexOf('\n    }\n', at));
    expect(block.split('col *= 1.0 + uSwellLow * smoothstep(').length - 1).toBe(1); // Dec 11, 2026: restated, was '... uSwellLow * (1.0 - m.a) * mix('
    expect(block).toContain('textureLod(uSea, vec2(dot(d.xz, vec2(-fwdN.y, fwdN.x)) * '); // Dec 11, 2026: restated, was 'safeAtan(d.x, -d.z)' // a named copy of the sea's own waves: it moves as they do
  });
  it('keeps the glints to one band and the foot under the middle, calm elsewhere, weaker on the phone, and lets go under a steep camera', () => {
    // D574's terms, Dec 11, 2026: "iPhone's strength down; one glint band and a bright foot; the edge's bowing".
    const spot = (depth: number, x: number) => Math.exp(-(((x - 0.5) / night.mid) ** 2)) * Math.max(Math.exp(-(((depth - night.band[0]) / night.band[1]) ** 2)), Math.min(1, Math.max(0, (depth - night.foot[0]) / (night.foot[1] - night.foot[0]))));
    expect(spot(night.band[0], 0.5)).toBe(1); expect(spot(1, 0.5)).toBe(1); // the band and the foot, whole under the middle
    expect(spot((night.band[0] + night.foot[0]) / 2, 0.5)).toBeLessThan(0.05); expect(spot(0, 0.5)).toBeLessThan(0.05); // calm between them and at the line
    expect(spot(night.band[0], 0.02)).toBeLessThan(0.1); expect(spot(1, 0.98)).toBeLessThan(0.1); // calm at the frame's sides
    expect(night.band[0] + night.band[1]).toBeLessThan(night.foot[0]); expect(night.foot[1]).toBeGreaterThan(night.foot[0]); expect(night.foot[1]).toBeLessThanOrEqual(1);
    expect(night.calm).toBeGreaterThan(0); expect(night.calm).toBeLessThan(0.5); // the level streaks stay, well under the glints
    expect(night.glint).toBeGreaterThan(night.lift); expect(night.glintAt[1]).toBeGreaterThan(night.glintAt[0]); expect(night.glintAt[0]).toBeGreaterThan(night.light[0]); // fewer marks glint than are lifted
    for (const share of Object.values(night.share)) expect(share * night.dark * (night.calm + 1)).toBeLessThan(1); // never to black, with both darkenings at once
    expect(night.by.iphone).toBeLessThan(night.by.desktop); expect(night.by.ipad).toBe(night.by.desktop); for (const by of Object.values(night.by)) { expect(by).toBeGreaterThan(0); expect(by).toBeLessThanOrEqual(1); }
    expect(night.ahead[0]).toBeGreaterThan(0); expect(night.ahead[1]).toBeGreaterThan(night.ahead[0]); // a ray that runs down or behind takes no marks: no division near nothing
    const at = frag.indexOf('if(uSwellLow > 0.0){'); const block = frag.slice(at, frag.indexOf('\n    }\n', at));
    expect(block).toContain('vec2 fwdN = safeNormalize2(-uCamWorld[2].xz); float aheadN = dot(d.xz, fwdN);'); // the camera's own frame: level and straight from edge to edge
    expect(block).toContain('smoothstep(${f(WATER.nightSwell.ahead[0])}, ${f(WATER.nightSwell.ahead[1])}, aheadN) * (1.0 - m.a) * (');
    expect(block).toContain('smoothstep(${f(WATER.nightSwell.flat[0])}, ${f(WATER.nightSwell.flat[1])}, length(uCamWorld[2].xz)) * smoothstep('); expect(night.flat[0]).toBeGreaterThan(0.5); expect(night.flat[1]).toBeGreaterThan(night.flat[0]); expect(night.flat[1]).toBeLessThan(1); // a camera that looks down (the Map) takes no marks: seen there as rays fanned from the foot
    expect(block.split('max(aheadN, 1e-4)').length - 1).toBe(2); expect(block).not.toContain('safeAtan(');
    expect(block).toContain('float depthN = downN / max(downN + vUv.y, 1e-4);'); // the sea's own height on the screen, whatever the layout
  });
  it('crosses with the air\'s own share in a change of kind, so it steps on no frame', () => {
    const half = acrossKinds({ kind: 'sunny', kindFrom: 'sunny', kindTo: 'stars', kindShare: 0.5 }, (kind) => [swellLow(kind)])[0];
    expect(half).toBeCloseTo(night.share.stars / 2, 12);
  });
});
