const CACHE = 'nutriq-beta-42a161121f833c50';
const FILES = ["./assets.4644d32fb9b3b680/assets/AssetManifest.bin", "./assets.4644d32fb9b3b680/assets/AssetManifest.bin.json", "./assets.4644d32fb9b3b680/assets/FontManifest.json", "./assets.4644d32fb9b3b680/assets/NOTICES", "./assets.4644d32fb9b3b680/assets/assets/brand/nori-chef.png", "./assets.4644d32fb9b3b680/assets/assets/brand/nori-coach.png", "./assets.4644d32fb9b3b680/assets/assets/brand/nori-thinking.png", "./assets.4644d32fb9b3b680/assets/assets/brand/nori-trainer.webp", "./assets.4644d32fb9b3b680/assets/assets/brand/nori-welcome.png", "./assets.4644d32fb9b3b680/assets/assets/data/foods_v2.json", "./assets.4644d32fb9b3b680/assets/assets/data/off_ru8.json", "./assets.4644d32fb9b3b680/assets/assets/data/usda_sr_search.json", "./assets.4644d32fb9b3b680/assets/assets/fonts/OFL-Onest.txt", "./assets.4644d32fb9b3b680/assets/assets/fonts/Onest-Variable.ttf", "./assets.4644d32fb9b3b680/assets/assets/food/balanced-bowl.png", "./assets.4644d32fb9b3b680/assets/assets/food/oat-bowl.png", "./assets.4644d32fb9b3b680/assets/assets/food/produce.png", "./assets.4644d32fb9b3b680/assets/assets/licenses/ZXING-CORE-LICENSE.txt", "./assets.4644d32fb9b3b680/assets/assets/licenses/ZXING-CPP-LICENSE.txt", "./assets.4644d32fb9b3b680/assets/assets/licenses/ZXING-LICENSE.txt", "./assets.4644d32fb9b3b680/assets/assets/licenses/ZXING-WASM-LICENSE.txt", "./assets.4644d32fb9b3b680/assets/fonts/MaterialIcons-Regular.otf", "./assets.4644d32fb9b3b680/assets/fonts/fallback/Roboto-Regular.ttf", "./assets.4644d32fb9b3b680/assets/shaders/ink_sparkle.frag", "./assets.4644d32fb9b3b680/assets/shaders/stretch_effect.frag", "./canvaskit/canvaskit.js", "./canvaskit/canvaskit.wasm", "./canvaskit/chromium/canvaskit.js", "./canvaskit/chromium/canvaskit.wasm", "./canvaskit/webparagraph/canvaskit.js", "./canvaskit/webparagraph/canvaskit.wasm", "./drift_worker.js", "./favicon.png", "./flutter.js", "./flutter_bootstrap.f85d2f02b1e4ea0b.js", "./icons/Icon-192.png", "./icons/Icon-512.png", "./icons/Icon-maskable-192.png", "./icons/Icon-maskable-512.png", "./index.html", "./main.96efee265606f517.dart.js", "./manifest.json", "./sqlite3.wasm", "./vendor/zxing-0.23.0.min.js", "./vendor/zxing-3.1.6/reader.js", "./vendor/zxing-3.1.6/retail-worker.js", "./vendor/zxing-3.1.6/zxing_reader.wasm", "./version.json"];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  for (let i = 0; i < FILES.length; i += 2) {
    await cache.addAll(FILES.slice(i, i + 2));
  }
  // Do not leave an older offline app active after a database migration.
  // Activation is requested only once every asset of this build is cached.
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (name.startsWith('nutriq-beta-') && name !== CACHE) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin ||
      url.pathname === '/health' || url.pathname === '/readyz' ||
      url.pathname.startsWith('/v1/') || url.pathname.startsWith('/beta/') ||
      event.request.headers.has('Authorization')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode === 'navigate') {
      try {
        const response = await fetch(event.request);
        if (response.type === 'opaqueredirect' || response.status < 500) {
          return response;
        }
      } catch (_) {}
      return (await cache.match('./index.html')) || Response.error();
    }
    const cached = await cache.match(event.request, {ignoreSearch: true});
    return cached || fetch(event.request);
  })());
});
