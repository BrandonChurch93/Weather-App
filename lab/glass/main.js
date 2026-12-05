// The lab's small harness page: mounts the test world through its one interface and lets the
// runner draw a frame, time it and take a still. Timing lives here, never in the world.
import * as THREE from 'three';
import { createTestWorld } from '../../src/world/test/index.js';

const q = new URLSearchParams(location.search);
const config = await (await fetch('/config/showcase.json')).json();
const layout = q.get('size') || 'desktop';
const s = config.sizes[layout];
const width = s.width, height = s.height;
const pixelRatio = q.get('pr') ? Number(q.get('pr')) : s.pixelRatio;
const canvas = document.getElementById('c');
canvas.width = Math.round(width * pixelRatio); canvas.height = Math.round(height * pixelRatio);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(canvas.width, canvas.height, false);
const gl = renderer.getContext();
const dbg = gl.getExtension('WEBGL_debug_renderer_info');
const world = createTestWorld({ renderer, config, seed: config.seed, width, height, pixelRatio, layout, level: q.get('level') || 'high', glassRoute: q.get('route') || undefined, capture: q.get('capture') === '1' });
const worldMin = Date.parse(config.kinds.rainbow.testTime) / 60000;
const px = new Uint8Array(4);
window.__lab = {
  gpu: { renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : '', version: gl.getParameter(gl.VERSION), extensions: gl.getSupportedExtensions(), three: THREE.REVISION },
  draw(bars) {
    const t0 = performance.now();
    world.render(bars, worldMin);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // forces the frame to finish
    return (performance.now() - t0) / 1000;
  },
  info: () => world.info(),
  still(maxEdge) {
    const k = Math.min(1, maxEdge / Math.max(canvas.width, canvas.height));
    const c = document.createElement('canvas'); c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(canvas, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  },
  stats() { // middle brightness and not-a-number check (magenta) on a small copy
    const c = document.createElement('canvas'); c.width = 320; c.height = Math.round(320 * canvas.height / canvas.width);
    const g = c.getContext('2d'); g.drawImage(canvas, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data; const l = []; let mag = 0;
    for (let i = 0; i < d.length; i += 4) { l.push(Math.round(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2])); if (d[i] > 250 && d[i + 1] < 5 && d[i + 2] > 250) mag++; }
    l.sort((a, b) => a - b);
    return { median: l[l.length >> 1], p005: l[Math.floor(l.length * 0.005)], p99: l[Math.floor(l.length * 0.99)], magenta: mag };
  },
};
window.__ready = true;
