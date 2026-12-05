// Draws a list of frames of the built app in capture, each to a PNG with its
// record beside it (npm run unit, npm run seq). A frame whose record still
// matches is left; the run stops cleanly at its limit so it can be run again.
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { formatFor, openCapture, withApp, LAUNCH_FLAGS } from './browser.mjs';
import { ROOT, sha256 } from './facts.mjs';
import { recordOf, writeJson } from './record.mjs';
import { distHash, reusable, reuseKey } from './judged.mjs';

/** Exit code of a run that stopped at its limit with frames still owed. */
export const MORE_TO_DO = 75;

/**
 * jobs: [{ what, draw: { size, scale, route, query, before }, frame, png, record, ownPage, extra }].
 * `ownPage` frames get a fresh page each (a still); the others share one page a run, in order (a run of frames).
 * Returns { asked, kept, drawn, owed, stopped, seconds }.
 */
export async function drawFrames(config, jobs, { minutes, fresh = false, say = console.log }) {
  for (const job of jobs) job.key = reuseKey(job.draw, job.frame);
  const owed = jobs.filter((job) => fresh || !reusable(job.png, job.record, job.key));
  const began = process.hrtime.bigint();
  const since = () => Number(process.hrtime.bigint() - began) / 1e9;
  say(`  built app ${distHash().slice(0, 12)}; ${jobs.length} frames asked, ${jobs.length - owed.length} kept, ${owed.length} to draw; limit ${minutes} min`);
  let drawn = 0;
  let stopped = false;
  if (owed.length > 0) {
    await withApp(async ({ browser, origin, executablePath, version }) => {
      const open = async (draw) => {
        const app = await openCapture(browser, origin, { ...formatFor(config, draw.size), scale: draw.scale }, draw.query, draw.route);
        for (const step of draw.before ?? []) await app.page.evaluate(({ call, args }) => window.drawn[call](...args), step);
        return app;
      };
      const write = async (app, job) => {
        const started = process.hrtime.bigint();
        await app.page.evaluate((n) => window.drawn.frame(n), job.frame);
        const info = await app.page.evaluate(() => window.drawn.info());
        const pixelSha256 = await app.page.evaluate(() => window.drawn.pixelHash());
        await app.page.screenshot({ path: job.png, type: 'png' });
        if (app.errors.length > 0) throw new Error(`The page threw at ${job.what}: ${app.errors.join('; ')}`);
        if (app.outside.length > 0) throw new Error(`An outside call at ${job.what}: ${app.outside.join(', ')}`);
        const seconds = Number(process.hrtime.bigint() - started) / 1e9;
        // The record holds nothing that differs between two runs of the same input: the seconds go to the log.
        writeJson(job.record, recordOf(info, {
          what: job.what, file: relative(ROOT, job.png), fileSha256: sha256(readFileSync(job.png)), pixelSha256, reuseKey: job.key, distHash: distHash(),
          asked: { size: job.draw.size, scale: job.draw.scale, route: job.draw.route, query: job.draw.query, before: job.draw.before ?? [], frame: job.frame },
          // The events running in the frame and those its drawers were handed: the proof that a cued event (a `before` step) played.
          events: info.events ?? [], eventsDrawn: info.eventsDrawn ?? [],
          ...job.extra, browser: { executablePath, version, flags: LAUNCH_FLAGS }, outsideCalls: app.outside.length, pageErrors: app.errors.length,
        }));
        drawn += 1;
        say(`  ${job.what}: ${info.format.pixelWidth}x${info.format.pixelHeight} ${info.tier}, frame ${job.frame}, ${seconds.toFixed(1)} s, pixels ${pixelSha256.slice(0, 12)}, stand-ins ${info.standIns}`);
      };
      let shared = null;
      let sharedOf = null;
      try {
        for (const job of owed) {
          if (since() > minutes * 60) {
            stopped = true;
            break;
          }
          if (job.ownPage) {
            const app = await open(job.draw);
            try {
              await write(app, job);
            } finally {
              await app.close();
            }
          } else {
            if (shared && sharedOf !== job.draw) {
              await shared.close();
              shared = null;
            }
            if (!shared) {
              shared = await open(job.draw);
              sharedOf = job.draw;
            }
            await write(shared, job);
          }
        }
      } finally {
        if (shared) await shared.close();
      }
    });
  }
  const left = jobs.filter((job) => !reusable(job.png, job.record, job.key));
  return { asked: jobs.length, kept: jobs.length - owed.length, drawn, owed: left, stopped, seconds: since() };
}
