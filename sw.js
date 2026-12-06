// Service worker de la app: hace que se pueda instalar en el celular y que las páginas
// y el último texto abran aunque no haya señal. Siempre prueba la red primero (los
// episodios cambian todos los días) y usa lo guardado solo si la red falla.
// Los MP3 no se guardan: pesan unos 10 MB cada uno.
const CACHE = "ldc-v3";  // cambiar el número fuerza a los celulares a bajar todo de nuevo

self.addEventListener("install", evento => {
  evento.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "escuchar.html", "episodios.json"])));
  self.skipWaiting();
});

self.addEventListener("activate", evento => {
  evento.waitUntil(caches.keys().then(claves =>
    Promise.all(claves.filter(c => c !== CACHE).map(c => caches.delete(c)))));
  self.clients.claim();
});

self.addEventListener("fetch", evento => {
  const url = new URL(evento.request.url);
  if (evento.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith(".mp3")) return;
  evento.respondWith(
    fetch(evento.request).then(respuesta => {
      if (respuesta.ok) {
        const copia = respuesta.clone();
        caches.open(CACHE).then(c => c.put(evento.request, copia));
      }
      return respuesta;
    }).catch(() => caches.match(evento.request, { ignoreSearch: url.pathname.endsWith("escuchar.html") }))
  );
});
