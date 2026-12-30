/* Maggie e a Coi - service worker v3 (subir a versao a cada publicacao;
   os chunks tem nome versionado: maggie-abertura.v1.js + maggie-audio-NN.v2.js) */
const CACHE='maggie-e-a-coi-v3';
const PRECACHE=[
 "./","index.html","manifest.webmanifest",
 "assets/icon-180.png","assets/icon-512.png","assets/apple-touch-icon.png",
 "assets/maggie-abertura.v1.js"
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE))
    .then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{
      const copy=r.clone();
      caches.open(CACHE).then(c=>c.put('index.html',copy));
      return r;
    }).catch(()=>caches.match('index.html')));
    return;
  }
  /* chunks versionados e icones: cache primeiro, rede so na primeira vez */
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)
    .then(r=>{
      if(r.ok){
        const copy=r.clone();
        caches.open(CACHE).then(c=>c.put(e.request,copy));
      }
      return r;
    })));
});
