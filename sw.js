// Сайт без интернета: сначала берём свежую версию из сети, если её нет, то сохранённую.
const CACHE = "kitchen-v1";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("kitchen-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function fromNetwork(req, key) {
  const res = await fetch(req);
  if (res.ok) await (await caches.open(CACHE)).put(key, res.clone());
  return res;
}
self.addEventListener("fetch", (e) => {
  const { request: req } = e, url = new URL(req.url);
  if (req.method !== "GET") return;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!font && url.origin !== location.origin) return; // модель ИИ хранит себя сама
  const key = req.mode === "navigate" ? new URL("./", self.registration.scope).href : url.origin + url.pathname + (font ? url.search : "");
  const old = caches.match(key, { ignoreVary: true });
  if (font) { e.respondWith(old.then((r) => r || fromNetwork(req, key))); return; }
  const net = fromNetwork(req, key);
  e.waitUntil(net.catch(() => {}));
  const slow = new Promise((ok) => setTimeout(ok, 3000)).then(() => old).then((r) => r || net); // плохая связь: не ждём дольше 3 секунд
  e.respondWith(Promise.race([net, slow]).catch(() => old.then((r) => r || Response.error())));
});
