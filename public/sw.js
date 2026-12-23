// The shell kept on the device (kit/spec/SCREENS.md, section 11: "The shell of the app (scene, interface, fonts, the last
// stored data) opens with no connection"). A plain worker of the site's own files and nothing else: it never answers a call
// to another origin (the weather is src/data's to keep), it never changes what a page with a connection is sent, and it is
// never registered in capture (src/data/browser.ts).
//
// The page:            asked of the network first; the kept copy is given only when the network gives none.
// assets/ (named by their own hash, so a name never changes its bytes): the kept copy first.
// Every other file of the site: the network first, the kept copy when it fails.
// Retire the previous build only after the replacement's startup files have been validated and saved.
// The page is saved last, so an interrupted update cannot replace a working offline copy.
const SCOPE = self.registration.scope;
const KEPT = 'shell-v2:' + encodeURIComponent(SCOPE) + ':';
const PAGE = SCOPE + 'index.html';

let named = null; // the name of the store in use, once read
let saving = Promise.resolve();

// The build emits ordinary script and link tags. Workers have no DOMParser.
function startup(html) {
  const files = new Map();
  let hasScript = false;
  for (const [tag, kind] of html.matchAll(/<(script|link)\b[^>]*>/gi)) {
    const attrs = new Map();
    for (const [, key, quoted, single, bare] of tag.matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      attrs.set(key.toLowerCase(), quoted ?? single ?? bare);
    }
    const script = kind.toLowerCase() === 'script';
    const rel = (attrs.get('rel') || '').toLowerCase().split(/\s+/);
    const style = !script && rel.includes('stylesheet');
    if (!script && !style && !rel.includes('modulepreload')) continue;
    const path = attrs.get(script ? 'src' : 'href');
    if (!path) continue;
    const url = new URL(path.replace(/&amp;/g, '&'), SCOPE);
    if (!url.href.startsWith(SCOPE)) return null;
    url.hash = '';
    files.set(url.href, style);
    if (script) hasScript = true;
  }
  return hasScript ? files : null;
}

function usable(request, response, style) {
  return keepable(request, response, false, style ? 'css' : 'js');
}

async function digest(text) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(bytes.slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

// A page is the last entry published, but its dependencies can be evicted
// independently afterwards. Check the same invariant on restart and fallback.
async function cachedPage(store) {
  const page = await store.match(PAGE)
  if (!page || !keepable(new Request(PAGE), page, true)) return
  const assets = startup(await page.clone().text())
  if (!assets) return
  for (const [url, style] of assets) {
    const request = new Request(url)
    if (!usable(request, await store.match(request), style)) return
  }
  return page
}

async function storeName() {
  if (named) return named;
  for (const name of (await caches.keys()).reverse()) {
    if (!name.startsWith(KEPT)) continue;
    try {
      const store = await caches.open(name);
      if (await cachedPage(store)) return (named ??= name);
    } catch {
      // A damaged candidate must not hide the last working page.
    }
  }
  return named ?? KEPT + 'first';
}

/** A reply worth keeping: whole, good, the site's own, and not the page standing in for a file the host does not hold. */
function keepable(request, response, asPage, startupType) {
  // Standalone file requests and keep messages must not cache an error
  // document or a wrong-MIME response over a working startup module.
  if (!asPage && !startupType) {
    const path = new URL(request.url).pathname
    if (/\.m?js$/i.test(path)) startupType = 'js'
    else if (/\.css$/i.test(path)) startupType = 'css'
  }
  if (!response || response.status !== 200 || response.type !== 'basic') return false;
  const type = (response.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
  if (asPage) return type === 'text/html';
  if (type === 'text/html' || new URL(request.url).pathname.endsWith('.html')) return false;
  return !startupType || (startupType === 'css' ? type === 'text/css' : /^(text|application)\/(java|ecma)script$/.test(type));
}

function queue(write) {
  // A full device keeps what it has. The next save can still succeed.
  saving = saving.then(write).catch(() => {});
  return saving;
}

function keep(key, response) {
  // Resolve the destination after earlier publications, never mid-swap.
  return queue(async () => {
    const store = await caches.open(await storeName());
    await store.put(key, response);
  });
}

/** The page: a new build's page begins a new store and the stores of the builds before are dropped. */
function keepPage(response) {
  return queue(async () => {
      const html = await response.clone().text();
      const files = startup(html);
      if (!files) return;
      const name = KEPT + (await digest(html));
      const previous = await storeName();
      const store = await caches.open(name);
      try {
        for (const [url, style] of files) {
          const request = new Request(url, { credentials: 'omit', redirect: 'error' });
          if (usable(request, await store.match(request), style)) continue;
          const asset = await fetch(request);
          if (!usable(request, asset, style)) throw new Error('Missing startup file');
          await store.put(request, asset);
        }
        await store.put(PAGE, response);
      } catch {
        if (name !== previous) await caches.delete(name);
        return;
      }
      named = name;
      for (const old of await caches.keys()) {
        if (old.startsWith(KEPT) && old !== name) await caches.delete(old);
      }
  });
}

async function kept(key) {
  try {
    const store = await caches.open(await storeName());
    if (key === PAGE) return await cachedPage(store);
    const response = await store.match(key);
    if (response && keepable(new Request(key), response, false)) return response;
  } catch {
    // Storage can be denied even when the network is available.
    return undefined;
  }
}

async function page(event) {
  let response;
  try {
    response = await fetch(event.request);
  } catch (error) {
    const found = await kept(PAGE);
    if (found) return found;
    throw error;
  }
  // Return the page immediately. Publish its offline copy and process queued writes in the background.
  if (keepable(event.request, response, true)) event.waitUntil(keepPage(response.clone()));
  return response;
}
async function file(event) {
  const { request } = event;
  const hashed = request.url.startsWith(SCOPE + 'assets/');
  if (hashed) {
    const found = await kept(request.url);
    if (found) return found;
  }
  try {
    const response = await fetch(request);
    if (keepable(request, response, false)) event.waitUntil(keep(request.url, response.clone()));
    return response;
  } catch (error) {
    const found = !hashed && await kept(request.url);
    if (found) return found;
    throw error;
  }
}

self.addEventListener('install', () => { void self.skipWaiting(); });
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE) || request.headers.has('range')) return;
  if (request.mode === 'navigate') event.respondWith(page(event));
  else event.respondWith(file(event));
});

// The first visit: the page was read before this worker stood, so the page names what it read and each file is kept now.
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'keep' || !Array.isArray(data.files)) return;
  event.waitUntil((async () => {
    const own = data.files.filter((url) => typeof url === 'string' && url.startsWith(SCOPE));
    // The page first: it names the store the files are kept in.
    const urls = [...new Set([...((await kept(PAGE)) ? [] : [SCOPE]), ...own])];
    for (const url of urls) {
      const isPage = url === SCOPE || url === PAGE;
      const key = isPage ? PAGE : url;
      if (!isPage && (await kept(key))) continue;
      try {
        const request = new Request(url);
        const response = await fetch(request);
        if (!keepable(request, response, isPage)) continue;
        if (isPage) await keepPage(response); else await keep(key, response);
      } catch {
        // A file that cannot be read now is kept on a later visit.
      }
    }
  })());
});
