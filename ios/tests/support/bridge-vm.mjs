// Execute the bundled script as-is. No browser, network, Core Location or wall-clock waits.
import { readFileSync } from 'node:fs';
import { Script, createContext } from 'node:vm';
import { setImmediate as drain } from 'node:timers/promises';

const script = new Script(readFileSync(new URL('../../Weather/WeatherBridge.js', import.meta.url), 'utf8'),
  { filename: 'WeatherBridge.js' });

class Clock {
  now = 10_000;
  serial = 0;
  timers = new Map();
  frames = new Map();
  setTimeout = (fn, delay = 0, ...args) => {
    const id = ++this.serial;
    this.timers.set(id, { at: this.now + Math.max(0, Number(delay) || 0), fn: () => fn(...args) });
    return id;
  };
  clearTimeout = id => this.timers.delete(id);
  requestAnimationFrame = fn => {
    const id = ++this.serial;
    this.frames.set(id, fn);
    return id;
  };
  cancelAnimationFrame = id => this.frames.delete(id);
  // Callbacks queued during a frame must wait for the next paint.
  frame(count = 1) {
    for (let n = 0; n < count; n++) {
      for (const [id, fn] of [...this.frames]) if (this.frames.delete(id)) fn(this.now);
    }
  }
  advance(ms) {
    const end = this.now + ms;
    for (let steps = 0; ; steps++) {
      if (steps > 1000) throw new Error('timer loop');
      const next = [...this.timers].filter(([, job]) => job.at <= end)
        .sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
      if (!next) break;
      const [id, job] = next;
      this.now = job.at;
      this.timers.delete(id);
      job.fn();
    }
    this.now = end;
  }
  async settle() {
    await drain(); // Promise replies may schedule zero-delay DOM callbacks.
    this.advance(0);
    await drain();
  }
}

class DOMEvent {
  constructor(type, init = {}) {
    Object.assign(this, { type, isTrusted: false, bubbles: false, defaultPrevented: false }, init);
  }
  preventDefault() { this.defaultPrevented = true; }
  composedPath() { return [...this.path]; }
}

class Target {
  listeners = new Map();
  addEventListener(type, fn, options = {}) {
    const entries = this.listeners.get(type) ?? [];
    const capture = options === true || !!options.capture;
    if (!entries.some(e => e.fn === fn && e.capture === capture))
      entries.push({ fn, capture, once: !!options.once });
    this.listeners.set(type, entries);
  }
  removeEventListener(type, fn, options = {}) {
    const capture = options === true || !!options.capture;
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter(e => e.fn !== fn || e.capture !== capture));
  }
  dispatchEvent(event) {
    event.target = this;
    event.path = [];
    for (let p = this; p; p = p.parentNode) event.path.push(p);
    const dispatch = (el, capture) => {
      event.currentTarget = el;
      for (const entry of [...(el.listeners.get(event.type) ?? [])]) {
        if (entry.capture !== capture) continue;
        if (entry.once) el.removeEventListener(event.type, entry.fn, capture);
        entry.fn.call(el, event);
      }
    };
    for (const el of [...event.path].reverse()) dispatch(el, true);
    for (const el of event.path) {
      dispatch(el, false);
      if (!event.bubbles) break;
    }
    return !event.defaultPrevented;
  }
  emit(type, init = {}) {
    return this.dispatchEvent(new DOMEvent(type, { bubbles: true, ...init }));
  }
}

class Element extends Target {
  nodeType = 1;
  attrs = new Map();
  style = {};
  hidden = false;
  isConnected = true;
  clientWidth = 120;
  clientHeight = 40;
  textContent = '';
  constructor(tag, attrs, parent) {
    super();
    this.tagName = tag.toUpperCase();
    this.localName = tag.toLowerCase();
    this.parentNode = parent;
    for (const [k, v] of Object.entries(attrs)) this.setAttribute(k, v);
  }
  get parentElement() { return this.parentNode instanceof Element ? this.parentNode : null; }
  getAttribute(k) { return this.attrs.get(k.toLowerCase()) ?? null; }
  setAttribute(k, v) { this.attrs.set(k.toLowerCase(), String(v)); }
  hasAttribute(k) { return this.attrs.has(k.toLowerCase()); }
  get id() { return this.getAttribute('id') ?? ''; }
  get role() { return this.getAttribute('role'); }
  get inputMode() { return this.getAttribute('inputmode') ?? ''; }
  get enterKeyHint() { return this.getAttribute('enterkeyhint') ?? ''; }
  get innerText() { return this.textContent; }
  matches(selectors) {
    return selectors.split(',').some(part => {
      const q = part.trim();
      if (q.startsWith('#')) return q.slice(1) === this.id;
      if (q.startsWith('.')) return (this.getAttribute('class') ?? '').split(/\s+/).includes(q.slice(1));
      const m = /^([\w-]+)?(?:\[([\w-]+)(?:=["']?([^"'\]]+)["']?)?\])?$/.exec(q);
      if (!m) throw new Error('Unsupported test selector: ' + q);
      return (!m[1] || this.localName === m[1].toLowerCase()) &&
        (!m[2] || (m[3] === undefined ? this.hasAttribute(m[2]) : this.getAttribute(m[2]) === m[3]));
    });
  }
  closest(query) {
    for (let el = this; el; el = el.parentElement) if (el.matches(query)) return el;
    return null;
  }
}

