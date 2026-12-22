// Injected at document start by WeatherSurface, never by the website.
(() => {
  "use strict";
  const local = () => {
    const url = new URL(location.href);
    return window === window.top && url.protocol === "weather-local:" &&
      url.host === "app" && !url.username && !url.password;
  };
  const channel = window.webkit?.messageHandlers?.weatherNative;
  if (!local() || !channel) return;

  async function send(kind, fields = {}) {
    if (!local()) throw new Error("Inactive weather page");
    return channel.postMessage({ ...fields, kind });
  }

  // Only a trusted activation of the location command can start a prompt.
  // A subsequent restore may use permission already granted by the user.
  let gestureExpires = 0;
  let pageAway = false;
  let foregroundGeneration = 0;
  function foreground() {
    return !pageAway && !document.hidden && document.visibilityState !== "hidden";
  }

  function recordGesture(event) {
    if (!event.isTrusted || !foreground()) return;
    if (event.type === "keydown" && (event.repeat || !["Enter", " "].includes(event.key))) return;
    const nodes = event.composedPath().filter(node => node instanceof Element);
    const active = nodes[0]?.getAttribute("aria-activedescendant");
    if (active) nodes.unshift(document.getElementById(active));
    const matches = nodes.some(node => {
      if (!node || node === document.body || node === document.documentElement) return false;
      const label = node.getAttribute("aria-label") || node.getAttribute("title") || node.textContent || "";
      return /^(?:use\s+)?(?:my\s+|current\s+|my\s+current\s+)?location[.!]?$/i.test(label.trim());
    });
    gestureExpires = matches ? performance.now() + 1500 : 0;
  }
  for (const event of ["pointerup", "click", "keydown"]) {
    window.addEventListener(event, recordGesture, { capture: true, passive: true });
  }

  let state = "prompt";
  let onChange = null;
  const status = new EventTarget();
  Object.defineProperties(status, {
    name: { value: "geolocation" },
    state: { get: () => state },
    onchange: {
      get: () => onChange,
      set(callback) {
        if (onChange) status.removeEventListener("change", onChange);
        onChange = typeof callback === "function" ? callback : null;
        if (onChange) status.addEventListener("change", onChange);
      }
    }
  });
  let permissionRevision = 0;
  let permissionRead = null;
  function refreshPermission(force = false) {
    if (!foreground()) return Promise.resolve(status);
    if (!force && permissionRead) return permissionRead;
    const generation = foregroundGeneration;
    const revision = ++permissionRevision;
    permissionRead = send("permission").then(answer => {
      if (!foreground() || generation !== foregroundGeneration ||
          revision !== permissionRevision || !local()) return status;
      const next = typeof answer === "string" ? answer : answer?.state;
      if (!["prompt", "granted", "denied"].includes(next)) throw new Error("Unknown permission");
      if (next !== state) {
        state = next;
        status.dispatchEvent(new Event("change"));
      }
      return status;
    }).finally(() => {
      if (revision === permissionRevision) permissionRead = null;
    });
    return permissionRead;
  }
  const permissions = navigator.permissions;
  const originalQuery = permissions?.query?.bind(permissions);
  const query = descriptor => {
    if (descriptor?.name === "geolocation") return refreshPermission();
    if (originalQuery) return originalQuery(descriptor);
    return Promise.reject(new TypeError("Unsupported permission"));
  };

  const locationError = code => Object.freeze({
    code, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3,
    message: ["", "Location access was not granted.", "Location is unavailable.", "Location timed out."][code]
  });
  let inFlight = null;
  // WebKit may never settle a message if the app leaves the foreground.
  // Drop the request, not just its timer, so a retry can start immediately.
  function cancelLocation() {
    const request = inFlight;
    if (!request) return;
    inFlight = null;
    for (const waiter of request.waiters) clearTimeout(waiter.timer);
    request.waiters.clear();
  }
  function locate(interactive) {
    if (inFlight) return inFlight;
    const request = { waiters: new Set(), generation: foregroundGeneration };
    inFlight = request;
    // A cancelled WebKit reply may arrive after a new request has started.
    // Only the current request owns the waiters and the permission refresh.
    function complete(reply) {
      if (inFlight !== request) return;
      if (!foreground()) return cancelLocation();
      for (const waiter of request.waiters) waiter.receive(reply);
      if (inFlight === request) inFlight = null;
      refreshPermission(true).catch(() => {});
    }
    send("locate", { interactive }).then(complete, () => complete(null));
    return request;
  }
  function getCurrentPosition(success, failure, options) {
    if (typeof success !== "function" || (failure != null && typeof failure !== "function")) {
      throw new TypeError("Expected location callbacks");
    }
    const generation = foregroundGeneration;
    const interactive = foreground() && gestureExpires > performance.now();
    gestureExpires = 0;
    const timeout = Number(options?.timeout ?? Infinity);
    let settled = false;
    let request;
    const waiter = { timer: undefined, receive };
    function finish(callback, result) {
      if (settled) return;
      settled = true;
      clearTimeout(waiter.timer);
      if (request) {
        request.waiters.delete(waiter);
        if (inFlight === request && !request.waiters.size) inFlight = null;
      }
      if (callback) queueMicrotask(() => {
        if (generation === foregroundGeneration && foreground()) callback(result);
      });
    }
    function fail(code) { finish(failure, locationError(code)); }
    if (!foreground()) return fail(2);
    if (timeout <= 0) return fail(3);
    request = locate(interactive);
    request.waiters.add(waiter);
    waiter.timer = setTimeout(() => fail(3), Number.isFinite(timeout) ? Math.min(timeout, 25000) : 25000);
    function receive(reply) {
      if (settled || generation !== foregroundGeneration || !foreground()) return;
      if (reply == null) return fail(2);
      if (settled) return;
      if (document.hidden || !local()) return fail(2);
      const code = reply?.code ?? reply?.error;
      if (code) return fail(code === 1 || code === 3 ? code : 2);
      const { latitude, longitude, accuracy, timestamp } = reply ?? {};
      if (![latitude, longitude, accuracy, timestamp].every(Number.isFinite) ||
          Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || accuracy < 0) return fail(2);
      const coords = Object.freeze({
        latitude, longitude, accuracy: Math.max(1000, accuracy),
        altitude: null, altitudeAccuracy: null, heading: null, speed: null
      });
      finish(success, Object.freeze({ coords, timestamp }));
    }
  }
  const geolocation = Object.freeze({
    getCurrentPosition,
    watchPosition() { throw new DOMException("Only one-time location is supported.", "NotSupportedError"); },
    clearWatch() {}
  });
  Object.defineProperty(navigator, "geolocation", { value: geolocation });
  if (permissions) Object.defineProperty(permissions, "query", { value: query });
  else Object.defineProperty(navigator, "permissions", { value: Object.freeze({ query }) });

  // Let the app restore its own drawing surface first. Don't reload an
  // inactive window or treat a discarded temporary canvas as a lost screen.
  const lost = new Map();
  function forget(canvas) {
    clearTimeout(lost.get(canvas));
    lost.delete(canvas);
  }
  function watch(canvas) {
    forget(canvas);
    if (!canvas.isConnected) return;
    if (!foreground()) {
      lost.set(canvas, undefined);
      return;
    }
    const generation = foregroundGeneration;
    const timer = setTimeout(() => {
      if (lost.get(canvas) !== timer || generation !== foregroundGeneration) return;
      if (!canvas.isConnected) return forget(canvas);
      // A fired watchdog is not a restored WebGL context.
      lost.set(canvas, undefined);
      if (foreground() && canvas.clientWidth && canvas.clientHeight) {
        send("displayLost").catch(() => {});
      }
    }, 12000);
    lost.set(canvas, timer);
  }
  document.addEventListener("webglcontextlost", event => {
    if (!(event.target instanceof HTMLCanvasElement)) return;
    event.preventDefault();
    watch(event.target);
  }, true);
  document.addEventListener("webglcontextrestored", event => {
    forget(event.target);
    check();
  }, true);

  // A fresh visitor sees only the location picker until choosing a city.
  // Require either that usable picker or the forecast, across two paints.
  let ready = false;
  let readyFrame = null;
  let readyTimer = null;
  let readyAttempt = null;
  let readyTries = 0;
  const readyLimit = 10;
  const readyTimeout = 1800;
  const visibleForReady = element => {
    if (!element.isConnected || element.hidden ||
        !(element.clientWidth > 0 && element.clientHeight > 0)) return false;
    if (typeof element.checkVisibility === "function") {
      return element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    }
    // Older WebKit can give a hidden or transparent element a nonempty layout box.
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (node.hidden || style.display === "none" || style.visibility === "hidden" ||
          style.visibility === "collapse" || style.opacity === "0" ||
          style.contentVisibility === "hidden") return false;
    }
    return true;
  };
  const pickerMounted = () => {
    const picker = document.querySelector(".location-picker");
    if (!picker || !visibleForReady(picker)) return false;
    const input = document.querySelector("input[role=combobox]");
    const button = document.querySelector(".location-device");
    return [input, button].every(el => el && !el.disabled &&
      el.closest(".location-picker") === picker && visibleForReady(el));
  };
  const forecastMounted = () =>
    Array.from(document.querySelectorAll("button, [role=button], [role=tab], input[type=search]"))
      .some(visibleForReady) &&
    Array.from(document.querySelectorAll("canvas")).some(canvas =>
      canvas.width > 1 && canvas.height > 1 && !lost.has(canvas) && visibleForReady(canvas));
  const mounted = () => foreground() && document.body && !document.getElementById("pre") &&
    (pickerMounted() || forecastMounted());
  const observer = new MutationObserver(check);
  function pauseReadiness() {
    if (readyFrame !== null) cancelAnimationFrame(readyFrame);
    if (readyTimer !== null) clearTimeout(readyTimer);
    readyFrame = readyTimer = readyAttempt = null;
    readyTries = 0;
  }
  function acknowledge(attempt, accepted) {
    // A reply can arrive after timeout, backgrounding, or a later attempt.
    if (attempt !== readyAttempt) return;
    clearTimeout(readyTimer);
    readyTimer = readyAttempt = null;
    if (attempt.generation !== foregroundGeneration || !foreground()) return;
    if (accepted === true && mounted()) {
      ready = true;
      observer.disconnect();
      return;
    }
    // A navigation may still be committing when the first paints arrive.
    // Keep watching, but never let DOM churn skip the backoff or its cap.
    if (readyTries < readyLimit) {
      const retry = setTimeout(() => {
        if (attempt.generation !== foregroundGeneration || readyTimer !== retry) return;
        readyTimer = null;
        check();
      }, Math.min(100 * 2 ** (readyTries - 1), 2000));
      readyTimer = retry;
    }
  }
  function onMountedFrame(callback) {
    const generation = foregroundGeneration;
    const frame = requestAnimationFrame(() => {
      if (generation !== foregroundGeneration || readyFrame !== frame) return;
      readyFrame = null;
      if (mounted()) callback();
    });
    readyFrame = frame;
  }
  function check() {
    if (ready || !foreground() || readyFrame !== null ||
        readyTimer !== null || readyAttempt !== null || readyTries >= readyLimit) return;
    onMountedFrame(() => onMountedFrame(() => {
      const attempt = { generation: foregroundGeneration };
      readyAttempt = attempt;
      readyTries++;
      readyTimer = setTimeout(() => acknowledge(attempt, false), readyTimeout);
      send("ready").then(
        value => acknowledge(attempt, value),
        () => acknowledge(attempt, false)
      );
    }));
  }
  observer.observe(document, { subtree: true, childList: true, attributes: true,
    attributeFilter: ["width", "height", "hidden", "class"] });
  document.addEventListener("DOMContentLoaded", check, { once: true });
  window.addEventListener("load", check, { once: true });
  function suspend() {
    ++foregroundGeneration;
    ++permissionRevision;
    permissionRead = null;
    gestureExpires = 0;
    cancelLocation();
    pauseReadiness();
    for (const [canvas, timer] of lost) {
      clearTimeout(timer);
      if (canvas.isConnected) lost.set(canvas, undefined);
      else lost.delete(canvas);
    }
  }
  function resume() {
    if (!foreground()) return;
    for (const canvas of [...lost.keys()]) watch(canvas);
    refreshPermission().catch(() => {});
    window.dispatchEvent(new Event("resize"));
    check();
  }
  window.addEventListener("weather:resume", resume);
  window.addEventListener("pagehide", () => {
    pageAway = true;
    suspend();
  });
  window.addEventListener("pageshow", event => {
    const returning = pageAway || event.persisted;
    pageAway = false;
    if (returning) resume();
    else check();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || document.visibilityState === "hidden") suspend();
    else resume();
  });
  // Read authorization only; a location fix is never part of startup.
  refreshPermission().catch(() => {});
  if (document.readyState !== "loading") check();
})();

