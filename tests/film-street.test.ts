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

  it('the bow does not shoot: the whole arc comes up together, its light the sunbreak times what the rain allows', async () => {
    const hand = timeline.cueFrame('return:hand');
    const bow = timeline.cueFrame('return:bow');
    const hold = timeline.cueFrame('return:hold');
    // No head and no reach: the frame carries one brightness for the whole arc, and the picture is the full half circle.
    const draw = await import('../src/film/street/draw');
    expect('bowReach' in draw).toBe(false);
    const source = readFileSync('src/film/street/draw.ts', 'utf8');
    expect(source).toContain('ctx.arc(cx, cy, (outer + inner) / 2, Math.PI, 2 * Math.PI);');
    expect(source).not.toContain('createConicGradient');
    expect('headShare' in settings.BOW).toBe(false);
    // The sunbreak comes while the phone is lowered, and stays.
    expect(street.sunAt(hand - 1)).toBe(0);
    expect(street.sunAt(hand)).toBe(0);
    expect(street.sunAt(bow)).toBe(1);
    expect(street.sunAt(6599)).toBe(1);
    // The rain thins from return:hand to return:hold, by the share the rings are made by.
    expect(street.thinnedAt(hand)).toBe(0);
    expect(street.thinnedAt(hold)).toBe(1);
    // The bow's light is their product, rising on every frame to return:hold and never falling after.
    let last = 0;
    for (let frame = hand; frame <= 6599; frame += 1) {
      const { light, thinned } = street.streetFrame(frame).bow!;
      expect(light).toBeCloseTo(street.sunAt(frame) * (settings.BOW.inFullRain + (1 - settings.BOW.inFullRain) * thinned), 12);
      expect(light).toBeGreaterThanOrEqual(last);
      if (frame > hand && frame <= hold) expect(light).toBeGreaterThan(last);
      last = light;
    }
    expect(street.streetFrame(hold).bow!.light).toBe(1);
    expect(settings.SUNBREAK).toEqual({ fromCue: 'return:hand', toCue: 'return:bow', gain: 0.12 });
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
    expect(street.streetFrame(hand).bow).toEqual({ light: 0, thinned: 0 });
    // On the cue the sun is out and the rain is half thinned: the bow stands, the whole arc, short of its most.
    expect(street.streetFrame(bow).bow!.light).toBeGreaterThan(settings.BOW.inFullRain);
    expect(street.streetFrame(bow).bow!.light).toBeLessThan(1);
    expect(street.streetFrame(6599).bow).toEqual({ light: 1, thinned: 1 });
    expect(street.streetFrame(bow - 1).standIns).toContain('phone solid');
    expect(street.streetFrame(bow).standIns).not.toContain('phone solid');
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

  it('a ring has no colour of its own: it is the plate\'s wet pixels, moved and brighter, and nothing on dry stone', async () => {
    const { wetOf } = await import('../src/film/street/draw');
    // 10 by 4: the top row is not ground. The ground's luminances run 0, 10, ... 90 in each row.
    const width = 10;
    const height = 4;
    const pixels = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) pixels.set([10 * x, 10 * x, 10 * x, 255], 4 * (y * width + x));
    const wet = wetOf(pixels, width, height, { left: 0, right: 1, top: 0.25, bottom: 1 }, 0.5, 1);
    const at = (x: number, y: number) => wet[y * width + x]!;
    for (let x = 0; x < width; x += 1) expect(at(x, 0)).toBe(0); // not ground
    for (let x = 0; x <= 4; x += 1) expect(at(x, 2)).toBe(0); // the darker half of the ground: dry faces
    expect(at(9, 2)).toBe(255); // the brightest: light mirrored in the wet
    expect(at(7, 2)).toBeGreaterThan(at(6, 2));
    expect(at(7, 2)).toBeLessThan(255);
    // No colour and no strength of ours is left in the rings; what they are made by is named.
    expect('colour' in settings.GROUND_RINGS).toBe(false);
    expect('strength' in settings.GROUND_RINGS).toBe(false);
    expect(settings.GROUND_RINGS.wet).toEqual({ fromShare: 0.25, toShare: 0.9 });
    expect(settings.GROUND_RINGS.bendPx).toBe(4);
    expect(settings.GROUND_RINGS.gain).toBe(1.5);
    const source = readFileSync('src/film/street/draw.ts', 'utf8');
    expect(source).toContain("bentCtx.drawImage(plateWet!, left, top + GROUND_RINGS.bendPx, width, height);");
    expect(source).not.toMatch(/rgba\(\$\{GROUND_RINGS/);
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

  it('standing water is found by the plate\'s own smooth mirror, not by brightness: smooth and cool, in one piece', async () => {
    const { poolsOf } = await import('../src/film/street/draw');
    // 120 by 80, all of it ground: rough warm stone (a checker of two luminances), and four smooth patches in it.
    const width = 120;
    const height = 80;
    const pixels = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) { const v = (x + y) % 2 === 0 ? 150 : 90; pixels.set([v, v * 0.7, v * 0.4, 255], 4 * (y * width + x)); }
    const patch = (x0: number, y0: number, w: number, h: number, rgb: [number, number, number]) => {
      for (let y = y0; y < y0 + h; y += 1) for (let x = x0; x < x0 + w; x += 1) pixels.set([...rgb, 255], 4 * (y * width + x));
    };
    patch(10, 10, 30, 20, [40, 60, 110]); // smooth, cool, dark: water
    patch(70, 10, 30, 20, [200, 150, 80]); // smooth, warm, bright: a lit face of stone, not water
    patch(10, 50, 6, 6, [40, 60, 110]); // smooth and cool, too small
    patch(70, 50, 30, 20, [120, 170, 250]); // smooth, cool, bright: water, whatever its brightness
    patch(46, 34, 20, 12, [100, 100, 100]); // smooth and big enough, cooler than the lit stone, but grey: stone out of focus
    const pools = poolsOf(pixels, width, height, { left: 0, right: 1, top: 0, bottom: 1 }, { smoothShare: 0.3, coolShare: 0.8, boxPx: 5, minPx: 200, pieceCool: 1.05, fillPx: 3, edgePx: 5 });
    const at = (x: number, y: number) => pools[y * width + x]!;
    expect(at(25, 20)).toBe(255);
    expect(at(85, 60)).toBe(255);
    expect(at(85, 20)).toBe(0);
    expect(at(13, 53)).toBe(0);
    expect(at(55, 40)).toBe(0);
    // Nothing of a pool lies further outside its own smooth cool patch than the box's reach (2 px), and its edge fades.
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
      const inWater = (x >= 8 && x < 42 && y >= 8 && y < 32) || (x >= 68 && x < 102 && y >= 48 && y < 72);
      if (!inWater) expect(at(x, y)).toBe(0);
    }
    expect(Array.from(pools).some((v) => v > 0 && v < 255)).toBe(true);
  });

  it('a ring in the water is not drawn: it moves pixels outward, in crests behind a front, each weaker, none outside the train', async () => {
    const { ringMove } = await import('../src/film/street/draw');
    expect(ringMove(0, 10)).toBe(0);
    expect(ringMove(1, 10)).toBe(0);
    expect(ringMove(-0.2, 10)).toBe(0);
    expect(ringMove(1.3, 10)).toBe(0);
    let crests = 0;
    let last = 0;
    let rising = false;
    const tops: number[] = [];
    for (let i = 1; i < 1000; i += 1) {
      const move = ringMove(i / 1000, 10);
      expect(move).toBeGreaterThanOrEqual(0); // one sign: outward only
      expect(move).toBeLessThanOrEqual(10);
      if (rising && move < last) { crests += 1; tops.push(last); }
      rising = move > last;
      last = move;
    }
    expect(crests).toBeGreaterThanOrEqual(2);
    expect(crests).toBeLessThanOrEqual(3);
    for (let i = 1; i < tops.length; i += 1) expect(tops[i]!).toBeLessThan(tops[i - 1]!);
    const source = readFileSync('src/film/street/draw.ts', 'utf8');
    const bend = source.slice(source.indexOf('function bendPool'), source.indexOf('/** The plate, covering the frame'));
    expect(bend).not.toMatch(/stroke|fillStyle|strokeStyle|lighter|rgba/);
    expect(source).not.toMatch(/bentCtx\.stroke\(/); // on stone no ring is drawn either: a splash only
    expect('linePx' in settings.GROUND_RINGS).toBe(false);
    expect(settings.POOLS).toMatchObject({ smoothShare: 0.4, coolShare: 0.96, boxPx: 9, minPx: 600, pieceCool: 1.05, placesPerBeat: 16, crests: 2.5, trainShare: 0.8 });
  });

  it('rings in the water: none before the first drops, steady in the rain, fewer but never none in the hold', () => {
    const drops = timeline.cueFrame('street:drops');
    const rain = timeline.cueFrame('street:rain');
    for (let frame = 0; frame < drops; frame += 7) expect(street.streetFrame(frame).poolRings).toHaveLength(0);
    const steady = street.streetFrame(rain + 80).poolRings;
    expect(steady.length).toBe(settings.POOLS.placesPerBeat * settings.GROUND_RINGS.lifeBeats);
    for (const ring of steady) {
      expect(ring.pick).toBeGreaterThanOrEqual(0);
      expect(ring.pick).toBeLessThan(1);
      expect(ring.size).toBeGreaterThanOrEqual(0.6);
      expect(ring.size).toBeLessThanOrEqual(1.4);
      expect(ring.spread).toBeGreaterThanOrEqual(0);
      expect(ring.spread).toBeLessThan(1);
    }
    let least = Infinity;
    for (let frame = timeline.cueFrame('return:hold'); frame < 6600; frame += 1) least = Math.min(least, street.streetFrame(frame).poolRings.length);
    expect(least).toBeGreaterThan(0);
    expect(street.streetFrame(6500).poolRings.length).toBeLessThan(steady.length);
    expect(street.streetFrame(6500).poolRings).toEqual(street.streetFrame(6500).poolRings);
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
