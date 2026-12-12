// A recording in turns (`tools/film.mjs --turn`): the cue check goes on over turns.
// Dec 12, 2026: on main 7dde7959 the check of the 29 cues outlasted a turn three times running and each turn began
// it again, so Preview 11 never recorded a frame. Each cue checked is now written down at once (turns.json) and the
// next turn goes on after it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const tool = readFileSync('tools/film.mjs', 'utf8');

describe('film tool: the cue check over turns', () => {
  it('the check takes the cues checked before and skips them', () => {
    expect(tool).toContain('async function cueCheck(page, film, before = [], after = null) {');
    expect(tool).toContain('const checked = [...before];');
    expect(tool).toContain('if (done.has(`${cue.cue}@${cue.frame}`)) continue;');
  });

  it('it stops when the turn is over and cues are left, and says it is partial', () => {
    expect(tool).toContain('if (after && after([...checked]) && checked.length < film.events.cues.length) return { handedToTheApp: true, partial: true, cues: checked };');
    expect(tool).toContain('if (found.partial) endTurn(`the cue check is at ${cuesSoFar.length} of ${film.events.cues.length} cues; the next turn goes on with it`);');
  });

  it('each cue checked is written to the turns\' record at once, and read back by the next turn of the same commit and build', () => {
    expect(tool).toContain('(checked) => { cuesSoFar = checked; saveTurns(); return turnOver(); }');
    expect(tool).toContain('cuesSoFar: cueChecked ? [] : cuesSoFar,');
    expect(tool).toContain('if (!cueChecked && Array.isArray(kept.cuesSoFar)) cuesSoFar = kept.cuesSoFar;');
  });

  it('a partial check never counts as checked: the recording starts only after the whole list', () => {
    const at = tool.indexOf('if (found.partial) endTurn(');
    expect(at).toBeGreaterThan(0);
    expect(tool.indexOf('cueChecked = true;', at)).toBeGreaterThan(at);
    expect(tool.slice(at, tool.indexOf('cueChecked = true;', at))).toContain('eventCues = found;');
  });
});