// Town names are often unfamiliar to the keyboard. Set input traits before
// touch focus, and on focus for hardware keyboards and assistive technology.
;(() => {
  if (window !== window.top || location.protocol !== 'weather-local:' || location.host !== 'app') return;

  const traits = [
    ['autocorrect', 'off'],
    ['spellcheck', 'false'],
    ['autocomplete', 'off'],
  ];

  function prepareSearch(field) {
    if (!(field instanceof HTMLInputElement)) return;
    if (field.type !== 'search' && field.type !== 'text') return;
    if (field.type !== 'search' &&
        !field.matches('[role~="searchbox" i], [inputmode="search" i], [enterkeyhint="search" i]') &&
        !field.closest('search, [role~="search" i]')) return;

    // Leave fields with a specific system autofill purpose alone. These hints
    // never read the query or change the app's own accessible suggestions.
    const purpose = (field.getAttribute('autocomplete') || '').trim().toLowerCase();
    if (purpose && purpose !== 'on' && purpose !== 'off') return;
    for (const [name, value] of traits) {
      if (field.getAttribute(name) !== value) field.setAttribute(name, value);
    }
  }

  const onEdit = event => prepareSearch(event.composedPath()[0]);
  document.addEventListener('pointerdown', onEdit, { capture: true, passive: true });
  document.addEventListener('focus', onEdit, true);
  prepareSearch(document.activeElement);
})();
