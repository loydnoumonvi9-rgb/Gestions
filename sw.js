var CACHE = 'gestion-togo-v1';
var FICHIERS = ['./', './index.html'];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE).then(function(cache) {
      return cache.addAll(FICHIERS);
    }).then(function() { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(noms) {
      return Promise.all(noms.map(function(nom) {
        if (nom !== CACHE) return caches.delete(nom);
      }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  if (e.request.url.indexOf('firestore.googleapis.com') > -1) return;
  if (e.request.url.indexOf('googleapis.com') > -1) return;

  e.respondWith(
    fetch(e.request).then(function(reponse) {
      var copie = reponse.clone();
      caches.open(CACHE).then(function(cache) {
        cache.put(e.request, copie);
      });
      return reponse;
    }).catch(function() {
      return caches.match(e.request).then(function(cache) {
        return cache || caches.match('./index.html');
      });
    })
  );
});
