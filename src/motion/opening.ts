// 9c. The opening (kit/spec/MOTION.md, 9.3, the rows Opening; kit/spec/SCREENS.md,
// R47 and the state `first-open`). One function of the beats since the opening's
// first frame and of whether data is on hand: what stands, how far each thing
// has come, and whether the screen has arrived. It holds nothing between frames.

import { barsOfBeats, type Beats, type Share } from './clock';
import { form } from './ease';
import { ARRIVAL_ORDER, MOVES, bowLaunchBeat, moveState, type MoveSpec } from './moves';
import {
  ARRIVAL_GAP_BEATS, FIRST_OPEN_SILENT_BEATS, FIRST_OPEN_TURN_BEATS, FORM_BEATS, OPENING_FIRST_BEATS, OPENING_LATER_BEATS, REDUCED_FADE_BEATS,
} from './settings';
import { BORN, WORLDS, type MovedObject, type ObjectArrival } from './stageMove';

export type OpeningForm = 'first' | 'later';
export type OpeningPart = (typeof ARRIVAL_ORDER)[number];
export interface OpeningInput {
  form: OpeningForm;
  /** Beats since the opening's first frame. */
  beats: Beats;
  /** The beat, counted the same way, on which data was first on hand: 0 when it was there from the first frame, null while there is none. */
  dataAtBeats: Beats | null;
  reducedMotion?: boolean;
}
export interface OpeningRead {
  form: OpeningForm;
  beats: Beats;
  /** The opening's length as it now stands: the written one, or longer where data came after the cloud's turn was due. */
  lengthBeats: Beats;
  /** `first-open`: no data yet (SCREENS, section 5). `opening`: data is on hand and the screen is arriving. */
  state: 'opening' | 'first-open';
  /** How much of the frame the icon's deep blue still fills, 1 to 0. */
  blue: Share;
  /** How far the sky of the hour and the water have come in, 0 to 1. */
  sky: Share;
  /** How far the cloud has become the kind's sculpture by `form`, 0 to 1. 0 for as long as there is no data: the cloud stays a cloud. */
  sculpture: Share;
  /** The kind's weather has started. */
  weather: boolean;
  /** Beats, counted from the opening's first frame, on which the weather starts; null while there is no data. */
  weatherAtBeats: Beats | null;
  /** The place and the temperature stand in type: true from the first frame when data is on hand, never held back. */
  numbers: boolean;
  /** With no data, after 4 beats: "Reading the sky." where the condition goes. */
  words: boolean;
  /** Each part of the interface, its share of `form`, 0 to 1, in the order of arrival. */
  parts: Record<OpeningPart, Share>;
  /** For `rainbow`: the beat, counted from the opening's first frame, on which `bow.shoot` launches; null while there is no data. */
  bowLaunchAtBeats: Beats | null;
}

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
const partsAt = (share: (n: number) => Share): Record<OpeningPart, Share> =>
  Object.fromEntries(ARRIVAL_ORDER.map((name, n) => [name, share(n)])) as Record<OpeningPart, Share>;
/** The move of the table an opening is. */
export function openingMove(kind: OpeningForm): MoveSpec {
  return kind === 'first' ? MOVES['opening-first'] : MOVES['opening-later'];
}

/**
 * The opening at one instant. Null: the screen has arrived (data is on hand
 * and the opening's length has passed).
 *
 * First launch, 8 beats. Beat 1 the blue; beats 2 to 4 the blue opens into
 * the sky and the water and the cloud becomes the sculpture; beat 5 the
 * weather starts; beats 5 to 8 the interface arrives, a quarter beat apart.
 * Later launches, 2 beats: beat 1 the sky, the water and the sculpture, beat 2
 * the weather and the interface. The opening never waits for data: with none
 * by the time the cloud's turn is due the cloud stays a cloud, and when data
 * comes the cloud turns over 2 beats and the rest follows as written.
 * Reduced motion: one fade of 1 beat from the blue, and nothing travels.
 */
