// 인터넷이 끊겨도 일정 화면이 열리게 해 주는 작은 도우미
const CACHE = "family-trip-v11";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./img/icon-192.png", "./img/apple-touch-icon.png", "./img/favicon-32.png"];
const LIB_HOSTS = ["unpkg.com", "www.gstatic.com", "cdn.jsdelivr.net", "upload.wikimedia.org"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // 웹 화면: 먼저 인터넷에서 새로 받고, 안 되면 저장해 둔 것
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put("./index.html", c)); return r; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  // 글씨체·지도·Firebase 프로그램 파일: 저장해 둔 것 먼저
  if (url.origin === location.origin || LIB_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
      return r;
    })));
  }
});
