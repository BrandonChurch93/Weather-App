// node tests/motion-opening.mjs
// The opening on the built app in capture (MOTION 9.3; SCREENS R47 and `first-open`), and the
// camera answering the pointer (12.10): what stands at each beat, as pixels and as info().opening.
// Saves five instants of the opening side by side under out/looks/motion/.
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { steps } from './motion-steps.mjs';

const config = readJson('config/showcase.json');
const format = formatFor(config, 'desktop');
const folder = 'out/looks/motion';
const work = 'out/work/motion';
mkdirSync(folder, { recursive: true });
mkdirSync(work, { recursive: true });
/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 25;
const { failures, check } = steps(LIMIT_MINUTES);
/** The bar the frame is drawn on: the opening's beat is in the address, the weather's time here. */
const BARS = 5;
const BLUE = [0x0b, 0x1f, 0x4a];

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format);
  const draw = (address, bars = BARS) => app.page.evaluate(async ([a, t, blue]) => {
    const began = performance.now();
    await window.drawn.setAddress(a, null, t);
    const ms = performance.now() - began;
    const gl = document.querySelector('canvas').getContext('webgl2');
    const out = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, out);
    let offBlue = 0;
    let worst = 0;
    for (let i = 0; i < out.length; i += 4) {
      const d = Math.max(Math.abs(out[i] - blue[0]), Math.abs(out[i + 1] - blue[1]), Math.abs(out[i + 2] - blue[2]));
      if (d > 0) offBlue += 1;
      worst = Math.max(worst, d);
    }
    const info = window.drawn.info();
    return { hash: await window.drawn.pixelHash(), offBlue, worst, pixels: out.length / 4, ms, opening: info.opening, events: info.events, objects: (info.world.objects ?? info.world.last?.objects ?? null), world: Object.keys(info.world) };
  }, [address, bars, BLUE]);
  const at = (beats, more = '') => draw(`/now?kind=rainbow&opening=${beats}${more}`);

  const shots = [];
  const shot = async (name) => { const file = join(work, `opening-${name}.png`); await app.page.screenshot({ path: file }); shots.push(file); };

  const first = await at(0);
  await shot('0');
  check(first.offBlue === 0, `beat 1, the first frame: every one of ${first.pixels} pixels is the icon's blue (#0b1f4a); off it: ${first.offBlue}, worst ${first.worst}`);
  check(first.opening && first.opening.blue === 1 && first.opening.numbers === true && first.opening.state === 'opening', `info().opening at the first frame: blue 1, numbers in type, state opening (${JSON.stringify(first.opening && { blue: first.opening.blue, numbers: first.opening.numbers, state: first.opening.state })})`);
  const stillBlue = await at(0.9);
  check(stillBlue.hash === first.hash, 'the whole of beat 1 is the blue: beat 0.9 is the same picture');

  const opens = await at(2.5);
  await shot('2.5');
  check(opens.opening.blue > 0 && opens.opening.blue < 1 && opens.offBlue > 0, `beats 2 to 4 the blue opens into the sky: at 2.5 beats blue ${opens.opening.blue.toFixed(3)}, sculpture ${opens.opening.sculpture}`);
  const opensAgain = await at(2.5);
  check(opensAgain.hash === opens.hash, 'an instant of the opening drawn again, after others, gives the same pixels');

  const clear = await at(4);
  await shot('4');
  check(clear.opening.blue === 0 && clear.opening.sculpture === 1 && clear.opening.weather === true, `as beat 4 ends the blue is gone, the sculpture whole and the weather starts (${JSON.stringify({ blue: clear.opening.blue, sculpture: clear.opening.sculpture, weather: clear.opening.weather })})`);
  const beforeWeather = await at(3.9);
  check(beforeWeather.opening.weather === false, 'no weather before beat 5');

  const none = await at(5);
  check(!none.events.some((one) => one.name === 'bow.shoot'), 'no bow before beat 7');
  check(none.events.every((one) => one.by === 'move'), `nothing of the schedule fires inside the opening (${none.events.map((one) => one.name).join(' ') || 'none'})`);
  const bow = await at(6.5);
  await shot('6.5');
  const shoot = bow.events.find((one) => one.name === 'bow.shoot');
  check(shoot && shoot.by === 'move' && Math.abs(shoot.startBars - (BARS - 0.5 / 4)) < 1e-9, `the bow launches on beat 7: at 6.5 beats bow.shoot runs, by the move, started ${shoot ? ((BARS - shoot.startBars) * 4).toFixed(3) : 'never'} beats ago, share ${shoot ? shoot.share.toFixed(3) : 'none'}`);
  check(JSON.stringify(Object.values(bow.opening.parts).map((share) => share > 0)) === '[true,true,true,true,true]' && bow.opening.parts.condition > bow.opening.parts['tab-pill'], `the interface is arriving in order at 6.5 beats: ${JSON.stringify(bow.opening.parts)}`);

  const last = await at(7.99);
  const ended = await at(8);
  await shot('8');
  const alone = await draw('/now?kind=rainbow');
  check(ended.opening === null, 'at 8 beats info().opening is null: the screen has arrived');
  check(ended.hash === alone.hash, 'at 8 beats the picture is the address drawn alone, pixel for pixel');
  check(last.opening !== null, 'at 7.99 beats the opening still runs');

  // first-open: no data.
  const bare = await at(6, '&state=first-open');
  const withData = await at(6);
  check(bare.opening && bare.opening.state === 'first-open' && bare.opening.numbers === false && bare.opening.words === true && bare.opening.sculpture === 0, `state=first-open at 6 beats: no numbers, the words after 4 beats, the cloud not turned (${JSON.stringify(bare.opening && { state: bare.opening.state, numbers: bare.opening.numbers, words: bare.opening.words, sculpture: bare.opening.sculpture })})`);
  const bareEarly = await at(3, '&state=first-open');
  check(bareEarly.opening.words === false, 'state=first-open at 3 beats: nothing said yet');
  check(bare.hash !== withData.hash, 'the picture with no data is not the picture with data (no sculpture, nothing falling)');
  const bareLong = await at(400, '&state=first-open');
  check(bareLong.opening && bareLong.opening.state === 'first-open', 'first-open holds for as long as there is no data (400 beats)');
  check(bareLong.events.length === 0 || bareLong.events.every((one) => one.name !== 'bow.shoot'), 'no bow while there is no data');

  // Reduced motion: one fade of 1 beat from the blue.
  const reduced = await at(0.5, '&reduced=1');
  console.log(`reduced at 0.5 beat: ${JSON.stringify(reduced.opening && { blue: reduced.opening.blue, length: reduced.opening.lengthBeats })}`);

  // The pointer.
  const answer = await app.page.evaluate(async ([t, width, height]) => {
    const camera = () => window.drawn.info().world.camera ?? null;
    await window.drawn.setAddress('/now?kind=rainbow', null, t);
    const rest = { hash: await window.drawn.pixelHash(), camera: camera() };
    window.drawn.view.point(width, 0);
    await window.drawn.setAddress('/now?kind=rainbow', null, t);
    const onMove = await window.drawn.pixelHash();
    await window.drawn.setAddress('/now?kind=rainbow', null, t + 0.25);
    const half = { hash: await window.drawn.pixelHash(), camera: camera() };
    await window.drawn.setAddress('/now?kind=rainbow', null, t + 0.5);
    const there = { hash: await window.drawn.pixelHash(), camera: camera() };
    await window.drawn.setAddress('/now?kind=rainbow', null, t + 2);
    const later = { hash: await window.drawn.pixelHash(), camera: camera() };
    window.drawn.view.pointAway();
    await window.drawn.setAddress('/now?kind=rainbow', null, t + 2.5);
    const back = await window.drawn.pixelHash();
    await window.drawn.setAddress('/now?kind=rainbow', null, t + 2.5);
    return { rest, onMove, half, there, later, back, keys: Object.keys(window.drawn.info().world) };
  }, [BARS, format.viewport.width, format.viewport.height]);
  const plainLater = await draw('/now?kind=rainbow', BARS + 2.5);
  check(answer.onMove === answer.rest.hash, 'the frame the pointer moves on is the frame at rest: the answer starts from where it stood');
  check(answer.half.hash !== answer.rest.hash && answer.there.hash !== answer.half.hash, 'the camera answers the pointer: the picture changes over the 2 beats');
  check(answer.back === plainLater.hash, 'the pointer gone for 2 beats: the picture is the one with no pointer, pixel for pixel');
  const timed = [];
  for (const beats of [1.5, 2, 2.5, 3, 3.5]) timed.push((await at(beats)).ms);
  const plain = [];
  for (const beats of [4.5, 5, 5.5, 6, 7]) plain.push((await at(beats)).ms);
  const mean = (list) => list.reduce((sum, one) => sum + one, 0) / list.length;
  console.log(`a frame of the opening under the blue (the picture read back and mixed), mean of 5: ${mean(timed).toFixed(1)} ms (first of this run: first frame ${first.ms.toFixed(1)} ms, 2.5 beats ${opens.ms.toFixed(1)} ms); with no blue, mean of 5: ${mean(plain).toFixed(1)} ms`);

  check(app.errors.length === 0, `the page threw nothing (${app.errors.join('; ')})`);
  check(app.outside.length === 0, 'nothing was called outside the page');
  await app.close();
  const look = join(folder, 'Weather App - Opening first launch - five instants - desktop 1200.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...shots.flatMap((file) => ['-i', file]), '-filter_complex', `hstack=inputs=${shots.length},scale=2000:-2:flags=lanczos`, '-q:v', '3', look]);
  console.log(`${look}: ${Math.round(statSync(look).size / 1000)} kB`);
});
if (failures.length > 0) { console.error(`${failures.length} failed`); process.exit(1); }
