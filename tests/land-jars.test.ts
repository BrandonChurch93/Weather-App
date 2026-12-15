// What stands inside a jar of Places (src/world/land/dome-inside.ts; kit/spec/MOTION.md 7.5 and 12.6, approved 16): the
// stage's two boxes stay as they stand, and the land stages beside them what the jar's own place holds: a cloud of
// vapour for the fog and the storm, the icon of the place's code for any other kind, the rain under a wet body, once a
// frame. A jar with no place holds nothing. The jars' lights have a group of their own in the stated order.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { screenValues, setValues, type SetValues } from '../src/data/load';
import scene from '../src/scenes/places';
import { stageFrame } from '../src/scenes';
import { COLUMNS, ROWS } from '../src/scenes/places/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { makeOf } from '../src/world/family/index';
import { airMesh, heapsMesh, wispsMesh, sinkMesh, sidesMesh, underMesh, airOfKind, poolHere, type Air, DOME_WEATHER, dropsMesh, dropsOfKind, JAR_PARTS, jarLightsAsked, stageJarInside } from '../src/world/land/dome-inside';
import { JARS } from '../src/world/land/settings';
import { NEAR_ORDER } from '../src/world/light/near';
import { VAPOUR } from '../src/world/vapour/settings';
import { config, LAYOUTS } from './camera-shared';
import { SHOWCASE, diskSet } from './dataSet';

let showcase: SetValues;
beforeAll(async () => { showcase = setValues(await diskSet(SHOWCASE), 'showcase'); });

const frameOf = (layout: (typeof LAYOUTS)[number], page: number, values: boolean): WorldFrame => {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(`/places?page=${page}`, config),
    format: { width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, layout },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: values ? screenValues(showcase, 'denver-co') : (null as never),
    config,
  });
};

/** The stage's two boxes of one jar, as the scene lays them. */
const twoBoxes = (kind: string | null): WorldObject[] => {
  const at = { position: [0.5, 1, -0.25] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], scale: [1, 1, 1] as [number, number, number] };
  return [
    { id: 'places.dome.3.weather', part: DOME_WEATHER, unit: 'places', at, box: [0.6, 0.4, 0.3], values: { index: 3, kind, piece: 'body' } },
    { id: 'places.dome.3.fall', part: DOME_WEATHER, unit: 'places', at: { ...at, position: [0.5, 0.4, -0.25] }, box: [0.6, 0.7, 0.3], values: { index: 3, kind, piece: 'fall', gapM: 0.7 } },
  ] as unknown as WorldObject[];
};

