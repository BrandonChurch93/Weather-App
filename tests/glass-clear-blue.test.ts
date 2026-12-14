// THE CLEAR BODY'S BLUE (GLASS.clearBlue, uClearBlue; wall 12, Dec 11, 2026): the approved has no place inside the
// large cloud as dark as the sky beside it (sky 3,22,50; darkest inside 28,65,102). Ours stood at the sky's own number
// between the right front lobe and the shoulder: a black hole in the glass. The body now holds a share of the zenith's
// soft light where no vapour stands behind, whole at dusk and after, a small share with the sun high (by day the whole
// of it stood as a pale milk in the glass: iPad partly cloudy, drawn).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import { dropShare, farVisibilityKm } from '../src/world/sky/air';

const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
const OTHER_KINDS = ['sunny', 'partly_cloudy', 'cloudy', 'rain', 'showers', 'rainbow', 'heavy_rain', 'thunderstorm', 'snow', 'blizzard', 'ice', 'haze', 'smoke', 'dust', 'windy', 'hot', 'cold', 'tornado', 'hurricane', 'clear_night', 'stars', 'partly_cloudy_night', 'full_moon', 'northern_lights'];

describe('the large cloud\'s clear body holds the blue of the sky above', () => {
  const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });
  const blue = GLASS.clearBlue;

  it('its numbers are named settings: light added, a day share under one, the sun\'s heights in order', () => {
    expect(blue.gain).toBeGreaterThan(0);
    for (const h of blue.hue) expect(h).toBeGreaterThan(0);
    expect(blue.depthM[1]).toBeGreaterThan(blue.depthM[0]);
    expect(blue.day).toBeGreaterThanOrEqual(0);
    expect(blue.day).toBeLessThan(1);
    expect(blue.sunDeg[1]).toBeGreaterThan(blue.sunDeg[0]);
  });

  it('is the zenith\'s soft light, only where no vapour stands behind, coming in with the depth inside the outline', () => {
    const body = large.slice(large.indexOf('vec3 innerRimLight('), large.indexOf('uniform float uRadiusBlend;'));
    expect(body).toContain('light += envLod(vec3(0.0, 1.0, 0.0), uFaceSky.x) * vec3(');
    expect(body).toContain(' * (uClearBlue * (1.0 - massCover) * smoothstep(');
    expect(body).toContain(', -whole));\n  return light * inner;');
    expect(body).not.toMatch(/\b(light|lines|col) *-=/); // light only
    expect(large).toContain('uniform float uClearBlue;');
  });

  it('is written each frame into the large cloud\'s own uniforms, by the height of the sun', () => {
    expect(pipeline).toContain('uClearBlue: { value: 0 },');
    expect(pipeline).toContain('cloudWallU.uClearBlue.value = GLASS.clearBlue.gain * byAlt((deg) => 1 - (1 - GLASS.clearBlue.day) * THREE.MathUtils.smoothstep(deg, GLASS.clearBlue.sunDeg[0], GLASS.clearBlue.sunDeg[1]));');
  });

  // Dec 13, 2026 (the lead's ruling of 2:36 PM MT): in fog the blue keeps a named share of itself, by the sky's own measure of fog's drops in the air.
  it('in fog keeps a named share of itself, by the air\'s share of fog\'s drops, and all of itself in clear air', () => {
    expect(blue.fog).toBeGreaterThanOrEqual(0);
    expect(blue.fog).toBeLessThan(1);
    expect(pipeline).toContain('cloudWallU.uClearBlue.value *= 1 - (1 - GLASS.clearBlue.fog) * fogHere;');
    expect(pipeline).toContain('const fogOf = (kind: string | null | undefined) => dropShare(farVisibilityKm(kind ?? null, frame.air.visibilityM == null ? null : mToMiles(frame.air.visibilityM)));');
    expect(dropShare(farVisibilityKm('fog', null))).toBe(1);
    // D1434: where the sky crosses over, the cloud (drawn once) takes the leaving end's own share (its kind, its reading) until the hands change and the arriving end's after it, as the one sun does.
    expect(pipeline).toContain('const fogEnd = (end: WorldSkyEnd) => dropShare(farVisibilityKm(end.air.kind ?? null, end.air.visibilityM == null ? null : mToMiles(end.air.visibilityM)));');
    expect(pipeline).toContain('const leaving = frame.skyEnds ? THREE.MathUtils.smoothstep(frame.skyEnds.share, SUN_HANDS.at - SUN_HANDS.wide, SUN_HANDS.at + SUN_HANDS.wide) : 0;');
    expect(pipeline).toContain('const fogHere = frame.skyEnds ? fogEnd(frame.skyEnds.from) * leaving + fogEnd(frame.skyEnds.to) * (1 - leaving) : fogBetween;');
    for (const kind of ['sunny', 'cloudy', 'rain', 'haze', 'smoke', 'dust', 'snow', 'clear_night']) expect(1 - (1 - blue.fog) * dropShare(farVisibilityKm(kind, null))).toBe(1);
    // Every other kind with no reading is exactly 0: a cross between two of them is times exactly 1.
    for (const kind of OTHER_KINDS) expect(dropShare(farVisibilityKm(kind, null))).toBe(0);
  });

  // Dec 13, 2026 (the lead's D1357 of 3:17 PM MT): the sky's soft mirror on a face goes down by the same share of the air.
  it('the face\'s sky light keeps a named share of itself in fog and its whole gain, to the bit, in clear air', () => {
    expect(GLASS.faceSky.fog).toBeGreaterThanOrEqual(0);
    expect(GLASS.faceSky.fog).toBeLessThan(1);
    // D1434: on the large cloud's own number, so the small bodies that read the shared one do not move: no frame writes the shared one.
    expect(pipeline).toContain('cloudWallU.uFaceSky.value.y = GLASS.faceSky.gain * (1 - (1 - GLASS.faceSky.fog) * fogHere);');
    expect(pipeline).not.toContain('glassU.uFaceSky.value');
    expect(pipeline.split('uFaceSky: { value: new THREE.Vector4(GLASS.faceSky.lod, GLASS.faceSky.gain, GLASS.faceSky.middle, GLASS.faceSky.tight) }').length).toBe(3);
    for (const kind of ['sunny', 'cloudy', 'rain', 'haze', 'smoke', 'dust', 'snow', 'clear_night']) expect(GLASS.faceSky.gain * (1 - (1 - GLASS.faceSky.fog) * dropShare(farVisibilityKm(kind, null)))).toBe(GLASS.faceSky.gain);
  });
});
