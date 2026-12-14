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

// Dec 12, 2026, Preview 13 on main 144dc33d, MEASURED: with a second browser up on the machine the tool's start
// alone took 62 s. The file was left to "a turn that has recorded little", judged by the seconds since the tool
// began (over 50 s: the next turn), so six turns in a row ended with every frame on disk and no file.
describe('film tool: the turn that makes the file', () => {
  it('a turn counts what it made itself: frames of shots, frames of panes, order pins', () => {
    expect(tool).toContain('let madeInTurn = 0;');
    expect(tool.split('madeInTurn += 1;').length - 1).toBe(3);
    const pane = tool.indexOf('rmSync(frameFile(shot, f), { force: true });');
    expect(tool.slice(pane, pane + 200)).toContain('madeInTurn += 1;');
    const pin = tool.indexOf('const fresh = await openPage(SIZE.scale);');
    expect(tool.slice(pin - 120, pin)).toContain('madeInTurn += 1;');
    const shot = tool.indexOf('recordedNow += 1;');
    expect(tool.slice(shot, shot + 80)).toContain('madeInTurn += 1;');
  });

  it('a turn that made nothing makes the file, however long its start took', () => {
    expect(tool).toContain("if (inTurns && madeInTurn > 0 && (Date.now() - started) / 1000 > Math.min(turnSeconds, 50)) endTurn('every frame is recorded and pinned; the file is made by the next turn');");
    expect(tool).not.toContain("if (inTurns && (Date.now() - started) / 1000 > Math.min(turnSeconds, 50)) endTurn(");
  });
});

