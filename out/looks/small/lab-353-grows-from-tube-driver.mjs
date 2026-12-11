// Lab tool, row 353's cell "the hour grows from the tube" (the lead's ruling of Dec 11, 2026): the ring's ENTRANCE as the stage's road draws it
// (viewport 1408 x 852, size=ipad, kind=rain, the change of size Desktop to iPad, 30 film frames to the beat, the move started at bar 33), with way B on
// by the lab's knob (__labRoad 'B') in BOTH panes; each frame drawn twice on the one page: base (the lab base, __labGrow unset) then cell (__labGrow true).
// node /tmp/s110/grow353.mjs <name> <frames...>   env SCALE (1), CROP=x,y,w,h in CSS px, BUDGET seconds (120), OUT. Frames already there are skipped. cwd the lab worktree.
import { join } from 'node:path';
import { existsSync, mkdirSync, appendFileSync } from 'node:fs';
const ROOT = process.cwd();
const { openCapture, withApp } = await import(join(ROOT, 'tools/lib/browser.mjs'));
const [name, ...frames] = process.argv.slice(2);
const out = process.env.OUT ?? '/tmp/s110/g353'; mkdirSync(out, { recursive: true });
const crop = (process.env.CROP ?? '330,100,540,540').split(',').map(Number), budget = Number(process.env.BUDGET ?? 120) * 1000, began = Date.now(), AT = 33;
// A frame named b<N> is drawn as the base alone (frames in which no hour's mist is growing, where the cell's matrix is the base's own).
const alone = new Set(frames.filter((f) => f.startsWith('b')).map((f) => Number(f.slice(1)))), panesOf = (f) => (alone.has(f) ? ['base'] : ['base', 'cell']);
const todo = frames.map((f) => Number(f.replace('b', ''))).filter((f) => !existsSync(join(out, `${name}-${panesOf(f).at(-1)}-f${f}.png`)));
if (!todo.length) { console.log('all there'); process.exit(0); }
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, { name: 'walk', query: 'size=ipad', viewport: { width: 1408, height: 852 }, scale: Number(process.env.SCALE ?? 1) }, 'kind=rain', 'now');
  for (const f of todo) {
    if (Date.now() - began > budget) { console.log(`budget: stopped before frame ${f}`); break; }
    const row = { frame: f };
    for (const pane of panesOf(f)) {
      const started = Date.now();
      const read = await app.page.evaluate(async ({ bars, at, grow }) => {
        globalThis.__labRoad = 'B'; if (grow) globalThis.__labGrow = true; else delete globalThis.__labGrow;
        window.drawn.setCues?.([]);
        await window.drawn.setMove({ from: '/now?kind=rain&size=desktop', to: '/now?kind=rain&size=ipad', startedAtBars: at }, null, bars);
        const hours = (window.drawn.readout('objects', bars) ?? []).filter((o) => typeof o.values?.hour === 'number').map((o) => [o.values.hour, o.arrival ? +o.arrival.glass.toFixed(3) : null, o.arrival ? +o.arrival.vapour.toFixed(3) : null, o.arrival ? +o.arrival.opacity.toFixed(3) : null]);
        return { hash: await window.drawn.pixelHash(), share: window.drawn.info().move?.share, calls: window.drawn.info().world?.pipeline?.drawCalls, hours };
      }, { bars: AT + f / 120, at: AT, grow: pane === 'cell' });
      await app.page.screenshot({ path: join(out, `${name}-${pane}-f${f}.png`), type: 'png', clip: { x: crop[0], y: crop[1], width: crop[2], height: crop[3] } });
      row[pane] = String(read.hash).slice(0, 10); row.share = read.share; row.hours = read.hours; row[pane + 'Calls'] = read.calls;
      console.log(`${name} frame ${f} ${pane} share ${read.share} pixels ${String(read.hash).slice(0, 10)} calls ${read.calls} errors ${app.errors.length} in ${((Date.now() - started) / 1000).toFixed(1)} s`);
    }
    appendFileSync(join(out, `${name}.jsonl`), JSON.stringify(row) + '\n');
  }
  if (app.errors.length) console.log('ERRORS', app.errors.slice(0, 3).join(' | ').slice(0, 600));
});
