// npm run caps: the WebGL2 limits and extensions of this machine's browser,
// printed and written to out/work/caps.json.
import { join } from 'node:path';
import { withApp, LAUNCH_FLAGS } from './lib/browser.mjs';
import { machine } from './lib/facts.mjs';
import { WORK, writeJson } from './lib/record.mjs';

const caps = await withApp(async ({ browser, origin, executablePath, version }) => {
  const page = await browser.newPage();
  await page.goto(`${origin}/?mode=capture`);
  const found = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return { webgl2: false };
    const names = gl.getExtension('WEBGL_debug_renderer_info');
    const limit = (name) => {
      const value = gl.getParameter(gl[name]);
      return value && value.length !== undefined ? Array.from(value) : value;
    };
    const limits = {};
    for (const name of [
      'MAX_TEXTURE_SIZE', 'MAX_3D_TEXTURE_SIZE', 'MAX_CUBE_MAP_TEXTURE_SIZE', 'MAX_ARRAY_TEXTURE_LAYERS',
      'MAX_RENDERBUFFER_SIZE', 'MAX_VIEWPORT_DIMS', 'MAX_TEXTURE_IMAGE_UNITS', 'MAX_VERTEX_TEXTURE_IMAGE_UNITS',
      'MAX_COMBINED_TEXTURE_IMAGE_UNITS', 'MAX_VERTEX_ATTRIBS', 'MAX_VERTEX_UNIFORM_VECTORS',
      'MAX_FRAGMENT_UNIFORM_VECTORS', 'MAX_VARYING_VECTORS', 'MAX_DRAW_BUFFERS', 'MAX_COLOR_ATTACHMENTS',
      'MAX_SAMPLES', 'MAX_UNIFORM_BUFFER_BINDINGS', 'MAX_UNIFORM_BLOCK_SIZE', 'MAX_ELEMENTS_VERTICES',
      'MAX_ELEMENTS_INDICES', 'ALIASED_POINT_SIZE_RANGE', 'ALIASED_LINE_WIDTH_RANGE',
    ]) limits[name] = limit(name);
    const precision = (shader, kind) => {
      const p = gl.getShaderPrecisionFormat(gl[shader], gl[kind]);
      return { rangeMin: p.rangeMin, rangeMax: p.rangeMax, precision: p.precision };
    };
    const extensions = gl.getSupportedExtensions() ?? [];
    return {
      webgl2: true,
      version: gl.getParameter(gl.VERSION),
      shadingLanguage: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
      vendor: names ? gl.getParameter(names.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
      renderer: names ? gl.getParameter(names.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      limits,
      precision: { fragmentHighFloat: precision('FRAGMENT_SHADER', 'HIGH_FLOAT'), fragmentMediumFloat: precision('FRAGMENT_SHADER', 'MEDIUM_FLOAT'), vertexHighFloat: precision('VERTEX_SHADER', 'HIGH_FLOAT') },
      extensions,
      // The one extension the plan may need (kit/03-METHOD.md, 16. Devices and budgets).
      colorBufferFloat: extensions.includes('EXT_color_buffer_float'),
      userAgent: navigator.userAgent,
      devicePixelRatio: window.devicePixelRatio,
    };
  });
  return { ...found, browser: { executablePath, version, flags: LAUNCH_FLAGS }, machine: machine() };
});
writeJson(join(WORK, 'caps.json'), caps);
if (!caps.webgl2) {
  console.error('This browser has no WebGL2 with these flags.');
  process.exit(1);
}
console.log(`browser: ${caps.browser.executablePath} (${caps.browser.version})`);
console.log(`flags: ${LAUNCH_FLAGS.join(' ')}`);
console.log(`renderer: ${caps.renderer}`);
console.log(`version: ${caps.version}; ${caps.shadingLanguage}`);
for (const [name, value] of Object.entries(caps.limits)) console.log(`${name}: ${Array.isArray(value) ? value.join(' to ') : value}`);
console.log(`EXT_color_buffer_float: ${caps.colorBufferFloat ? 'yes' : 'no'}`);
console.log(`extensions (${caps.extensions.length}): ${caps.extensions.join(', ')}`);
console.log(`written: ${join(WORK, 'caps.json')}`);
