// ============================================================
// sw.js: Service Worker（PWA オフラインキャッシュ）
// 同一オリジンのアセットをキャッシュし、ビルドID更新時に古いキャッシュを削除します。
// ============================================================

const CACHE='touhou-bakutouden-9338710d', ASSETS=["./", "./index.html", "./style.css?v=9338710d-252d-4298-a21a-c315505f96fe", "./manifest.json?v=9338710d-252d-4298-a21a-c315505f96fe", "./icons/icon-192.png", "./icons/icon-512.png", "./js/constants.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/utils.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/init.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/ai.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/update.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/audio.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/ui.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/draw.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/input.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/net.js?v=9338710d-252d-4298-a21a-c315505f96fe", "./js/main.js?v=9338710d-252d-4298-a21a-c315505f96fe"];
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
