// The street's named fallback (kit/spec/FILM.md, The street: fallback and
// proof shot): the phone alone against the still plate, each event on its cue
// to the frame.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let street: typeof import('../src/film/street');
let settings: typeof import('../src/film/street/settings');
let timeline: typeof import('../src/film/timeline');
let shots: typeof import('../src/film/shots');
let texts: typeof import('../src/film/texts');
beforeAll(async () => {
  street = await import('../src/film/street');
  settings = await import('../src/film/street/settings');
  timeline = await import('../src/film/timeline');
  shots = await import('../src/film/shots');
  texts = await import('../src/film/texts');
});

describe('film-street', () => {
  it('is the same answer for the same frame, with no chance in it', () => {
    for (const frame of [0, 137, 300, 548, 549, 700, 6171, 6240, 6599]) expect(street.streetFrame(frame)).toEqual(street.streetFrame(frame));
    expect(street.spread(3, 1)).toBe(street.spread(3, 1));
    const source = readFileSync('src/film/street/index.ts', 'utf8') + readFileSync('src/film/street/draw.ts', 'utf8');
    expect(source).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date\(/);
  });

  it('the first drops land on the frame of street:drops, and not one before it', () => {
    const cue = timeline.cueFrame('street:drops');
    expect(street.streetFrame(cue - 1).drops).toHaveLength(0);
    const first = street.streetFrame(cue).drops;
    expect(first).toHaveLength(settings.DROPS.onTheCue);
    for (const drop of first) {
      expect(drop.landedOn).toBe(cue);
      expect(drop.ring).toBe(0);
      expect(drop.x).toBeGreaterThan(0);
      expect(drop.x).toBeLessThan(1);
    }
    expect(street.streetFrame(cue).standIns).toContain('drops');
  });

  it('the rain is steady from street:rain: more drops every beat, and the light slides on the wet glass', () => {
    const rain = timeline.cueFrame('street:rain');
    expect(street.streetFrame(rain - 1).sheen).toBeNull();
    expect(street.streetFrame(rain).sheen).not.toBeNull();
    const before = street.streetFrame(rain - 1).drops.length;
    const after = street.streetFrame(rain + 70).drops.length;
    expect(after).toBeGreaterThan(before + 6);
    expect(street.streetFrame(rain + 20).sheen).not.toBe(street.streetFrame(rain + 40).sheen);
  });

  it('the phone is dark, a third of the frame or less, left of centre, and keeps the walk\'s movement on every beat', () => {
    const at = street.streetFrame(0).phone!;
    expect((at.pane.x + at.pane.width / 2) / 1920).toBeCloseTo(settings.STREET.centre.x, 6);
    expect(at.pane.height / 1080).toBeGreaterThan(0.25);
    expect(at.pane.height / 1080).toBeLessThan(0.36);
    let low = 0;
    for (let frame = 0; frame < timeline.cueFrame('street:pocket'); frame += 1) low = Math.min(low, street.walkAt(frame));
    expect(low).toBeCloseTo(-settings.STREET.walkShare * 1080, 1);
    expect(street.walkAt(0)).toBeCloseTo(0, 9);
    expect(street.walkAt(timeline.cueFrame('street:drops'))).toBeCloseTo(0, 1);
    expect(street.walkAt(timeline.cueFrame('home:tap'))).toBe(0);
  });

  it('on street:pocket the phone begins to rise toward the eye, and the cut on 5.1 is one step nearer', () => {
    const pocket = timeline.cueFrame('street:pocket');
    const held = street.streetFrame(pocket).phone!.pane.height;
    const last = street.streetFrame(timeline.cueFrame('home:phone') - 1).phone!.pane.height;
    expect(last).toBeGreaterThan(held * 1.1);
    const cut = shots.shotState(timeline.cueFrame('home:phone'));
    expect(cut.layer.phone!.pane.height).toBeGreaterThan(last * 1.2);
    expect(cut.layer.phone!.pane.y + cut.layer.phone!.pane.height).toBeLessThan(1080);
  });

  it('the screen lights through bar 5 and is whole on home:wake', () => {
    expect(street.streetFrame(timeline.cueFrame('home:phone')).screenLight).toBe(0);
    const mid = street.streetFrame(timeline.cueFrame('home:phone') + 68).screenLight;
    expect(mid).toBeGreaterThan(0.2);
    expect(mid).toBeLessThan(0.8);
    expect(street.streetFrame(timeline.cueFrame('home:wake')).screenLight).toBe(1);
  });

  it('the bow has no cut end while it is drawn: a fading head runs ahead of it, and it is whole on return:bow', async () => {
    const { bowReach } = await import('../src/film/street/draw');
    expect(bowReach(0)).toEqual({ solid: 0, head: 0 });
    // Early, all that is drawn is the fading head: nothing solid, so no piece with an edge (Preview 03, frame 6180).
    const early = street.streetFrame(timeline.cueFrame('return:hand') + 9).bow!.drawn;
    expect(early).toBeGreaterThan(0);
    expect(bowReach(early).solid).toBe(0);
    expect(bowReach(early).head).toBeGreaterThan(0);
    for (const drawn of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      const { solid, head } = bowReach(drawn);
      expect(head).toBeGreaterThan(solid);
      expect(head).toBeLessThanOrEqual(1);
    }
    expect(bowReach(1)).toEqual({ solid: 1, head: 1 });
  });

  it('the bow is light in the plate\'s sky alone: sky is blue joined to the top edge, read from the picture\'s own numbers', async () => {
    const { skyOf } = await import('../src/film/street/draw');
    // 8 by 6: a blue sky across the top three rows, a warm wall on the left, a dark lamp in the sky, wet ground below
    // with one blue puddle that is not joined to the top.
    const width = 8;
    const height = 6;
    const pixels = new Uint8ClampedArray(width * height * 4);
    const put = (x: number, y: number, r: number, g: number, b: number) => pixels.set([r, g, b, 255], 4 * (y * width + x));
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (y < 3) put(x, y, 20, 35, 70);
        else put(x, y, 120, 90, 50);
      }
    }
    for (let y = 0; y < 3; y += 1) { put(0, y, 150, 130, 100); put(1, y, 150, 130, 100); }
    put(5, 0, 8, 8, 8); put(5, 1, 8, 8, 8); put(5, 2, 8, 8, 8);
    put(3, 5, 20, 35, 70);
    const sky = skyOf(pixels, width, height, 1.5, 0);
    const at = (x: number, y: number) => sky[y * width + x];
    expect(at(3, 1)).toBe(255);
    expect(at(7, 2)).toBe(255);
    expect(at(0, 1)).toBe(0); // the wall
    expect(at(5, 1)).toBe(0); // the lamp stands in front
    expect(at(3, 4)).toBe(0); // the ground
    expect(at(3, 5)).toBe(0); // blue, but not joined to the top edge
    // The edge softened: between 0 and 255 beside the wall, whole far from any edge.
    const soft = skyOf(pixels, width, height, 1.5, 1);
    expect(soft[1 * width + 2]).toBeGreaterThan(0);
    expect(soft[1 * width + 2]).toBeLessThan(255);
    expect(soft[1 * width + 0]).toBeLessThan(soft[1 * width + 2]!);
    // The kept plate's start numbers are named.
    expect(settings.SKY).toEqual({ blueOverRed: 1.5, edgePx: 2 });
  });

  it('on bar 46 the phone sinks out of the frame and the bow is whole on return:bow, then stands', () => {
    const hand = timeline.cueFrame('return:hand');
    const bow = timeline.cueFrame('return:bow');
    expect(street.streetFrame(hand - 1).bow).toBeNull();
    expect(street.streetFrame(hand).bow).toEqual({ drawn: 0 });
    expect(street.streetFrame(bow).bow).toEqual({ drawn: 1 });
    expect(street.streetFrame(6599).bow).toEqual({ drawn: 1 });
    expect(shots.shotState(bow - 1).layer.phone!.pane.y).toBeGreaterThan(900);
    expect(shots.shotState(bow).layer.phone).toBeNull();
    expect(street.streetFrame(6599).plate.scale).toBeGreaterThan(street.streetFrame(bow).plate.scale);
  });

  it('the plate comes sharp by degrees over the beat before return:bow: no step, sharp on the cue', () => {
    const bow = timeline.cueFrame('return:bow');
    // return:hand to return:bow is two beats of the track.
    const beat = Math.ceil((settings.STREET.sharpensOverBeats * (bow - timeline.cueFrame('return:hand'))) / 2);
    expect(shots.shotState(bow - beat - 1).layer.street!.plate.softness).toBe(1);
    let last = 1;
    let largest = 0;
    for (let frame = bow - beat - 1; frame <= bow; frame += 1) {
      const plate = shots.shotState(frame).layer.street!.plate;
      expect(plate.softness).toBeLessThanOrEqual(last);
      expect(plate.soft).toBe(plate.softness > 0);
      largest = Math.max(largest, last - plate.softness);
      last = plate.softness;
    }
    expect(largest).toBeLessThan(0.08);
    expect(shots.shotState(bow).layer.street!.plate.softness).toBe(0);
    expect(shots.shotState(6599).layer.street!.plate.softness).toBe(0);
    // A yes or no is still read: the plate behind the phone is whole soft.
    expect(street.streetFrame(1000, true).plate.softness).toBe(1);
    expect(street.streetFrame(1000, false).plate.soft).toBe(false);
  });

  it('rings on the wet ground: none before the first drops, steady in the rain, thin in the ring-out, all on the ground', () => {
    const drops = timeline.cueFrame('street:drops');
    const rain = timeline.cueFrame('street:rain');
    for (let frame = 0; frame < drops; frame += 7) expect(street.streetFrame(frame).rings).toHaveLength(0);
    const first = street.streetFrame(rain - 1).rings.length;
    const steady = street.streetFrame(rain + 80).rings.length;
    const ringOut = street.streetFrame(6500).rings.length;
    expect(steady).toBeGreaterThan(first * 3);
    expect(ringOut).toBeGreaterThan(0);
    expect(ringOut).toBeLessThan(steady / 3);
    expect(street.streetFrame(6500).rings).not.toEqual(street.streetFrame(6501).rings);
    const g = settings.GROUND_RINGS.ground;
    for (const ring of street.streetFrame(rain + 80).rings) {
      expect(ring.x).toBeGreaterThanOrEqual(g.left);
      expect(ring.x).toBeLessThanOrEqual(g.right);
      expect(ring.y).toBeGreaterThanOrEqual(g.top);
      expect(ring.y).toBeLessThanOrEqual(g.bottom);
      expect(ring.spread).toBeGreaterThanOrEqual(0);
      expect(ring.spread).toBeLessThan(1);
    }
    expect(street.streetFrame(rain + 80).standIns).toContain('ground rings');
  });

  it('no walker, no hand and no thumb in any frame\'s state (FILM\'s fallback, D256 b): a touch is a ripple', async () => {
    const layer = readFileSync('src/film/layer.ts', 'utf8');
    expect(layer).toContain('RIPPLE');
    const settings = await import('../src/film/settings');
    expect(settings.BODIES_SHOWN).toBe(false);
    for (let frame = 0; frame < 6600; frame += 15) {
      const made = shots.shotState(frame);
      expect(made.layer.bodies, `frame ${frame}`).toBeNull();
      expect(made.layer.standIns, `frame ${frame}`).not.toEqual(expect.arrayContaining([expect.stringMatching(/walker|hand box|thumb/i)]));
    }
    // The touches of the fallback are ripples: on the icon's press and on the ring.
    const cue = timeline.cueFrame;
    expect(shots.shotState(cue('hand:close') + 10).layer.touch).not.toBeNull();
    // The boxes behind the switch stay pure and wordless: a hand behind the phone, a thumb carried to its place.
    const bodies = await import('../src/film/shots/bodies');
    const pane = { x: 800, y: 100, width: 400, height: 860 };
    const hand = bodies.handFor(pane, pane, { x: 900, y: 500 }, 1, 1, 'ring');
    expect(hand.hand.length).toBeGreaterThan(0);
    expect(hand.thumb).toMatchObject({ x: 900, y: 500, on: 'ring', reach: 1 });
    expect(bodies.walkerBoxes(35, 0.9, 0.42).length).toBe(2);
    // No words of the film name a body on the frames where one would stand.
    for (const frame of [0, 300, cue('home:tap'), cue('hand:close'), 6599]) expect(texts.layerTexts(shots.shotState(frame), { shortName: 'Weather' }, [])).not.toEqual(expect.arrayContaining([expect.stringMatching(/walker|hand|thumb/i)]));
  });
  it('paints a bead from the plate\'s own numbers: no colour of its own, the glint on the brighter side', async () => {
    const { dropPaint } = await import('../src/film/street/draw');
    const warm = { r: 0.177, g: 0.082, b: 0.053 };
    const plate = { left: { r: 0.161, g: 0.064, b: 0.028 }, right: { r: 0.187, g: 0.092, b: 0.067 }, above: warm, around: warm };
    const paint = dropPaint(plate, 4);
    // The hue round the phone, greatest channel full: 0.177 / 0.082 / 0.053 in linear light is 255, 181, 149 on the page.
    expect(paint.ring).toBe('255,181,149');
    expect(paint.bead).toContain(`rgba(255,181,149,${settings.DROPS.look.body})`);
    // Brighter on the right: the glint sits right of the middle, in the right side's hue.
    expect(paint.bead).toMatch(/^radial-gradient\(circle 1\.6px at 70% 30%,rgba\(255,186,161,0\.95\)/);
    // Turn the plate round and the glint crosses the bead.
    expect(dropPaint({ ...plate, left: plate.right, right: plate.left }, 4).bead).toMatch(/at 30% 30%/);
    // Nothing in the paint but the plate's two hues: no white, no blue by eye.
    const colours = [...paint.bead.matchAll(/rgba\((\d+,\d+,\d+),/g)].map((m) => m[1]);
    expect(new Set(colours)).toEqual(new Set(['255,186,161', '255,181,149']));
    expect(readFileSync('src/film/street/draw.ts', 'utf8')).not.toMatch(/190,205,225/);
  });
});
