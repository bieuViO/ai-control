// Service worker đơn giản: cache vỏ app để mở nhanh; API luôn đi mạng.
var C="aic-v112", F=["./","index.html","explorer.js","sheets.js","doanhthu.js","sales.js","donao.js","vntk.js","tttt.js","congno.js","diemdanh.js","brain.js","myvio.js","khach.js","nghe.js","cheploi.js","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}));self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}))});
self.addEventListener("fetch",function(e){ if(e.request.method!=="GET")return; e.respondWith(fetch(e.request).catch(function(){return caches.match(e.request)})) });
