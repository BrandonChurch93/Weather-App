// The shared Now staging: what every one of the 25 kinds has on Now. It sets
// the camera at its rest value (kit/spec/MOTION.md 12.2), reads the air from
// `config.kinds`, and places the sky, the water, the hour ring of iPad and
// iPhone with its mark, and the row of platforms with an icon over each (12.3). A kind's own
// folder says what stands on the axis (the sculpture, its weather, the sky's
// bodies) and hands it in as `own`. This folder has no `index.ts`: it is not
// a unit's scene, and the scenes are found by folder.

import type { SceneInput, Staged, Vec3, WorldAir, WorldObject, ObjectValue, Layout } from '../contract';
import { cameraConfig, type CameraConfig, type RestValue } from '../camera';
import type { WorldCamera, WorldFormat } from '../../core/frame';
import { glanceFraming, metresPerPx, restCamera, ringFraming, shortFraming } from '../camera';
import { iconCodeOf } from '../contract';
import { clockDegOfHour, hourOfLocalDay, ringHourAt } from '../ring';
import { M_PER_MILE, MM_PER_INCH } from '../../data/units';
import { closeupAsked, closeupRest } from './closeup';
import { cameraBetween, closeupShare, grownOf, smallBodyAt, travelOf, wholeInsideFrom } from '../closeup.share';
import { corners, seenBox } from '../closeup';
import { AIR_FROM_VALUES, PLATE_PART, RING_CAP, RING_ENTRANCE, RING_JOIN_SHARE, RING_RUN, ringClockBeats, seatBeginsBeats } from './settings';
import { easeOverBeats, form } from '../../motion/ease';
import { WORLD_SKY, WORLD_WATER } from './world';
import { iconGapShare, ICON_SIDE_SHARES, PLATE_COUNT, PLATE_DRAUGHT_SHARE, PLATE_SHEAR_SHARE, PLATE_SPREAD, PLATES_SEEN_X, PLATE_THICK_SHARES, RING_HOURS, RING_HOUR_BOX, RING_MARK_BOX, RING_MARK_ID, SCULPTURE_DEPTH_SHARE } from './settings';

/** The parts every kind's Now places or may place; each keeps the name `rainbow` gave it. */
export const SHARED_PARTS = ['sky', 'light', 'water', 'hour-ring', 'platforms', 'small-icons'] as const;

const NO_TURN: Vec3 = [0, 0, 0];
const TRUE_SIZE: Vec3 = [1, 1, 1];
const WHOLE_TURN_DEG = 360;
const RAD = Math.PI / 180;

export const at = (position: Vec3, rotation: Vec3 = NO_TURN) => ({ position, rotation, scale: TRUE_SIZE });

/** The sculpture's box as the config and this layout's picture give it (MOTION 2.1 and 12.2), metres. */
export interface SculptureBox {
  widthM: number;
  /** Its lowest point over the resting water. */
  lowM: number;
  heightM: number;
  depthM: number;
}

/** What a kind's own staging is handed. */
export interface NowContext {
  input: SceneInput;
  layout: Layout;
  unit: string;
  /** The kind on show and its entry in `config.kinds`. */
  kindName: string;
  kind: SceneInput['config']['kinds'][string];
  camera: CameraConfig;
  rest: RestValue & { box: { x0: number; x1: number; y0: number; y1: number } };
  air: WorldAir;
  sculpture: SculptureBox;
  /** One object of this unit: its id, part, centre, box, values and turn. */
  place(id: string, part: string, position: Vec3, box: Vec3, values?: Readonly<Record<string, ObjectValue>>, rotation?: Vec3): WorldObject;
}

