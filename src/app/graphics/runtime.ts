// The forecast and the light scene must not wait for the WebGL implementation.
// Keep this boundary dynamic for visitors and use the same runtime for capture.
export { createRuntime } from '../../capture/drawn';
export { NoWebGL2Error } from '../../core/renderer';
export { createVisitorGraphics } from './index';
