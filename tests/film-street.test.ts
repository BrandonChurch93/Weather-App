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

  it('a touch is a ripple; the walker, the hand and the thumb are stand-in boxes with no words, named in the frame\'s state', () => {
    const layer = readFileSync('src/film/layer.ts', 'utf8');
    expect(layer).toContain('RIPPLE');
    const cue = timeline.cueFrame;
    // Part 1: the walker's boxes and the hand that holds the phone, from the first frame.
    const first = shots.shotState(0);
    expect(first.layer.bodies?.walker.length).toBe(2);
    expect(first.layer.bodies?.hand.length).toBeGreaterThan(0);
    expect(first.layer.standIns).toEqual(expect.arrayContaining(['walker box', 'hand box', 'thumb point']));
    // The thumb is on the icon on the frame of the tap, and at rest a bar before it.
    const tap = shots.shotState(cue('home:tap'));
    const icon = tap.layer.icon!.rect;
    expect(tap.layer.bodies?.thumb?.x).toBeCloseTo(icon.x + icon.width / 2, 0);
    expect(tap.layer.bodies?.thumb?.y).toBeCloseTo(icon.y + icon.height / 2, 0);
    const before = shots.shotState(cue('home:glint'));
    expect(before.layer.bodies?.thumb?.x).toBeGreaterThan(before.layer.phone!.pane.x + before.layer.phone!.pane.width * 0.8);
    // The hand is gone where the pane is the frame, and the walker walks on smaller through the ring-out.
    // In the hand the thumb names the app's own mark it rides: the ring's point of light, then NOW; at rest, none.
    expect(shots.shotState(cue('hand:close') + 40).layer.bodies?.thumb).toMatchObject({ on: 'ring', reach: 1 });
    expect(shots.shotState(cue('hand:now') + 6).layer.bodies?.thumb).toMatchObject({ on: 'now', reach: 1 });
    expect(first.layer.bodies?.thumb).toMatchObject({ on: null, reach: 0 });
    expect(shots.shotState(cue('sizes:phone') - 1).layer.bodies?.opacity).toBeLessThan(0.01);
    expect(shots.shotState(cue('sizes:phone')).layer.bodies).toBeNull();
    const [near, far] = [shots.shotState(cue('return:bow')), shots.shotState(6599)];
    expect(near.layer.bodies?.walker[0].width).toBeGreaterThan(far.layer.bodies!.walker[0].width * 4);
    expect(far.layer.standIns).toContain('walker box');
    // No words: the layer's texts on those frames name none.
    for (const frame of [0, 300, cue('home:tap'), cue('hand:close'), 6599]) expect(texts.layerTexts(shots.shotState(frame), { shortName: 'Weather' }, [])).not.toEqual(expect.arrayContaining([expect.stringMatching(/walker|hand|thumb/i)]));
  });
});
