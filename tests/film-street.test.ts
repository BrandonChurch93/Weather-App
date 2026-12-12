// The street's named fallback (kit/spec/FILM.md, The street: fallback and
// proof shot): the phone alone against the still plate, each event on its cue
// to the frame.
import { createHash } from 'node:crypto';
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
    // The rain thins from return:hand to the last frame, by the one share the rings and the air are made by.
    expect(street.thinnedAt(hand)).toBe(0);
    expect(street.thinnedAt(hold)).toBeLessThan(1);
    expect(street.thinnedAt(6599)).toBe(1);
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
    expect(ringOut).toBeLessThan(steady / 2);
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

  it('a ring lands where the water mirrors a light: the places are the pool\'s pixels of most contrast', async () => {
    const { poolPlaces } = await import('../src/film/street/draw');
    // 200 by 60: one pool over all of it, flat dark water, with one mirrored lamp in it (a bright column at x 150 to 155).
    const width = 200;
    const height = 60;
    const pixels = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i += 1) pixels.set([40, 60, 110, 255], 4 * i);
    for (let y = 10; y < 50; y += 1) for (let x = 150; x < 156; x += 1) pixels.set([250, 200, 120, 255], 4 * (y * width + x));
    const soft = new Uint8Array(width * height).fill(255);
    const places = poolPlaces(pixels, width, height, soft);
    const reach = settings.POOLS.lightReachPx;
    expect(places.length).toBeGreaterThan(0);
    expect(places.length).toBeLessThanOrEqual(Math.ceil((1 - settings.POOLS.lightShare) * width * height) + 1);
    // Every place is within reach of the lamp's mirror; none in the flat water far from it.
    for (const at of places) {
      const x = at % width;
      expect(x).toBeGreaterThanOrEqual(150 - reach - 1);
      expect(x).toBeLessThanOrEqual(155 + reach + 1);
    }
    // Outside the pool there is no place, whatever the contrast.
    const none = poolPlaces(pixels, width, height, new Uint8Array(width * height));
    expect(none.length).toBe(0);
    // The same pixels give the same places.
    expect(Array.from(poolPlaces(pixels, width, height, soft))).toEqual(Array.from(places));
  });

  it('at whole blur the air is summed, not stroked: a streak\'s light is all there, pixel by pixel, as a stroke lays it', async () => {
    const { sumStreak } = await import('../src/film/street/draw');
    const wide = 60;
    const high = 80;
    const total = (sum: Float32Array, channel: number) => {
      let all = 0;
      for (let i = channel; i < sum.length; i += 3) all += sum[i]!;
      return all;
    };
    // Straight down, two pixels wide, on whole pixels: every pixel under it takes the stroke's whole step, no other.
    const plain = new Float32Array(wide * high * 3);
    sumStreak(plain, wide, high, 8, { x: 11, y: 30, tailX: 11, tailY: 20, width: 2 }, [200, 100, 50], 0.05);
    for (let y = 0; y < high; y += 1) {
      for (let x = 0; x < wide; x += 1) {
        const under = x >= 18 && x < 20 && y >= 28 && y < 38; // the margin of 8 added
        expect(plain[3 * (y * wide + x)], `${x},${y}`).toBe(under ? 10 : 0);
        expect(plain[3 * (y * wide + x) + 1]).toBe(under ? 5 : 0);
        expect(plain[3 * (y * wide + x) + 2]).toBe(under ? 3 : 0); // 2.5, to the nearest whole step as the canvas
      }
    }
    // Leaning, at any place: its light over its own area, whole (to the rounding of whole steps a pixel).
    const streak = { x: 40.3, y: 60.7, tailX: 31.1, tailY: 11.2, width: 1.6 };
    const lean = new Float32Array(wide * high * 3);
    sumStreak(lean, wide, high, 8, streak, [250, 200, 150], 0.8);
    const area = streak.width * Math.hypot(streak.x - streak.tailX, streak.y - streak.tailY);
    expect(Math.abs(total(lean, 0) / (250 * 0.8 * area) - 1)).toBeLessThan(0.01);
    expect(Math.abs(total(lean, 1) / (200 * 0.8 * area) - 1)).toBeLessThan(0.01);
    expect(Math.abs(total(lean, 2) / (150 * 0.8 * area) - 1)).toBeLessThan(0.01);
    // Where it lies: lit under its middle, dark three pixels to its side; no pixel takes more than the stroke's step.
    const midX = Math.floor((streak.x + streak.tailX) / 2 + 8);
    const midY = Math.floor((streak.y + streak.tailY) / 2 + 8);
    expect(lean[3 * (midY * wide + midX)]!).toBeGreaterThan(0);
    expect(lean[3 * (midY * wide + midX + 3)]!).toBe(0);
    expect(Math.max(...lean)).toBeLessThanOrEqual(200);
    // Flatter than it is steep: the same light, summed column by column.
    const flat = new Float32Array(wide * high * 3);
    sumStreak(flat, wide, high, 8, { x: 45.2, y: 22.4, tailX: 5.6, tailY: 12.9, width: 1.6 }, [250, 200, 150], 0.8);
    const flatArea = 1.6 * Math.hypot(45.2 - 5.6, 22.4 - 12.9);
    expect(Math.abs(total(flat, 0) / (250 * 0.8 * flatArea) - 1)).toBeLessThan(0.01);
    // Thinner than a pixel, a pixel takes its covered share: the same light over the same length.
    const thin = new Float32Array(wide * high * 3);
    sumStreak(thin, wide, high, 8, { ...streak, width: 0.4 }, [250, 200, 150], 0.8);
    expect(Math.abs(total(thin, 0) / total(lean, 0) - 0.4 / streak.width)).toBeLessThan(0.02);
    // Too faint to move any pixel a whole step: nothing, as on the canvas.
    const faint = new Float32Array(wide * high * 3);
    sumStreak(faint, wide, high, 8, streak, [200, 100, 50], 0.002);
    expect(faint.every((v) => v === 0)).toBe(true);
    // Off the picture: nothing, and no fault; half off it: the half on it only.
    const off = new Float32Array(wide * high * 3);
    sumStreak(off, wide, high, 0, { x: -50, y: -10, tailX: -60, tailY: -80, width: 2 }, [255, 255, 255], 1);
    expect(off.every((v) => v === 0)).toBe(true);
    const edge = new Float32Array(wide * high * 3);
    sumStreak(edge, wide, high, 0, { x: 30, y: 10, tailX: 30, tailY: -10, width: 2 }, [255, 255, 255], 1);
    expect(total(edge, 0)).toBe(255 * 2 * 10);
    // The one who draws uses it only at whole softness, lays it once, and the sharp street keeps its strokes.
    const source = readFileSync('src/film/street/draw.ts', 'utf8');
    expect(source).toMatch(/const summed = street\.plate\.softness >= 1;/);
    expect(source).toMatch(/ctx\.drawImage\(airPicture, 0, 0\);/);
    expect(source).toMatch(/ctx\.stroke\(\);/);
  });

  it('a splash is seen on the brightest wet stone only, not everywhere', async () => {
    const { splashSeen } = await import('../src/film/street/draw');
    expect(settings.GROUND_RINGS.splashWet).toBeGreaterThan(0.5);
    expect(settings.GROUND_RINGS.splashWet).toBeLessThan(1);
    expect(splashSeen(255)).toBe(true);
    expect(splashSeen(Math.ceil(settings.GROUND_RINGS.splashWet * 255))).toBe(true);
    expect(splashSeen(Math.floor(settings.GROUND_RINGS.splashWet * 255) - 1)).toBe(false);
    expect(splashSeen(0)).toBe(false);
    const source = readFileSync('src/film/street/draw.ts', 'utf8');
    expect(source).toMatch(/!inPool\(ring\.x, ring\.y\) && onBrightStone\(ring\.x, ring\.y\)/);
  });

  it('the traced water is joined to the found: whole inside its outline, nothing outside, fading inside its edge', async () => {
    const { tracedPools } = await import('../src/film/street/draw');
    const square = [[[50, 25], [150, 25], [150, 75], [50, 75]]] as const;
    const pools = tracedPools(200, 100, square, 7, [200, 100]);
    expect(pools[50 * 200 + 100]).toBe(255); // its middle
    expect(pools[10 * 200 + 100]).toBe(0); // above it
    expect(pools[50 * 200 + 20]).toBe(0); // left of it
    expect(pools[50 * 200 + 160]).toBe(0); // right of it
    const edge = pools[50 * 200 + 50]!; // its first pixel inside the left edge
    expect(edge).toBeLessThan(128);
    expect(pools[50 * 200 + 49]).toBe(0);
    expect(pools[50 * 200 + 55]!).toBeGreaterThan(edge);
    expect(tracedPools(200, 100, [], 7, [200, 100]).every((v) => v === 0)).toBe(true);
    // Points are in the plate's own pixels: on a picture half the plate's size the same outline lies at half.
    const half = tracedPools(100, 50, square, 3, [200, 100]);
    expect(half[25 * 100 + 50]).toBe(255);
    expect(half[25 * 100 + 10]).toBe(0);
    // The film's own tracing: one outline, the near puddle, in the plate's own pixels, inside the wet ground, right
    // of the frame's middle.
    const traced = settings.POOLS.traced;
    expect(traced.outlines.length).toBe(1);
    expect(traced.plate).toBe(settings.STREET.plate);
    expect(traced.platePx).toEqual([1672, 941]);
    const g = settings.GROUND_RINGS.ground;
    for (const [x, y] of traced.outlines[0]!) {
      expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true);
      expect(x / traced.platePx[0]).toBeGreaterThan(0.5);
      expect(x / traced.platePx[0]).toBeLessThan(g.right);
      expect(y / traced.platePx[1]).toBeGreaterThan(g.top);
      expect(y / traced.platePx[1]).toBeLessThan(g.bottom);
    }
    const own = tracedPools(1672, 941);
    let water = 0;
    for (const v of own) if (v >= 128) water += 1;
    expect(water).toBeGreaterThan(5000);
    expect(water).toBeLessThan(15000);
    const source = readFileSync('src/film/street/draw.ts', 'utf8');
    expect(source).toMatch(/const traced = tracedPools\(whole\.width, whole\.height\);/);
    // On a plate that stands in for it, no trace is laid.
    expect(source).toMatch(/if \(file === POOLS\.traced\.plate\) \{\n    const traced = tracedPools/);
  });

  it('the trace is a matte on one fixed plate: the plate file is this very file, or the trace is done again', () => {
    // THE PIN (the lead's ruling of Dec 6, 2026, 4:20 AM MT). The near puddle's outline in POOLS.traced was read
    // by eye off this plate. If the plate's file changes, this fails: read the outline again off the new plate,
    // then set the new hash here and in POOLS.traced.plateSha256 together.
    const TRACED_ON_SHA256 = '7939d27fb6790b2456a238851ef7d6211ca7ce4771b8a07f94c817ea322cdcfa';
    const plate = readFileSync(settings.POOLS.traced.plate);
    expect(createHash('sha256').update(plate).digest('hex')).toBe(TRACED_ON_SHA256);
    expect(settings.POOLS.traced.plateSha256).toBe(TRACED_ON_SHA256);
    // And its size is the one the points are written in (a PNG's width and height, bytes 16 to 23).
    expect([plate.readUInt32BE(16), plate.readUInt32BE(20)]).toEqual([...settings.POOLS.traced.platePx]);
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

  it('the rain\'s course is one share from the config\'s rates and the rain part\'s table: whole, rain with sun ON return:bow, then down to the table\'s first row, never 0', async () => {
    const { bornAtRate } = await import('../src/world/weather/births');
    const { RAIN } = await import('../src/world/weather/settings');
    const kinds = JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds;
    const steady = bornAtRate(kinds[settings.RAIN_COURSE.steadyKind].rateMmH);
    const withSun = bornAtRate(kinds[settings.RAIN_COURSE.withSunKind].rateMmH) / steady;
    const last = bornAtRate(RAIN.rate.table[0]![0]) / steady;
    expect(settings.RAIN_COURSE).toMatchObject({ steadyKind: 'rain', withSunKind: 'rainbow', thinsFromCue: 'return:hand', withSunOnCue: 'return:bow' });
    expect(street.rainShares().withSun).toBe(withSun);
    expect(street.rainShares().last).toBe(last);
    expect(withSun).toBeGreaterThan(last);
    expect(withSun).toBeLessThan(1);
    const drops = timeline.cueFrame('street:drops');
    const rain = timeline.cueFrame('street:rain');
    const hand = timeline.cueFrame('return:hand');
    const bow = timeline.cueFrame('return:bow');
    expect(street.rainShare(drops - 1)).toBe(0);
    expect(street.rainShare(drops)).toBe(settings.RAIN_COURSE.firstDrops);
    expect(street.rainShare(rain)).toBe(1);
    expect(street.rainShare(hand)).toBe(1);
    expect(street.rainShare(bow)).toBeCloseTo(withSun, 12);
    expect(street.rainShare(6599)).toBeCloseTo(last, 12);
    // Past return:bow it is a straight line, falling on every frame, and never under the table's first row.
    const step = street.rainShare(bow + 1) - street.rainShare(bow);
    for (let frame = bow + 1; frame <= 6599; frame += 1) {
      expect(street.rainShare(frame) - street.rainShare(frame - 1)).toBeCloseTo(step, 12);
      expect(street.rainShare(frame)).toBeLessThan(street.rainShare(frame - 1));
      expect(street.rainShare(frame)).toBeGreaterThanOrEqual(last - 1e-12);
    }
    // No share after the first drops is typed in the street's settings or code.
    for (const file of ['src/film/street/settings.ts', 'src/film/street/air.ts', 'src/film/street/index.ts']) {
      const source = readFileSync(file, 'utf8');
      expect(source).not.toMatch(/ringOut|0\.373|0\.339/);
      expect(source).not.toMatch(/rateMmH\s*[:=]\s*\d/);
    }
  });

  it('one share, two readers: the ground\'s rings and the air give the same share on every cue', () => {
    const source = readFileSync('src/film/street/index.ts', 'utf8');
    expect(source).not.toMatch(/function rainShare/); // one definition, in ./air.ts
    expect(source.match(/>= rainShare\(landedOn\)/g)).toHaveLength(2); // the stone's places and the pools' places
    const all = street.airCount();
    for (const cue of timeline.CUTLIST.cues) {
      const share = street.rainShare(cue.frame);
      expect(street.streetFrame(cue.frame).air.share).toBe(share);
      // The air: the drops born on the cue's frame are that share of all of them, within one drop.
      expect(Math.abs(street.airCount(cue.frame) - share * all)).toBeLessThanOrEqual(1);
      // The rings: of 20,000 places landing on the cue's frame, that share would hold one.
      let held = 0;
      for (let n = 0; n < 20000; n += 1) if (street.spread(n, 21) < share) held += 1;
      expect(held / 20000).toBeCloseTo(share, 1);
    }
  });

  it('the air\'s count: the whole list on street:rain, the table\'s share of it on return:bow within one slot', async () => {
    const { bornAtRate } = await import('../src/world/weather/births');
    const kinds = JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds;
    const share = bornAtRate(kinds.rainbow.rateMmH) / bornAtRate(kinds.rain.rateMmH);
    const rain = timeline.cueFrame('street:rain');
    const bow = timeline.cueFrame('return:bow');
    const all = street.airCount();
    expect(all).toBe(street.streetSlots().length * settings.STREET_AIR.tiles);
    expect(street.airCount(rain)).toBe(all);
    expect(Math.abs(street.airCount(bow) - share * street.airCount(rain))).toBeLessThanOrEqual(1);
    expect(street.airCount(timeline.cueFrame('street:drops') - 1)).toBe(0);
  });

  it('the air is a frame\'s own: the same frame twice gives the same streaks, and the hold is never the frame before it', () => {
    const hold = timeline.cueFrame('return:hold');
    expect(street.airAt(400)).toEqual(street.airAt(400));
    expect(street.airAt(timeline.cueFrame('street:drops') - 1)).toHaveLength(0);
    // What a frame's air is, short: every streak's head, in the order of the list.
    const told = (frame: number) => {
      const streaks = street.airAt(frame);
      expect(streaks.length).toBeGreaterThan(0); // it never stops in the hold
      return streaks.map((s) => `${s.x.toFixed(2)},${s.y.toFixed(2)}`).join(' ');
    };
    let before = told(hold - 1);
    for (let frame = hold; frame <= 6599; frame += 1) {
      const now = told(frame);
      expect(now).not.toBe(before); // the fault itself: a held street
      before = now;
    }
    // And the picture's own state says so: the frame the air is worked from moves with the film.
    expect(street.streetFrame(6599).air.frame).toBe(6599);
    expect(street.streetFrame(hold).air.frame).toBe(hold);
    // Thin strokes of unlike length by depth: the far ones are shorter and thinner than the near ones.
    const steady = street.airAt(timeline.cueFrame('street:rain') + 120);
    const long = (s: { x: number; y: number; tailX: number; tailY: number }) => Math.hypot(s.x - s.tailX, s.y - s.tailY);
    const near = steady.filter((s) => s.deep < 0.2);
    const far = steady.filter((s) => s.deep > 0.8);
    expect(near.length).toBeGreaterThan(0);
    expect(far.length).toBeGreaterThan(0);
    const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
    expect(mean(near.map(long))).toBeGreaterThan(3 * mean(far.map(long)));
    for (const s of steady) { expect(s.y).toBeLessThanOrEqual(1080); expect(s.light).toBeGreaterThan(0); expect(s.light).toBeLessThanOrEqual(1); }
  });

  it('nothing in the air is removed as the rain thins, and no streak lies inside the phone\'s glass', () => {
    // A drop is kept by the share on the frame it was born on: on return:bow there are still more in the air than the cue's share of the steady count.
    const hand = timeline.cueFrame('return:hand');
    const bow = timeline.cueFrame('return:bow');
    const steady = street.airAt(hand - 1).length;
    expect(street.airAt(bow).length).toBeGreaterThan(street.rainShare(bow) * steady * 0.9);
    expect(street.airAt(6599).length).toBeLessThan(steady);
    for (const frame of [300, 400, 500]) {
      const pane = street.streetFrame(frame).phone!.pane;
      const inside = (x: number, y: number) => x >= pane.x && x <= pane.x + pane.width && y >= pane.y && y <= pane.y + pane.height;
      const all = street.airAt(frame);
      const outside = street.airAt(frame, pane);
      expect(outside.length).toBeLessThan(all.length);
      for (const s of outside) expect(inside(s.x, s.y) && inside(s.tailX, s.tailY)).toBe(false);
    }
  });

  it('the lean on the plate is the wind against the street camera\'s heading: the sun behind the walker, the bow ahead', async () => {
    const { sunPosition } = await import('../src/data/astro');
    const { parseInstant } = await import('../src/core/time');
    const { SHOWCASE_PLACE } = await import('../src/world/light/settings');
    const { rainLean } = await import('../src/world/weather/lean');
    const config = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
    const sun = sunPosition(parseInstant(config.showcase.moment), SHOWCASE_PLACE).azimuthDeg;
    const heading = street.streetHeadingDeg();
    // The camera looks away from the sun, at the bow's middle.
    expect((((heading - sun) % 360) + 360) % 360).toBeCloseTo(180, 9);
    expect(heading).not.toBe(config.kinds.rain.headingDeg); // not the sculpture's heading taken over
    const rain = config.kinds.rain;
    expect(street.streetLean(400)).toEqual(rainLean({ windFromDeg: rain.windFromDeg, windMph: rain.windMph, headingDeg: heading }));
    const bow = config.kinds.rainbow;
    expect(street.streetLean(6599)[1]).toBeCloseTo(rainLean({ windFromDeg: bow.windFromDeg, windMph: bow.windMph, headingDeg: heading })[1], 12);
    // The streaks lean the way that share says: with a wind across, a head lies to that side of its tail.
    const [across] = street.streetLean(400);
    const streaks = street.airAt(400);
    if (across !== 0) for (const s of streaks) expect(Math.sign(s.x - s.tailX)).toBe(Math.sign(across));
  });

  it('the air is drawn on the plate\'s own canvas before its one blur pass, after the ground\'s rings, by the plate\'s own light', () => {
    const source = readFileSync('src/film/street/draw.ts', 'utf8');
    const air = source.indexOf('airAt(street.air.frame, street.phone ? street.phone.pane : null)');
    const blur = source.indexOf('.filter = `blur');
    expect(air).toBeGreaterThan(source.indexOf('for (const ring of street.rings)'));
    expect(air).toBeLessThan(blur);
    expect(source.match(/airAt\(/g)).toHaveLength(1);
    const drawn = source.slice(source.lastIndexOf('// The rain in the air', air), source.indexOf('// The bow is light in the plate', air));
    expect(drawn).toContain("globalCompositeOperation = 'lighter'");
    expect(drawn).toContain('ctx.strokeStyle = `rgb(${r},${g},${b})`'); // the plate's own colour behind the streak
    expect(drawn).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/); // no colour of ours
  });

  it('the bow is as wide as a real one, strongest in its red, with a lighter sky inside it and a weaker top', async () => {
    const { BOW } = settings;
    const { FILM_PAGE } = await import('../src/film/settings');
    // Red at 42.5 degrees and blue at 40.6 (kit/03-METHOD.md, 8): the colours are 4% to 5.5% of the radius.
    const share = (BOW.colours.length * BOW.bandPx) / (BOW.radius * FILM_PAGE.width);
    expect(share).toBeGreaterThan(0.04);
    expect(share).toBeLessThan(0.055);
    expect(BOW.shares.length).toBe(BOW.colours.length);
    for (let i = 1; i < BOW.shares.length; i += 1) expect(BOW.shares[i]!).toBeLessThan(BOW.shares[i - 1]!);
    expect(BOW.shares[0]).toBe(1);
    // The sky shows through it, and the light inside it is faint.
    expect(BOW.strength).toBeLessThan(0.7);
    expect(BOW.inside.strength).toBeLessThanOrEqual(0.12);
    expect(BOW.top.least).toBeGreaterThanOrEqual(0.7);
    expect(BOW.top.least).toBeLessThan(1);
    expect(BOW.soft).toBeGreaterThanOrEqual(10);
  });

  it('the bow\'s own two numbers: 0.80 of its most on return:bow, whole on return:hold, whatever the rain\'s course', () => {
    expect(settings.BOW).toMatchObject({ inFullRain: 0.6, wholeFromCue: 'return:hand', wholeOnCue: 'return:hold' });
    expect(street.bowAt(6240).light).toBeCloseTo(0.8, 12);
    expect(street.bowAt(6309).light).toBe(1);
    expect(timeline.cueFrame('return:bow')).toBe(6240);
    expect(timeline.cueFrame('return:hold')).toBe(6309);
    const source = readFileSync('src/film/street/index.ts', 'utf8');
    const bow = source.slice(source.indexOf('export function bowAt'), source.indexOf('const PLACE_FRAMES'));
    expect(bow).not.toMatch(/rainShare|thinnedAt/);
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