export interface NowKind {
  unit: string;
  /** The sculpture's width in metres where the kind's is narrower than `world.sculptureWidthM` (the lead's ruling D40); left out, it is the config's. */
  sculptureWidthM?: number;
  /** The sculpture's height as a share of its width; left out, it is the height of the box seen on this layout's Now picture (MOTION 12.2). */
  sculptureHeightShare?: number;
  /** The kind on show; the unit itself unless the scene says otherwise. */
  kindOf?(input: SceneInput): string;
  /** What the kind's air carries beyond the config's wind and rate. */
  air?(context: Omit<NowContext, 'air' | 'place'>): Partial<WorldAir>;
  /** The kind's own objects: they stand after the sky and the water and before the ring and the plates. */
  own(context: NowContext): WorldObject[];
}

/** What turns a value's raw number into the air's unit: miles to metres, inches an hour to mm an hour. */
const AIR_SCALE: Readonly<Record<string, number>> = { visibilityM: M_PER_MILE, rateMmH: MM_PER_INCH };

/**
 * The air's figures the place's values carry (the kind's set in Showcase
 * mode), by the names of `AIR_FROM_VALUES`. A value that is there takes the
 * place of the config's figure; one that is absent leaves it. The value map's
 * raw numbers are US units: visibility in miles, the rain's rate in inches an
 * hour; the air carries metres and mm an hour.
 */
export function airOfValues(values: SceneInput['values']): Partial<WorldAir> {
  if (!values) return {};
  const air: Record<string, number | string> = {};
  for (const [field, names] of Object.entries(AIR_FROM_VALUES)) {
    for (const name of names) {
      const raw = values.get(name)?.raw;
      if (field === 'snowWord' ? typeof raw === 'string' : typeof raw === 'number' && Number.isFinite(raw)) {
        air[field] = typeof raw === 'number' ? raw * (AIR_SCALE[field] ?? 1) : (raw as string);
        break;
      }
    }
  }
  return air;
}

