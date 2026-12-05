// Startup: read the address, check the config, lay out the frame, make the
// one renderer and hand `window.drawn` to whoever asks.

import { createRoot } from 'react-dom/client';
import { loadConfig, type AppConfig } from '../core/config';
import { createLiveClock, realInstantMs } from '../core/liveClock';
import { NoWebGL2Error } from '../core/renderer';
import { createRuntime, type Drawn, type Runtime } from '../capture/drawn';
import { Shell } from '../ui/Shell';
import '../ui/global.css';
import { parseAddress, type Address } from './address';

declare global {
  interface Window {
    drawn: Drawn;
  }
}

function start(): void {
  const rootElement = document.getElementById('root');
  if (!rootElement) throw new Error('The page has no #root.');
  const root = createRoot(rootElement);

  let config: AppConfig;
  try {
    config = loadConfig();
  } catch (error) {
    const failed = Promise.reject(error);
    failed.catch(() => undefined);
    window.drawn = { ready: failed } as unknown as Drawn;
    root.render(<Shell width={null} height={null} onCanvas={() => undefined} note={String((error as Error).message)} />);
    throw error;
  }

  const address: Address = parseAddress(window.location.href, config);
  const sized = address.size.width !== null && address.size.height !== null;
  const frameWidth = () => (sized ? address.size.width! : window.innerWidth);
  const frameHeight = () => (sized ? address.size.height! : window.innerHeight);

  let resolveReady: () => void = () => undefined;
  let rejectReady: (error: unknown) => void = () => undefined;
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  ready.catch(() => undefined);
  // Until the renderer exists the object holds `ready` alone.
  window.drawn = { ready } as unknown as Drawn;

  let runtime: Runtime | null = null;
  let note: string | null = null;

  const render = () => {
    root.render(<Shell width={sized ? frameWidth() : null} height={sized ? frameHeight() : null} onCanvas={onCanvas} note={note} />);
  };

  const onCanvas = (canvas: HTMLCanvasElement | null) => {
    if (!canvas || runtime) return;
    try {
      const capture = address.mode === 'capture';
      runtime = createRuntime({
        config,
        canvas,
        address,
        width: frameWidth(),
        height: frameHeight(),
        devicePixelRatio: window.devicePixelRatio,
        clock: capture ? null : createLiveClock(),
        realStartMs: !capture && address.data === 'live' ? realInstantMs() : null,
        bars: null,
      });
    } catch (error) {
      note = error instanceof NoWebGL2Error ? 'This browser cannot draw the picture.' : String((error as Error).message);
      rejectReady(error);
      render();
      return;
    }
    const live = runtime;
    window.drawn = { ...live.drawn, ready };
    resolveReady();

    if (address.mode === 'capture') return; // Nothing is drawn until asked.

    if (!sized) {
      window.addEventListener('resize', () => live.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio));
    }

    if (address.mode === 'probe') {
      runProbe(live, config, (text) => {
        note = text;
        render();
      });
      return;
    }
    const tick = () => {
      if (address.mode === 'autopilot') live.drawAutopilot();
      else live.drawLive();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  render();
}

/** Draws `tiers.probeFrames` frames and ends in plain text that can be copied. */
function runProbe(runtime: Runtime, config: AppConfig, report: (text: string) => void): void {
  const clock = createLiveClock();
  const times: number[] = [];
  let before = clock.seconds();
  const step = () => {
    runtime.drawLive();
    const now = clock.seconds();
    times.push(now - before);
    before = now;
    if (times.length < config.tiers.probeFrames) {
      requestAnimationFrame(step);
      return;
    }
    const sorted = [...times].sort((a, b) => a - b);
    const middle = sorted[Math.floor(sorted.length / 2)];
    const worst = sorted[sorted.length - 1];
    const info = runtime.drawn.info();
    const gl = runtime.renderer.gl;
    const names = gl.getExtension('WEBGL_debug_renderer_info');
    const card = names ? String(gl.getParameter(names.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
    report(
      [
        `${config.name} probe`,
        `graphics: ${card}`,
        `frame: ${info.format.width}x${info.format.height} at ${info.format.pixelRatio} (${info.format.layout})`,
        `level: ${info.tier}`,
        `frames: ${times.length}`,
        `frames a second, middle: ${(1 / middle).toFixed(1)}`,
        `frames a second, worst: ${(1 / worst).toFixed(1)}`,
        `stand-ins: ${info.standIns}`,
        `code: ${info.hashes.code.slice(0, 12)}`,
      ].join('\n'),
    );
  };
  requestAnimationFrame(step);
}

start();
