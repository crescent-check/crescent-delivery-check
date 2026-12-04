/* Crescent Load & Delivery Check - keeps the app on the phone so it opens with no signal */
var CACHE='crescent-check-v0.4c';
var OWN=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-512.png'];
var LIB='https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js';
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(OWN).then(function(){ return c.add(LIB).catch(function(){}); });
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  /* the page itself: always try the internet first, so a new version on GitHub shows at once; the saved copy only when there is no signal */
  var page=e.request.mode==='navigate'||/\/(index\.html)?$/.test(new URL(e.request.url).pathname);
  e.respondWith(caches.open(CACHE).then(function(c){
    var net=fetch(e.request).then(function(r){ if(r&&(r.ok||r.type==='opaque')) c.put(e.request,r.clone()); return r; });
    if(page) return net.catch(function(){ return c.match(e.request,{ignoreSearch:true}).then(function(hit){ return hit||c.match('./index.html'); }); });
    return c.match(e.request,{ignoreSearch:true}).then(function(hit){ if(hit){ net.catch(function(){}); return hit; } return net; });
  }));
});
