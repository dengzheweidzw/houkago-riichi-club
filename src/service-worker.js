// All cache keys belong to this Pages project, even on a shared github.io origin.
const scope = self.registration.scope;
const url = path => new URL(path, scope).href;
const shell = __APP_SHELL__;
const artwork = __ARTWORK__;
const shellPrefix = 'que:' + scope + ':shell:';
const shellName = shellPrefix + shell['index.html'];
const artName = 'que:' + scope + ':art';
const offlinePack = url('offline-pack-complete');
const entry = url('index.html');
const shellUrls = new Set(Object.keys(shell).map(url));
const artUrls = new Map(Object.entries(artwork).map(([path, hash]) => [
  url(path), url(path) + '?art=' + encodeURIComponent(hash)
]));

// The shell is small. Reuse HTTP-cached, versioned bundles and verify the whole
// release before activating it. A partial deployment keeps the old worker alive.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellName);
    const requests = Object.entries(shell).map(([path, hash]) => new Request(url(path), {
      integrity: 'sha256-' + hash,
      cache: path.includes('?v=') ? 'default' : 'reload'
    }));
    await cache.addAll(requests);
    // Honour a previous full-download request across roster changes. Keep the
    // working version installed if a newly required portrait is unavailable.
    const art = await caches.open(artName);
    if (await art.match(offlinePack) && !await cacheStatus(null, true)) {
      throw new Error('Offline artwork update incomplete');
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const stale = (await caches.keys()).filter(key => key.startsWith(shellPrefix) && key !== shellName);
    await Promise.all(stale.map(key => caches.delete(key)));
    const cache = await caches.open(artName);
    const keep = new Set(artUrls.values());
    keep.add(offlinePack);
    const expired = (await cache.keys()).filter(request => !keep.has(request.url));
    await Promise.all(expired.map(request => cache.delete(request)));
  })());
});

async function loadArt(cache, source) {
  const key = artUrls.get(source);
  const cached = await cache.match(key);
  if (cached) return cached;
  const path = source.slice(scope.length);
  const response = await fetch(source, {integrity: 'sha256-' + artwork[path], cache: 'no-cache'});
  if (!response.ok) throw new Error('Missing artwork');
  await cache.put(key, response.clone());
  return response;
}

async function navigate(request) {
  try {
    const response = await fetch(request);
    if (response.ok) return response;
  } catch {
    // The URL may contain an old version query or a shared game seed.
  }
  const cache = await caches.open(shellName);
  return (await cache.match(entry)) || Response.error();
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const address = request.url;
  const location = new URL(address);
  if (request.mode === 'navigate' && [scope, entry].includes(location.origin + location.pathname)) {
    event.respondWith(navigate(request));
  } else if (shellUrls.has(address)) {
    event.respondWith(caches.open(shellName).then(cache => cache.match(request))
      .then(cached => cached || fetch(request)));
  } else if (artUrls.has(address)) {
    event.respondWith(caches.open(artName).then(cache => loadArt(cache, address))
      .catch(() => fetch(request)));
  }
});

// Populate only missing assets, with a bounded number of requests. A retry
// resumes from the cache, so a lost connection never discards earlier progress.
async function cacheStatus(port, download) {
  const cache = await caches.open(artName);
  const keys = new Set((await cache.keys()).map(request => request.url));
  const missing = [...artUrls.keys()].filter(source => !keys.has(artUrls.get(source)));
  const total = artUrls.size;
  let done = total - missing.length;
  const report = finished => port?.postMessage({done, total, finished});
  if (download && missing.length) {
    report(false);
    async function loadNext() {
      while (missing.length) {
        try {
          await loadArt(cache, missing.pop());
          done++;
          report(false);
        } catch {
          // The final count signals an incomplete download.
        }
      }
    }
    await Promise.all(Array.from({length: 5}, loadNext));
  }
  if (download && done === total) await cache.put(offlinePack, new Response('ready'));
  report(true);
  return done === total;
}

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!port || !['art-status', 'art-download'].includes(event.data)) return;
  event.waitUntil(cacheStatus(port, event.data === 'art-download')
    .catch(() => port.postMessage({error: true, finished: true})));
});
