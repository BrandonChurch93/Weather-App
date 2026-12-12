// The mix is a mode of the film tool (`npm run mix -- FILE`, kit/01-BRIEF.md, Mix): the track joined to a finished
// picture, the picture copied and never encoded again; the music alone, whole, brought to audio.loudnessLufs by one
// gain with the true peak under audio.truePeakDb. Here: what it refuses, the line it stands on, and, where the track
// is on the machine (it is never committed), a small picture mixed twice and read back.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const cut = JSON.parse(readFileSync('cut/CUTLIST.json', 'utf8'));
const tool = readFileSync('tools/film.mjs', 'utf8');
const run = (...words: string[]) => spawnSync(process.execPath, ['tools/film.mjs', ...words], { encoding: 'utf8', timeout: 120000 });
const ffmpeg = (...words: string[]) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...words], { encoding: 'utf8', timeout: 120000, maxBuffer: 1 << 28 });
const gain = Number(/const MUSIC_GAIN_DB = (-?[\d.]+);/.exec(tool)?.[1]);
const sha = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const seconds = cut.frames / cut.fps;
const here = existsSync(cut.music.file) && spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' }).status === 0;

describe('film-mix', () => {
  it('`npm run mix` is the film tool in its mix mode, and --help names it', () => {
    expect(JSON.parse(readFileSync('package.json', 'utf8')).scripts.mix).toBe('node tools/film.mjs --mix');
    const help = run('--help');
    expect(help.status).toBe(0);
    expect(help.stdout).toContain('--mix FILE');
    expect(help.stdout).toContain('audio.loudnessLufs');
  });

  it('refuses a picture that is not there and a mode it is not given a file for, and starts nothing', () => {
    const gone = run('--mix', 'out/work/check/no-such-picture.mp4');
    expect(gone.status).toBe(2);
    expect(gone.stderr).toContain('is not there');
    const bare = run('--mix');
    expect(bare.status).toBe(2);
    expect(bare.stderr).toContain('--mix needs a value after it');
  });

  it('the line of the mix is the config\'s: one gain, the ceiling audio.truePeakDb, no limiter, the picture copied', () => {
    expect(Number(/const MUSIC_PEAK_CEILING_DB = (-?[\d.]+);/.exec(tool)?.[1])).toBe(config.audio.truePeakDb);
    expect(tool).toContain('const target = config.audio.loudnessLufs;');
    expect(tool).toContain("'-c:v', 'copy', '-c:a', 'aac', '-b:a', MUSIC_AAC,");
    expect(tool).toContain("'-ar', String(config.audio.sampleRate)");
    expect(tool).not.toMatch(/alimiter|acompressor|loudnorm|dynaudnorm/);
    // The loudness of every file with the music on it is read back with its peak, in the recording as in the mix.
    expect(tool).toContain('if (peak.loudnessLufs === null || Math.abs(peak.loudnessLufs - target) > MUSIC_LUFS_WITHIN) throw new Error(');
  });

  it('the gain brings the track itself to audio.loudnessLufs', () => {
    if (!here) return;
    const read = ffmpeg('-i', cut.music.file, '-af', `atrim=0:${seconds},asetpts=PTS-STARTPTS,ebur128`, '-f', 'null', '-');
    const loudness = Number([...read.stderr.matchAll(/^\s+I:\s+(-?[\d.]+) LUFS/gm)].pop()?.[1]);
    expect(Math.abs(loudness + gain - config.audio.loudnessLufs)).toBeLessThanOrEqual(0.1);
  }, 120000);

  it('a small picture is mixed: its stream the same, the sound on the line, the same bytes twice; a wrong length is refused', () => {
    if (!here) return;
    const folder = 'out/work/check/mix';
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    const picture = (name: string, length: number) => {
      const file = `${folder}/${name}.mp4`;
      expect(ffmpeg('-v', 'error', '-y', '-f', 'lavfi', '-i', `testsrc2=size=64x36:rate=5:duration=${length}`, '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', file).status).toBe(0);
      return file;
    };
    const stream = (file: string) => ffmpeg('-v', 'error', '-i', file, '-map', '0:v:0', '-c', 'copy', '-f', 'md5', '-').stdout.trim();

    // The body: the music from the first frame.
    const body = picture('body', seconds);
    const first = run('--mix', body);
    expect(first.stdout).not.toContain('RED');
    expect(first.status).toBe(0);
    const made = `${folder}/body - Mixed.mp4`;
    expect(first.stdout).toContain('copied, the same stream');
    expect(first.stdout).toContain('no gap of the mix');
    expect(stream(made)).toBe(stream(body));
    const record = JSON.parse(readFileSync(`${folder}/body - Mixed.json`, 'utf8'));
    expect(record.red).toEqual([]);
    expect(record.music.gainDb).toBe(gain);
    expect(record.music.sampleRate).toBe(config.audio.sampleRate);
    expect(Math.abs(record.music.peak.loudnessLufs - config.audio.loudnessLufs)).toBeLessThanOrEqual(0.5);
    expect(record.music.peak.truePeakDb).toBeLessThanOrEqual(config.audio.truePeakDb);
    expect(record.music.peak.samplePeakDb).toBeLessThanOrEqual(config.audio.truePeakDb);
    expect(record.picture.md5).toBe(record.file.pictureMd5);
    // The same picture and the same track make the same file, byte for byte.
    const once = sha(made);
    expect(run('--mix', body).status).toBe(0);
    expect(sha(made)).toBe(once);

    // The With Prompt cut: the music starts after the prompt, and the head of the file is silent.
    const prompt = picture('with prompt', seconds + 2);
    const out = `${folder}/named by out.mp4`;
    const second = run('--mix', prompt, '--music-at', '2', '--out', out);
    expect(second.stdout).not.toContain('RED');
    expect(second.status).toBe(0);
    expect(stream(out)).toBe(stream(prompt));
    const head = ffmpeg('-t', '1.9', '-i', out, '-map', '0:a:0', '-af', 'volumedetect', '-f', 'null', '-');
    expect(Number(/max_volume: (-?[\d.]+) dB/.exec(head.stderr)?.[1])).toBeLessThan(-80);
    expect(JSON.parse(readFileSync(`${folder}/named by out.json`, 'utf8')).music.startsAtSeconds).toBe(2);

    // A picture that does not end with the track is refused, and nothing is made.
    const wrong = run('--mix', prompt);
    expect(wrong.status).toBe(2);
    expect(wrong.stderr).toContain('Give --music-at');
    expect(existsSync(`${folder}/with prompt - Mixed.mp4`)).toBe(false);
    // The picture is never written over.
    expect(run('--mix', body, '--out', body).status).toBe(2);
  }, 240000);

  it('the Without Prompt cut is trimmed from the With Prompt picture by copy and proven frame for frame; no key frame there is red', () => {
    expect(tool).toContain("'-force_key_frames', `expr:eq(n,${promptFrames})`, '-forced-idr', '1',");
    const bare = run('--without-prompt', 'out/work/check/no-such-picture.mp4', '--music-at', '2');
    expect(bare.status).toBe(2);
    if (!here) return;
    const folder = 'out/work/check/trim';
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    const picture = (name: string, key: string[]) => {
      const file = `${folder}/${name}.mp4`;
      expect(ffmpeg('-v', 'error', '-y', '-f', 'lavfi', '-i', `testsrc2=size=64x36:rate=5:duration=${seconds + 2}`, '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', ...key, file).status).toBe(0);
      return file;
    };
    // The prompt is 2 s, 10 frames; the body starts on frame 10.
    const keyed = picture('with prompt keyed', ['-force_key_frames', 'expr:eq(n,10)', '-forced-idr', '1']);
    const made = run('--without-prompt', keyed, '--music-at', '2');
    expect(made.stdout).not.toContain('RED');
    expect(made.status).toBe(0);
    expect(made.stdout).toContain(`${cut.frames / cut.fps * 5} frames copied from frame 10`);
    expect(made.stdout).toContain(`0 of ${cut.frames / cut.fps * 5} differ`);
    const record = JSON.parse(readFileSync(`${folder}/with prompt keyed - Without Prompt.json`, 'utf8'));
    expect(record.proof.differing).toBe(0);
    expect(record.proof.trimmedFrames).toBe(record.proof.bodyFrames);
    expect(record.music.startsAtSeconds).toBe(0);
    expect(record.red).toEqual([]);
    expect(existsSync(`${folder}/with prompt keyed - Without Prompt - silent picture.mp4`)).toBe(false);
    // The trim's frames, decoded, are the With Prompt picture's own from frame 10 on (read here a second way).
    const frames = (file: string) => ffmpeg('-v', 'error', '-i', file, '-map', '0:v:0', '-f', 'framemd5', '-').stdout.split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split(',').pop()?.trim());
    expect(frames(`${folder}/with prompt keyed - Without Prompt.mp4`)).toEqual(frames(keyed).slice(10));
    // No key frame on the body's first frame: red, and no file is made.
    const plain = picture('with prompt plain', []);
    const red = run('--without-prompt', plain, '--music-at', '2');
    expect(red.status).toBe(1);
    expect(red.stdout).toContain('RED: the With Prompt picture has no key frame on the body\'s first frame (frame 10, 2 s');
    expect(existsSync(`${folder}/with prompt plain - Without Prompt.mp4`)).toBe(false);
    // The seconds given must be a frame, and the body must be the film's length.
    expect(run('--without-prompt', keyed, '--music-at', '2.05').status).toBe(2);
    expect(run('--without-prompt', keyed, '--music-at', '4').status).toBe(2);
    expect(run('--without-prompt', keyed).status).toBe(2);
  }, 240000);
});
