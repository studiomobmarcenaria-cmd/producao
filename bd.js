// guarda no aparelho (IndexedDB): último estado, fila de envio e chave dos avisos. Usado pela página e pelo sw.js
var BD = (function () {
  var p = null;
  function abre() { return p || (p = new Promise(function (ok, no) { var r = indexedDB.open('smp', 1); r.onupgradeneeded = function () { r.result.createObjectStore('d'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { p = null; no(r.error); }; })); }
  function faz(modo, fn) { return abre().then(function (b) { return new Promise(function (ok, no) { var t = b.transaction('d', modo), q = fn(t.objectStore('d')); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
  return { le: function (k) { return faz('readonly', function (o) { return o.get(k); }); }, poe: function (k, v) { return faz('readwrite', function (o) { return o.put(v, k); }); }, limpa: function () { return faz('readwrite', function (o) { return o.clear(); }); } };
})();