class Input extends Element {
  get type() { return (this.getAttribute('type') || 'text').toLowerCase(); }
  get autocomplete() { return this.getAttribute('autocomplete') ?? ''; }
  set autocomplete(v) { this.setAttribute('autocomplete', v); }
  get autocorrect() { return this.getAttribute('autocorrect') ?? ''; }
  set autocorrect(v) { this.setAttribute('autocorrect', v); }
  get spellcheck() { return this.getAttribute('spellcheck') !== 'false'; }
  set spellcheck(v) { this.setAttribute('spellcheck', v); }
}

class Canvas extends Element {
  width = 780;
  height = 1688;
  lost = false;
  getContext(kind) {
    return kind.startsWith('webgl') ? { isContextLost: () => this.lost } : null;
  }
  lose() { this.lost = true; this.emit('webglcontextlost', { bubbles: false }); }
  restore() { this.lost = false; this.emit('webglcontextrestored', { bubbles: false }); }
}

export function bridge({ url = 'weather-local://app/index.html', child = false, setup = () => {} } = {}) {
  const clock = new Clock();
  const calls = [];
  const observers = new Set();
  const elements = [];
  const win = new Target();
  const document = Object.assign(new Target(), {
    readyState: 'complete', visibilityState: 'visible', hidden: false, parentNode: win,
    querySelectorAll: q => elements.filter(el => el.isConnected && el.matches(q)),
    querySelector: q => document.querySelectorAll(q)[0] ?? null,
    getElementById: id => elements.find(el => el.isConnected && el.id === id) ?? null,
  });
  function add(tag, attrs = {}, parent = document.body) {
    const Class = tag === 'input' ? Input : tag === 'canvas' ? Canvas : Element;
    const el = new Class(tag, attrs, parent);
    elements.push(el);
    return el;
  }
  document.documentElement = add('html', {}, document);
  document.body = add('body', {}, document.documentElement);
  document.activeElement = document.body;
  const button = add('button', { 'aria-label': 'Use my location' });
  button.textContent = 'Use my location';
  const canvas = add('canvas');
  class Observer {
    constructor(callback) { this.callback = callback; }
    observe(root, options) { this.root = root; this.options = options; observers.add(this); }
    disconnect() { observers.delete(this); }
  }
  function mutate(target = button, attributeName = 'class') {
    for (const observer of [...observers]) {
      const options = observer.options;
      if (attributeName ? !options.attributes || (options.attributeFilter &&
          !options.attributeFilter.includes(attributeName)) : !options.childList) continue;
      observer.callback([{ type: attributeName ? 'attributes' : 'childList', target, attributeName }], observer);
    }
  }
  function visibility(hidden) {
    document.hidden = hidden;
    document.visibilityState = hidden ? 'hidden' : 'visible';
    document.emit('visibilitychange');
  }
  function gesture(type = 'click', target = button, options = {}) {
    target.emit(type, { isTrusted: true, ...options });
  }
  const handlers = new Map();
  const messageHandlers = new Proxy({}, { get(_, channel) {
    if (!handlers.has(channel)) handlers.set(channel, {
      postMessage: body => new Promise((resolve, reject) => {
        calls.push({ channel, body, resolve, reject, at: clock.now });
      }),
    });
    return handlers.get(channel);
  } });
  const navigator = { geolocation: {}, permissions: { query: async () => ({ state: 'prompt' }) } };
  const location = new URL(url);
  class VirtualDate extends Date {
    static now() { return 1_800_000_000_000 + clock.now; }
    constructor(...args) { super(...(args.length ? args : [VirtualDate.now()])); }
  }
  Object.assign(win, {
    window: win, self: win, top: child ? {} : win, location, document, navigator, URL,
    webkit: { messageHandlers }, performance: { now: () => clock.now }, Date: VirtualDate,
    MutationObserver: Observer, Element, HTMLElement: Element, HTMLInputElement: Input,
    HTMLCanvasElement: Canvas, Event: DOMEvent, CustomEvent: DOMEvent, EventTarget: Target,
    getComputedStyle: el => ({ display: 'block', visibility: 'visible', opacity: '1',
      contentVisibility: 'visible', ...el.style }),
    addEventListener: win.addEventListener.bind(win), removeEventListener: win.removeEventListener.bind(win),
    dispatchEvent: win.dispatchEvent.bind(win), queueMicrotask,
    setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout,
    requestAnimationFrame: clock.requestAnimationFrame, cancelAnimationFrame: clock.cancelAnimationFrame,
  });
  win.parent = win.top;
  document.location = location;
  const env = { win, navigator, document, button, canvas, clock, calls, add, mutate, visibility, gesture };
  setup(env);
  script.runInContext(createContext(win));
  return env;
}
