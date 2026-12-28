// 由 scripts/build.mjs 生成，请勿手改
const CACHE = "biecai-6046e32ede04";
const ASSETS = ["./","index.html","style.css","app.js","vendor/qrcode.js","data/core.js","data/travel.js","data/kitchen.js","data/sport.js","data/au.js","data/basics.js","data/daily.js","manifest.webmanifest","icon.svg","l/flight.html","l/rail.html","l/abroad.html","l/drive.html","l/tour.html","l/running.html","l/auentry.html","l/audrive.html","l/aurent.html","l/aushare.html","l/audoctor.html","l/ausnake.html","l/aubeach.html","l/ausun.html","l/auhome.html","l/ausafe.html","l/foodsafe.html","l/burns.html","l/mush.html","l/tennisbasic.html","l/workout.html","l/cold.html","l/scamcn.html","l/phishing.html","l/password.html","l/returns.html","l/falls.html","l/kidhome.html","l/choking.html","l/allergy.html","l/headknock.html","l/sleep.html","l/desk.html","l/cycling.html","l/flood.html"];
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
