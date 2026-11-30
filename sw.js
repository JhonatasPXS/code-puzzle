/* Cache do app (offline) + cache em tempo de execução do Pyodide. */
var V = 'cq-v13', SHELL = ['./', 'index.html', 'css/style.css', 'vendor/phaser.min.js', 'js/i18n.js', 'js/content.js', 'js/state.js', 'js/check.js', 'js/maps.js', 'js/pyrunner.js', 'js/pyworker.js', 'js/ui.js', 'js/enemies.js', 'js/battle.js', 'js/portraits.js', 'js/minimap.js', 'js/world.js', 'js/mobile.js', 'js/main.js', 'assets/floor.png', 'assets/village.png', 'assets/flowers.png', 'assets/ch_hero.webp', 'assets/ch_lia.webp', 'assets/ch_ada.webp', 'assets/ch_bit.webp', 'assets/portraits/ada.webp', 'assets/portraits/lia.webp', 'assets/portraits/hero.webp', 'assets/portraits/bit.webp', 'assets/portraits/nul.webp', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V && k !== 'cq-py'; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url), py = u.hostname.indexOf('jsdelivr') >= 0;
  if (py) { e.respondWith(caches.open('cq-py').then(function (c) { return c.match(r).then(function (m) { return m || fetch(r).then(function (res) { if (res.ok) c.put(r, res.clone()); return res; }); }); })); return; }
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(function (res) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); return res; }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('index.html'); }); }));
});