describe('what stands inside the jars of Places', () => {
  it('a jar with no kind holds nothing, and the two boxes are never changed', () => {
    const objects = twoBoxes(null), before = JSON.stringify(objects);
    stageJarInside(objects, 'I01', 0.84, config.kinds);
    expect(JSON.stringify(objects)).toBe(before);
    const wet = twoBoxes('rain'), two = JSON.stringify(wet.slice(0, 2));
    stageJarInside(wet, 'I12', 0.84, config.kinds);
    expect(JSON.stringify(wet.slice(0, 2))).toBe(two);
  });

  it('the fog and the storm hold a cloud of vapour and no icon: the vapour\'s row, in a box of the jar\'s width, at the body\'s place', () => {
    for (const [kind, cloud] of Object.entries(JARS.clouds)) {
      const objects = twoBoxes(kind);
      stageJarInside(objects, 'I17', 0.84, config.kinds);
      expect(objects.map((one) => one.part), kind).toEqual([DOME_WEATHER, DOME_WEATHER, cloud.part]);
      const body = objects[2]!;
      expect(body.id).toBe('places.dome.3.cloud');
      expect(body.at.position).toEqual(objects[0]!.at.position);
      expect(body.box).toEqual([0.84 * cloud.wide, 0.84 * cloud.high, 0.3]);
      // The vapour gives a drawer to every row with masses (src/world/vapour/parts.ts): the row is there, a body in glass.
      expect(VAPOUR.bodies[cloud.part]?.masses?.length, cloud.part).toBeGreaterThan(0);
      // LAB (the vapour seat's 291f504f, D1758): the fog jar's puff is a free body now (1); the storm's stays in glass (0).
      expect(VAPOUR.bodies[cloud.part]?.free, cloud.part).toBe(cloud.part === 'jar-puff' ? 1 : 0);
      expect(VAPOUR.kinds[cloud.part], cloud.part).toBeDefined();
    }
  });

  it('any other kind holds the icon of the place\'s code at the body\'s own box (MOTION 12.6: the 0.60 m showcase): the family\'s where it has a body of the code, the small things\' where it has none', () => {
    for (const [code, part] of [['I01', JARS.icons], ['I06', JARS.icons], ['I12', JARS.icons], ['I25', JARS.icons], ['I27', JARS.icons], ['I34', JARS.icons], ['I36', JARS.icons]] as const) {
      const objects = twoBoxes('sunny');
      stageJarInside(objects, code, 0.84, config.kinds);
      expect(objects.map((one) => one.part), code).toEqual([DOME_WEATHER, DOME_WEATHER, part]);
      expect(part === JARS.icons, code).toBe(['built', 'moon', 'stars'].includes(String(makeOf(code))));
      const icon = objects[2]!;
      expect([icon.id, icon.values.code, icon.values.index]).toEqual(['places.dome.3.icon', code, 3]);
      expect(icon.box).toEqual(objects[0]!.box);
      expect(icon.at.position).toEqual(objects[0]!.at.position);
    }
    // No code: no icon.
    const none = twoBoxes('sunny');
    stageJarInside(none, null, 0.84, config.kinds);
    expect(none).toHaveLength(2);
  });

  it('the rainbow\'s jar holds the rain\'s cloud in place of its place\'s own icon, with the fall under it and no bow (approved 16\'s first jar); with no code of the place, no icon', () => {
    expect(JARS.inside).toEqual({ rainbow: 'I12' });
    expect(makeOf('I12')).toBe('built');
    const objects = twoBoxes('rainbow');
    stageJarInside(objects, 'I04', 0.84, config.kinds);
    expect(objects.map((one) => one.part)).toEqual([DOME_WEATHER, DOME_WEATHER, JARS.icons, 'rain']);
    expect([objects[2]!.id, objects[2]!.values.code, objects[2]!.values.index]).toEqual(['places.dome.3.icon', 'I12', 3]);
    const none = twoBoxes('rainbow');
    stageJarInside(none, null, 0.84, config.kinds);
    expect(none.map((one) => one.part)).toEqual([DOME_WEATHER, DOME_WEATHER, 'rain']);
    // Every other kind keeps its place's own code.
    const dry = twoBoxes('sunny');
    stageJarInside(dry, 'I04', 0.84, config.kinds);
    expect(dry[2]!.values.code).toBe('I04');
  });

  it('a kind that rains and holds no cloud of vapour has the rain\'s fall in the fall\'s box, by the kind\'s own rate, and one a frame', () => {
    const wet = Object.keys(config.kinds).filter((kind) => config.kinds[kind]!.rateMmH && !(kind in JARS.clouds));
    expect(wet).toEqual(expect.arrayContaining(['rain', 'showers', 'rainbow', 'heavy_rain']));
    for (const kind of wet) {
      const objects = twoBoxes(kind);
      stageJarInside(objects, null, 0.84, config.kinds);
      const rain = objects.filter((one) => one.part === 'rain');
      expect(rain, kind).toHaveLength(1);
      expect(rain[0]!.at.position).toEqual(objects[1]!.at.position);
      expect(rain[0]!.box).toEqual([0.6 * JARS.rain.wide, 0.7, 0.6 * JARS.rain.deep]);
      expect(rain[0]!.values).toEqual({ gapM: 0.7, rateMmH: config.kinds[kind]!.rateMmH, drop: 10, born: 0.13 });
      // A second wet jar of the frame gets none.
      objects.push(...twoBoxes(kind));
      stageJarInside(objects, null, 0.84, config.kinds);
      expect(objects.filter((one) => one.part === 'rain'), kind).toHaveLength(1);
    }
    // A dry kind has none, and the storm's jar (a cloud of vapour over a bolt) has none though its kind rains.
    for (const kind of ['sunny', 'fog', 'thunderstorm', 'clear_night']) {
      const dry = twoBoxes(kind);
      stageJarInside(dry, null, 0.84, config.kinds);
      expect(dry.some((one) => one.part === 'rain'), kind).toBe(false);
    }
    expect(config.kinds.thunderstorm!.rateMmH).toBeGreaterThan(0);
  });

  it('the scene of Places: every jar keeps its two boxes, every part staged is one the scene names, and with no values nothing more is staged', () => {
    const ids = screenValues(showcase, 'denver-co').ids('place');
    for (const layout of LAYOUTS) {
      const held = COLUMNS[layout] * ROWS[layout];
      const bare = frameOf(layout, 1, false);
      expect(bare.objects.filter((one) => (JAR_PARTS as readonly string[]).includes(one.part) && one.id.startsWith('places.dome.')), layout).toEqual([]);
      const kinds = new Set<string>();
      for (let page = 1; page <= Math.ceil(ids.length / held); page += 1) {
        const frame = frameOf(layout, page, true);
        for (const one of frame.objects) expect(scene.parts, `${layout} ${one.id}`).toContain(one.part);
        for (const dome of frame.objects.filter((one) => one.part === 'domes')) {
          const kind = dome.values.kind as string | null;
          const inside = frame.objects.filter((one) => one.id.startsWith(`${dome.id}.`));
          expect(inside.slice(0, 2).map((one) => [one.part, one.values.piece]), dome.id).toEqual([[DOME_WEATHER, 'body'], [DOME_WEATHER, 'fall']]);
          if (kind === null) { expect(inside, dome.id).toHaveLength(2); continue; }
          kinds.add(kind);
          const cloud = (JARS.clouds as Record<string, { part: string }>)[kind];
          const body = inside.filter((one) => one.part !== DOME_WEATHER && one.part !== 'rain');
          // One body a jar: the cloud of its kind, or an icon.
          expect(body, `${layout} ${dome.id} ${kind}`).toHaveLength(1);
          expect(cloud ? body[0]!.part === cloud.part : [JARS.icons, JARS.iconsSmall].includes(body[0]!.part as never), `${layout} ${dome.id} ${kind}`).toBe(true);
        }
        expect(frame.objects.filter((one) => one.part === 'rain').length, `${layout} page ${page}`).toBeLessThanOrEqual(1);
      }
      // The showcase's places show both makes: a cloud of vapour and an icon.
      expect([...kinds].some((kind) => kind in JARS.clouds) && [...kinds].some((kind) => !(kind in JARS.clouds)), layout).toBe(true);
    }
  });

  it('the jars\' lights: one for each jar whose kind has one, in a group of their own in the stated order, entered by the stage\'s part', () => {
    const group = NEAR_ORDER.find((one) => one.name === 'jars');
    expect(group).toEqual({ name: 'jars', parts: [DOME_WEATHER], named: true });
    const lit = Object.keys(JARS.lights);
    expect(lit).toHaveLength(2);
    for (const kind of ['sunny', 'thunderstorm', 'fog', 'rain', 'clear_night']) expect(jarLightsAsked(twoBoxes(kind)), kind).toBe(lit.includes(kind) ? 1 : 0);
    expect(jarLightsAsked(twoBoxes(null))).toBe(0);
    // On the showcase's Desktop page: as many as its jars of those kinds.
    const frame = frameOf('desktop', 1, true), own = frame.objects.filter((one) => one.part === DOME_WEATHER);
    expect(jarLightsAsked(own)).toBe(frame.objects.filter((one) => one.part === 'domes' && lit.includes(String(one.values.kind))).length);
    expect(jarLightsAsked(own)).toBeGreaterThan(0);
  });

  it('the file has no dress or shader text of its own: each drawer is another seat\'s by import, and its one body (the air\'s) is drawn by the valleys\' program', () => {
    const text = readFileSync('src/world/land/dome-inside.ts', 'utf8');
    expect(text).not.toMatch(/ShaderMaterial|gl_FragColor|dressGlass|BufferGeometry/);
    for (const name of ['createIconsDrawer', 'createDomeWeatherDrawer', 'createBolt', 'setNear', 'drawValleys']) expect(text, name).toContain(name);
  });

  it('a storm jar with no glass draws no bolt: a frame\'s bolt does not hang on the frame before it', () => {
    // Dec 12, 2026: told a share of 0 the bolt writes nothing; drawn all the same it showed the share it was told last.
    const text = readFileSync('src/world/land/dome-inside.ts', 'utf8');
    expect(text).toContain('if (here <= 0) continue;');
    expect(text).toContain('glassHere(jar) ** JARS.bolt.ease');
    expect(JARS.bolt.ease).toBeGreaterThanOrEqual(1);
  });

  it('a mist is soft as made, at its top and at its two sides: no glass is asked to soften it', () => {
    // Dec 12, 2026: in the jar that lifts on the way from Places to Now the mist is seen raw; whole to its sides and nearly
    // whole to its top it stood there as a pale box. The outer wall's cover at the plate, a step in from its end, and the
    // cover of the row under the top, both of the cover at the wall's middle at the plate.
    // LAB, Dec 14, 2026 (evening): the mist lies from glass to glass as a low pool (`edge` 1.15 to 0.6, `round` 0.5 to 0.2), so a step in from its end the outer wall
    // stands at under 0.35 of its middle (was under 0.1) and `round` is 0.2 or more (was 0.5 or more). SEEN on the way back from Places, Thunderstorm: no pale box.
    const M = JARS.air.mist, A = JARS.air;
    expect(Math.sin(Math.PI / A.steps) ** M.edge).toBeLessThan(0.35);
    expect((1 / A.rows) ** M.fall * (1 + M.lump)).toBeLessThan(0.5);
    expect(M.round).toBeGreaterThanOrEqual(0.2);
  });

  it('the air a jar holds: the fog\'s, the storm\'s, the moon\'s and the sun\'s own, a wet one for a kind that rains, none for any other kind', () => {
    const A = JARS.air;
    expect(Object.keys(A.kinds)).toEqual(['fog', 'thunderstorm', 'clear_night', 'sunny']);
    // The sun's jar holds a thin haze (a first form, Dec 12, 2026): under the jar's middle, thinner at the plate than the fog. (Restated Dec 15, 2026: it was "lower than
    // the fog", and the fog's pool now stands lower, free of its cloud; the fog's own bounds are below.)
    expect(airOfKind('sunny', config.kinds)).toEqual({ ...A.mist, ...A.kinds.sunny });
    expect(A.kinds.sunny.top).toBeLessThan(0.5);
    expect(A.kinds.sunny.cover[0]).toBeLessThan(A.kinds.fog.cover[0]);
    for (const kind of ['partly_cloudy', 'cloudy', 'snow', 'windy', 'stars', null, undefined]) expect(airOfKind(kind, config.kinds), String(kind)).toBeUndefined();
    for (const kind of ['rain', 'showers', 'rainbow', 'heavy_rain']) expect(airOfKind(kind, config.kinds), kind).toEqual({ ...A.mist, ...A.wet });
    // A kind's own words stand in place of the mist's, and only those.
    expect(airOfKind('thunderstorm', config.kinds)).toEqual({ ...A.mist, ...A.kinds.thunderstorm });
    // The fog stands behind its own number: a top of 0 is no air, any other top its own form over the mist's.
    const fog: { top: number } = A.kinds.fog;
    if (fog.top) expect(airOfKind('fog', config.kinds)).toEqual({ ...A.mist, ...A.kinds.fog }); else expect(airOfKind('fog', config.kinds)).toBeUndefined();
    expect(A.kinds.fog.lump).toBeGreaterThan(0);
    // The fog's jar holds fog (a second form, Dec 12, 2026): to the jar's middle, lumped at its top, its sides thinning toward the glass; the mist thins there too (a second form, Dec 12, 2026).
    expect(fog.top).toBeGreaterThan(0.4);
    expect(fog.top).toBeLessThan(0.7);
    expect(A.kinds.fog.edge).toBeGreaterThan(0);
    expect(A.mist.edge).toBeGreaterThan(0);
    // A third form (Dec 12, 2026): the fog and the haze are bodies of their own hue (`most` over 1) with a few low heads at the top (`bumps`); a mist is neither.
    expect(A.kinds.fog.most).toBeGreaterThan(1);
    expect(A.kinds.sunny.most).toBeGreaterThan(1);
    expect(A.kinds.fog.bumps).toBeGreaterThan(0);
    expect(A.mist.most).toBe(1);
    expect(A.mist.bumps).toBe(0);
    // The haze is warm by its own colour: more red than green, more green than blue.
    expect(A.kinds.sunny.colour[0]).toBeGreaterThan(A.kinds.sunny.colour[1]);
    expect(A.kinds.sunny.colour[1]).toBeGreaterThan(A.kinds.sunny.colour[2]);
    // Every colour is a light's own three numbers, none under 0.
    for (const of of [A.wet, ...Object.values(A.kinds)]) { expect(of.colour).toHaveLength(3); for (const c of of.colour) expect(c).toBeGreaterThan(0); }
    // A NIGHT IN A JAR (LAB, Dec 15, 2026): the moon's air alone has a dark under its light, a share of the frame a channel, the red taken most; its top ends under the icon.
    expect(Object.entries(A.kinds).filter(([, of]) => 'dark' in of).map(([kind]) => kind)).toEqual(['clear_night']);
    expect(airOfKind('clear_night', config.kinds)!.dark).toEqual(A.kinds.clear_night.dark);
    for (const c of A.kinds.clear_night.dark) { expect(c).toBeGreaterThan(0); expect(c).toBeLessThan(1); }
    expect(A.kinds.clear_night.dark[0]).toBeLessThan(A.kinds.clear_night.dark[2]);
    expect(A.kinds.clear_night.top).toBeLessThan(0.65);
    // Seen from above these airs thin (LAB, Dec 15, 2026): each but the fog's has an `above` of its own over 1; the fog's is the one figure of its dark (JARS.air.above).
    for (const [kind, of] of [['wet', A.wet], ...Object.entries(A.kinds)] as const) if (kind === 'fog') expect('above' in of).toBe(false); else expect((of as { above: number }).above, kind).toBeGreaterThan(1);
    // The storm's light and the rain's are weak enough to keep a hue (a strong one is cut to white at the frame's most): no channel over 2.
    for (const of of [A.wet, A.kinds.thunderstorm]) for (const c of of.colour) expect(c).toBeLessThan(2);
  });

  it('the air\'s body: three half walls inside the jar, under its straight wall, nothing at the top; a mist is a mound, the fog\'s sides thin toward the glass and its top is lumped', () => {
    const A = JARS.air, n = A.steps, rows = A.rows, columns = n + 1, perWall = columns * (rows + 1);
    expect(A.rings).toHaveLength(3);
    for (const [widthM, heightM] of [[0.84, 0.84 * 1.655], [0.84, 0.83]] as const) {
      const R = widthM / 2;
      for (const kind of ['fog', 'thunderstorm', 'clear_night', 'rain']) {
        // The fog's form is held to the same facts while its number is 0, at the top its last sitting drew it at.
        const of: Air = airOfKind(kind, config.kinds) ?? { ...A.mist, ...A.kinds.fog, top: 0.45 }, mesh = airMesh(widthM, heightM, of), at = (v: number) => [mesh.position[v * 3]!, mesh.position[v * 3 + 1]!, mesh.position[v * 3 + 2]!] as const;
        // A body with `back` (the fog's) goes on round the far side by its outer wall: as many columns more, the outer wall's alone.
        const far = of.back ? n : 0, outer = perWall + far * (rows + 1);
        // A body with a floor (the fog's, LAB Dec 14, 2026): a level round on the plate after the walls, a middle and two rounds of 2n points, three faces a step.
        const walls = A.rings.length * perWall + far * (rows + 1), floor = of.floor ? 1 + 4 * n : 0;
        expect(mesh.index.length / 3, kind).toBe((A.rings.length * n + far) * rows * 2 + (of.floor ? 6 * n : 0));
        expect(mesh.across.length, kind).toBe(walls + floor);
        for (let v = walls; v < walls + floor; v++) {
          const [x, y, z] = at(v), outerRound = v > walls + 2 * n;
          expect(y, `${kind} floor ${v}`).toBeCloseTo((of.floorAt ?? 0) * of.top * heightM, 6);
          expect(Math.hypot(x, z), `${kind} floor ${v}`).toBeLessThanOrEqual(A.rings[0]! * R + 1e-6);
          // Whole to its inner round, nothing at the glass.
          if (outerRound) expect(mesh.across[v]!, `${kind} floor ${v}`).toBe(1); else expect((1 - mesh.across[v]! ** 2) ** 2, `${kind} floor ${v}`).toBeCloseTo(of.floor!, 5);
        }
        expect(Math.max(...mesh.index), kind).toBe(mesh.across.length - 1);
        // A body with a dark under its floor (the fog's, LAB Dec 14, 2026): one level round on the plate, whole to JARS.air.underTo of the jar and nothing at the air's outer wall.
        if (of.under) {
          const dark = underMesh(widthM, of);
          expect(dark.across.length, kind).toBe(1 + 4 * n);
          expect(dark.index.length / 3, kind).toBe(6 * n);
          for (let v = 0; v < dark.across.length; v++) {
            const reach = Math.hypot(dark.position[v * 3]!, dark.position[v * 3 + 2]!);
            expect(dark.position[v * 3 + 1]!, `${kind} under ${v}`).toBe(0);
            if (v > 2 * n) { expect(reach, `${kind} under ${v}`).toBeCloseTo(A.rings[0]! * R, 6); expect(dark.across[v]!, `${kind} under ${v}`).toBe(1); }
            else { expect(reach, `${kind} under ${v}`).toBeLessThanOrEqual(A.underTo * R + 1e-6); expect((1 - dark.across[v]! ** 2) ** 2, `${kind} under ${v}`).toBeCloseTo(of.under, 5); }
          }
        }
        // A body with heaps (the fog's, LAB Dec 14, 2026): that many soft rounds, each a middle and its corners, whole at the middle and nothing at the rim, every point
        // inside the jar's glass and on or over the plate, and no two rounds alike in size.
        if (of.heaps) {
          const H = A.heaps, heaps = heapsMesh(widthM, heightM, of), per = 1 + H.corners, sizes = new Set<string>();
          expect(heaps.across.length, kind).toBe(of.heaps * per);
          expect(heaps.index.length / 3, kind).toBe(of.heaps * H.corners);
          expect(Math.max(...heaps.index), kind).toBe(heaps.across.length - 1);
          for (let v = 0; v < heaps.across.length; v++) {
            const x = heaps.position[v * 3]!, y = heaps.position[v * 3 + 1]!, z = heaps.position[v * 3 + 2]!, over = Math.max(0, y - (heightM - R));
            expect(y, `${kind} heap ${v}`).toBeGreaterThanOrEqual(-1e-6);
            expect(Math.hypot(x, z), `${kind} heap ${v}`).toBeLessThanOrEqual(Math.sqrt(Math.max(0, R * R - over * over)) + 1e-6);
            if (v % per) expect(heaps.across[v]!, `${kind} heap ${v}`).toBe(1); else expect((1 - heaps.across[v]! ** 2) ** 2, `${kind} heap ${v}`).toBeCloseTo(H.cover, 5);
            if (v % per === 1 + H.corners / 4) sizes.add((x - heaps.position[(v - 1 - H.corners / 4) * 3]!).toFixed(5));
          }
          expect(sizes.size, kind).toBe(of.heaps);
          // Each heap's shade (LAB, Dec 14, 2026): as many rounds, each wider than its heap by H.shade.size, its middle lower than its heap's, leaving the frame's H.shade.deep there.
          const shades = heapsMesh(widthM, heightM, of, true), side = 1 + H.corners / 4;
          expect(shades.across.length, kind).toBe(heaps.across.length);
          expect(Array.from(shades.index), kind).toEqual(Array.from(heaps.index));
          for (let v = 0; v < shades.across.length; v += per) {
            expect(shades.position[v * 3 + 1]!, `${kind} shade ${v}`).toBeLessThan(heaps.position[v * 3 + 1]!);
            expect((1 - shades.across[v]! ** 2) ** 2, `${kind} shade ${v}`).toBeCloseTo(H.shade.deep, 5);
            expect(shades.position[(v + side) * 3]! - shades.position[v * 3]!, `${kind} shade ${v}`).toBeCloseTo(H.shade.size * (heaps.position[(v + side) * 3]! - heaps.position[v * 3]!), 5);
          }
          // The heaps roll (LAB, Dec 14, 2026; the lead's D1948, pool term 3): two sets, every other heap, the whole between them; each set goes once round its ring in the
          // loop or a whole share of it (kit/spec/MOTION.md M5: 2 bars), as the bodies' drift does, and at the ring's ends every heap is still inside the glass and over the plate.
          const sets = [heapsMesh(widthM, heightM, of, false, 0), heapsMesh(widthM, heightM, of, false, 1)];
          expect(sets[0]!.across.length + sets[1]!.across.length, kind).toBe(heaps.across.length);
          expect(Array.from(sets[0]!.position.slice(0, per * 3)), kind).toEqual(Array.from(heaps.position.slice(0, per * 3)));
          expect(Array.from(sets[1]!.position.slice(0, per * 3)), kind).toEqual(Array.from(heaps.position.slice(per * 3, 2 * per * 3)));
          expect(Number.isInteger(2 / H.roll.periodBars), kind).toBe(true);
          expect(Number.isInteger(2 / A.drift.periodBars), kind).toBe(true);
          // Seen from above the heaps stand lower and never flat or upside down: a named least share of their height is kept whatever the eye's height.
          expect(H.lower.from, kind).toBeGreaterThan(0);
          expect(H.lower.by, kind).toBeGreaterThan(0);
          expect(H.lower.least, kind).toBeGreaterThan(0);
          expect(H.lower.least, kind).toBeLessThan(1);
          for (let v = 0; v < heaps.across.length; v++) for (const way of [-1, 1]) {
            const x = heaps.position[v * 3]! + way * H.roll.slide * widthM, y = heaps.position[v * 3 + 1]! + way * H.roll.rise * heightM, z = heaps.position[v * 3 + 2]!, over = Math.max(0, y - (heightM - R));
            expect(y, `${kind} rolled heap ${v}`).toBeGreaterThanOrEqual(-1e-6);
            expect(Math.hypot(x, z), `${kind} rolled heap ${v}`).toBeLessThanOrEqual(Math.sqrt(Math.max(0, R * R - over * over)) + 1e-6);
          }
          // The heaps' wisps (LAB, Dec 15, 2026; the lead's D1986: "then wisped heap edges"): H.wisps.count thin rounds a heap, each longer than high, thinner in cover than a
          // heap, whole at its middle and nothing at its rim; through the roll's whole ring every point is under the glass's round top, inside its wall and on or over the plate.
          const W = H.wisps, wisps = wispsMesh(widthM, heightM, of);
          expect(wisps.across.length, kind).toBe(of.heaps * W.count * per);
          expect(wisps.index.length / 3, kind).toBe(of.heaps * W.count * H.corners);
          expect(Math.max(...wisps.index), kind).toBe(wisps.across.length - 1);
          expect(W.cover, kind).toBeLessThan(1);
          // A high eye lowers the heaps and thins the wisps; where the heaps stand at their least some of the wisps are left, so the top is torn to that eye too.
          expect(W.least, kind).toBeGreaterThan(0);
          expect(W.least, kind).toBeLessThan(H.lower.least);
          // No wisp is cut level: no two neighbouring corners of one stand at one height (a squat jar held the upper corners under the glass's shoulder one by one).
          for (let w = 0; w < wisps.across.length / per; w++) for (let k = 0; k < H.corners; k++) {
            const y = (c: number): number => wisps.position[(w * per + 1 + (c % H.corners)) * 3 + 1]!;
            expect(Math.abs(y(k) - y(k + 1)), `${kind} wisp ${w} corner ${k}`).toBeGreaterThan(1e-9);
          }
          expect(W.tall[1], kind).toBeLessThan(W.wide[0]);
          for (let v = 0; v < wisps.across.length; v++) {
            if (v % per) expect(wisps.across[v]!, `${kind} wisp ${v}`).toBe(1); else expect((1 - wisps.across[v]! ** 2) ** 2, `${kind} wisp ${v}`).toBeCloseTo(H.cover * W.cover, 5);
            for (const way of [-1, 1]) {
              const x = wisps.position[v * 3]! + way * H.roll.slide * widthM, y = wisps.position[v * 3 + 1]! + way * H.roll.rise * heightM, z = wisps.position[v * 3 + 2]!;
              expect(y, `${kind} rolled wisp ${v}`).toBeGreaterThanOrEqual(-1e-6);
              expect(y, `${kind} rolled wisp ${v}`).toBeLessThanOrEqual(heightM - R + 1e-6);
              expect(Math.hypot(x, z), `${kind} rolled wisp ${v}`).toBeLessThanOrEqual(R + 1e-6);
            }
          }
          const halves = [wispsMesh(widthM, heightM, of, 0), wispsMesh(widthM, heightM, of, 1)];
          expect(halves[0]!.across.length + halves[1]!.across.length, kind).toBe(wisps.across.length);
          // The pool darkens toward its foot (LAB, Dec 15, 2026): a dark of the body's own form, lower than the body, darkest at the plate (its outer wall's cover there the
          // greatest it has, its floor's under that), every point on or over the plate and inside the air's outer wall; some of it is left under a covered sky.
          const S = H.sink, sink = sinkMesh(widthM, heightM, of);
          let sunk = 0, deepest = 0;
          for (let v = 0; v < sink.across.length; v++) {
            const y = sink.position[v * 3 + 1]!, cover = (1 - sink.across[v]! ** 2) ** 2;
            expect(y, `${kind} sink ${v}`).toBeGreaterThanOrEqual(0);
            expect(Math.hypot(sink.position[v * 3]!, sink.position[v * 3 + 2]!), `${kind} sink ${v}`).toBeLessThanOrEqual(A.rings[0]! * R + 1e-6);
            if (y > 0) expect(cover, `${kind} sink ${v}`).toBeLessThan(S.cover[0]!);
            sunk = Math.max(sunk, y); deepest = Math.max(deepest, cover);
          }
          expect(sunk, kind).toBeLessThanOrEqual(S.top * of.top * heightM + 1e-6);
          expect(sunk, kind).toBeGreaterThan(0);
          expect(deepest, kind).toBeCloseTo(S.cover[0]!, 5);
          expect(S.floor, kind).toBeLessThan(S.cover[0]!);
          expect(S.floorTo, kind).toBeLessThanOrEqual(A.rings[0]!);
          expect(S.shut, kind).toBeGreaterThan(0);
          expect(S.shut, kind).toBeLessThan(1);
          expect(S.high, kind).toBeGreaterThan(0);
          for (const part of S.colour) { expect(part, kind).toBeGreaterThan(0); expect(part, kind).toBeLessThan(1); }
          // The pool's lit sides (LAB, Dec 15, 2026): thin lit walls by the glass on each side of the eye's line, the rim's and the sun's. Every point on or over the
          // plate, on its own side, on the near half of the air's outer ring and no higher than the jar's shoulder; the cover whole by the glass at its peak, nothing
          // at the middle of the near face and nothing at the top; the sun's no broader than the rim's; lights that cover, each tinted toward the sun's hue, the sun's the more; the side away from the sun takes a share of the sun's.
          const L = H.sides;
          for (const which of ['rim', 'sun'] as const) for (const side of [1, -1] as const) {
            const lit = sidesMesh(widthM, heightM, of, side, L[which]), name = `${kind} ${which} ${side}`;
            let whole = 0, tall = 0;
            for (let v = 0; v < lit.across.length; v++) tall = Math.max(tall, lit.position[v * 3 + 1]!);
            for (let v = 0; v < lit.across.length; v++) {
              const x = lit.position[v * 3]!, y = lit.position[v * 3 + 1]!, z = lit.position[v * 3 + 2]!, cover = (1 - lit.across[v]! ** 2) ** 2;
              expect(y, `${name} ${v}`).toBeGreaterThanOrEqual(0);
              expect(x * side, `${name} ${v}`).toBeGreaterThanOrEqual(-1e-6);
              expect(z, `${name} ${v}`).toBeGreaterThanOrEqual(-1e-6);
              expect(Math.hypot(x, z), `${name} ${v}`).toBeCloseTo(A.rings[0]! * R, 5);
              if (Math.abs(x) < 1e-6 || y === tall) expect(cover, `${name} ${v}`).toBeCloseTo(0, 5);
              whole = Math.max(whole, cover);
            }
            expect(whole, name).toBeCloseTo(Math.min(1, L[which].cover), 5);
            expect(tall, name).toBeGreaterThan(0);
            expect(tall, name).toBeLessThanOrEqual(Math.min(heightM - R, L.top * of.top * heightM) + 1e-6);
            expect(lit.index.length, name).toBe((A.steps / 2) * A.rows * 6);
            expect(L[which].tint, name).toBeGreaterThan(0);
            expect(L[which].tint, name).toBeLessThanOrEqual(1);
            expect(L[which].foot, name).toBeGreaterThanOrEqual(0);
            expect(L[which].foot, name).toBeLessThan(1);
            expect(L[which].rise, name).toBeGreaterThan(0);
          }
          expect(L.sun.power, kind).toBeGreaterThanOrEqual(L.rim.power);
          expect(L.sun.least, kind).toBeGreaterThan(0);
          expect(L.sun.least, kind).toBeLessThan(1);
          expect(L.high, kind).toBeGreaterThan(0);
          expect(L.high, kind).toBeLessThan(JARS.air.heaps.sink.high);
          expect(L.sun.tint, kind).toBeGreaterThan(L.rim.tint);
          expect(L.most, kind).toBeGreaterThan(1);
          expect(L.per, kind).toBeGreaterThan(0);
          expect(L.peak, kind).toBeGreaterThan(0);
          expect(L.peak, kind).toBeLessThan(1);
        }
        let highest = 0;
        for (let v = 0; v < walls; v++) {
          const [x, y, z] = at(v), wall = v < outer ? 0 : 1 + Math.floor((v - outer) / perWall), row = v % (rows + 1);
          // Inside the jar: on its own ring, on the eye's side of the body (the outer wall's far columns on the far side), from the plate up to the straight wall's top at most.
          expect(Math.hypot(x, z), `${kind} ${v}`).toBeCloseTo(A.rings[wall]! * R, 6);
          if (v < outer && Math.floor(v / (rows + 1)) > n) expect(z, `${kind} ${v}`).toBeLessThanOrEqual(1e-6);
          else expect(z, `${kind} ${v}`).toBeGreaterThanOrEqual(-1e-6);
          expect(y, `${kind} ${v}`).toBeGreaterThanOrEqual(0);
          expect(y, `${kind} ${v}`).toBeLessThanOrEqual(Math.min(heightM - R, of.top * heightM * (1 + of.lift)) + 1e-6);
          // A cover as the program takes it: 0 whole, 1 nothing; nothing at a wall's top.
          expect(mesh.across[v]!, `${kind} ${v}`).toBeGreaterThanOrEqual(0);
          expect(mesh.across[v]!, `${kind} ${v}`).toBeLessThanOrEqual(1);
          if (row === rows) expect(mesh.across[v]!, `${kind} ${v}`).toBe(1);
          highest = Math.max(highest, y);
        }
        expect(highest, kind).toBeGreaterThan(0.5 * Math.min(heightM - R, of.top * heightM));
        // The outer wall's two ends: a mound's top is nothing there; with no `round` it stands at the wall.
        const endTop = at(rows)[1], middleTop = at((n / 2) * (rows + 1) + rows)[1];
        if (of.round) expect(endTop, kind).toBe(0); else expect(endTop, kind).toBeGreaterThan(0.5 * middleTop);
        // The outer wall at the plate covers what the form says, from side to side, less toward its two ends by the form's edge (the fog's); an inner wall nothing at its two ends.
        const side = (i: number): number => Math.sin((Math.PI * i) / n) ** of.edge;
        for (let i = 0; i <= n; i++) expect((1 - mesh.across[i * (rows + 1)]! ** 2) ** 2, `${kind} ${i}`).toBeCloseTo(of.cover[0]! * side(i) * (of.foot ?? 1), 5);
        if (of.edge) expect(mesh.across[0]!, kind).toBe(1); else expect(side(0), kind).toBe(1);
        expect(mesh.across[outer]!, kind).toBe(1);
        // The far side at the plate covers `back` of what the near side does at its own place.
        for (let i = n + 1; i <= n + far; i++) expect((1 - mesh.across[i * (rows + 1)]! ** 2) ** 2, `${kind} ${i}`).toBeCloseTo(of.cover[0]! * of.back! * Math.abs(Math.sin((Math.PI * i) / n)) ** of.edge * (of.foot ?? 1), 5);
        // A body with a soft foot (the fog's, LAB Dec 14, 2026; the lead's D1948, pool term 6): that share of its cover at the plate (the two lines above), and its rows
        // closer toward the plate: the first stands at (1 / rows) to the power A.footRows of the top. None: even rows.
        expect(at((n / 2) * (rows + 1) + 1)[1] / at((n / 2) * (rows + 1) + rows)[1], kind).toBeCloseTo((1 / rows) ** (of.foot === undefined ? 1 : A.footRows), 6);
        // No lumps: along a row the outer wall's cover is one number, times the edge's share of the place. Lumps: it is not.
        const row1 = Array.from({ length: columns }, (_, i) => mesh.across[i * (rows + 1) + 1]!);
        const told = (1 - row1[n / 2]! ** 2) ** 2;
        if (of.lump) expect(Math.max(...row1) - Math.min(...row1), kind).toBeGreaterThan(0.01);
        else for (let i = 0; i <= n; i++) expect((1 - row1[i]! ** 2) ** 2, `${kind} ${i}`).toBeCloseTo(told * side(i), 5);
        // Over the height: with no lumps the outer wall a row up covers what the form's fall and rise say of its cover at the plate.
        if (!of.lump) expect(told, kind).toBeCloseTo(of.cover[0]! * (1 - 1 / rows) ** of.fall * (1 + of.rise / rows), 5);
      }
    }
  });

  it('the pool comes with its jar\'s first vapour: whole with no arrival, by the opacity and the greater of the glass and the vapour squared with one', () => {
    const jar = (arrival?: { glass: number; vapour: number; opacity: number }) => ({ arrival } as unknown as WorldObject);
    expect(poolHere(jar())).toBe(1);
    expect(poolHere(jar({ glass: 0, vapour: 0, opacity: 1 }))).toBe(0);
    expect(poolHere(jar({ glass: 0, vapour: 0.5, opacity: 1 }))).toBe(0.25);
    expect(poolHere(jar({ glass: 0.75, vapour: 0.5, opacity: 1 }))).toBe(0.75);
    expect(poolHere(jar({ glass: 1, vapour: 1, opacity: 0.25 }))).toBe(0.25);
    expect(poolHere(jar({ glass: 3, vapour: 1, opacity: 2 }))).toBe(1);
  });

  it('the drops on the glass (a first form, Dec 12, 2026): on the near half of every jar\'s wall, more on a wet kind\'s, inside the jar, the same every time, each turned to the eye', () => {
    const D = JARS.drops, W = 0.84, H = 1.2, R = W / 2;
    expect(D.wet).toBeGreaterThan(D.count);
    for (const kind of ['sunny', 'fog', 'thunderstorm', 'clear_night', 'cloudy', null]) expect(dropsOfKind(kind, config.kinds), String(kind)).toBe(config.kinds[String(kind)]?.rateMmH ? D.wet : D.count);
    for (const kind of ['rain', 'showers', 'heavy_rain']) expect(dropsOfKind(kind, config.kinds), kind).toBe(D.wet);
    const mesh = dropsMesh(W, H, D.count);
    expect(mesh.pieces).toBe(D.count);
    const P = 1 + D.corners; // a middle and the corners round it (LAB, D1776 round 2: eight, a bead seen round)
    expect(mesh.position.length).toBe(D.count * P * 3);
    expect(mesh.index.length).toBe(D.count * D.corners * 3);
    expect(Array.from(dropsMesh(W, H, D.count).position)).toEqual(Array.from(mesh.position));
    for (let i = 0; i < D.count; i++) {
      const at = (k: number): [number, number, number] => [mesh.position[(i * P + k) * 3]!, mesh.position[(i * P + k) * 3 + 1]!, mesh.position[(i * P + k) * 3 + 2]!];
      const [x, y, z] = at(0);
      // The middle: on the near half, inside the wall (the round of the top above the straight wall), between the two heights.
      expect(z, String(i)).toBeGreaterThan(0);
      expect(y, String(i)).toBeGreaterThanOrEqual(D.from * H - 1e-6);
      expect(y, String(i)).toBeLessThanOrEqual(D.to * H + 1e-6);
      const over = Math.max(0, y - (H - R));
      expect(Math.hypot(x, z), String(i)).toBeCloseTo(D.ring * Math.sqrt(R * R - over * over), 5);
      // Whole (the form's cover) at the middle, nothing at the corners.
      expect((1 - mesh.across[i * P]! ** 2) ** 2, String(i)).toBeCloseTo(D.cover, 5);
      for (let k = 1; k < P; k++) expect(mesh.across[i * P + k], String(i)).toBe(1);
      // No wider than the most, and each face turned to an eye before the jar (toward +z): its turn is counter to the clock.
      expect(Math.hypot(at(1 + D.corners / 4)[0] - at(1 + (3 * D.corners) / 4)[0], at(1 + D.corners / 4)[2] - at(1 + (3 * D.corners) / 4)[2]), String(i)).toBeLessThanOrEqual(D.sizeM[1] + 1e-6);
      for (let f = 0; f < D.corners; f++) {
        const [a, b, c] = [0, 1, 2].map((k) => at(mesh.index[(i * D.corners + f) * 3 + k]! - i * P)) as [[number, number, number], [number, number, number], [number, number, number]];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const normal = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
        expect(normal[0]! * x + normal[2]! * z, `${i} ${f}`).toBeGreaterThan(0);
      }
    }
  });
});
