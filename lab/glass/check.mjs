// Two checks on the test world: the same moment drawn twice gives the same picture to the pixel
// (fresh draw, then again after other moments were drawn), and another moment gives a different one
// in every part that should move. usage: node lab/glass/check.mjs [size=desktop]
import { open } from './shoot.mjs';
const o = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const ctx = await open();
const page = await ctx.browser.newPage();
await page.goto(`http://localhost:${ctx.port}/lab/glass/index.html?size=${o.size || 'desktop'}&level=low`);
await page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
const res = await page.evaluate(() => {
  const cv = document.getElementById('c');
  const grab = (bars) => { window.__lab.draw(bars); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
  const W = cv.width, H = cv.height;
  const diff = (a, b, x0, y0, x1, y1) => { let n = 0, tot = 0; for (let y = Math.floor(y0 * H); y < Math.floor(y1 * H); y++) for (let x = Math.floor(x0 * W); x < Math.floor(x1 * W); x++) { const i = (y * W + x) * 4; tot++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 6) n++; } return +(n / tot).toFixed(4); };
  const a = grab(2.37), b = grab(2.62), c = grab(7.1), a2 = grab(2.37);
  let same = 0; for (let i = 0; i < a.length; i++) if (a[i] === a2[i]) same++;
  const parts = { skyTop: [0, 0, 1, 0.12], vapourInGlass: [0.36, 0.2, 0.6, 0.42], rainUnderCloud: [0.34, 0.5, 0.62, 0.6], ringsOnWater: [0.3, 0.66, 0.66, 0.76], seaNear: [0, 0.85, 1, 1] };
  const moved = {}; for (const k in parts) moved[k] = { quarterBarLater: diff(a, b, ...parts[k]), fiveBarsLater: diff(a, c, ...parts[k]) };
  return { size: [W, H], sameMomentAgainIdenticalShare: same / a.length, shareOfPixelsChanged: moved };
});
console.log(JSON.stringify(res, null, 1));
await ctx.close();
