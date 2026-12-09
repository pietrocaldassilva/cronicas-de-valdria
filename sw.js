/* Service worker mínimo: cache da casca do jogo para uso offline/PWA. */
const CACHE = "valdria-v8";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/jogo.css",
  "./assets/marca.svg",
  "./js/dados.js",
  "./js/equipe.js",
  "./js/dificuldade.js",
  "./js/mapa.js",
  "./js/mapa-mundo.js",
  "./js/loja.js",
  "./js/salvar.js",
  "./js/batalha.js",
  "./js/mundo.js",
  "./js/sprites.js",
  "./js/pixel.js",
  "./js/npcs.js",
  "./js/overworld.js",
  "./js/hud.js",
  "./js/inventario.js",
  "./js/aparencia.js",
  "./js/config.js",
  "./js/i18n.js",
  "./js/audio.js",
  "./js/ui.js",
  "./js/mobile.js",
  "./js/jogo.js",
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS).catch(function () { return null; });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (!res || res.status !== 200 || res.type === "opaque") return res;
        const clone = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, clone); });
        return res;
      }).catch(function () {
        return caches.match("./index.html");
      });
    })
  );
});
