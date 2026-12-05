// The film's one timeline (D29). It reads the compiled cue sheet, cut/CUTLIST.json,
// and gives, for a frame of the body, the part, the shot, the cues passed and due,
// and the bar and beat. Frame number in, state out: nothing here reads a timer,
// and no bar is ever multiplied by a constant (kit/03-METHOD.md, 17. The film machinery).
import raw from '../../cut/CUTLIST.json';

export interface FilmCue {
  id: string;
  part: string;
  shot: number;
  frame: number;
  /** Bar and beat as the cue sheet writes them, "17.1"; absent in the ring-out. */
  at?: string;
  at_s?: number;
  bar?: number;
  beat?: number;
  t: number;
  fixed: boolean;
  cut: boolean;
  do: string;
  fires?: string;
  on?: string;
  instant?: string;
  kind?: string;
  data?: string;
  touch?: string;
  camera?: string;
  hold?: string[];
  layer?: string;
  text_key?: string;
  fade_beats?: number;
  fade_from_frame?: number;
  until?: string;
  until_frame?: number;
}

export interface FilmShot {
  shot: number;
  starts_on: string;
  part: string;
  parts: string[];
  /** First frame of the shot. */
  from_frame: number;
  /** First frame after the shot. */
  to_frame: number;
  frames: number;
  seconds: number;
  from: string;
  to: string;
  beats: number | string;
  cues: string[];
  kind?: string | null;
  data?: string | null;
}

export interface FilmPart {
  id: string;
  from_frame: number;
  to_frame: number;
  frames: number;
  seconds: number;
  bars: [number, number];
  shots: number[];
  cues: number;
}

export interface FilmBarCell {
  at: string;
  t: number;
  frame: number;
  hit: string;
}

export interface FilmBarRow {
  bar: number;
  t: number;
  frame: number;
  to_frame: number;
  frames: number;
  cells: FilmBarCell[];
}

export interface CutList {
  schema: string;
  fps: number;
  frames: number;
  seconds: number;
  preview: { fps: number; frames: number; film_frames_per_preview_frame: number };
  parts: FilmPart[];
  shots: FilmShot[];
  cues: FilmCue[];
  bars: FilmBarRow[];
  tail: { from_s: number; from_frame: number; to_frame: number };
  totals: { frames: number; seconds: number; shots: number; cues: number; parts: number; bars: number };
  music: { file: string; sha256: string; starts_on_frame: number };
}

/** The compiled cue sheet, as `npm run cut` wrote it. Read, never edited. */
export const CUTLIST = raw as unknown as CutList;

export const CUTLIST_SCHEMA = 'weather-app/cutlist 1';
export const FILM_FRAMES: number = CUTLIST.frames;
export const FILM_FPS: number = CUTLIST.fps;

/** Where a frame stands in the music. In the ring-out after the last bar there is no bar. */
export interface BarBeat {
  /** Bar number from 1, or null in the ring-out. */
  bar: number | null;
  /** Beat of the bar from 1, with .5 for the half beat after it; null in the ring-out. */
  beat: number | null;
  /** The cell's name as the map writes it, "16.3" or "16.3+"; null in the ring-out. */
  at: string | null;
  /** Share of the bar gone, 0 up to 1, from the bar's own frames in the map. */
  barShare: number | null;
  /** Bars gone since frame 0 as a number with a share, read bar by bar from the map. */
  bars: number | null;
  /** True in the ring-out, where the music has no bar to count. */
  ringOut: boolean;
}

export interface TimelineAt {
  frame: number;
  seconds: number;
  part: FilmPart;
  shot: FilmShot;
  /** Frames since the shot's first frame. */
  shotFrame: number;
  /** Share of the shot gone, 0 up to 1. */
  shotShare: number;
  /** Cues of this shot whose frame is this frame or an earlier one, in order. */
  passed: FilmCue[];
  /** Cues of this shot still to come, in order. */
  due: FilmCue[];
  /** The newest cue of the whole film at or before this frame. */
  last: FilmCue;
  /** The next cue of the whole film after this frame, or null after the last. */
  next: FilmCue | null;
  /** Cues that stand on exactly this frame. */
  onThisFrame: FilmCue[];
  music: BarBeat;
}

const cuesById = new Map(CUTLIST.cues.map((cue) => [cue.id, cue]));
const cuesInOrder = [...CUTLIST.cues].sort((a, b) => a.frame - b.frame);

