// ============================================================
// sw.js: Service Worker（PWA オフラインキャッシュ）
// 同一オリジンのアセットをキャッシュし、ビルドID更新時に古いキャッシュを削除します。
// ============================================================

const CACHE='touhou-bakutouden-6559397b', ASSETS=["./", "./index.html", "./style.css?v=6559397b-37fd-481d-8669-e8efed48ba58", "./manifest.json?v=6559397b-37fd-481d-8669-e8efed48ba58", "./icons/icon-192.png", "./icons/icon-512.png", "./js/constants.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/utils.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/init.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/ai.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/update.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/audio.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/ui.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/draw.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/input.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/net.js?v=6559397b-37fd-481d-8669-e8efed48ba58", "./js/main.js?v=6559397b-37fd-481d-8669-e8efed48ba58"];
self.addEventListener('install', e=> {
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))
});
self.addEventListener('activate', e=> {
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
});
self.addEventListener('fetch', e=> {
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return; e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=> {
    if(res&&res.status===200) {
      const cl=res.clone(); caches.open(CACHE).then(c=>c.put(e.request, cl))
    }
    return res
  }).catch(()=>caches.match('./index.html'))))
});
