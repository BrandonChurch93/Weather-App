import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The recorded day of the film (shot 6, tour:map) and the recorder's check of it (kit/spec/DATA.md 48: with
// ?recorded=<id> world time is the manifest's instant and nothing else). MEASURED Dec 13, 2026, on Preview 17 and
// Preview 18, both recorded in turns: the check read only the instants of the turn that ended the shot and left out
// every frame inside a move; shot 6's last turn held 14 frames, all inside a step move, so nothing was checked and
// the record's recordedDays was empty. The frames of a day are now counted as they are recorded, kept across turns,
// and checked when the shot is whole.
const tool = readFileSync('tools/film.mjs', 'utf8');

describe('film tool: the recorded day is checked on every frame of it, in whichever turn', () => {
  const dayOfFrame = new Function(`${tool.slice(tool.indexOf('// day:start'), tool.indexOf('// day:end'))}; return dayOfFrame;`)() as (address: string, move: { from: string; to: string } | null) => string | null;
  const day = '20261206T0001Z';

  it('a frame at rest on a recorded day counts for that day', () => {
    expect(dayOfFrame(`/map?recorded=${day}&`, null)).toBe(day);
    expect(dayOfFrame(`/map?step=4&recorded=${day}&`, null)).toBe(day);
  });

  it('a frame of a step move on the same day counts: shot 6 from tour:play is nothing but step moves', () => {
    expect(dayOfFrame(`/map?step=1&recorded=${day}&`, { from: `/map?recorded=${day}&size=desktop`, to: `/map?step=1&recorded=${day}&size=desktop` })).toBe(day);
    expect(dayOfFrame(`/map?step=6&recorded=${day}&`, { from: `/map?step=5&recorded=${day}&size=desktop`, to: `/map?step=6&recorded=${day}&size=desktop` })).toBe(day);
  });

  it('a frame of a move into a day, out of one, or between two days does not: there world time glides', () => {
    expect(dayOfFrame(`/map?recorded=${day}&`, { from: '/week?size=desktop', to: `/map?recorded=${day}&size=desktop` })).toBeNull();
    expect(dayOfFrame('/week?', { from: `/map?recorded=${day}&size=desktop`, to: '/week?size=desktop' })).toBeNull();
    expect(dayOfFrame(`/map?recorded=${day}&`, { from: '/map?recorded=20261205T0639Z&size=desktop', to: `/map?recorded=${day}&size=desktop` })).toBeNull();
  });

  it('an address with no recorded day counts for none', () => {
    expect(dayOfFrame('/now?', null)).toBeNull();
    expect(dayOfFrame('null', null)).toBeNull();
  });

  it('each recorded frame is counted, the count is kept across turns, and the check runs when the shot is whole', () => {
    // Counted on the frame, before its picture is taken.
    const loop = tool.slice(tool.indexOf('for (const f of missing) {'), tool.indexOf('recordedNow += 1;'));
    expect(loop).toContain('countDay(shot, f, at);');
    expect(loop).toContain('move: state.move ? { from: state.move.from, to: state.move.to } : null');
    // Kept in the turns' record and taken up by the next turn.
    expect(tool).toContain('worldTimes, recordedDays, dayFrames, eventFrames,');
    expect(tool).toContain('dayFrames.push(...(kept.dayFrames ?? []));');
    // Checked where a shot ends in this turn and where it was whole before the turn began.
    expect(tool.split('await checkDays(shot, frames);').length).toBe(3);
    // The check of the last turn's instants alone is gone.
    expect(tool).not.toContain('for (const one of instants.values()) {\n        const id = /[?&]recorded=([^&]+)/.exec(one.address)?.[1];');
  });

  it('the check: the manifest read by the page, one world time on all the frames, and it is the manifest\'s instant', () => {
    const from = tool.indexOf('const checkDays = async (shot, frames) => {');
    const check = tool.slice(from, tool.indexOf('for (const shot of shots) {', from));
    expect(from).toBeGreaterThan(0);
    expect(check).toContain('if (!row.manifestRead) throw new Error(');
    expect(check).toContain('const passes = got.length === 1 && got[0] === wanted;');
    expect(check).toContain('else if (!passes) throw new Error(`World time on the recorded day ${row.id} in shot ${shot.shot} is');
    // A frame of the day no turn counted is drawn again and counted, never recorded.
    expect(check).toContain('const uncounted = ofADay.filter((f) => !counted.has(f));');
    expect(check).not.toContain('screenshot');
    // A shot that names a day and has nothing of it to check stops the run; so does a frame of the day left unchecked.
    expect(check).toContain('if (ofADay.length === 0 && named.length > 0) throw new Error(`Shot ${shot.shot} names the recorded day');
    expect(check).toContain('if (rows.length === 0 || left.length > 0) throw new Error(');
    // A shot is checked once.
    expect(check).toContain('if (recordedDays.some((one) => one.shot === shot.shot)) return;');
  });
});
