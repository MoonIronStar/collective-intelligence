// 由 scripts/build.mjs 生成，请勿手改
const CACHE = "biecai-bf49965ba631";
const ASSETS = ["./","index.html","style.css","app.js","vendor/qrcode.js","data/core.js","data/travel.js","data/kitchen.js","data/sport.js","manifest.webmanifest","icon.svg","l/flight.html","l/rail.html","l/abroad.html","l/drive.html","l/hotel.html","l/carrent.html","l/tour.html","l/microwave.html","l/gas.html","l/frying.html","l/pressure.html","l/fridge.html","l/leftover.html","l/board.html","l/strip.html","l/foodtox.html","l/tennis.html","l/running.html","l/hotweather.html","l/swim.html","l/winterswim.html","l/ski.html","l/ice.html","l/hiking.html","l/gym.html","l/cycling.html"];
// 联网时取最新内容（规定类信息要能及时更正），超时或断网时用缓存
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("biecai-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, { ignoreSearch: true });
    const network = fetch(req).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    if (!cached) return network;
    const timeout = new Promise(resolve => setTimeout(resolve, 3000, cached));
    return Promise.race([network.then(res => res.ok ? res : cached), timeout]).catch(() => cached);
  })());
});
