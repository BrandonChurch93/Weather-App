// The shell kept on the device (kit/spec/SCREENS.md, section 11: "The shell of the app (scene, interface, fonts, the last
// stored data) opens with no connection"). A plain worker of the site's own files and nothing else: it never answers a call
// to another origin (the weather is src/data's to keep), it never changes what a page with a connection is sent, and it is
// never registered in capture (src/data/browser.ts).
//
// The page:            asked of the network first; the kept copy is given only when the network gives none.
// assets/ (named by their own hash, so a name never changes its bytes): the kept copy first.
// Every other file of the site: the network first, the kept copy when it fails.
// A new build is known by its page (the page names its first script by hash): the files kept for the build before are
// dropped when the first page of a new build arrives.
const KEPT = 'shell-';
const PAGE = 'index.html';
const scope = () => self.registration.scope;
const pageKey = () => scope() + PAGE;

let named = null; // the name of the store in use, once read

async function digest(text) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(bytes.slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function storeName() {
  if (named) return named;
  const names = (await caches.keys()).filter((name) => name.startsWith(KEPT));
  named = names[names.length - 1] ?? KEPT + 'first';
  return named;
}

/** A reply worth keeping: whole, good, the site's own, and not the page standing in for a file the host does not hold. */
function keepable(request, response, asPage) {
  if (!response || response.status !== 200 || response.type !== 'basic') return false;
  const type = response.headers.get('content-type') ?? '';
  return asPage || !type.startsWith('text/html') || new URL(request.url).pathname.endsWith('.html');
}

async function keep(key, response) {
  try {
    const store = await caches.open(await storeName());
    await store.put(key, response);
  } catch {
    // A full device keeps what it has.
  }
}

/** The page: a new build's page begins a new store and the stores of the builds before are dropped. */
async function keepPage(response) {
  try {
    const name = KEPT + (await digest(await response.clone().text()));
    if (name !== (await storeName())) {
      named = name;
      for (const old of await caches.keys()) if (old.startsWith(KEPT) && old !== name) await caches.delete(old);
    }
    await keep(pageKey(), response);
  } catch {
    // The page is shown all the same.
  }
}

async function kept(key) {
  for (const name of (await caches.keys()).filter((n) => n.startsWith(KEPT)).reverse()) {
    const found = await (await caches.open(name)).match(key);
    if (found) return found;
  }
  return undefined;
}

async function page(event) {
  let response;
  try {
    response = await fetch(event.request);
  } catch (error) {
    const found = await kept(pageKey());
    if (found) return found;
    throw error;
  }
  // The store is named before the page is handed on, so every file the page then asks for is kept under its own build.
  if (keepable(event.request, response, true)) await keepPage(response.clone());
  return response;
}
async function hashed(event) {
  const found = await kept(event.request.url);
  if (found) return found;
  const response = await fetch(event.request);
  if (keepable(event.request, response, false)) event.waitUntil(keep(event.request.url, response.clone()));
  return response;
}

async function file(event) {
  try {
    const response = await fetch(event.request);
    if (keepable(event.request, response, false)) event.waitUntil(keep(event.request.url, response.clone()));
    return response;
  } catch (error) {
    const found = await kept(event.request.url);
    if (found) return found;
    throw error;
  }
}

self.addEventListener('install', () => { void self.skipWaiting(); });
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope()) || request.headers.has('range')) return;
  if (request.mode === 'navigate') event.respondWith(page(event));
  else if (request.url.startsWith(scope() + 'assets/')) event.respondWith(hashed(event));
  else event.respondWith(file(event));
});

// The first visit: the page was read before this worker stood, so the page names what it read and each file is kept now.
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'keep' || !Array.isArray(data.files)) return;
  event.waitUntil((async () => {
    const own = data.files.filter((url) => typeof url === 'string' && url.startsWith(scope()));
    // The page first: it names the store the files are kept in.
    const urls = [...new Set([...((await kept(pageKey())) ? [] : [scope()]), ...own])];
    for (const url of urls) {
      const isPage = url === scope() || url === pageKey();
      const key = isPage ? pageKey() : url;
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
