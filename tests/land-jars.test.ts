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
import { airMesh, airOfKind, type Air, DOME_WEATHER, dropsMesh, dropsOfKind, JAR_PARTS, jarLightsAsked, boltUnder, lumpCover, lumpGoneBy, lumpStand, lumpMesh, stageJarInside } from '../src/world/land/dome-inside';
import { JARS } from '../src/world/land/settings';
import { LUMP_PICTURE } from '../src/world/land/lump-picture';
import { NEAR_ORDER } from '../src/world/light/near';
import { VAPOUR } from '../src/world/vapour/settings';
import { swell } from '../src/motion/ease';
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
      expect(VAPOUR.bodies[cloud.part]?.free, cloud.part).toBe(0);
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
      expect(rain[0]!.values).toEqual({ gapM: 0.7, rateMmH: config.kinds[kind]!.rateMmH, drop: 10, born: 0.3 });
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
    const M = JARS.air.mist, A = JARS.air;
    expect(Math.sin(Math.PI / A.steps) ** M.edge).toBeLessThan(0.1);
    expect((1 / A.rows) ** M.fall * (1 + M.lump)).toBeLessThan(0.5);
    expect(M.round).toBeGreaterThanOrEqual(0.5);
  });

  it('the air a jar holds: the fog\'s, the storm\'s, the moon\'s and the sun\'s own, a wet one for a kind that rains, none for any other kind', () => {
    const A = JARS.air;
    expect(Object.keys(A.kinds)).toEqual(['fog', 'thunderstorm', 'clear_night', 'sunny']);
    // The sun's jar holds a thin haze (a first form, Dec 12, 2026): lower than the fog, thinner at the plate.
    expect(airOfKind('sunny', config.kinds)).toEqual({ ...A.mist, ...A.kinds.sunny });
    expect(A.kinds.sunny.top).toBeLessThan(A.kinds.fog.top);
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
  });

  it('the air\'s body: three half walls inside the jar, under its straight wall, nothing at the top; a mist is a mound, the fog\'s sides thin toward the glass and its top is lumped', () => {
    const A = JARS.air, n = A.steps, rows = A.rows, columns = n + 1, perWall = columns * (rows + 1);
    expect(A.rings).toHaveLength(3);
    for (const [widthM, heightM] of [[0.84, 0.84 * 1.655], [0.84, 0.83]] as const) {
      const R = widthM / 2;
      for (const kind of ['fog', 'thunderstorm', 'clear_night', 'rain']) {
        // The fog's form is held to the same facts while its number is 0, at the top its last sitting drew it at.
        const of: Air = airOfKind(kind, config.kinds) ?? { ...A.mist, ...A.kinds.fog, top: 0.45 }, mesh = airMesh(widthM, heightM, of), at = (v: number) => [mesh.position[v * 3]!, mesh.position[v * 3 + 1]!, mesh.position[v * 3 + 2]!] as const;
        expect(mesh.index.length / 3, kind).toBe(A.rings.length * n * rows * 2);
        expect(mesh.across.length, kind).toBe(A.rings.length * perWall);
        expect(Math.max(...mesh.index), kind).toBe(mesh.across.length - 1);
        let highest = 0;
        for (let v = 0; v < mesh.across.length; v++) {
          const [x, y, z] = at(v), wall = Math.floor(v / perWall), row = v % (rows + 1);
          // Inside the jar: on its own ring, on the eye's side of the body, from the plate up to the straight wall's top at most.
          expect(Math.hypot(x, z), `${kind} ${v}`).toBeCloseTo(A.rings[wall]! * R, 6);
          expect(z, `${kind} ${v}`).toBeGreaterThanOrEqual(-1e-6);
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
        for (let i = 0; i <= n; i++) expect((1 - mesh.across[i * (rows + 1)]! ** 2) ** 2, `${kind} ${i}`).toBeCloseTo(of.cover[0]! * side(i), 5);
        if (of.edge) expect(mesh.across[0]!, kind).toBe(1); else expect(side(0), kind).toBe(1);
        expect(mesh.across[perWall]!, kind).toBe(1);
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

  it('the drops on the glass (a first form, Dec 12, 2026): on the near half of every jar\'s wall, more on a wet kind\'s, inside the jar, the same every time, each turned to the eye', () => {
    const D = JARS.drops, W = 0.84, H = 1.2, R = W / 2;
    expect(D.wet).toBeGreaterThan(D.count);
    for (const kind of ['sunny', 'fog', 'thunderstorm', 'clear_night', 'cloudy', null]) expect(dropsOfKind(kind, config.kinds), String(kind)).toBe(config.kinds[String(kind)]?.rateMmH ? D.wet : D.count);
    for (const kind of ['rain', 'showers', 'heavy_rain']) expect(dropsOfKind(kind, config.kinds), kind).toBe(D.wet);
    const mesh = dropsMesh(W, H, D.count);
    expect(mesh.pieces).toBe(D.count);
    expect(mesh.position.length).toBe(D.count * 5 * 3);
    expect(mesh.index.length).toBe(D.count * 4 * 3);
    expect(Array.from(dropsMesh(W, H, D.count).position)).toEqual(Array.from(mesh.position));
    for (let i = 0; i < D.count; i++) {
      const at = (k: number): [number, number, number] => [mesh.position[(i * 5 + k) * 3]!, mesh.position[(i * 5 + k) * 3 + 1]!, mesh.position[(i * 5 + k) * 3 + 2]!];
      const [x, y, z] = at(0);
      // The middle: on the near half, inside the wall (the round of the top above the straight wall), between the two heights.
      expect(z, String(i)).toBeGreaterThan(0);
      expect(y, String(i)).toBeGreaterThanOrEqual(D.from * H - 1e-6);
      expect(y, String(i)).toBeLessThanOrEqual(D.to * H + 1e-6);
      const over = Math.max(0, y - (H - R));
      expect(Math.hypot(x, z), String(i)).toBeCloseTo(D.ring * Math.sqrt(R * R - over * over), 5);
      // Whole (the form's cover) at the middle, nothing at the four corners.
      expect((1 - mesh.across[i * 5]! ** 2) ** 2, String(i)).toBeCloseTo(D.cover, 5);
      for (let k = 1; k < 5; k++) expect(mesh.across[i * 5 + k], String(i)).toBe(1);
      // No wider than the most, and each face turned to an eye before the jar (toward +z): its turn is counter to the clock.
      expect(Math.hypot(at(1)[0] - at(2)[0], at(1)[2] - at(2)[2]), String(i)).toBeLessThanOrEqual(D.sizeM[1] + 1e-6);
      for (let f = 0; f < 4; f++) {
        const [a, b, c] = [0, 1, 2].map((k) => at(mesh.index[(i * 4 + f) * 3 + k]! - i * 5)) as [[number, number, number], [number, number, number], [number, number, number]];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const normal = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
        expect(normal[0]! * x + normal[2]! * z, `${i} ${f}`).toBeGreaterThan(0);
      }
    }
  });

  it('the chosen place\'s weather under its cloud (row 610, a first form): the body\'s box alone holds a lump of vapour, whole where no glass is clear and nothing where all of it is', () => {
    const body = (arrival?: WorldObject['arrival'], piece = 'body', part: string = DOME_WEATHER): WorldObject => ({ id: 'places.dome.0.weather', part, at: { position: [0, 0, 0] }, box: [0.2, 0.1, 0.1], values: { piece, kind: 'rain', index: 0 }, ...(arrival ? { arrival } : {}) }) as unknown as WorldObject;
    const cloud = (glass: number, opacity = 1): WorldObject['arrival'] => ({ way: 'cloud', share: 0.5, vapour: 1, glass, opacity, weatherBorn: true });
    // At rest, and under any way but the cloud's: nothing.
    expect(lumpCover(body())).toBe(0);
    expect(lumpCover(body({ way: 'form', share: 0.5, vapour: 1, glass: 0, opacity: 1, weatherBorn: true }))).toBe(0);
    // Under the cloud: whole at the half of the way (no glass clear), less as the glass clears, nothing at the end; never a step.
    expect(lumpCover(body(cloud(0)))).toBe(1);
    expect(lumpCover(body(cloud(1)))).toBe(0);
    // Gone by the share of the glass clear it is told (D1525: before the body's box meets the jar's wall), half there at the half of that, and never
    // a step: through the 120 frames of the half of a move, as the stage clears the glass (2 swell - 1), no frame takes more than a tenth of it.
    const G = 0.3;
    expect(lumpCover(body(cloud(G)), null, G)).toBe(0);
    expect(lumpCover(body(cloud(G / 2)), null, G)).toBeCloseTo(0.5, 9);
    expect(lumpCover(body(cloud(JARS.lump.least)))).toBe(0);
    // That share: `before` of the way to where the box's edge meets the wall of its own jar, the same from any frame of the way; no less than `least`.
    const awayJar = { ...body(undefined, 'body', 'domes'), at: { position: [-1, 5, 0] }, box: [0.4, 1, 0.4] } as unknown as WorldObject;
    const carriedTo = (glass: number) => ({ ...body(cloud(glass)), at: { position: [-glass, 0, 0] } }) as unknown as WorldObject;
    expect(lumpGoneBy(carriedTo(0), [awayJar])).toBeCloseTo(JARS.lump.before * 0.7, 9);
    expect(lumpGoneBy(carriedTo(0.4), [awayJar])).toBeCloseTo(JARS.lump.before * 0.7, 9);
    expect(lumpGoneBy(carriedTo(0), [{ ...awayJar, at: { position: [-0.3, 5, 0] } } as unknown as WorldObject])).toBe(JARS.lump.least);
    expect(lumpGoneBy(carriedTo(0), [{ ...awayJar, values: { index: 1 } } as unknown as WorldObject])).toBe(JARS.lump.least);
    expect(lumpGoneBy(carriedTo(0), [])).toBe(JARS.lump.least);
    expect(JARS.lump.before).toBeLessThan(1); expect(JARS.lump.least).toBeGreaterThan(0);
    let before = 1;
    for (let i = 1; i <= 120; i++) { const now = lumpCover(body(cloud(2 * swell(0.5 + i / 240) - 1)), null, G); expect(before - now, `${i}`).toBeGreaterThanOrEqual(0); expect(before - now, `${i}`).toBeLessThan(0.1); before = now; }
    expect(before).toBe(0);
    expect(lumpCover(body(cloud(0, 0.25)))).toBe(0.25);
    // The fall's box and any other part: nothing.
    expect(lumpCover(body(cloud(0), 'fall'))).toBe(0);
    expect(lumpCover(body(cloud(0), 'body', 'domes'))).toBe(0);
    // The sculpture's end of the hand: only where the frame holds jars, so no change of kind on Now draws it.
    expect(lumpCover(body(cloud(0), 'body', 'glass'))).toBe(0);
    expect(lumpCover(body(cloud(0), 'body', 'glass'), 'rain')).toBe(1);
    expect(lumpCover(body(cloud(0), 'body', 'domes'), 'rain')).toBe(0);
    // Only for a kind the picture stands for (`JARS.lump.kinds`), the frame's over the sculpture and the body's own in its box: no grey cloud where a sun was.
    expect(lumpCover(body(cloud(0), 'body', 'glass'), 'sunny')).toBe(0);
    expect(lumpCover({ ...body(cloud(0)), values: { piece: 'body', kind: 'sunny', index: 0 } } as unknown as WorldObject)).toBe(0);
    for (const kind of JARS.lump.kinds) expect(lumpCover({ ...body(cloud(0)), values: { piece: 'body', kind, index: 0 } } as unknown as WorldObject), kind).toBe(1);
    // In a frame: on the box the stage carries, with or without a cloud of the jar's own in the frame, by its cover; a body that is no lump has none.
    const jar = body(undefined, 'body', 'domes'), icon = { ...body(undefined, 'icon', JARS.icons), id: 'places.dome.0.icon', at: { position: [1, 2, 3] }, box: [0.4, 0.2, 0.1] } as unknown as WorldObject;
    const stood = (glass: number) => lumpStand(body(cloud(glass)), [jar, icon]);
    expect(stood(0)).toEqual({ cover: 1, at: [0, 0, 0], wide: 0.2, high: 0.1 });
    expect(stood(JARS.lump.least / 2)!.cover).toBeCloseTo(0.5, 9);
    expect(stood(JARS.lump.least)).toBeNull();
    expect(stood(1)).toBeNull();
    expect(lumpStand(carriedTo(0.2), [awayJar])).toEqual({ cover: lumpCover(carriedTo(0.2), null, JARS.lump.before * 0.7), at: [-0.2, 0, 0], wide: 0.2, high: 0.1 });
    expect(lumpStand(body(), [jar, icon])).toBeNull();
    // THE BOLT UNDER ITS CLOUD (D1525: nothing falls under no cloud): none until the jar's own cloud of vapour is `under[0]` there, whole from `under[1]`, whole at a rest.
    const boltFall = { ...body(undefined, 'fall'), id: 'places.dome.0.fall' } as unknown as WorldObject;
    const stormCloud = (vapour?: number) => ({ ...body(vapour === undefined ? undefined : { way: 'form', share: vapour / 2, vapour, glass: 0, opacity: 1, weatherBorn: false }, 'cloud', JARS.clouds.thunderstorm.part), id: 'places.dome.0.cloud' }) as unknown as WorldObject;
    expect(boltUnder(boltFall, [stormCloud(JARS.bolt.under[0])])).toBe(0);
    expect(boltUnder(boltFall, [stormCloud((JARS.bolt.under[0] + JARS.bolt.under[1]) / 2)])).toBeCloseTo(0.5, 9);
    expect(boltUnder(boltFall, [stormCloud(JARS.bolt.under[1])])).toBe(1);
    expect(boltUnder(boltFall, [stormCloud()])).toBe(1);
    expect(boltUnder(boltFall, [])).toBe(1);
    // Over the sculpture: nothing until the last `inBy` of its glass clouds.
    expect(lumpCover(body(cloud(JARS.lump.inBy), 'body', 'glass'), 'rain')).toBe(0);
    expect(lumpCover(body(cloud(JARS.lump.inBy / 2), 'body', 'glass'), 'rain')).toBeCloseTo(0.5, 9);
    // The body: the lump's own picture (./lump-picture.ts, baked), a grid of corners in a box one wide and one high about its
    // middle; where the lump covers the sky wholly the dark tone and the pale tone over it cover it wholly together, and
    // where it is not, neither is there.
    const P = LUMP_PICTURE, dark = lumpMesh(false), pale = lumpMesh(true);
    // Each tone is laid by its cover (the valleys' drawer: a `most` over 1), the dark one too.
    for (const tone of [P.dark, P.pale]) expect(JARS.lump.litMost * Math.max(...tone)).toBeGreaterThan(1);
    expect(P.cover.length).toBe(P.cols * P.rows);
    expect(P.tone.length).toBe(P.cols * P.rows);
    expect(dark.position.length / 3).toBe(P.cols * P.rows);
    let whole = 0, none = 0;
    for (let i = 0; i < P.cols * P.rows; i++) {
      expect(Math.abs(dark.position[i * 3]!), `${i}`).toBeLessThanOrEqual(0.5 + 1e-6);
      expect(Math.abs(dark.position[i * 3 + 1]!), `${i}`).toBeLessThanOrEqual(0.5 + 1e-6);
      expect(dark.position[i * 3 + 2]).toBe(0);
      const of = (mesh: typeof dark) => (1 - mesh.across[i]! ** 2) ** 2, cover = P.letters.indexOf(P.cover[i]!) / 63;
      expect(1 - (1 - of(pale)) * (1 - of(dark)), `${i}`).toBeCloseTo(cover, 5);
      expect(of(pale), `${i}`).toBeCloseTo((cover * P.letters.indexOf(P.tone[i]!)) / 63, 5);
      if (cover === 1) whole += 1;
      if (cover === 0) none += 1;
    }
    // The picture holds a lump, and bare sky about it: its rim (the grid's outermost corners) is nothing.
    expect(whole).toBeGreaterThan(500);
    expect(none).toBeGreaterThan(500);
    for (let i = 0; i < P.cols; i++) { expect(P.cover[i]).toBe('A'); expect(P.cover[(P.rows - 1) * P.cols + i]).toBe('A'); }
    for (let j = 0; j < P.rows; j++) { expect(P.cover[j * P.cols]).toBe('A'); expect(P.cover[j * P.cols + P.cols - 1]).toBe('A'); }
    expect(P.pale[0]).toBeGreaterThan(P.dark[0]);
  });
});
