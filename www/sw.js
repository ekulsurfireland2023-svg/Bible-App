const CACHE = "bible-v14";
const SHELL = ["./", "index.html", "offline.html", "notes.js", "sermons.js", "heaven.js", "heaven-player.js", "study/sea.js", "study/song.js", "study/worry.js", "study/health.js", "study/loss.js", "study/money.js", "study/future.js", "study/saved.js", "study/faith.js", "study/love.js", "study/graham-extra.js", "manifest.json", "icon.svg", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.hostname === "api.github.com") return;
  if (e.request.destination === "video" || e.request.headers.has("range") || u.pathname.includes("/media/")) return; /* let the browser stream videos itself */
  if (/huggingface|hf\.co|xethub|jsdelivr/.test(u.hostname)) return; /* natural voice files: the voice library keeps its own copy */
  const fresh = u.origin === location.origin ? fetch(e.request, { cache: "no-cache" }) : fetch(e.request);
  e.respondWith(fresh.then(r => {
    if (r.ok && (u.origin === location.origin || u.hostname === "bible-api.com" || u.hostname.includes("fonts.g"))) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
