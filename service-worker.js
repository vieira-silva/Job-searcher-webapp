// Minimal service worker to make the app installable (offline support limited)
self.addEventListener('install', function(event){
  self.skipWaiting();
});
self.addEventListener('activate', function(event){
  clients.claim();
});
self.addEventListener('fetch', function(event){
  // network-first for this simple app
  event.respondWith(fetch(event.request).catch(()=>caches.match(event.request)));
});
