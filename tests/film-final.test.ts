// The final is a mode of the film tool (`npm run film -- --final WxH`, kit/08-BUILD-ORDER.md, Phase 6): the same
// recording at the final's size, every frame, lossless frames; the With Prompt picture encoded once; the Without
// Prompt cut trimmed from it and proven. Here: what it refuses, the names it writes and the lines it stands on.
// No film is drawn here: a whole final is hours of drawing and 10 to 20 GB of frames.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const tool = readFileSync('tools/film.mjs', 'utf8');
const run = (...words: string[]) => spawnSync(process.execPath, ['tools/film.mjs', ...words], { encoding: 'utf8', timeout: 120000 });

describe('film-final', () => {
  it('--help names the final and the cuts alone', () => {
    const help = run('--help');
    expect(help.status).toBe(0);
    expect(help.stdout).toContain('--final WxH');
    expect(help.stdout).toContain('--cuts-only');
    expect(help.stdout).toContain('the even frames come first');
  });

  it('refuses a size that is not the final\'s, a preview\'s choices, and a step other than 1 or 2; nothing starts', () => {
    const refused = (words: string[], line: string) => {
      const made = run(...words);
      expect(made.status).toBe(2);
      expect(made.stderr).toContain(line);
      expect(made.stderr).toContain('Nothing was started.');
    };
    refused(['--final', '1280x720'], '--final takes the final\'s size, 1920x1080 or 3840x2160');
    refused(['--final', '1920x1200'], '--final takes the final\'s size');
    refused(['--final', '1920x1080', '--standins'], '--standins is a preview\'s choice, never the final\'s.');
    refused(['--final', '1920x1080', '--pins-noted'], '--pins-noted is a preview\'s choice, never the final\'s.');
    refused(['--final', '3840x2160', '--prompt-fallback'], '--prompt-fallback is a preview\'s choice, never the final\'s.');
    refused(['--final', '1920x1080', '--prompt-from', '9'], '--prompt-from takes a preview\'s Part 0');
    refused(['--final', '1920x1080', '--every', '3'], '--every with --final is 1 (every frame) or 2 (the even frames first)');
    refused(['--cuts-only'], '--cuts-only makes the final\'s two cuts');
    refused(['--final', '1920x1080', '--cuts-only', '--shots', '8'], '--cuts-only makes the final\'s two cuts');
  });

  it('the two files are named by export.files, at the size given', () => {
    expect(config.export.files.withPrompt).toContain('<resolution>');
    expect(config.export.files.withoutPrompt).toContain('<resolution>');
    expect(tool).toContain("config.export.files.withoutPrompt.replace('<resolution>', resolution)");
    expect(tool).toContain("config.export.files.withPrompt.replace('<resolution>', resolution)");
    expect(tool).toContain("const FINAL_FOLDER = join(WORK, 'final');");
  });

  it('every frame, lossless, in one folder whatever the step, so the odd frames fill in beside the even ones', () => {
    expect(tool).toContain("const every = Number(arg('every', String(FINAL ? 1 : EVERY_OF_A_PREVIEW)));");
    expect(tool).toContain("? join(WORK, 'film-frames', `final-${resolution}`)");
    expect(tool).toContain("FINAL ? { ext: 'png', shot: { type: 'png' }");
    expect(tool).toContain('scale: FINAL.width / 1920 }');
    // A frame on disk is never drawn again: the recording takes the frames that are missing.
    expect(tool).toContain('const missing = frames.filter((f) => !existsSync(frameFile(shot, f)));');
    // Part 0 and the panes at the final's own size.
    expect(tool).toContain('scale: FINAL ? FINAL.width / 1280 : 1.5,');
    expect(tool).toContain('const whole = await openPage(FINAL ? SIZE.scale : 1);');
  });

  it('the picture is encoded once with a key frame on the body, and the cuts are joins and a trim by copy', () => {
    const from = tool.indexOf('function finalFiles(');
    const body = tool.slice(from, tool.indexOf('\n}\n', from));
    expect(from).toBeGreaterThan(-1);
    expect(body.match(/'libx264'/g)?.length).toBe(1);
    expect(body).toContain("'-force_key_frames', `expr:eq(n,${promptFrames})`, '-forced-idr', '1'");
    expect(body).toContain("const withPromptJoin = joinMusic(picture, OUT_WITH_PROMPT, promptSeconds, '--final');");
    expect(body).toContain("const trimmed = bodyTrimmed(picture, promptSeconds, OUT, '--final');");
    // The trim and the join copy the picture; neither encodes it.
    const trim = tool.slice(tool.indexOf('function bodyTrimmed('), tool.indexOf('\nif (flag(\'loop\'))'));
    expect(trim).toContain("'-c:v', 'copy', '-an'");
    expect(trim).not.toContain('libx264');
    // A final without the skill's Part 0 stops; it has no fallback page.
    expect(tool).toContain('a final has no fallback page.');
  });

  it('--check is the check that renders nothing: it goes with --final alone, measures places and keeps no frame', () => {
    const help = run('--help');
    expect(help.stdout).toContain('--check');
    expect(help.stdout).toContain('the check that renders nothing');
    const bare = run('--check');
    expect(bare.status).toBe(2);
    expect(bare.stderr).toContain('--check is the check before a final: it goes with --final WxH alone');
    expect(run('--final', '1920x1080', '--check', '--shots', '8').status).toBe(2);
    const few = run('--final', '1920x1080', '--check', '--points', '1');
    expect(few.status).toBe(2);
    expect(few.stderr).toContain('--points takes a whole number of places, 2 to 400');
    const from = tool.indexOf('async function finalCheck(');
    const body = tool.slice(from, tool.indexOf('\n}\n', from));
    expect(from).toBeGreaterThan(-1);
    // The frames it draws are taken as the final's are and thrown away; the film's own frames and turns are not touched.
    expect(body).toContain('await body.page.screenshot({ path: part, ...FRAME.shot });');
    expect(body).toContain('rmSync(scratch, { recursive: true, force: true });');
    expect(body).not.toContain('frameFile(');
    expect(body).not.toContain('saveTurns');
    expect(body).not.toContain('libx264');
    expect(tool).toContain('const refused = stillsWanted || checkWanted ? null : notThisRun(before, buildHash);');
    expect(tool).toContain('const saveProgress = () => { if (!stillsWanted && !checkWanted) writeJson(PROGRESS, progress); };');
    // The machine and the two answers the question of the final needs: hours and disk.
    for (const word of ['webglDrawnBy', 'freeDiskGb', 'hoursEveryFrame', 'hoursEvenFramesFirst', 'diskWantedGb', 'diskIsEnough', 'drawnInSoftware']) expect(body).toContain(word);
  });
});
