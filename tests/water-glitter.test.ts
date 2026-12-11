import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { glitterRead, glitterSpots, GLITTER_FRAG, GLITTER_VERT, SUNNY_GLITTER, SUNNY_SEA, SUN_ROADS, sunRoad } from '../src/world/water/sunny';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const source = readFileSync('src/world/water/sunny.ts', 'utf8');
const KINDS = Object.keys(JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds as Record<string, unknown>);
const G = SUNNY_GLITTER;
// The ball as the page's log gave it (Dec 7): its centre and its width; the eyes of Now by layout, and the close view's.
const BALL = { centre: [0, 0.41283, 0] as [number, number, number], widthM: 0.1945 };
const EYES: Record<string, [number, number, number]> = { desktop: [0, 0.097, 1.41], ipad: [0, 0.136, 3.0], iphone: [0, 0.227, 2.78] };
const far = (eye: [number, number, number]) => Math.hypot(BALL.centre[0] - eye[0], BALL.centre[1] - eye[1], BALL.centre[2] - eye[2]);

describe('the glitter under the sun of sunny: stamps at hashed places in the ball\'s road', () => {
  it('has the same spots every time, from the seed and the count alone', () => {
    const spots = glitterSpots();
    expect(spots.length).toBe(G.count * 3);
    expect(Array.from(glitterSpots())).toEqual(Array.from(spots));
    for (let n = 0; n < spots.length; n += 3) {
      expect(Math.abs(spots[n])).toBeLessThanOrEqual(1);
      for (const share of [spots[n + 1], spots[n + 2]]) { expect(share).toBeGreaterThanOrEqual(0); expect(share).toBeLessThanOrEqual(1); }
    }
    expect(source).not.toMatch(/Math\.random|Date\.now|performance\.now/);
  });
  // RESTATED Dec 11, 2026 (order 278): was 'lights no kind but sunny'. Hot, Smoke and Haze now light a road under
  // their own ball (SUN_ROADS); every other kind still lights none, and sunny's numbers are the old ones.
  it('lights no kind but those of the roads\' list, and nothing without the ball', () => {
    // RESTATED the same day: was the four sun kinds, each ball `${kind}-orb`. The moon's three kinds stand in the list too, each under its own part.
    const BALLS: Record<string, string> = { sunny: 'sunny-orb', hot: 'hot-orb', smoke: 'smoke-orb', haze: 'haze-orb', full_moon: 'full-moon-sphere', clear_night: 'clear-night-crescent', partly_cloudy_night: 'partly-cloudy-night-crescent',
      partly_cloudy: 'partly-cloudy-sun', showers: 'showers-sun', cold: 'cold-crystal', stars: 'stars-star', northern_lights: 'northern-lights-crescent' }; // RESTATED once more the same day: five more rows
    expect(Object.keys(SUN_ROADS).sort()).toEqual(Object.keys(BALLS).sort());
    for (const kind of [...KINDS, null]) {
      const road = sunRoad(kind), lit = glitterRead(kind, 0, EYES.desktop, BALL, 1);
      if (!road) { expect(lit.here, String(kind)).toBe(0); continue; }
      expect(KINDS).toContain(kind);
      expect(lit.here, String(kind)).toBe(road.here); expect(lit.tint, String(kind)).toEqual(road.tint);
      expect(road.here).toBeGreaterThan(0); expect(road.here).toBeLessThanOrEqual(1);
      for (const channel of road.tint) { expect(channel).toBeGreaterThan(0); expect(channel).toBeLessThanOrEqual(1); }
      expect(road.ball).toBe(BALLS[kind as string]);
      expect([0, 1]).toContain(road.grey); expect(road.grey).toBe(/-(orb|sun)$/.test(road.ball) ? 0 : 1); // the sun's rows keep their warmth, the others give it up
      if (road.grey === 0) expect(road.hereClose).toBeGreaterThanOrEqual(road.here); expect(road.hereClose).toBeGreaterThan(0); expect(road.hereClose).toBeLessThanOrEqual(1);
      if (/moon|night/.test(kind as string)) expect(road.hereClose, String(kind)).toBeLessThanOrEqual(0.02); // a moon's close view: single discs, no slab
      expect(glitterRead(kind, 1, EYES.desktop, BALL, 1).here, String(kind)).toBeCloseTo(road.hereClose, 12);
      if (road.grey === 1) expect(road.here).toBeLessThanOrEqual(0.05); // the night's band at the stand: no burnt slab
    }
    expect(SUN_ROADS.sunny).toEqual({ ball: SUNNY_GLITTER.ball, here: 1, hereClose: 1, tint: [1, 1, 1], grey: 0 }); // sunny as it was
    expect(source.split('vLit = mix(vLit, vec3(max(vLit.r, max(vLit.g, vLit.b))), uGlitterGrey);').length - 1).toBe(1);
    expect(pipeline.split('const road = sunRoad(frame.air.kind), ball = road ? frame.objects.find((object) => object.part === road.ball) : undefined;').length - 1).toBe(1);
    expect(source.split('vLit *= uGlitterTint; vHeart *= uGlitterTint;').length - 1).toBe(1);
    expect(glitterRead(SUNNY_SEA.kind, 0, EYES.desktop, null, 1).here).toBe(0);
    expect(glitterRead(SUNNY_SEA.kind, 0, EYES.desktop, BALL, 0).here).toBe(0);
    expect(glitterRead(SUNNY_SEA.kind, 0, EYES.desktop, BALL, 0.4).here).toBe(0.4); // the ball's own arrival
  });
  it('points from the eye to the ball and stands the road on the ball\'s foot', () => {
    const lit = glitterRead(SUNNY_SEA.kind, 0, EYES.ipad, BALL, 1);
    expect(Math.hypot(...lit.toward)).toBeCloseTo(1, 9);
    expect(lit.toward[1]).toBeGreaterThan(0);
    expect(lit.foot).toEqual([BALL.centre[0], BALL.centre[2]]);
  });
  it('on Now is one band by one rule on every layout: a share of the ball\'s width, at least 4 wide to 1 tall, no disc over a quarter of its height', () => {
    const reach = Math.sqrt(Math.log(1 / G.key[0]) / G.sideLine); // how far across the view, in discs, the rule's own fall comes to `key`'s foot
    for (const eye of Object.values(EYES)) {
      const lit = glitterRead(SUNNY_SEA.kind, 0, eye, BALL, 1), seen = BALL.widthM / far(eye);
      expect(lit.end).toBeCloseTo(G.awayEnd * seen, 12);
      // The band's width (twice the disc times the ball's rise times the reach) over its height.
      const wide = 2 * lit.disc * lit.toward[1] * reach;
      expect(wide / lit.end).toBeGreaterThanOrEqual(4);
      expect(wide / seen).toBeCloseTo(2 * G.awayDisc * reach, 9); // the same share of the ball's width on every layout
      expect(wide / seen).toBeLessThan(1);
      // The largest disc on the line with its bloom, across, over the band's height.
      expect((2 * G.lineRad * lit.size * (1 + G.bloom)) / lit.end).toBeLessThanOrEqual(0.25);
      expect(lit.size).toBeLessThan(1);
    }
  });
  it('in the close view is whole: the ball\'s own disc, discs at their size, the road past the frame', () => {
    const eye: [number, number, number] = [0, 0.2176, 0.6203], lit = glitterRead(SUNNY_SEA.kind, 1, eye, BALL, 1);
    expect(lit.size).toBe(1);
    expect(lit.end).toBe(G.closeEnd);
    expect(lit.disc).toBeCloseTo((Math.atan(BALL.widthM / 2 / far(eye)) / 2) * G.wide, 12);
  });
  it('keeps the colours the lead ruled: pale gold near the eye, cream on the line, a heart white at its middle, none orange', () => {
    expect(G.near).toEqual([1, 0.8, 0.45]);
    for (const colour of [G.near, G.line]) { expect(colour[0]).toBe(1); expect(colour[1]).toBeGreaterThanOrEqual(0.8); expect(colour[1]).toBeGreaterThan(colour[2]); }
    // The heart's colour is never seen as written: it is added, `strength` times, so the middle is white and the
    // fall is warm (the lead, Dec 7, 2026, 7:37 AM MT: the warmth). Red is 1, green over blue, every channel white.
    // "None orange" is held by what is drawn, MEASURED on stills of a gated head and said in its report (frame 240
    // of `kind=sunny`, the close view, Desktop Now and iPad Now): of the road's pixels whose brightest channel is
    // over 170 of 255, the least green over red is not under 0.871, the number of the cream heart before it.
    expect(G.heart[0]).toBe(1); expect(G.heart[1]).toBeGreaterThan(G.heart[2]);
    for (const channel of G.heart) expect(channel * G.strength).toBeGreaterThanOrEqual(1);
    expect(G.leastPx).toBeGreaterThanOrEqual(1); // nothing drawn under 2 px across
  });
  it('is one draw of cards in the front pass, added to the sea, with no second picture of the ball', () => {
    expect(pipeline.split("if (part === 'water' && pass.name === 'front' && (glitterMat.uniforms.uGlitter.value as THREE.Vector4).w > 0) r.render(sGlitter, c);").length - 1).toBe(1);
    expect(pipeline.split('sGlitter').length - 1).toBe(2); // made once, drawn once
    expect(pipeline.split('glitterRead(').length - 1).toBe(1);
    expect(pipeline.split('glitterGeo.instanceCount = SUNNY_GLITTER.count;').length - 1).toBe(1);
    // Freed with the pipeline: the geometry in its list, the material by the pipeline's own maker `mat`, whose every material the last step lets go (tests/world-height.test.ts).
    for (const freed of ['const glitterMat = mat({', 'ringGeo, glitterGeo, quad', 'ownMats.forEach((m) => m.dispose());']) expect(pipeline.split(freed).length - 1).toBe(1);
    // The stamp reads the sea's slope texture and nothing of the scene: no mirror, no sky, no body.
    expect(GLITTER_VERT.match(/uniform sampler2D \w+/g)).toEqual(['uniform sampler2D uSea']);
    expect(GLITTER_FRAG).not.toContain('sampler2D');
    expect(GLITTER_VERT).toContain('a spot with no light is no card');
  });
});
