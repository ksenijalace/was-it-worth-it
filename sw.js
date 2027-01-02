// Offline shell. Caches this site's own files and nothing else. The diary lives
// in IndexedDB, which this worker never opens.
const FILES = ["./assets/caveat-BmQ10ZMN.ttf","./assets/golos-text-cyrillic-wght-normal-CNrp4wrh.woff2","./assets/golos-text-latin-ext-wght-normal-DPJQAUlZ.woff2","./assets/golos-text-latin-wght-normal-khihrcgy.woff2","./assets/index-Dk0fN3tq.css","./assets/index-LSDIInWF.js","./assets/jsxRuntime-BvhFP8z_.js","./assets/p0-BtaLadqp.webp","./assets/p1-BhwvFb6J.webp","./assets/p2-CZuACoO9.webp","./assets/p3-LyQww8O3.webp","./assets/p4-CHtDSdRY.webp","./assets/p5-BRV2SlQ7.webp","./assets/story-C6_Lv1Mr.js","./assets/story-D3qAi8ZW.css","./assets/vollkorn-cyrillic-wght-italic-BnTrzwh6.woff2","./assets/vollkorn-cyrillic-wght-normal-DuxxV0yO.woff2","./assets/vollkorn-latin-ext-wght-italic-DPtSG0cU.woff2","./assets/vollkorn-latin-ext-wght-normal-BkMBuWHm.woff2","./assets/vollkorn-latin-wght-italic-Bvhxq-w4.woff2","./assets/vollkorn-latin-wght-normal-DV2z9sRU.woff2","./icon-180.png","./icon.svg","./","./story.html"];
const CACHE = 'time-well-spent-shell-9d890dfdc5ca';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
    // Later versions wait until the person agrees, so a form is never interrupted.
    if (!self.registration.active) await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('time-well-spent-shell-') && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate') void self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const page = new URL(request.url).pathname.endsWith('/story.html') ? './story.html' : './';
    const hit = await cache.match(request.mode === 'navigate' ? page : request, {
      ignoreSearch: true,
      ignoreVary: true, // hosts add Vary: Origin, and module scripts and fonts send one
    });
    return hit ?? fetch(request);
  })());
});
