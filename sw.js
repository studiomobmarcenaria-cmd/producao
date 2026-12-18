// Produção: a tela abre do aparelho e se atualiza por trás. Dados (Apps Script) não passam por aqui.
// O app atual (/app/) divide a mesma origem: aqui só se mexe em caches que começam com smp-casca.
importScripts('bd.js');
var CACHE = 'smp-casca-v1', CASCA = ['./', 'index.html', 'bd.js', 'manifest.webmanifest', 'icon-192.png', 'icon-32.png', 'icon-badge-96.png', '3d/ver.html', '3d/three.min.js', '3d/OrbitControls.js', '3d/jspdf.umd.min.js', '3d/jsQR.js'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CASCA); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('smp-casca') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf(new URL(self.registration.scope).pathname) !== 0) return;
  var chave = u.origin + u.pathname, rede = fetch(e.request).then(function (r) { if (r && r.ok) { var c = r.clone(); caches.open(CACHE).then(function (k) { k.put(chave, c); }); } return r; });
  e.waitUntil(rede.catch(function () {}));
  e.respondWith(caches.open(CACHE).then(function (k) { return k.match(chave); }).then(function (r) { return r || rede; }));
});
self.addEventListener('push', function (e) { // o aviso chega vazio; o texto vem do servidor com a chave deste aparelho
  e.waitUntil(BD.le('push').then(function (g) {
    if (!g) return [];
    var lim = new Promise(function (ok, no) { setTimeout(function () { no(new Error('demorou')); }, 15000); });
    return Promise.race([fetch(g.api, { method: 'POST', body: JSON.stringify({ fn: 'pushMsgs', arg: { k: g.k, desde: g.desde || 0 } }) }).then(function (r) { return r.json(); }), lim]).then(function (r) {
      var l = r && r.ok && r.msgs || []; if (!l.length) return l; g.desde = l[l.length - 1].t; return BD.poe('push', g).then(function () { return l; });
    });
  }).catch(function () { return []; }).then(function (l) {
    if (!l.length) l = [{ t: 'geral', tit: 'Produção', txt: 'Há novidade no app.', ir: '' }];
    return Promise.all(l.map(function (m) { return self.registration.showNotification(m.tit, { body: m.txt, icon: 'icon-192.png', badge: 'icon-badge-96.png', tag: 'smp' + m.t, data: { ir: m.ir || '' } }); }));
  }).then(function () { return self.clients.matchAll({ type: 'window' }); }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ smp: 'novo' }); }); }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var ir = (e.notification.data || {}).ir || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    var c = cs.filter(function (x) { return x.url.indexOf(self.registration.scope) === 0 && x.url.indexOf('/3d/') < 0; })[0];
    if (c) { c.postMessage({ smp: 'ir', ir: ir }); return c.focus(); } return self.clients.openWindow('./' + (ir ? '?ir=' + ir : ''));
  }));
});
