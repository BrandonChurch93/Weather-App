// The film's timeline (D29): no gap, no overlap, and equal to cut/CUTLIST.json frame for frame.
import { describe, expect, it } from 'vitest';
import { CUTLIST_SCHEMA, FILM_FPS, FILM_FRAMES, barBeatAt, between, cue, cueFrame, partAt, previewFrames, shotAt, timelineAt } from '../src/film/timeline';
import { readJson } from './helpers';

interface Span { from_frame: number; to_frame: number; frames: number }
interface List {
  schema: string; fps: number; frames: number;
  preview: { fps: number; frames: number; film_frames_per_preview_frame: number };
  parts: (Span & { id: string })[];
  shots: (Span & { shot: number; cues: string[]; part: string })[];
  cues: { id: string; frame: number; shot: number; part: string; bar?: number; beat?: number; at?: string }[];
  bars: { bar: number; frame: number; to_frame: number; cells: { at: string; frame: number }[] }[];
  tail: { from_frame: number; to_frame: number };
  totals: { frames: number; shots: number; cues: number; parts: number; bars: number };
}
const list = readJson<List>('cut/CUTLIST.json');

/** The owner of every frame, worked out here from the file alone, with a count of owners per frame. */
function owners<T extends Span>(spans: T[]): { owner: (T | null)[]; count: number[] } {
  const owner: (T | null)[] = new Array(list.frames).fill(null);
  const count: number[] = new Array(list.frames).fill(0);
  for (const span of spans) for (let f = span.from_frame; f < span.to_frame; f += 1) { owner[f] = span; count[f] += 1; }
  return { owner, count };
}

describe('film-timeline', () => {
  it('reads the cut list it was written for', () => {
    expect(list.schema).toBe(CUTLIST_SCHEMA);
    expect(FILM_FRAMES).toBe(list.frames);
    expect(FILM_FPS).toBe(list.fps);
    expect([list.parts.length, list.shots.length, list.cues.length, list.bars.length]).toEqual([list.totals.parts, list.totals.shots, list.totals.cues, list.totals.bars]);
  });

  it('no gap and no overlap: every frame of the body lies in one part and one shot', () => {
    for (const spans of [list.parts, list.shots] as Span[][]) {
      const { count } = owners(spans);
      expect(count.findIndex((n) => n !== 1)).toBe(-1);
      expect(spans[0].from_frame).toBe(0);
      expect(spans[spans.length - 1].to_frame).toBe(list.frames);
      for (let i = 1; i < spans.length; i += 1) expect(spans[i].from_frame).toBe(spans[i - 1].to_frame);
      expect(spans.reduce((sum, s) => sum + s.frames, 0)).toBe(list.frames);
    }
  });

  it('equals the cut list frame for frame: part, shot, cues passed and due', () => {
    const parts = owners(list.parts).owner;
    const shots = owners(list.shots).owner;
    const frameOf = new Map(list.cues.map((c) => [c.id, c.frame]));
    for (let f = 0; f < list.frames; f += 1) {
      const at = timelineAt(f);
      if (at.part.id !== parts[f]!.id || at.shot.shot !== shots[f]!.shot) throw new Error(`frame ${f}: the timeline says ${at.part.id}, shot ${at.shot.shot}; the cut list says ${parts[f]!.id}, shot ${shots[f]!.shot}`);
      const ids = shots[f]!.cues;
      const passed = ids.filter((id) => frameOf.get(id)! <= f);
      const due = ids.filter((id) => frameOf.get(id)! > f);
      if (at.passed.map((c) => c.id).join() !== passed.join() || at.due.map((c) => c.id).join() !== due.join()) throw new Error(`frame ${f}: cues passed and due differ from the cut list`);
      if (at.shotFrame !== f - shots[f]!.from_frame) throw new Error(`frame ${f}: wrong frame of the shot`);
    }
    expect(partAt(0).id).toBe('street');
    expect(shotAt(list.frames - 1).shot).toBe(list.totals.shots);
  });

  it('every cue stands on its own frame, in its own shot and part', () => {
    for (const c of list.cues) {
      const at = timelineAt(c.frame);
      expect(cueFrame(c.id)).toBe(c.frame);
      expect(at.onThisFrame.map((x) => x.id)).toContain(c.id);
      expect(at.shot.shot).toBe(c.shot);
      expect(at.passed.map((x) => x.id)).toContain(c.id);
      expect(at.last.frame).toBe(c.frame);
      if (c.frame > 0 && !list.cues.some((x) => x.frame === c.frame - 1)) expect(timelineAt(c.frame - 1).last.frame).toBeLessThan(c.frame);
    }
  });

  it('bar and beat come from the bars of the cut list, cell by cell', () => {
    for (const row of list.bars) {
      for (const cell of row.cells) {
        const music = barBeatAt(cell.frame);
        expect(music.bar).toBe(row.bar);
        expect(music.at).toBe(cell.at);
      }
      expect(barBeatAt(row.to_frame - 1).bar).toBe(row.bar);
      expect(barBeatAt(row.frame).barShare).toBe(0);
    }
    for (const c of list.cues) {
      if (c.bar === undefined) continue;
      const music = barBeatAt(c.frame);
      expect([music.bar, music.beat]).toEqual([c.bar, c.at!.endsWith('+') ? c.beat! + 0.5 : c.beat]);
    }
    expect(barBeatAt(list.tail.from_frame - 1).ringOut).toBe(false);
    expect(barBeatAt(list.tail.from_frame)).toMatchObject({ bar: null, beat: null, ringOut: true });
    expect(barBeatAt(list.frames - 1).ringOut).toBe(true);
  });

  it('frame number in, state out: the same answer in any order, and none outside the body', () => {
    const a = timelineAt(2126);
    timelineAt(5);
    timelineAt(6599);
    expect(timelineAt(2126)).toEqual(a);
    for (const bad of [-1, list.frames, 1.5, Number.NaN]) expect(() => timelineAt(bad)).toThrow();
    expect(() => cue('nothing:here')).toThrow();
  });

  it('a move between two cues is read from their frames', () => {
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was between `sizes:phone` and
    // `sizes:ipad`. The product-first order has no cue `sizes:ipad` (no pane widens there); the same four are asked of
    // the two cues that stand on either side of bar 16.
    expect(between(cueFrame('sizes:phone'), 'sizes:phone', 'sizes:desktop')).toBe(0);
    expect(between(cueFrame('sizes:desktop'), 'sizes:phone', 'sizes:desktop')).toBe(1);
    expect(between(0, 'sizes:phone', 'sizes:desktop')).toBe(0);
    expect(between(6000, 'sizes:phone', 'sizes:desktop')).toBe(1);
  });

  it('the preview draws every nth film frame, as the cut list says', () => {
    const frames = previewFrames();
    expect(frames.length).toBe(list.preview.frames);
    expect(frames[1] - frames[0]).toBe(list.preview.film_frames_per_preview_frame);
    expect(frames[frames.length - 1]).toBeLessThan(list.frames);
  });
});
