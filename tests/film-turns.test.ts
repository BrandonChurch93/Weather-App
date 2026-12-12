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

// Dec 12, 2026, Preview 11 on 1da883a4, MEASURED: each turn of 135 s spent 31 s in the panes' part with every pane
// already on disk (a second page was opened, and the page was asked for the panes' names once a frame, 3,300 calls),
// so shot 3, at 8 to 13 s a frame, gave 6 frames a turn.
describe('film tool: the panes\' part of a turn that has no pane left to record', () => {
  it('the page is asked for the panes of every frame in one call', () => {
    expect(tool).toContain('const namesOf = await page.evaluate((list) => list.map((n) => window.drawn.filmState(n).layer.devices.map((device) => device.name)), asked.map((one) => one.f));');
    expect(tool).not.toContain('const names = await page.evaluate((n) => window.drawn.filmState(n).layer.devices.map((device) => device.name), f);');
  });

  it('the panes\' own page is opened only when a pane\'s frame is still to be recorded, and closed only if opened', () => {
    expect(tool).toContain('const { wholeContext, wholePage } = paneLeft ? await openWhole() : { wholeContext: null, wholePage: null };');
    expect(tool).toContain('if (wholeContext) await wholeContext.close();');
    const at = tool.indexOf('const paneLeft = ');
    expect(at).toBeGreaterThan(0);
    expect(tool.indexOf('await openWhole()', at)).toBeGreaterThan(at);
    expect(tool.slice(0, at)).not.toContain('await openWhole()');
  });
});
