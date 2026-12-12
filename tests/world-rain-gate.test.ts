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
    expect(lines).toContain("else if (part === 'water' && rainHere) r.render(pass.name === 'stamp' ? sRing : sCrown, c);"); // restated by the water, Dec 11, 2026 (rainbow-bar c7016159: in the mirror's pass the crowns wait for the mirror's copies, the line above it); it stood without "else"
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
