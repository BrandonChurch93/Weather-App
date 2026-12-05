// node lab/glass/layer-move.mjs [view=layer-weather]
// A layer drawn alone, through a move between two kinds (rainbow to thunderstorm, Desktop, capture): lit pixels of
// the drawn frame (the renderer's own pixels, no page type over them) at the start, the middle and the end.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const view = args.view ?? 'layer-weather';
const config = readJson('config/showcase.json');
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, 'desktop'), `diag=${view}`);
  const move = { from: '/now?kind=rainbow&size=desktop', to: '/now?kind=thunderstorm&size=desktop', startedAtBars: 3 };
  for (const bars of [2.9, 3, 3.25, 3.5, 3.75, 4, 4.25]) {
    const read = await app.page.evaluate(async ([m, t]) => {
      await window.drawn.setMove(m, null, t);
      const canvas = document.querySelector('canvas');
      const gl = canvas.getContext('webgl2');
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let lit = 0, most = 0;
      for (let i = 0; i < px.length; i += 4) { const v = Math.max(px[i], px[i + 1], px[i + 2]); if (v > 0) lit += 1; if (v > most) most = v; }
      const info = window.drawn.info();
      return { lit, most, of: w * h, hash: (await window.drawn.pixelHash()).slice(0, 12), air: info.world?.last?.air ?? null };
    }, [move, bars]);
    console.log(view, 'bars', bars, JSON.stringify(read));
  }
  await app.close();
});
