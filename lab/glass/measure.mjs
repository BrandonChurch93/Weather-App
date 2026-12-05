// Runs the lab's list of measurements one after another in one browser and writes them down.
// usage: node lab/glass/measure.mjs [only=routes|tiers|frames]
import fs from 'node:fs';
import { open, shoot, FLAGS } from './shoot.mjs';

const only = Object.fromEntries(process.argv.slice(2).map((a) => a.split('='))).only;
const runs = [];
const add = (group, o) => { if (!only || only === group) runs.push({ group, frames: 3, ...o }); };
// The glass routes, at the desktop reference frame (2816 x 1584).
for (const route of ['none', 'light', 'single', 'full', 'three-transmission']) add('routes', { name: `route-${route}-desktop`, size: 'desktop', level: 'high', route, frames: 6 });
// The three reference frames at their own pixel ratio (the level caps lifted) and the film frame.
add('frames', { name: 'frame-ipad', size: 'ipad', pr: '2', capture: '1' });
add('frames', { name: 'frame-iphone', size: 'iphone', pr: '3', capture: '1' });
add('frames', { name: 'frame-desktop', size: 'desktop', pr: '2', capture: '1' });
add('frames', { name: 'frame-3840x2160', size: 'desktop', pr: String(3840 / 1408), capture: '1', frames: 2 });
// The film frame with the glass left out, to say what the glass adds to a capture frame.
add('baseline', { name: 'frame-3840x2160-noglass', size: 'desktop', pr: String(3840 / 1408), capture: '1', route: 'none', frames: 2 });
// Each level of tiers at each size, as a visitor's machine would run it.
for (const size of ['desktop', 'ipad', 'iphone']) for (const level of ['high', 'medium', 'low']) add('tiers', { name: `tier-${size}-${level}`, size, level, still: size === 'desktop' && level === 'high' ? '0' : undefined });

const file = 'lab/glass/measurements.json';
const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { flags: FLAGS, runs: {} };
const ctx = await open();
for (const o of runs) {
  const r = await shoot(ctx, o);
  all.gpu = r.gpu || all.gpu;
  all.runs[o.name] = { group: o.group, size: r.size, level: r.level, route: r.info?.glassRoute, capture: !!o.capture, renderSize: r.info?.renderSize, pixelRatio: r.info?.pixelRatioInForce, vapourSteps: r.info?.vapourSteps,
    firstFrameS: r.firstFrameS, secondsPerFrame: r.secondsPerFrame, times: r.times, triangles: r.info?.triangles, drawCalls: r.info?.drawCalls, stats: r.stats, errs: r.errs, still: r.file };
  fs.writeFileSync(file, JSON.stringify(all, null, 1));
  console.log(o.name, r.info?.renderSize, r.secondsPerFrame, r.stats, (r.errs || []).filter((e) => !/404/.test(e)).join(' | ').slice(0, 300));
}
await ctx.close();
