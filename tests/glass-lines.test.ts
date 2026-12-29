// The glass's bright lines (lead's ruling D63): each comes from the one body of light(), is zero when that light is
// zero, and stands on the body's side toward the sun. Held on the closed forms (src/world/glass/lines.ts) and on the
// shader's text; the same held on a drawn frame is listed as still to do.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import { faceKeep, faceShare, faceSunRim, faceSky, faceWall, lineWhole, lineLobe, lineShare, skyFace, skyLine, skyShare, sunCore, sunFar, sunGlint, sunLine, touchRing, touchUniforms, wallLook, wallPlace, wallShapes, wallTurnRadius, wallUneven } from '../src/world/glass/lines';
import { BLOOM, BLOOM_CUT_FRAG, bloomWidth } from '../src/world/light/bloom';
import { POST_FRAG } from '../src/world/light/post';

const R = 0.118, Ri = R - GLASS.wallM;
const V = [0, 0, -1] as const; // the view ray, into the picture
const LEFT = [-1, 0, 0] as const, RIGHT = [1, 0, 0] as const; // the face's direction at the left and right outline
const deg = Math.PI / 180;
const sunAt = (bearingDeg: number, upDeg: number) => [Math.sin(bearingDeg * deg) * Math.cos(upDeg * deg), Math.sin(upDeg * deg), -Math.cos(bearingDeg * deg) * Math.cos(upDeg * deg)] as const;
const SUN = [1, 0.6, 0.35] as const;