function inBody(frame: number): void {
  if (!Number.isInteger(frame) || frame < 0 || frame >= FILM_FRAMES) {
    throw new Error(`The film has frames 0 to ${FILM_FRAMES - 1}; frame ${frame} is not one of them.`);
  }
}

/** The part a frame of the body lies in. */
export function partAt(frame: number): FilmPart {
  inBody(frame);
  const part = CUTLIST.parts.find((p) => frame >= p.from_frame && frame < p.to_frame);
  if (!part) throw new Error(`No part of cut/CUTLIST.json holds frame ${frame}.`);
  return part;
}

/** The shot a frame of the body lies in. */
export function shotAt(frame: number): FilmShot {
  inBody(frame);
  const shot = CUTLIST.shots.find((s) => frame >= s.from_frame && frame < s.to_frame);
  if (!shot) throw new Error(`No shot of cut/CUTLIST.json holds frame ${frame}.`);
  return shot;
}

/** A cue by its name, "sizes:phone". Throws on a name the cue sheet does not have. */
export function cue(id: string): FilmCue {
  const found = cuesById.get(id);
  if (!found) throw new Error(`cut/CUTLIST.json has no cue named ${id}.`);
  return found;
}

/** The frame a cue stands on. */
export function cueFrame(id: string): number {
  return cue(id).frame;
}

/** A shot by its number, from 1. */
export function shotByNumber(shot: number): FilmShot {
  const found = CUTLIST.shots.find((s) => s.shot === shot);
  if (!found) throw new Error(`cut/CUTLIST.json has no shot ${shot}.`);
  return found;
}

/** The cues of one shot, in order. */
export function cuesOfShot(shot: FilmShot): FilmCue[] {
  return shot.cues.map(cue);
}

function beatOfCell(at: string): number {
  const half = at.endsWith('+');
  const beat = Number(at.replace('+', '').split('.')[1]);
  return half ? beat + 0.5 : beat;
}

/** The bar and beat a frame stands in, read from the bars of the cut list. */
export function barBeatAt(frame: number): BarBeat {
  inBody(frame);
  if (frame >= CUTLIST.tail.from_frame) return { bar: null, beat: null, at: null, barShare: null, bars: null, ringOut: true };
  const row = CUTLIST.bars.find((b) => frame >= b.frame && frame < b.to_frame);
  if (!row) throw new Error(`No bar of cut/CUTLIST.json holds frame ${frame}.`);
  let cell = row.cells[0];
  for (const c of row.cells) if (c.frame <= frame) cell = c;
  const barShare = (frame - row.frame) / row.frames;
  return { bar: row.bar, beat: beatOfCell(cell.at), at: cell.at, barShare, bars: row.bar - 1 + barShare, ringOut: false };
}

/**
 * How far a frame is between two cues, 0 at the first and 1 at the second, held to 0 and 1 outside them.
 * This is how a move that "ends on its cue" is read: from the cues' own frames, never from a length in seconds.
 */
export function between(frame: number, fromCue: string, toCue: string): number {
  const a = cueFrame(fromCue);
  const b = cueFrame(toCue);
  if (b <= a) throw new Error(`${toCue} does not come after ${fromCue}.`);
  return Math.min(1, Math.max(0, (frame - a) / (b - a)));
}

/** Everything the timeline knows about one frame of the body (D29). */
export function timelineAt(frame: number): TimelineAt {
  const part = partAt(frame);
  const shot = shotAt(frame);
  const cues = cuesOfShot(shot);
  let last = cuesInOrder[0];
  let next: FilmCue | null = null;
  for (const c of cuesInOrder) {
    if (c.frame <= frame) last = c;
    else {
      next = c;
      break;
    }
  }
  return {
    frame,
    seconds: frame / FILM_FPS,
    part,
    shot,
    shotFrame: frame - shot.from_frame,
    shotShare: (frame - shot.from_frame) / shot.frames,
    passed: cues.filter((c) => c.frame <= frame),
    due: cues.filter((c) => c.frame > frame),
    last,
    next,
    onThisFrame: cuesInOrder.filter((c) => c.frame === frame),
    music: barBeatAt(frame),
  };
}

/** The frames of the body a preview draws: every nth film frame, as the cut list's `preview` says. */
export function previewFrames(fromFrame = 0, toFrame = FILM_FRAMES): number[] {
  const step = CUTLIST.preview.film_frames_per_preview_frame;
  const frames: number[] = [];
  for (let f = Math.ceil(fromFrame / step) * step; f < toFrame; f += step) frames.push(f);
  return frames;
}