export function openingAt(input: OpeningInput): OpeningRead | null {
  const { beats, dataAtBeats } = input;
  const data = dataAtBeats !== null && dataAtBeats <= beats;
  const none = { weatherAtBeats: null, bowLaunchAtBeats: null, numbers: false, words: beats >= FIRST_OPEN_SILENT_BEATS, weather: false, sculpture: 0, state: 'first-open' as const };
  if (input.reducedMotion) {
    const blue = 1 - clamp01(beats / REDUCED_FADE_BEATS);
    if (!data) return { form: input.form, beats, lengthBeats: REDUCED_FADE_BEATS, blue, sky: 1 - blue, parts: partsAt(() => 0), ...none };
    // The fade starts from the blue on the first frame, or from the cloud on the beat data comes.
    const length = Math.max(dataAtBeats, 0) + REDUCED_FADE_BEATS;
    if (beats >= length) return null;
    const share = clamp01((beats - Math.max(dataAtBeats, 0)) / REDUCED_FADE_BEATS);
    return {
      form: input.form, beats, lengthBeats: length, state: 'opening', blue, sky: 1 - blue, sculpture: share, weather: true, weatherAtBeats: Math.max(dataAtBeats, 0),
      numbers: true, words: false, parts: partsAt(() => share), bowLaunchAtBeats: length,
    };
  }
  const move = openingMove(input.form);
  const written = moveState(move, 0, barsOfBeats(beats), { film: true });
  const sky = written.travels.find((one) => one.name === 'sky')?.place ?? 1;
  const turn = move.travels.find((one) => one.name === 'sculpture')!;
  const lengthWritten = input.form === 'first' ? OPENING_FIRST_BEATS : OPENING_LATER_BEATS;
  const base = { form: input.form, beats, blue: 1 - sky, sky };
  if (!data) return { ...base, lengthBeats: lengthWritten, parts: partsAt(() => 0), ...none };
  // Data in time: the turn as written. Data late: the turn starts on the beat it came and takes 2 beats; what follows keeps its written distance from the turn's end.
  const late = dataAtBeats > turn.fromBeat;
  const turnFrom = late ? dataAtBeats : turn.fromBeat;
  const turnTo = turnFrom + (late ? FIRST_OPEN_TURN_BEATS : turn.toBeat - turn.fromBeat);
  const shift = turnTo - turn.toBeat;
  const lengthBeats = lengthWritten + shift;
  if (beats >= lengthBeats) return null;
  const weatherAtBeats = (move.newWeatherStartsBeat ?? 0) + shift;
  const parts = input.form === 'first'
    ? partsAt((n) => clamp01((beats - (turnTo + n * ARRIVAL_GAP_BEATS)) / FORM_BEATS))
    : partsAt(() => clamp01(beats - weatherAtBeats));
  return {
    ...base, lengthBeats, state: 'opening', sculpture: clamp01((beats - turnFrom) / (turnTo - turnFrom)), weather: beats >= weatherAtBeats, weatherAtBeats,
    numbers: true, words: false, parts, bowLaunchAtBeats: bowLaunchBeat(move) + shift,
  };
}

/** The sky and the water: there from the frame they come in, whole. */
const STANDS = ['world.sky', 'world.water'];
/**
 * A staged frame's objects in the opening. The sky and the water stand (the
 * blue over them is the read's `blue`, laid over the picture by whoever
 * draws). What falls is born from the beat the weather starts and not before
 * (the value `born`, as in a move). Everything not the world's, the sculpture
 * and the screen's own things, arrives by `form` at the read's `sculpture`
 * and is not there at 0. The glass cloud of the opening itself is no object of
 * a staging yet: no scene gives it.
 */
export function openingObjects<T extends MovedObject>(objects: readonly T[], read: OpeningRead): T[] {
  const out: T[] = [];
  const glass = form(read.sculpture * FORM_BEATS);
  const arrival: ObjectArrival = { way: 'form', share: read.sculpture, vapour: glass.vapour, glass: glass.glass, opacity: 1, weatherBorn: read.weather };
  for (const one of objects) {
    if (STANDS.includes(one.id)) out.push(one);
    else if (one.id.startsWith(WORLDS)) out.push(typeof one.values[BORN] === 'number' && !read.weather ? { ...one, values: { ...one.values, [BORN]: 0 } } : one);
    else if (read.sculpture >= 1) out.push(one);
    else if (read.sculpture > 0) out.push({ ...one, arrival });
  }
  return out;
}
