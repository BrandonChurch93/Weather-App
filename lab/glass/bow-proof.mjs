// node lab/glass/bow-proof.mjs out=<folder> [cases=cue0,none,cue2,wait] [frames=480,481] [size=desktop] [diag=<view>] [ui=0]
// The bow's run on Desktop Now in capture, drawn from the built app (dist/): for each case the film's cues are set
// (`cue0`: bow.shoot at bar 0, as the stage's; `none`: no cues; `cue2`: bow.shoot at bar 2; `wait`: bow.shoot at bar
// 99, so the bow waits dark on every frame drawn: the same frames without the bow), the named frames are
// drawn and saved as PNG with the frame's events beside them. Compare two folders with lab/glass/bow-compare.py.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const out = args.out ?? 'out/work/bow-proof';
const CASES = {
  cue0: { cues: [{ name: 'bow.shoot', atBars: 0, lengthBeats: null, on: 'rainbow' }], frames: [0, 30, 60, 119, 120, 240] },
  none: { cues: null, frames: [0, 240] },
  cue2: { cues: [{ name: 'bow.shoot', atBars: 2, lengthBeats: null, on: 'rainbow' }], frames: [0, 479, 480, 510, 540, 600] },
  wait: { cues: [{ name: 'bow.shoot', atBars: 99, lengthBeats: null, on: 'rainbow' }], frames: [479, 480, 510, 540, 600] },
};
const wanted = (args.cases ?? 'cue0,none,cue2').split(',');
const frames = args.frames ? args.frames.split(',').map(Number) : null;
const query = [args.diag ? `diag=${args.diag}` : '', args.ui ? `ui=${args.ui}` : ''].filter(Boolean).join('&');
mkdirSync(out, { recursive: true });
const config = readJson('config/showcase.json');
const record = {};
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, args.size ?? 'desktop'), query);
  for (const name of wanted) {
    const one = CASES[name];
    await app.page.evaluate((cues) => window.drawn.setCues(cues), one.cues);
    for (const frame of frames ?? one.frames) {
      await app.page.evaluate((n) => window.drawn.frame(n), frame);
      const read = await app.page.evaluate(async () => ({ hash: await window.drawn.pixelHash(), events: window.drawn.info().eventsDrawn, bars: window.drawn.info().motionBars, bow: window.drawn.info().world?.pipeline?.bow, renderSize: window.drawn.info().world?.pipeline?.renderSize }));
      await app.page.screenshot({ path: join(out, `${name}-${String(frame).padStart(3, '0')}.png`), type: 'png' });
      record[`${name}-${frame}`] = read;
      console.log(name, frame, read.hash.slice(0, 16), JSON.stringify((read.events ?? []).filter((e) => e.name === 'bow.shoot').map((e) => ({ share: e.share, waiting: e.waiting, by: e.by }))));
    }
  }
  await app.page.close();
});
writeFileSync(join(out, 'record.json'), JSON.stringify(record, null, 1));