// How far in from the outline the sun's heart may reach, in walls: the picture's white core (every channel over 200) is
// 36 px wide on approved iPad and 42 px on approved iPhone against a wall of 17 px, 2.1 and 2.5 walls (Dec 6, 2026).
const HEART_REACH_MOST = 2.5;
describe('the glass\'s bright lines', () => {
  const EDGE = 0, BAND = (GLASS.lineWall[1] + GLASS.linePeak.to) / 2, SECOND = GLASS.lineSecond.at;
  const DARK = (GLASS.lineWall[3] + GLASS.lineSecond.at - GLASS.lineSecond.width * 2) / 2; // between the band and the second line
  const DARK_SUN = (GLASS.sunLine.bandTo + GLASS.sunLine.bandSoft + GLASS.lineSecond.at - GLASS.lineSecond.width * 2) / 2; // the same for the sun's wider band

  it('give exactly zero when the body of light gives none', () => {
    const S = sunAt(-38, 7.5);
    for (const place of [EDGE, BAND, SECOND]) expect(sunLine([0, 0, 0], V, LEFT, S, place).map(Math.abs)).toEqual([0, 0, 0]);
    expect(sunFar([0, 0, 0], V, RIGHT, S, EDGE).map(Math.abs)).toEqual([0, 0, 0]);
    expect(sunGlint([0, 0, 0], S, S).map(Math.abs)).toEqual([0, 0, 0]);
    expect(sunCore([0, 0, 0], V, LEFT, S, EDGE).map(Math.abs)).toEqual([0, 0, 0]);
  });

  it('carry the sun\'s heart as one small soft spot in the rim toward the sun: a long tail, gone at its bound', () => {
    const S = sunAt(-38, 7.5), c = GLASS.sunCore;
    // where the spot stands: the sun's side across the view ray, raised by the named share of the up direction
    const t = S[0] * V[0] + S[1] * V[1] + S[2] * V[2], side = [S[0] - V[0] * t, S[1] - V[1] * t, 0], sl = Math.hypot(side[0]!, side[1]!);
    const raw = [side[0]! / sl, side[1]! / sl + c.lift, 0], rl = Math.hypot(raw[0]!, raw[1]!), at = [raw[0]! / rl, raw[1]! / rl, 0] as const;
    const turned = (byDeg: number) => [at[0] * Math.cos(byDeg * deg) - at[1] * Math.sin(byDeg * deg), at[0] * Math.sin(byDeg * deg) + at[1] * Math.cos(byDeg * deg), 0] as const;
    // full at its heart: the gain times the sun, times how far ahead of the eye the sun stands
    const FALL = (q: number) => 1 / ((1 + c.tight * q) * (1 + c.tight * q)); // the long tail, of the squared distance
    expect(sunCore(SUN, V, at, S, c.at)[0]).toBeCloseTo(c.gain * t * SUN[0], 9);
    expect(c.gain * SUN[0]).toBeGreaterThan(10); // over white at its very middle, so the glow stands round it
    // a soft spot: a long-tailed fall of the distance from its middle, along the outline and into the wall, with no step in it
    expect(sunCore(SUN, V, turned(c.halfDeg * 0.5), S, c.at)[0] / (c.gain * t * SUN[0] * FALL(0.25))).toBeCloseTo(1, 2); // the chord for the angle (a wide spot since the First look's fault 75: the chord departs from the angle by more)
    expect(sunCore(SUN, V, at, S, c.at + c.reach * 0.5)[0]).toBeCloseTo(c.gain * t * SUN[0] * FALL(0.25), 6);
    expect(sunCore(SUN, V, at, S, c.at - c.reach * 0.5)[0]).toBeCloseTo(c.gain * t * SUN[0] * FALL(0.25), 6);
    let last = sunCore(SUN, V, at, S, c.at)[0];
    for (let i = 1; i <= 100; i++) { const now = sunCore(SUN, V, turned(c.halfDeg * i / 100), S, c.at)[0]; expect(now).toBeLessThanOrEqual(last); expect(last - now).toBeLessThan(0.5 * c.gain * t * SUN[0]); last = now; }
    // gone at its bound, along the outline and into the wall
    expect(sunCore(SUN, V, turned(c.halfDeg * 1.01), S, c.at)[0]).toBe(0);
    expect(sunCore(SUN, V, turned(-c.halfDeg * 1.01), S, c.at)[0]).toBe(0);
    expect(sunCore(SUN, V, at, S, c.at + c.reach * 1.01)[0]).toBe(0);
    expect(c.at + c.reach).toBeGreaterThan(GLASS.lineSecond.at); // its tail passes the second line into the hollow (the rim on iPad and iPhone, Dec 6, 2026: the picture's glare is wider than the wall)
    expect(c.at + c.reach).toBeLessThanOrEqual(HEART_REACH_MOST); // and it does not flood the hollow
    expect(c.at).toBeLessThanOrEqual(c.reach); // and it reaches the outline
    // one spot: nothing on the far side, nothing under the body, nothing from a sun behind the eye
    expect(sunCore(SUN, V, RIGHT, S, EDGE)[0]).toBe(0);
    expect(sunCore(SUN, V, [0, -1, 0], S, EDGE)[0]).toBe(0);
    expect(sunCore(SUN, V, at, [-S[0], S[1], -S[2]], EDGE)[0]).toBe(0);
    // it moves with the sun: the sun on the right, the spot on the right
    expect(sunCore(SUN, V, [-at[0], at[1], 0], sunAt(38, 7.5), c.at)[0]).toBeCloseTo(c.gain * t * SUN[0], 9);
    const src = glassFrag(0, true);
    expect(src).toContain('sunHeart = sunCore(V, Ns, L.sunDir, place) * (1.0 - seamAt * uSunCoreSeam);'); // a seam takes a named share of the heart off (GLASS.sunCore.seam)
    expect(src).toContain(`vec3 lines = sunNow * (uSunLine.x * (lineLobe(V, N, L.sunDir) * sunShare + sunFar) + sunHeart * vec3(${GLASS.sunCore.hue.map((v) => (Number.isInteger(v) ? v.toFixed(1) : String(v))).join(', ')})) + skyCol * (uSkyLine.x * skyShare);`);
    // the heart goes to the sun's light whole at its middle: a white core, the hue round it (wall 15)
    const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v)), w = GLASS.sunCore.white, g = GLASS.sunCore.gain;
    expect(src).toContain(`lines += sunNow * (sunHeart * smoothstep(${f(w[0] * g)}, ${f(w[1] * g)}, sunHeart)) * (vec3(1.0) - vec3(${GLASS.sunCore.hue.map(f).join(', ')}));`);
    expect(w[0]).toBeGreaterThan(0); expect(w[1]).toBeGreaterThan(w[0]); expect(w[1]).toBeLessThanOrEqual(1);
  });

  it('give exactly zero from the sky when the sky is black, and a line all round when it is not', () => {
    for (const place of [EDGE, BAND, SECOND, 2]) expect(skyLine([0, 0, 0], place).map(Math.abs)).toEqual([0, 0, 0]);
    const dome = [0.02, 0.03, 0.05] as const;
    expect(skyLine(dome, EDGE)[2]).toBeCloseTo(dome[2] * GLASS.skyLine.gain * (1 + GLASS.lineFirst.floor), 9);
    // a share of the sky's own value there: the sky behind the place twice as bright, the line twice as bright; black there, no line
    const there = [0.01, 0.02, 0.04] as const;
    expect(skyLine(dome, EDGE, there.map((v) => v * 2) as [number, number, number])[2]).toBeCloseTo(2 * skyLine(dome, EDGE, there)[2], 9);
    expect(skyLine(dome, EDGE, [0, 0, 0]).map(Math.abs)).toEqual([0, 0, 0]);
    // the top of the body carries all of it, the sides and the underside their named shares
    expect(skyFace(1)).toBe(1);
    expect(skyFace(0)).toBeCloseTo(GLASS.skyLine.side, 9);
    expect(skyFace(-1)).toBeCloseTo(GLASS.skyLine.under, 9);
    expect(skyLine(dome, 2)[2]).toBeCloseTo(dome[2] * GLASS.skyLine.gain * GLASS.skyLine.inside, 9);
  });

  it('stand on the side toward the sun, and change sides when the sun does', () => {
    const sunLeft = sunAt(-38, 7.5), sunRight = sunAt(38, 7.5);
    const ll = sunLine(SUN, V, LEFT, sunLeft, EDGE)[0], lr = sunLine(SUN, V, RIGHT, sunLeft, EDGE)[0];
    const rl = sunLine(SUN, V, LEFT, sunRight, EDGE)[0], rr = sunLine(SUN, V, RIGHT, sunRight, EDGE)[0];
    expect(ll).toBeGreaterThan(10 * lr);
    expect(rr).toBeGreaterThan(10 * rl);
    expect(ll).toBeCloseTo(rr, 9);
    expect(lineLobe(V, LEFT, sunLeft)).toBeGreaterThan(10 * lineLobe(V, [0, 1, 0], sunLeft));
    // the sun behind the body comes out in one narrow line on the side away from it; past the first line only a faint
    // warm fill of the wall is left (piece 11), and nothing at all past the wall
    expect(sunFar(SUN, V, RIGHT, sunLeft, EDGE)[0]).toBeGreaterThan(0.5 * GLASS.sunLine.gain * GLASS.sunLine.far * SUN[0]);
    expect(sunFar(SUN, V, LEFT, sunLeft, EDGE)[0]).toBe(0);
    expect(sunFar(SUN, V, LEFT, sunRight, EDGE)[0]).toBeCloseTo(sunFar(SUN, V, RIGHT, sunLeft, EDGE)[0], 9);
    expect(sunFar(SUN, V, RIGHT, sunLeft, BAND)[0]).toBeGreaterThan(0);
    expect(sunFar(SUN, V, RIGHT, sunLeft, BAND)[0]).toBeLessThan(0.1 * sunFar(SUN, V, RIGHT, sunLeft, EDGE)[0]);
    expect(sunFar(SUN, V, RIGHT, sunLeft, 1.01)[0]).toBe(0);
    expect(sunFar(SUN, V, LEFT, sunLeft, BAND)[0]).toBe(0);
  });

  it('read as a thick wall: a first line at the outline, the wall\'s band, a darker line, the second line where the hollow begins, all with soft edges', () => {
    expect(wallPlace(0, R, GLASS.wallM)).toBe(0);
    const ciHollow = Math.sqrt(1 - (Ri / R) ** 2); // the view ray that passes the lobe's centre at the hollow's radius
    expect(wallPlace(ciHollow, R, GLASS.wallM)).toBeCloseTo(1, 9);
    expect(wallShapes(EDGE).first).toBeCloseTo(1, 9);
    expect(wallShapes(BAND).wall).toBeCloseTo(1, 9);
    expect(wallShapes(SECOND).second).toBeCloseTo(1, 9);
    for (const share of [lineShare, skyShare]) {
      // the sun's own band is the wider one (it ends at its own named place), so its dark line is the narrower
      const dark = share === lineShare ? DARK_SUN : DARK;
      expect(share(dark)).toBeLessThan(0.5 * share(BAND));
      expect(share(dark)).toBeLessThan(0.5 * share(SECOND));
      // crisp, not stepped: no step larger than 0.7 of the brightest line between neighbours a pixel apart
      // (the desktop picture draws about 1,500 px to the metre at the sculpture, so a wall of wallM is about 20 px)
      const px = Math.round(GLASS.wallM * 1500);
      let worst = 0;
      for (let k = 0; k < 2 * px; k++) worst = Math.max(worst, Math.abs(share((k + 1) / px) - share(k / px)));
      expect(worst).toBeLessThan(0.7 * Math.max(share(EDGE), share(BAND), share(SECOND)));
    }
    expect(skyShare(3)).toBeCloseTo(GLASS.skyLine.inside, 9);
    // The wall's floor of sky light has no hard end where the hollow begins (it stood as a hard dark band before the
    // second line): from there it fades into the second line, with no step.
    const eps = 1e-6;
    expect(Math.abs(skyShare(1 + eps) - skyShare(1 - eps))).toBeLessThan(1e-3);
    expect(glassFrag(0, true)).toContain('mix(uLineShares.x, uSkyUnder, dn) * (1.0 - smoothstep(1.0, uLineSecond.x, place))');
    expect(lineShare(3)).toBeLessThan(1e-9);
  });

  it('are the sun\'s image where the face turns it to the eye, and nothing away from it', () => {
    const S = sunAt(-38, 7.5);
    expect(sunGlint(SUN, S, S)[0]).toBeCloseTo(SUN[0] * GLASS.sunGlint.gain, 9);
    expect(sunGlint(SUN, sunAt(-18, 7.5), S)[0]).toBeLessThan(1e-6);
  });

  it('are placed on the large cloud by its lobes\' own shape, not by its mesh or a drawn target (no stepped bands at a seam)', () => {
    const src = glassFrag(0, true), dressed = glassFrag(0, true, 'shell', false);
    expect(Number.isInteger(GLASS.ontoShape) && GLASS.ontoShape >= 1).toBe(true);
    expect(src).toContain(`for(int i = 0; i < ${GLASS.ontoShape}; i++){ Wp += V * clamp(lobeSdf((uInvModel * vec4(Wp, 1.0)).xyz), -uLobeK, uLobeK); }`);
    expect(src).toContain('float bodyBehind = behindLobes(Wp, V);');
    expect(src).toContain('float bodyBeside = smoothstep(uCrease.x, uCrease.y, insideLobes(Wp, V) - R * (1.0 - sqrt(max(1.0 - ciW * ciW, 0.0))));');
    expect(src).toContain('vec3 Nb = lobeNormal(P3);');
    // A dressed mesh has no lobes: it keeps the reads of the drawn back faces.
    const main = (text: string) => text.slice(text.lastIndexOf('void main(){'));
    expect(main(dressed)).toMatch(/#if OWN_SHAPE == 1[\s\S]*#else\s+float bodyBehind = bk\.a - length\(Wp - cameraPosition\) - 2\.0 \* R \* ci;/);
  });

  it('meet the hollow in a ramp: the hollow\'s last pixels before the wall run into the wall\'s look, not at a seam and never across a jump', () => {
    const src = glassFrag(0, true), pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    // The measure and its change across a pixel are read before the branch (a derivative inside it is not defined).
    const measure = src.indexOf('float leave = 1.0 - uIor * uIor * (1.0 - leaveIn * leaveIn); float leaveW = fwidth(leave);');
    expect(measure).toBeGreaterThan(0); expect(measure).toBeLessThan(src.indexOf('if(dot(dc, dc) < 0.5){', measure));
    expect(src).toContain('float wallOn = (1.0 - clamp(leave / max(min(leaveW * uHollowEdge.x, uHollowEdge.y), 1e-6), 0.0, 1.0)) * (1.0 - seamAt);');
    // What the ramp runs into is the wall's branch's own: the thrown-back ray, its floor of sky, the mirror whole, no vapour's cover.
    expect(src).toContain('wallSeen = max(wallSeen, env(V) * uWallBehind);');
    expect(src).toContain('refl2 = mix(refl2, wallSeen, wallOn); F2 = mix(F2, 1.0, wallOn); massCover *= 1.0 - wallOn;');
    expect(pipeline).toContain('uHollowEdge: { value: new THREE.Vector2(GLASS.hollowEdge.px, GLASS.hollowEdge.most) }');
    // A ramp of a pixel or two, and a jump between two lobes is not an edge.
    expect(GLASS.hollowEdge.px).toBeGreaterThanOrEqual(1); expect(GLASS.hollowEdge.px).toBeLessThanOrEqual(3);
    expect(GLASS.hollowEdge.most).toBeGreaterThan(0); expect(GLASS.hollowEdge.most).toBeLessThanOrEqual(0.25);
  });

  it('answer a touch (MOTION 9.6): the rim brighter by the share handed, a ring of light from the point touched, both of the light of light() and the sky', () => {
    const t = GLASS.touchRing, reach = 0.4;
    // The ring stands at the share of its reach done, strongest as it leaves and gone as it arrives.
    expect(touchRing(0.5 * reach, 0.5, reach)).toBeCloseTo(t.gain * 0.5, 12);
    expect(touchRing(0, 0, reach)).toBeCloseTo(t.gain, 12);
    expect(touchRing(reach, 1, reach)).toBe(0);
    expect(touchRing(0.5 * reach + 4 * reach * t.wide, 0.5, reach)).toBeLessThan(t.gain * 1e-6);
    expect(t.reach).toBeGreaterThan(0); expect(t.reach).toBeLessThanOrEqual(1); expect(t.wide).toBeLessThan(0.25);
    // What the shader is handed: nothing at rest, the same ring under a press.
    expect(touchUniforms(null, [0.5, 0.5], reach).ring).toEqual([0.5, 0.5, 0, 0]);
    expect(touchUniforms(0.25, [0.3, 0.7], reach)).toEqual({ ring: [0.3, 0.7, 0.25 * reach, t.gain * 0.75], wide: reach * t.wide });
    const src = glassFrag(0, true);
    expect(src).toContain('lines = lines * (1.0 + uTouchRim) + (sunNow + skyLight(N, look)) * touchRing(proj(Wp));');
    expect(src).toContain('if(uTouchRing.w <= 0.0) return 0.0;');
    // The touch is the touched body's alone: the three stand on the sculpture's own material, not in the published set.
    const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(pipeline).toContain("uniforms: { ...glassU, ...cloudWallU, ...touchU, ...arrivalU, ...halfU }, ...PREMUL_FACTORS });");
    expect(pipeline.split('...touchU').length - 1).toBe(1); // the vapour's two small draws carry no touch
    expect(pipeline).toContain('touchU.uTouchRim.value = touch ? touch.rimBrightness - 1 : 0;');
    expect(pipeline).not.toMatch(/glassU = \{[^\n]*uTouch/);
  });

  it('are drawn by a pipeline that is kept through a size move: a new width or height resizes the targets in place', () => {
    const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(pipeline).toContain("return [format.layout, format.capture].join('|');"); // fault 149: a level or a pixel ratio makes no pipeline (tests/world-height.test.ts)
    // Q39: no height of a sculpture is kept from one frame to the next or made for (tests/world-height.test.ts)
    expect(pipeline).not.toContain('glassHeightM');
    expect(pipeline).toContain('inner.resize(f.width, f.height);');
    expect(pipeline).toContain('for (const target of [rtBehind, rtScene, rtBack]) target.setSize(rtW, rtH);');
    expect(pipeline).toContain('uRT: { value: rtSize }');
    // The frame's cameras are the camera handed with the frame, whole: the config's horizon row is read only to fit
    // the cloud to its seen box at rest, to make the two cameras before the first frame, and (the third reader, the
    // water's mend of fault 99, ruled by this test's owner Dec 6, 2026, 2:50 AM MT) in the helper `mirrorRestRow()`,
    // the mirror grid's rest row at the present width. The frame's run calls that helper once and never reads the
    // row fixed at making (`horizonY`, the first pane's, wrong after a change of size).
    const run = pipeline.slice(pipeline.indexOf('function setCameras'), pipeline.indexOf('function drawPart'));
    expect(run).toContain('cam.projectionMatrix.copy(camera.projectionMatrix)');
    expect(run).not.toMatch(/camCfg\.horizonY|config\.camera\.now/);
    expect(run.split('mirrorRestRow()').length).toBe(2);
    expect(run).not.toMatch(/(^|[^.\w])horizonY\b/);
    // The fit's reader stands with the other rules of what the heavy numbers are made from (src/world/asks.ts, Dec 29,
    // 2026: moved as it stood, so what makes the fit ahead of the pipeline asks by the same rule); the other two here.
    expect(pipeline.split('camCfg.horizonY').length).toBe(3);
    expect(readFileSync('src/world/asks.ts', 'utf8').split('camCfg.horizonY').length).toBe(2);
  });

  it('are drawn by the shader only as shares of the body of light() and of the sky\'s own picture', () => {
    const src = glassFrag(0, true);
    expect(src).toContain('vec3 bodyLight(Light L){ return L.sun; }');
    expect(src).toContain('Light L = light(vWp, N); vec3 sunNow = bodyLight(L);');
    expect(src).toContain(`vec3 lines = sunNow * (uSunLine.x * (lineLobe(V, N, L.sunDir) * sunShare + sunFar) + sunHeart * vec3(${GLASS.sunCore.hue.map((v) => (Number.isInteger(v) ? v.toFixed(1) : String(v))).join(', ')})) + skyCol * (uSkyLine.x * skyShare);`);
    expect(src).toContain('vec3 skyLight(vec3 N, vec3 look){ vec3 d = skyDome(N); vec3 t = skyThere(look); return mix(d * (dot(t, LUMA) / max(dot(d, LUMA), 1e-6)), t, uWallLens.y); }');
    expect(src).toContain('vec3 skyThere(vec3 V){ return envLod(safeNormalize(vec3(V.x, abs(V.y) + uSkyDome.y, V.z)), uSkyThere); }');
    expect(src).toContain('vec3 skyDome(vec3 N){ return envLod(safeNormalize(vec3(N.x, abs(N.y) + uSkyDome.z, N.z)), uSkyDome.x); }');
    expect(src).toContain('env(rd) * uSheen + sunNow * glintLobe(rd, L.sunDir)');
    expect(src).not.toMatch(/sunGlow|sunDisc|uRimGuide/);
  });

  it('carry the sky over a whole face and the one sun on the faces turned to it, and nothing when both are dark', () => {
    const V: [number, number, number] = [0, 0, -1], S = sunAt(-38, 7.5), SKY: [number, number, number] = [0.2, 0.3, 0.6], NONE: [number, number, number] = [0, 0, 0];
    const toSun: [number, number, number] = [-0.8, 0.1, 0.59], away: [number, number, number] = [0.8, 0.1, 0.59];
    // nothing of its own: black sky and no sun give exactly zero, at the rim and in the middle
    for (const place of [0.5, 1.2, 3, 12]) expect(faceSky(NONE, NONE, V, toSun, S, 0.4, place)).toEqual([0, 0, 0]);
    // seen in the middle of a lobe, more toward the rim, and only a named share of it over the wall
    expect(faceShare(1, 12)).toBeCloseTo(GLASS.faceSky.middle, 9);
    expect(faceShare(0.3, 3)).toBeGreaterThan(faceShare(0.9, 3));
    expect(faceShare(0.3, 0.5)).toBeCloseTo(Math.pow(0.7, GLASS.faceSky.tight) + GLASS.faceSky.middle + GLASS.faceBand.gain, 9);
    // the wall is clear glass: over it the sky's part and the sun's part keep their named shares, whole past the second line
    expect(faceWall(0.5)).toEqual([GLASS.faceLook.wall, GLASS.faceSun.wall]);
    expect(faceWall(12)).toEqual([1, 1]);
    expect(GLASS.faceLook.wall).toBeLessThanOrEqual(0.1);
    // the inner lines are broken: full over a part of the body, a named share of them over the next
    expect(lineWhole(1)).toBe(1);
    expect(lineWhole(0)).toBeCloseTo(GLASS.lineBreak.share, 9);
    expect(GLASS.lineBreak.share).toBeLessThan(0.5);
    // warm and bright on the faces turned to the sun, the sky alone on those turned away
    const lit = faceSky(SKY, SUN, V, toSun, S, 0.05, 3), far = faceSky(SKY, SUN, V, away, S, 0.05, 3), sky = faceSky(SKY, NONE, V, away, S, 0.05, 3);
    expect(lit[0]).toBeGreaterThan(1.4 * far[0]); // (2 before piece 11, 1.5 in it: the pale band carries the sky's light far into the hollow on every side, and since D143 the sun has no share of the band)
    expect(far[2]).toBeCloseTo(sky[2], 3);
    // the middle of a lobe is clear: seen straight on and far inside the second line, the sun adds nothing to the face
    expect(faceSunRim(1)).toBe(0);
    // and the sun has no share of the pale band (D143 item 1: with it a warm sheet stood half across a lobe):
    // what the sun adds to a face is the same in the band and far inside it
    const sunAdds = (place: number) => faceSky(SKY, SUN, V, toSun, S, 0.5, place)[0] - faceSky(SKY, NONE, V, toSun, S, 0.5, place)[0];
    expect(sunAdds(2.5)).toBeGreaterThan(0); expect(sunAdds(2.5)).toBeCloseTo(sunAdds(12), 9);
    expect(faceSky(NONE, SUN, V, toSun, S, 1, 12)).toEqual([0, 0, 0]);
    expect(faceSky(SKY, SUN, V, toSun, S, 1, 12)[2]).toBeCloseTo(SKY[2] * GLASS.faceSky.gain * GLASS.faceSky.middle, 9);
    expect(GLASS.faceSun.rim).toBeGreaterThan(GLASS.faceSky.tight);
    // a face turned down to the sea keeps a named share; a seam keeps its sheen only as far as its face looks up
    expect(faceKeep(0)).toBe(1);
    expect(faceKeep(1)).toBeCloseTo(GLASS.faceLook.under, 9);
    expect(faceKeep(0, 1, 0)).toBeCloseTo(GLASS.faceLook.seam, 9);
    expect(faceKeep(0, 1, 1)).toBe(1);
    // the wall is a lens: it looks to the body's side at the outline and outward where the hollow begins
    const Ns: [number, number, number] = [-1, 0, 0];
    expect(wallLook(V, Ns, 0)[0]).toBeGreaterThan(0);
    expect(wallLook(V, Ns, 1)[0]).toBeLessThan(0);
    expect(wallLook(V, Ns, 0.5)).toEqual(V);
    // and not of one thickness: pooled low on the body, thin at the top, swelling and thinning between
    expect(wallUneven(0, 0)).toBeCloseTo(GLASS.wallPool.low, 9);
    expect(wallUneven(1, 0)).toBeCloseTo(GLASS.wallPool.top, 9);
    expect(wallUneven(0, 0)).toBeGreaterThan(wallUneven(1, 0));
    expect(wallUneven(0.5, 1)).toBeGreaterThan(wallUneven(0.5, -1));
    // wide on a slow curve, tight in a crease, but not in proportion (a share of a named radius)
    expect(wallTurnRadius(0.02)).toBeGreaterThan(0.02);
    expect(wallTurnRadius(0.3)).toBeLessThan(0.3);
    const src = glassFrag(0, true);
    expect(src).toContain('float past = smoothstep(uLineSecond.x, uLineSecond.x + uFaceLook.z, place);');
    // A named share of the face's sky is the far wall's mirror: the side of the look turned over, so the lobe turned
    // from the low sun carries the sun's side of the sky. A share, never the whole; the sun's own part is not in it.
    expect(src).toContain('vec3 db = safeNormalize(vec3(-side.x, side.y * uFaceLook.y, -side.z) + V * uFaceLook.x);');
    expect(src).toContain('vec3 sky = mix(envLod(d, uFaceSky.x), envLod(db, uFaceSky.x), uFaceLook.w) * (uFaceSky.y * mix(uFaceWall.x, 1.0, past));');
    expect(GLASS.faceLook.back).toBeGreaterThan(0); expect(GLASS.faceLook.back).toBeLessThanOrEqual(0.5);
    expect(src).toContain('vec3 warm = sun * (uFaceSun.x * safePow(max(dot(d, S), 0.0), uFaceSun.y) * mix(uFaceWall.y, 1.0, past));');
    expect(src).toContain('return sky * (uFaceSky.z + safePow(1.0 - ci, uFaceSky.w) + band) + warm * safePow(1.0 - ci, uFaceSun.z);');
    expect(src).toContain('whole = mix(uLineBreak.x, 1.0, smoothstep(uLineBreak.z, uLineBreak.w, uneven.y));');
    expect(src).toContain('vec3 keep = mix(vec3(1.0), vec3(uSeamLine, 0.0, 0.0), seamAt) * vec3(1.0, whole, whole);');
    expect(src).toContain('vec3 thin = vec3(firstCrisp(place), mix(wallPeak(place), smoothstep(uLineWall.x, uLineWall.y, place) * (1.0 - smoothstep(uSunWide.x, uSunWide.x + uSunWide.y, place)), uLinePeak.z), shp.z) * keep;');
    expect(src).toContain('faceLow = mix(1.0, uFaceUnder.x, dn) * mix(1.0, uFaceUnder.y, seamAt * (1.0 - max(Ns.y, 0.0))); face = faceSky(V, N, ci, facePlace, sunNow, L.sunDir) * faceLow;');
  });

  it('glow only from what is brighter than the look\'s threshold, spread by its share of the frame\'s width', () => {
    // three bells, each twice the one before: sqrt(1 + 4 + 16) sigmas of the first, counted to spreadSigmas, are radiusShare of the width
    const w = bloomWidth(0.04);
    expect(Math.sqrt(21) * BLOOM.sigmaTexels * BLOOM.spreadSigmas / w).toBeCloseTo(0.04, 3);
    expect(bloomWidth(0.08)).toBeLessThan(w);
    expect(BLOOM_CUT_FRAG).toContain('sum += c * (max(l - uCut.y, 0.0) / max(l, 1e-6));');
    expect(POST_FRAG).toContain('uBloom');
  });

  it('the glow\'s copies follow the drawing: never wider than the frame, the bell\'s share of the frame kept', () => {
    const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(pipeline).toContain('const w = Math.min(glowOwn(i), Math.max(2, Math.round(rtW / Math.pow(2, i))));');
    expect(pipeline).toContain('const wide = glowOwn(i) / a.width;');
    expect(pipeline).toContain('blurMat.uniforms.uStep.value.set(wide / a.width, 0);');
    expect(pipeline).toContain('blurMat.uniforms.uStep.value.set(0, wide / a.height);');
    // The same arithmetic by hand: a frame as wide as the copy or wider keeps the copy's own width and a step of one texel;
    // a quarter-size frame draws its own width and steps wider by the same share.
    const own = bloomWidth(0.04);
    const drawn = (rtW: number) => Math.min(own, Math.max(2, Math.round(rtW)));
    expect(drawn(1408)).toBe(own); expect(own / drawn(1408)).toBe(1);
    expect(drawn(352)).toBe(352); expect(own / drawn(352)).toBeCloseTo(own / 352, 9); expect(own / drawn(352)).toBeGreaterThan(1);
  });

  it('shows through the glass a named share of the bow and draws the rest before the glass, the two making the whole', () => {
    const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(GLASS.bowThrough).toBeGreaterThan(0);
    expect(GLASS.bowThrough).toBeLessThan(0.5); // the picture shows the bow below and behind the cloud, not through it
    // the still's frame: the share into what the glass reads, the rest onto the scene, the whole into the mirror
    expect(pipeline).toContain('bowAt(GLASS.bowThrough); pass(rtBehind, sBow, cam, false);');
    expect(pipeline).toContain('bowAt(1 - GLASS.bowThrough); pass(rtScene, sBow, cam, false); bowAt(1);');
    // the parts' frame: the same two shares
    expect(pipeline).toContain('if (behind) { bowAt(GLASS.bowThrough); bowBehind = true; }');
    expect(pipeline).toContain('if (bowBehind) { bowAt(1 - GLASS.bowThrough); r.render(sBow, cam); bowAt(1); }');
    expect(pipeline.split('bowAt(1)').length - 1).toBe(3); // the whole again after each share, so the mirror and the next frame draw it whole
  });

  it.todo('the same on a drawn frame: light at zero, a black sky, the sun on the other side (heavy, for --full)');
});