export function stageNow(input: SceneInput, spec: NowKind): Staged {
  const { format, config } = input;
  const layout = format.layout;
  const unit = spec.unit;
  const camera = cameraConfig(config);
  const rest = camera.now[layout];
  const kindName = spec.kindOf ? spec.kindOf(input) : unit;
  const kind = config.kinds[kindName] ?? config.kinds[unit];

  // The sculpture: 0.60 m wide at most, its lowest point 0.23 m over the resting water (MOTION 2.1); its height from the box seen on this layout's picture, or from the kind's own share.
  const width = spec.sculptureWidthM ?? config.world.sculptureWidthM;
  const low = config.world.sculptureLowM;
  const height = spec.sculptureHeightShare === undefined ? (width * (rest.box.y1 - rest.box.y0)) / (rest.box.x1 - rest.box.x0) : width * spec.sculptureHeightShare;
  const sculpture: SculptureBox = { widthM: width, lowM: low, heightM: height, depthM: width * SCULPTURE_DEPTH_SHARE };
  const base = { input, layout, unit, kindName, kind, camera, rest, sculpture };

  const air: WorldAir = {
    kind: kindName,
    windFromDeg: kind.windFromDeg,
    windMph: kind.windMph,
    gustMph: kind.gustMph,
    rateMmH: kind.rateMmH ?? null,
    snowWord: (kind as { snowWord?: string | null }).snowWord ?? null,
    cloudCoverPct: null,
    visibilityM: null,
    temperatureF: null,
    humidityPct: null,
    ...airOfValues(input.values),
    ...(spec.air ? spec.air(base) : {}),
  };

  const place: NowContext['place'] = (id, part, position, box, values = {}, rotation = NO_TURN) => ({ id, part, unit, at: at(position, rotation), box, values });

  const objects: WorldObject[] = [place(WORLD_SKY, 'sky', [0, 0, 0], [0, 0, 0]), place(WORLD_WATER, 'water', [0, 0, 0], [0, 0, 0])];
  objects.push(...spec.own({ ...base, air, place }));

  // The close-up (D126): the same world, the camera nearer, and nothing of what stands under the interface's words.
  // At a share of the close view under 1 (Q47) the camera stands between the screen's own and the close-up's, and the platforms
  // and their icons arrive by `form`; at share 0 the frame is the screen's own, to the last figure.
  const share = closeupAsked(format) ? closeupShare(format) : 0;
  const close = share > 0 ? restCamera(config, format, closeupRest(config, sculpture, kindName), kind.headingDeg) : null;
  if (close && share >= 1) return { camera: close, air, objects };

  // The hour ring (iPad and iPhone): an upright circle facing the camera, in front of the sculpture, solved from where it is seen (MOTION 12.3).
  // On a Glance frame (`format.glance`, SCREENS line 58) the showcase stands alone: no ring here and no row below.
  const seen = camera.ring[layout].seen;
  // On a Short frame (SCREENS line 57: "the showcase between them and no hour ring") likewise: the hours and the days are the interface's rows.
  const alone = format.glance === true || format.short === true;
  if (seen && !alone) {
    const radius = camera.ring.radiusM;
    const mPerPx = radius / seen.radiusPx;
    const centre: Vec3 = [(seen.x - rest.axisX) * mPerPx, rest.heightM + (rest.horizonY - seen.y) * mPerPx, rest.distanceM - camera.focalPx[layout] * mPerPx];
    const box: Vec3 = [radius * RING_HOUR_BOX[0], radius * RING_HOUR_BOX[1], radius * RING_HOUR_BOX[2]];
    // The ring's own instant, offset and values where the runtime hands them (`SceneInput.ring`: one end's at a time through a move
    // from one kind to another); else the frame's.
    const ringMs = input.ring?.worldMs ?? input.worldMs;
    const ringOffset = input.ring?.utcOffsetMinutes ?? input.place.utcOffsetMinutes;
    const ringValues = input.ring ? input.ring.values : input.values;
    // LAB, the ring's entrance: in a change of size whose other layout holds no ring, the ring stands rigid at this layout's rest and
    // comes on its own clock (settings.ts, `RING_ENTRANCE`): nothing of it while the room is made, then the tube by `form`, then the
    // hours one after another from NOW, each by `form`; the mark, where the arc starts, comes with the arc's first step. Leaving reads the same clock backward. The tube
    // is drawn round by the one number `values.drawn` on the mark (0 nothing, 1 the whole ring; the small sculptures' part cuts the
    // arc from the mark's place); the twelve hours stand staged at their rest places all the while, their arrival saying that
    // nothing stands until their own seat begins.
    const reflow = format.reflow ?? null;
    const other = reflow === null ? null : layout === reflow.from ? reflow.to : reflow.from;
    const clock = reflow === null || other === null || camera.ring[other].seen || reflow.beat === undefined || reflow.beats === undefined ? null : ringClockBeats(layout === reflow.to ? reflow.beat : reflow.beats - reflow.beat, layout);
    const way = reflow !== null && layout === reflow.from ? 'unform' : 'form';
    const cameOf = (from: number, beats: number): WorldObject['arrival'] => {
      const glass = form(clock! - from, beats);
      return { way, share: glass.share, vapour: glass.vapour, glass: glass.glass, opacity: 1, weatherBorn: false, own: true };
    };
    // The mark's place first (LAB CELL, the hours come with the glass, settings.ts `RING_WITH_GLASS`): a seat begins when the head of the
    // glass, which runs clockwise from the mark, passes it; the seat the mark stands on is the last, a whole turn round.
    const touched = input.hourTouched ?? null;
    const hourOfDay = touched === null ? hourOfLocalDay(ringMs, ringOffset) : touched;
    const clockDeg = clockDegOfHour(hourOfDay);
    const roundFromMark = (turnDeg: number): number => { const round = (((turnDeg - clockDeg) % WHOLE_TURN_DEG) + WHOLE_TURN_DEG) % WHOLE_TURN_DEG; return round < 1e-6 ? WHOLE_TURN_DEG : round; };
    const seatOf = (hoursAhead: number, turnDeg: number): number => seatBeginsBeats(hoursAhead, roundFromMark(turnDeg));
    const entering = (object: WorldObject, hoursAhead: number, turnDeg: number): WorldObject => {
      if (clock === null) return object;
      return { ...object, arrival: cameOf(seatOf(hoursAhead, turnDeg), RING_ENTRANCE.seatBeats) };
    };
    for (let hour = 0; hour < RING_HOURS; hour += 1) {
      const turnDeg = (WHOLE_TURN_DEG * hour) / RING_HOURS;
      const position: Vec3 = [centre[0] + radius * Math.sin(turnDeg * RAD), centre[1] + radius * Math.cos(turnDeg * RAD), centre[2]];
      // The box is the small sculpture's: upright, facing the camera, not turned with the ring (settings.ts, `RING_HOUR_BOX`).
      // The hour that stands at this clock position, and its icon's code from `hour[k].icon` (null with no value).
      const { hoursAhead, k } = ringHourAt(ringMs, ringOffset, hour);
      objects.push(entering(place(`now.ring.hour.${hour}`, 'hour-ring', position, box, { hour, of: RING_HOURS, hoursAhead, k, code: iconCodeOf(ringValues, `hour[${k}].icon`) }), hoursAhead, turnDeg));
    }
    // The mark, the ring's hand: at the clock position of the hour the pointer or the film touches (`hourTouched`, an hour of the
    // place's local day), or of the time now when none is touched. It is staged after the twelve hours, under the ring's own part.
    const markBox: Vec3 = [radius * RING_MARK_BOX[0], radius * RING_MARK_BOX[1], radius * RING_MARK_BOX[2]];
    const mark = place(RING_MARK_ID, 'hour-ring', [centre[0] + radius * Math.sin(clockDeg * RAD), centre[1] + radius * Math.cos(clockDeg * RAD), centre[2]], markBox, { mark: true, touched: touched !== null, hourOfDay, clockDeg }, [0, 0, -clockDeg]);
    // The mark forms first, alone; the arc rises from nothing out of it once it stands whole (settings.ts, `RING_ENTRANCE`).
    // The head eases into the ball and stops there (settings.ts, `RING_CLOSE`); the last ticks behind it finish after the close, before the first seat.
    // LAB CELL, NO LIGHT AT NOW (settings.ts, `RING_CAP`): the first bead alone comes first, in the light's part of the clock arriving and in its own short part leaving: the arc is held at its first step while the bead's own share (`cap`) runs; the head leads on from it.
    const capped = clock === null ? 1 : way === 'form' ? easeOverBeats('swell', clock - RING_ENTRANCE.ringFrom, RING_ENTRANCE.markFormBeats) : easeOverBeats('swell', clock - (RING_ENTRANCE.ringFrom + RING_ENTRANCE.markFormBeats - RING_CAP.capOutBeats), RING_CAP.capOutBeats);
    const beadStands = capped > RING_CAP.near;
    // LAB CELL swell2, THE RUN ENDS AT THE JOIN (settings.ts, `RING_RUN`): from the bead one swell that ends half a landing before the join, a small
    // second swell (the landing) that ends at the join, and after the join the rest of the share, in which only the last ticks grow. A real number of the turn.
    const since = clock === null ? 0 : clock - RING_ENTRANCE.tubeFrom, landShare = RING_RUN.landSteps * RING_CAP.stepShare;
    const drawn = clock === null ? 1 : (beadStands ? RING_CAP.stepShare : 0) + (RING_JOIN_SHARE - RING_CAP.stepShare - landShare) * easeOverBeats('swell', since, RING_RUN.joinBeats - RING_RUN.landBeats / 2)
      + landShare * easeOverBeats('swell', since - (RING_RUN.joinBeats - RING_RUN.landBeats), RING_RUN.landBeats) + (1 - RING_JOIN_SHARE) * easeOverBeats('swell', since - (RING_RUN.joinBeats - RING_RUN.marksLeadBeats), RING_ENTRANCE.ringBeats - RING_RUN.joinBeats + RING_RUN.marksLeadBeats);
    // The light's ways (settings.ts, `RING_ENTRANCE`): no vapour; how much of it is seen is one smooth share, handed both as its opacity
    // and as its radius' share (the small sculptures draw both without levels), so it dims and shrinks together and stays round. It
    // gathers over the mark's whole part and leaves over it, and gives way as the hour at its own seat forms (a cross, no cut).
    const lightOf = (): NonNullable<WorldObject['arrival']> => {
      const gathered = easeOverBeats('swell', clock! - RING_ENTRANCE.ringFrom, way === 'form' ? RING_ENTRANCE.markFormBeats : RING_ENTRANCE.markBeats);
      // Only a light that stands under a seat gives way: between two seats nothing covers it at rest, and it stays.
      const seat = Math.round(hourOfDay), under = Math.abs(hourOfDay - seat) * (WHOLE_TURN_DEG / RING_HOURS) <= RING_ENTRANCE.markUnderDeg;
      const given = under ? easeOverBeats('swell', clock! - seatOf(ringHourAt(ringMs, ringOffset, seat).hoursAhead, (WHOLE_TURN_DEG * seat) / RING_HOURS), RING_ENTRANCE.seatBeats) : 0;
      return { way, share: gathered * RING_CAP.light, vapour: 1, glass: 1, opacity: gathered * (1 - given) * RING_CAP.light, weatherBorn: false, own: true };
    };
    const light = clock === null ? null : lightOf();
    objects.push(light === null ? mark : { ...mark, values: { ...mark.values, drawn, cap: beadStands ? RING_CAP.capFrom + (1 - RING_CAP.capFrom) * capped : 0, radius: light.opacity }, arrival: light });
  }

  // The row of platforms: they lie on the water in front of the sculpture, each under its day's word, with an icon over each (MOTION 12.3).
  const plates = camera.plates[layout];
  const count = PLATE_COUNT[layout];
  // The config's width, pitch and distance are solved as if the plate's seen row lay in the water's plane; the row is the top face's
  // (settings.ts, `PLATE_DRAUGHT_SHARE`). Carried up the line of sight to the top face, each of the three is this share of itself, and
  // the plate is seen as wide, as far apart and on the same row as the config's numbers say.
  const thickShare = PLATE_THICK_SHARES[layout];
  const topShare = thickShare * (1 - PLATE_DRAUGHT_SHARE);
  const nearer = rest.heightM / (rest.heightM + topShare * plates.widthM);
  const plateWidth = plates.widthM * nearer;
  const thick = plateWidth * thickShare;
  const side = plateWidth * ICON_SIDE_SHARES[layout];
  const z = rest.distanceM - plates.distanceM * nearer;
  // The row's middle stands on the mean of the seven middles measured on the approved picture.
  const seenX = PLATES_SEEN_X[layout];
  const middle = (seenX.reduce((sum, x) => sum + x, 0) / seenX.length - rest.axisX) * metresPerPx(config, layout, plates.distanceM * nearer);
  // Where the frame says its week row's columns stand (`format.week`, O26), each plate's middle is seen on its day's column at every
  // width: a px of the frame is taken back through the ring's framing to the reference frame's, and from there to metres at the row's
  // depth. With no such word the row is even, at the config's pitch about the picture's middle, as before.
  const columns = weekColumns(format, count);
  // The plates stand a little wider apart than their words (settings.ts, `PLATE_SPREAD`): spread about the columns' middle.
  const columnsMiddle = columns ? columns.reduce((sum, column) => sum + column, 0) / count : 0;
  const spread = PLATE_SPREAD[layout];
  // A Glance frame has its own framing (the showcase in the room its two lines leave), a Short frame its own; every other the ring's.
  const framing = glanceFraming(format, rest.box, rest.horizonY) ?? shortFraming(config, format, rest.box, true) ?? ringFraming(config, format);
  const rowMPerPx = metresPerPx(config, layout, plates.distanceM * nearer);
  // The ring's own framing (O13): where the frame names the interface's ring, the camera lays the picture so the world's ring is that circle.
  const whole = restCamera(config, format, rest, kind.headingDeg, framing);
  const bodies: { plate: WorldObject; icon: WorldObject }[] = [];
  for (let index = 0; index < count; index += 1) {
    const x = columns ? ((columnsMiddle + (columns[index] - columnsMiddle) * spread - framing.shiftX) / framing.scale - rest.axisX) * rowMPerPx : middle + (index - (count - 1) / 2) * plates.pitchM * nearer;
    const phase = index / count;
    // The lens's lean taken back (settings.ts, `PLATE_SHEAR_SHARE`): the group's middle across the camera's axis over its depth along it.
    const shear = (PLATE_SHEAR_SHARE * x) / (rest.distanceM - z);
    const plate = place(`now.plate.${index}`, PLATE_PART, [x, thick / 2, z], [plateWidth, thick, plateWidth], { index, phase, shear });
    const icon = place(`now.plate.${index}.icon`, 'small-icons', [x, thick + plateWidth * iconGapShare(layout) + side / 2, z], [side, side, side], { index, phase, shear, code: iconCodeOf(input.values, `day[${index}].icon`) });
    bodies.push({ plate, icon });
  }
  // On the way of the close view each body of the row arrives in its own turn (`smallBodyAt`): at nothing before it (staged with the
  // row, so the row's count holds), whole after it. No turn begins while the frame's edge cuts the body (the lead's ruling of Dec 6,
  // 2026, 5:27 AM MT): the share from which a body (its plate and the icon over it) stands whole inside the frame is read from the
  // camera on its way, and under reduced motion the row comes as one fade.
  const holds = (seenFrom: WorldCamera, body: { plate: WorldObject; icon: WorldObject }): boolean => {
    const seenIn = seenBox(seenFrom, format, [...corners(body.plate.at, body.plate.box), ...corners(body.icon.at, body.icon.box)]);
    return seenIn.x0 >= 0 && seenIn.x1 <= format.width && seenIn.y0 >= 0 && seenIn.y1 <= format.height;
  };
  const turns = close ? { insideFrom: bodies.map((body) => wholeInsideFrom(whole, close, (seenFrom) => holds(seenFrom, body))), reducedMotion: input.reducedMotion ?? false } : null;
  if (!alone && format.week?.bare !== true) bodies.forEach(({ plate, icon }, index) => {
    const body = smallBodyAt(share, index, count, turns);
    if (!body.staged) return;
    objects.push(...(body.arrival ? [{ ...plate, arrival: body.arrival }, { ...icon, arrival: body.arrival }] : [plate, icon]));
  });

  // The sculpture stands on z = 0 before a level camera: the camera's own z is its depth.
  if (!close) return { camera: whole, air, objects };
  const travel = travelOf(share, whole.position[2], close.position[2]);
  return { camera: cameraBetween(whole, close, travel, grownOf(travel, whole.position[2], close.position[2])), air, objects };
}

/**
 * The week row's columns the frame names (`format.week.xs`, CSS px of the frame, day order), or null where it names none, names
 * another count than the row has, or a figure that is no number. Its `y` and `widthPx` are not read: the row's depth and the plate's
 * width stay the config's, since the icon over each plate is rigid glass (SP35) and stands on its plate.
 */
export function weekColumns(format: WorldFormat, count: number): readonly number[] | null {
  const xs = format.week?.xs;
  if (!Array.isArray(xs) || xs.length !== count || !xs.every((x) => Number.isFinite(x))) return null;
  return xs;
}
