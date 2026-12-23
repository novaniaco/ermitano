// Guarda la app completa al instalarla para abrirla sin conexión.
// Al publicar cambios, sube el número de VERSION: los teléfonos descargarán todo de nuevo.
const VERSION = 'ermitano-v3';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'fonts/texto.woff2', 'fonts/sistema-500.woff2', 'fonts/sistema-700.woff2', 'fonts/legible-400.woff2', 'fonts/legible-700.woff2', 'fonts/redonda.woff2', 'icons/icono-192.png', 'icons/icono-512.png',
  'js/app.js', 'js/core/db.js', 'js/core/estado.js', 'js/core/fechas.js', 'js/core/seguridad.js', 'js/core/ui.js',
  'js/core/calculo.js', 'js/core/sistema.js', 'js/core/tema.js', 'js/core/logo.js', 'js/data/estudio.js', 'js/data/motivacion.js', 'js/data/preguntas.js', 'js/views/sistema.js', 'js/core/graficas.js', 'js/acciones/cuerpo.js', 'js/acciones/habitos.js',
  'js/data/comida.js', 'js/data/ejercicios.js', 'js/data/habitos.js', 'js/data/entrenos.js', 'js/data/rutina.js', 'js/data/versiculos.js',
  'js/views/ajustes.js', 'js/views/ayuda.js', 'js/views/cuerpo.js', 'js/views/habitos.js', 'js/views/hoy.js', 'js/views/rutina.js'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('ermitano-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
