import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The weather never stops in the air (kit/spec/MOTION.md 9.3: the last of the old weather lands during beats 1 and
// 2 of a kind change). The rain, its rings and its crowns are drawn while an object of part `rain` is in the frame,
// not while this pipeline's own glass is: a kind whose cloud is another part keeps its rain. The lit pixels through
// a move are measured on the page (lab/glass/layer-move.mjs on the view `layer-weather`).
describe('the rain is drawn while the frame holds a rain object', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const lines = pipeline.split('\n').map((line) => line.trim());
  const crownVert = readFileSync('src/world/water/shaders.ts', 'utf8');

  it('the rain and the water draw by the frame\'s rain object', () => {
    expect(lines).toContain("rainHere = frame.objects.some((object) => object.part === 'rain');");
    expect(lines).toContain("if (part === 'rain' && rainHere && rainCoats(rainOwn, pass.name, layout, level, capture) > 0) r.render(mirrored ? sRainMirror : sRain, c);");
    expect(lines).toContain("else if (part === 'water' && rainHere) r.render(pass.name === 'stamp' ? sRing : sCrown, c);"); // else: in the mirror pass the crowns wait for the mirror's copies (the water's line above it)
  });

  // The stamps are the rain's alone: the one draw of them is the water's stamp pass in a frame that holds a rain
  // (the line above). A frame with none does not write the list (every landing of the loop asked for its age), the
  // feet's rings are placed all the same, and the first frame with a rain after it writes the list whole: nothing of
  // the frames before is kept.
  it('a frame with no rain does not write the stamps, and the next one with a rain writes them whole', () => {
    const at = lines.indexOf('const ringsNow = (rains = true) => {');
    expect(at).toBeGreaterThan(0);
    expect(lines[at + 1]).toBe('const lean = slotU.uLeanK.value, loop = envU.uLoop.value;');
    expect(lines[at + 2]).toBe('feetRings.at(loop);');
    expect(lines[at + 3]).toBe('if (!rains) { ringsAt = -1; return; }');
    // The frame's own draw says whether it holds a rain; the pipeline's own picture (no frame, `draw`) stamps as ever.
    expect(lines).toContain("ringsNow(rainHere); call('stamp', rtRings, true);");
    expect(lines).toContain('ringsNow(); pass(rtRings, sRing, cam, true);');
    expect(pipeline.match(/ringsNow\(/g)).toHaveLength(2);
    // `rainHere` is the frame's by then: read at the frame's start, before its draw.
    expect(pipeline.indexOf("rainHere = frame.objects.some((object) => object.part === 'rain');")).toBeLessThan(pipeline.indexOf("ringsNow(rainHere); call('stamp', rtRings, true);"));
    // Nothing else reads the list: the stamps' scene is drawn in those two places and no other.
    expect(lines.filter((line) => !line.startsWith('//') && /\bsRing\b(?!\.visible| =)/.test(line))).toHaveLength(2);
  });

  // MOTION 9.1 and 9.2: nothing new is born once unform starts; what is in the air finishes its fall. The frame's
  // rain object goes untouched to the rain's own reader (src/world/weather/setup.ts); the crowns and the rings
  // follow the same births.
  it('the frame\'s rain object is handed to the rain\'s reader once a frame, after the air', () => {
    const call = "rainBirthsNow = updateRainWeather(rainOwn, rain, { bars: frame.motionBars, loopSeconds: loopSec, kind: frame.air.kind, reducedMotion: frame.reducedMotion === true, events: frame.events });";
    expect(lines).toContain(call);
    expect(lines.indexOf(call)).toBe(lines.findIndex((line) => line.startsWith('updateRainUniforms(rainOwn,')) + 3);
    expect(lines[lines.indexOf(call) - 1]).toBe("const rain = frame.objects.find((object) => object.part === 'rain');");
    expect(pipeline).toContain('uniforms: { ...envU, ...slotU, uBirths: rainOwn.uBirths, uPlace: rainOwn.uPlace, uLand: rainOwn.uLand, uCrownLife:');
    expect(lines).toContain('if (!moved && ringsAt === loop && rainBirthsNow === BIRTHS_WHOLE) return;');
    expect(lines).toContain('ringGeo.instanceCount = ringStamps(rainBirthsNow === BIRTHS_WHOLE ? hits : hits.filter((hit) => slotBorn(slots.list[hit.id], loop, loopSec, rainBirthsNow)), loop, loopSec, RAIN.S, ringData);');
  });

  // The place: the rain stands where its object stands (the rain's holder uPlace, metres from the sculpture's axis);
  // the stamps stay about the axis and the water reads them at the place.
  it('the rain and its rings stand at the rain object\'s place', () => {
    expect(lines).toContain('rainOwn.uPlace.value.set(rain?.at.position[0] ?? 0, rain?.at.position[2] ?? 0);');
    expect(lines).toContain('ringRect.x = rainOwn.uPlace.value.x; ringRect.y = rainOwn.uPlace.value.y;');
    expect(pipeline).toContain('uniforms: { uRingRect: { value: ringStampRect }, uReach:');
    // The crowns rise where their drops land: the water's text reads the same holder (by the lead's leave).
    expect(crownVert).toContain('uniform vec2 uPlace;');
    expect(crownVert).toContain('vec3 wp = vec3(c.x + uPlace.x, 0.0, c.y + uPlace.y) + right * qx + vec3(0.0, qy, 0.0);');
  });

  it('only the bow and the cap of snow, which stands on the cloud, still wait on the sculpture', () => {
    const gated = lines.filter((line) => line.startsWith('if (') && line.includes('sculptureHere'));
    expect(gated).toEqual(["if (part === 'rainbow' && sculptureHere && pass.frame.air.kind === 'rainbow') {", "if (part === 'snow-cap' && pass.objects.length > 0 && sculptureHere) {"]);
  });
});