// Dec 13, 2026, Preview 17 on main 3bd133e7, MEASURED (faults row 595): for about half a second after a move of size
// ends, a page that came through the move and a fresh page draw the rain and its splash row differently (frame 2200:
// 10,330 px by over 24 of 255), and a page begun inside a move differs for about a second. Preview 17 had four turns
// that began there (frames 2118, 2208, 5910, 6012). The lead's D1184: no recording turn begins inside a size move,
// nor within 60 frames after its end.
describe('film tool: no turn begins inside a move of size nor in the 60 frames after it', () => {
  const from = tool.indexOf('// held:start');
  const to = tool.indexOf('// held:end');
  const held = new Function(`${tool.slice(from, to)}; return heldByASizeMove;`)() as (frames: number[], sizes: string[], clear?: number) => Set<number>;
  const every2 = (a: number, b: number) => Array.from({ length: (b - a) / 2 + 1 }, (_, i) => a + 2 * i);

  it('--exact-joins (no end to the wake): every frame after the first moved one is held to the shot\'s end', () => {
    const frames = every2(1510, 2468);
    const sizes = frames.map((f) => (f <= 2056 ? '393x852' : f >= 2194 ? '1920x1080' : `${393 + (f - 2056) * 11}x${852 + (f - 2056)}`));
    const set = held(frames, sizes, Infinity);
    expect(set.has(2056)).toBe(false);
    expect(set.has(2058)).toBe(false);
    expect(set.has(2060)).toBe(true);
    expect(set.has(2256)).toBe(true);
    expect(set.has(2468)).toBe(true);
    expect(set.size).toBe((2468 - 2060) / 2 + 1);
    expect(tool).toContain("flag('exact-joins') ? Infinity : CLEAR_OF_A_SIZE_MOVE");
  });

  it('a move of size takes a turn of its own: a turn over 60 s old ends on the frame a move begins on', () => {
    const begins = new Function(`${tool.slice(from, to)}; return beginsAMove;`)() as (frames: number[], held: Set<number>) => Set<number>;
    const frames = every2(1510, 2468);
    const sizes = frames.map((f) => (f <= 2056 ? '393x852' : f >= 2194 ? '1920x1080' : `${393 + (f - 2056) * 11}x${852 + (f - 2056)}`));
    expect([...begins(frames, held(frames, sizes))]).toEqual([2058]);
    expect([...begins(frames, held(frames, sizes, Infinity))]).toEqual([2058]);
    expect(begins(frames, held(frames, frames.map(() => '1920x1080'))).size).toBe(0);
    // Only a turn that has recorded a frame ends there: a turn that begins on the move's first frame goes on.
    const at = tool.indexOf('if (inTurns && moveBegins.has(f) && recordedThisTurn > 0 && (Date.now() - started) / 1000 > A_MOVE_BEGINS_A_TURN_AFTER) {');
    expect(tool.split('recordedThisTurn += 1;').length).toBe(2);
    expect(tool.indexOf('recordedThisTurn += 1;')).toBeGreaterThan(tool.indexOf('recordedNow += 1;'));
    expect(at).toBeGreaterThan(0);
    // It stands before the frame is drawn, and its line keeps the words the lane scripts read.
    expect(at).toBeLessThan(tool.indexOf('if (turnOver() && held.has(f) && !heldOpen) {'));
    expect(tool.slice(at, at + 600)).toContain('is recorded up to frame ${f}; a move of size begins there and takes a turn of its own');
    expect(tool).toContain('const A_MOVE_BEGINS_A_TURN_AFTER = 60;');
  });

  it('a shot at one size holds no frame', () => {
    const frames = every2(4526, 4662);
    expect(held(frames, frames.map(() => '1920x1080')).size).toBe(0);
  });

  it('the widening of shot 3 (2057 to 2194, every 2nd frame): the first moved frame is free, the rest and the 60 after are held', () => {
    const frames = every2(1510, 2468);
    // At rest to 2056, a new size on every frame from 2058 to 2194, at rest after.
    const sizes = frames.map((f) => (f <= 2056 ? '393x852' : f >= 2194 ? '1920x1080' : `${393 + (f - 2056) * 11}x${852 + (f - 2056)}`));
    const set = held(frames, sizes);
    expect(set.has(2056)).toBe(false);
    expect(set.has(2058)).toBe(false);
    expect(set.has(2060)).toBe(true);
    expect(set.has(2194)).toBe(true);
    expect(set.has(2208)).toBe(true);
    expect(set.has(2254)).toBe(true);
    expect(set.has(2256)).toBe(false);
    expect(Math.min(...set)).toBe(2060);
    expect(Math.max(...set)).toBe(2254);
  });

  it('the app coming into the picture, or leaving it, is not a move of size', () => {
    const frames = every2(1000, 1200);
    const set = held(frames, frames.map((f) => (f < 1098 ? '' : '393x852')));
    expect(set.size).toBe(0);
  });

  it('every frame is read: the frame after a move of one step is held too', () => {
    const set = held([10, 11, 12, 13, 73, 74], ['a', 'a', 'b', 'b', 'b', 'b'], 60);
    expect([...set]).toEqual([13]);
    expect(held([10, 11, 12, 13, 72, 73], ['a', 'a', 'b', 'b', 'b', 'b'], 60).has(72)).toBe(true);
  });

  it('a turn that is over on a held frame goes on; it ends on the first frame clear of it', () => {
    expect(tool).toContain('if (turnOver() && !held.has(f)) {');
    expect(tool).toContain('if (turnOver() && held.has(f) && !heldOpen) {');
    expect(tool).not.toMatch(/\n        if \(turnOver\(\)\) \{\n          if \(recordedNow > 0\) addTiming\(shot, recordedNow/);
  });

  it('a first missing frame that is held: the road is drawn again from the frame before the move, and none of it is recorded', () => {
    const at = tool.indexOf('if (held.has(missing[0])) {');
    expect(at).toBeGreaterThan(0);
    const part = tool.slice(at, tool.indexOf('let heldOpen = false;', at));
    expect(part).toContain('while (held.has(frames[clear])) clear -= 1;');
    expect(part).toContain('for (const before of frames.slice(Math.max(0, clear - 1), at)) await page.evaluate((n) => window.drawn.frame(n), before);');
    expect(part).not.toContain('screenshot');
  });

  it('D1652: a shot with a move of size, recorded in turns without --exact-joins, prints a warning; the default stays 60', () => {
    expect(tool).toContain('const CLEAR_OF_A_SIZE_MOVE = 60;');
    expect(tool).toContain("if (inTurns && held.size > 0 && !flag('exact-joins')) say(TURNS_WARNING(shot.shot, Math.min(...held), Math.max(...held)));");
    const at = tool.indexOf('const TURNS_WARNING = ');
    expect(at).toBeGreaterThan(0);
    const warning = new Function(`${tool.slice(at, tool.indexOf('\n', at))}; return TURNS_WARNING;`)() as (shot: number, from: number, to: number) => string;
    const line = warning(20, 5912, 6096);
    expect(line.startsWith('WARNING: shot 20 holds a move of size (frames 5912 to 6096 are held)')).toBe(true);
    expect(line).toContain('record with --exact-joins');
    expect(line).not.toMatch(/[\u2014!]/);
    // The rule in the record says the same where the flag is not given, and nothing of it where it is.
    expect(tool).toContain("const NOT_ONE_GO = flag('exact-joins') ? '' : `; the ${CLEAR_OF_A_SIZE_MOVE} frames are not always enough");
    expect(tool).toContain('without recording it${NOT_ONE_GO}`;');
  });

  it('the sizes are the film\'s own state of each frame, and the record lists the held stretches and the rule', () => {
    expect(tool).toContain("const size = window.drawn.filmState(n).appFrame; return size ? `${size.width}x${size.height}` : '';");
    expect(tool).toContain("sizeMoves: { rule: SIZE_MOVE_RULE, exactJoins: flag('exact-joins'), held: sizeMoves, turnsHeldOpenInThisTurn: turnsHeldOpen, roadsDrawnAgainInThisTurn: roadsDrawnAgain },");
  });
});
