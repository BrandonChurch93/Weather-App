// npm run still -- --size desktop|ipad|iphone|3840x2160|WxH [--frame 0] [--out name] [--edge 1200] [--route places]
// Draws one frame of the built app in capture and saves a PNG under out/work/
// with a record beside it. `--edge` also saves a copy that many px on its longest edge.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp, STILL_FLAGS } from './lib/browser.mjs';
import { readJson } from './lib/facts.mjs';
import { WORK, arg, recordOf, writeJson } from './lib/record.mjs';

const config = readJson('config/showcase.json');
const size = arg('size', 'desktop');
const frame = Number(arg('frame', '0'));
const edge = arg('edge');
const diag = arg('diag');
const route = arg('route');
const format = formatFor(config, size);
const name = arg('out', `still-${size}${route ? `-${route.replace(/[^a-z0-9]+/gi, '-')}` : ''}-f${String(frame).padStart(5, '0')}${diag ? `-${diag}` : ''}`);
const folder = join(WORK, 'stills');
mkdirSync(folder, { recursive: true });

await withApp(async ({ browser, origin, executablePath, version }) => {
  const app = await openCapture(browser, origin, format, diag ? `diag=${diag}` : '', route ?? '');
  const started = process.hrtime.bigint();
  await app.page.evaluate((n) => window.drawn.frame(n), frame);
  const seconds = Number(process.hrtime.bigint() - started) / 1e9;
  const info = await app.page.evaluate(() => window.drawn.info());
  const pixelSha256 = await app.page.evaluate(() => window.drawn.pixelHash());
  const png = join(folder, `${name}.png`);
  await app.page.screenshot({ path: png, type: 'png' });
  let small = null;
  if (edge) {
    small = join(folder, `${name}-${edge}.png`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', `scale='if(gt(iw,ih),${edge},-2)':'if(gt(iw,ih),-2,${edge})':flags=lanczos`, small]);
  }
  writeJson(join(folder, `${name}.json`), recordOf(info, {
    file: png, small, pixelSha256, secondsToDraw: seconds, browser: { executablePath, version, flags: STILL_FLAGS },
    outsideCalls: app.outside, pageErrors: app.errors,
  }));
  await app.close();
  if (app.errors.length > 0) throw new Error(`The page threw: ${app.errors.join('; ')}`);
  console.log(`${png}\n${info.format.pixelWidth}x${info.format.pixelHeight} ${info.tier} frame ${frame} in ${seconds.toFixed(2)} s, pixels ${pixelSha256.slice(0, 16)}, stand-ins ${info.standIns}`);
}, STILL_FLAGS);
