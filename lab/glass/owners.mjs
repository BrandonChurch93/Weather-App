// node lab/glass/owners.mjs [sizes=iphone,ipad,desktop] [q=kind=rainbow] [level=low|medium|high] [route=map] [wait=9000]
// Triangles and draw calls of one frame BY OWNER, on the live page of the built app, beside the layout's table
// (config/showcase.json, tiers.budgets). Each drawer's part is one row (the stand-ins are one row together); the row
// `the frame's own passes` is what the pipeline draws itself (copies, the glow, the post pass, the sky's picture for
// the light). Read from the pipeline's own readout, `info().byPart`. With no `level` the page opens on its own.
// Run `npm run build` first.
import { formatFor, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; }));
const config = readJson('config/showcase.json');
await withApp(async ({ browser, origin }) => {
  for (const size of (args.sizes ?? 'iphone').split(',')) {
    const format = formatFor(config, size);
    const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale });
    const page = await context.newPage(); const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    const query = ['mode=autopilot', args.q ?? '', args.level ? `level=${args.level}` : ''].filter(Boolean).join('&');
    await page.goto(`${origin}/?${query}${args.route ? `#/${args.route}` : ''}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 180000 });
    await page.evaluate(() => window.drawn.ready);
    await page.waitForTimeout(Number(args.wait ?? 9000));
    const read = await page.evaluate(() => {
      const find = (o, d) => { if (!o || typeof o !== 'object' || d > 6) return undefined; if ('byPart' in o) return o; for (const k of Object.keys(o)) { const f = find(o[k], d + 1); if (f) return f; } return undefined; };
      const p = find(window.drawn.info(), 0);
      return p ? { byPart: p.byPart, triangles: p.triangles, calls: p.drawCalls, level: p.level, layout: p.layout, renderSize: p.renderSize } : null;
    });
    if (!read) { console.log(size, 'no readout: the built app has no `byPart` (build this tree first)', errors.slice(0, 2).join('; ')); await context.close(); continue; }
    const rows = Object.entries(read.byPart).map(([name, row]) => [name, row.triangles, row.calls]).filter((row) => row[2] > 0); // a part that drew nothing in the frame has no row
    const sum = rows.reduce((a, row) => [a[0] + row[1], a[1] + row[2]], [0, 0]);
    rows.push(["the frame's own passes", read.triangles - sum[0], read.calls - sum[1]]);
    rows.sort((a, b) => b[1] - a[1] || b[2] - a[2]);
    const table = config.tiers.budgets[read.layout]?.[read.level];
    console.log(`${size} ${args.q ?? ''} level ${read.level}${args.level ? '' : ' (the page\'s own)'}, drawn ${read.renderSize.join('x')}`);
    for (const [name, triangles, calls] of rows) console.log(`  ${String(name).padEnd(28)} ${String(triangles).padStart(8)} tri ${(100 * triangles / read.triangles).toFixed(1).padStart(5)}%  ${String(calls).padStart(4)} calls ${(100 * calls / read.calls).toFixed(1).padStart(5)}%`);
    console.log(`  ${'ALL'.padEnd(28)} ${String(read.triangles).padStart(8)} tri         ${String(read.calls).padStart(4)} calls`);
    if (table) console.log(`  ${'THE TABLE'.padEnd(28)} ${String(table.maxTriangles).padStart(8)} tri         ${String(table.maxDrawCalls).padStart(4)} calls   over by ${Math.max(0, read.triangles - table.maxTriangles)} tri, ${Math.max(0, read.calls - table.maxDrawCalls)} calls`);
    if (errors.length) console.log(size, 'errors', errors.slice(0, 3));
    await context.close();
  }
});