// The pale frame's three pieces (the lead's orders of Dec 6, 2026, 5:16, 5:34 and 5:46 AM MT).
describe('the pale frame: the far side\'s colour, the lens held, the large cloud\'s wall by layout', () => {
  const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
  const dress = readFileSync(new URL('../src/world/glass/dress.ts', import.meta.url), 'utf8');
  const large = glassFrag(0, true);

  // MEASURED Dec 6, 2026, frame 600 on Desktop, iPad and iPhone: with `GLASS.rimFar.share` 0 the three pictures are
  // the same to the bit as with the line taken out of the text.
  it('the sky\'s line on the far side takes a named colour at its own brightness by a share: nothing at share 0, nothing when light() is dark', () => {
    expect(GLASS.rimFar.share).toBeGreaterThanOrEqual(0); expect(GLASS.rimFar.share).toBeLessThanOrEqual(1);
    for (const c of GLASS.rimFar.rgb) expect(c).toBeGreaterThan(0);
    const line = '  skyCol = mix(skyCol, dot(skyCol, LUMA) * uRimFar.rgb, uRimFar.w * (1.0 - smoothstep(uLineHue.z, uLineHue.w, dot(N, L.sunDir))) * smoothstep(0.0, uLineHueDark, dot(sunNow, LUMA)));\n';
    expect(large.split(line).length).toBe(2);
    expect(large.split('uRimFar').length).toBe(5); // the uniform and the one line: its colour, its share
    expect(pipeline).toContain('uRimFar: { value: new THREE.Vector4(...GLASS.rimFar.rgb, GLASS.rimFar.share) },');
    // A dress names its own or keeps the shared one; it cannot switch it on by leaving it out.
    expect(dress).toContain('if (opts.rimFar !== undefined) own.uRimFar = { value: new THREE.Vector4(opts.rimFar.rgb[0], opts.rimFar.rgb[1], opts.rimFar.rgb[2], opts.rimFar.share) };');
    expect(dress.split('uRimFar').length).toBe(2);
  });

  it('the lens\'s face is held under the place where a ray can no longer enter the hollow, with no step', () => {
    const { most: mostShare, knee: kneeShare } = GLASS.lens.hold;
    expect(mostShare).toBeGreaterThan(0); expect(mostShare).toBeLessThan(1);
    expect(kneeShare).toBeGreaterThan(0); expect(kneeShare).toBeLessThan(1);
    expect(large).toContain(`vec3 t = n + d * dot(n, -d); float s = length(t); float most = (1.0 - uWall) * ${mostShare}; float knee = most * ${kneeShare};`);
    expect(large).toContain('float h = s <= most - knee ? s : most - knee * exp(-(s - (most - knee)) / knee);');
    expect(large).toContain('return safeNormalize(-d * sqrt(max(1.0 - h * h, 0.0)) + t * (h / max(s, 1e-6)));');
    // The one lens asks it, once; the wall's own lines keep each lobe's bend.
    expect(large.split('lensHeld(').length).toBe(3);
    expect(large).toContain('vec3 dcw = intoWall(V, lensHeld(V, lensNormal(Wp)), uWall);');
    // The hold in numbers: as it is below the knee, never past the limit, rising all the way, no step where it comes in.
    const most = (1 - GLASS.wallShare) * mostShare; const knee = most * kneeShare;
    const held = (s: number): number => (s <= most - knee ? s : most - knee * Math.exp(-(s - (most - knee)) / knee));
    expect(most).toBeLessThan(1 - GLASS.wallShare);
    let last = -1;
    for (let i = 0; i <= 1000; i++) {
      const s = i / 1000; const h = held(s);
      if (s <= most - knee) expect(h).toBe(s);
      expect(h).toBeLessThan(most); expect(h).toBeGreaterThan(last);
      if (i > 0) expect(h - last).toBeLessThanOrEqual(0.001 + 1e-12);
      last = h;
    }
  });

  it('the large cloud\'s wall may differ by layout on its own materials; a layout that names nothing draws the shared wall', () => {
    expect(Object.keys(GLASS.wallBy).sort()).toEqual(['desktop', 'ipad', 'iphone']);
    expect(pipeline).toContain('const wallBy = GLASS.wallBy[layout]; const wallPeak = wallBy.linePeak ?? GLASS.linePeak; const wallSky = wallBy.sky ?? GLASS.skyLine;');
    expect(pipeline).toContain('uLineWall: { value: new THREE.Vector4(...(wallBy.lineWall ?? GLASS.lineWall)) },');
    expect(pipeline).toContain('uRimFacing: { value: new THREE.Vector2(...(wallBy.facing ?? GLASS.rimFacing)) }, uWallLens: { value: new THREE.Vector2(wallBy.lookBend ?? GLASS.wallLens.bend, GLASS.wallLens.own) },');
    // On the cloud's four materials, after the published set; the small bodies' dress never sees it.
    expect(pipeline.split('...glassU, ...cloudWallU').length).toBe(5);
    expect(pipeline.split('cloudWallU').length).toBe(10); // and the frame's four writes: the lightning's shares, the sky's line by night, the clear body's blue and its share in fog (Dec 13, 2026; was 9, three writes)
    expect(dress).not.toContain('wallBy'); expect(dress).not.toContain('cloudWallU');
    // The lead's ruling of 5:46 AM MT: no filled band; until the layered lines, iPad and iPhone keep the shared wall's
    // place, peak, gains and bend. MEASURED: with nothing named (and the hoop's numbers as before) Desktop, iPad and
    // iPhone at frame 600 are the pushed head d80902d8 to the bit.
    // RESTATED Dec 11, 2026, 5:38 PM MT (the lead's order of 4:41 PM MT, then iPad and iPhone): the layered lines are
    // here, so iPad and iPhone take Desktop's place, sky, layers, carve and floor; peak and bend stay the shared ones.
    // Until then: lineWall, linePeak, sky and lookBend were all undefined on iPad and iPhone.
    for (const size of ['ipad', 'iphone'] as const) {
      for (const key of ['linePeak', 'lookBend'] as const) expect(GLASS.wallBy[size][key]).toBeUndefined();
      for (const key of ['lineWall', 'sky', 'layers', 'carve', 'floor'] as const) expect(GLASS.wallBy[size][key]).toEqual(GLASS.wallBy.desktop[key]);
    }
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const facing = GLASS.wallBy[size].facing;
      if (facing) { expect(facing[0]).toBeGreaterThan(0); expect(facing[0]).toBeLessThanOrEqual(1); expect(facing[1]).toBeGreaterThan(0); expect(facing[1]).toBeLessThan(1); }
    }
    // The front lobe's hoop does not follow the cloud's own bend: it reads the sky's line by the shared one.
    expect(large).toContain(`lineSky(nW, safeNormalize(V - nW * ${GLASS.wallLens.bend}), sunNow, S) * (uSkyLine.x * ${GLASS.innerRim.sky}));`);
  });
});
