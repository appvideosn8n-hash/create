/* Fuzuê 3D: guarda o app para abrir rápido e funcionar sem internet.
   A página sempre tenta a versão nova primeiro (rede); sem internet, usa a guardada. */
const CACHE='fuzue-v1';
const BASE=['/','/manifest.webmanifest','/icon-192.png','/icon-512.png','/apple-touch-icon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(BASE.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.hostname.endsWith('supabase.co'))return; // nuvem: sempre direto
  const guardar=r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(CACHE).then(c=>c.put(q,cp))}return r};
  if(q.mode==='navigate'||u.origin===location.origin){ // página e arquivos do app: rede primeiro
    e.respondWith(fetch(q).then(guardar).catch(()=>caches.match(q).then(r=>r||caches.match('/'))));return}
  if(/cdnjs|jsdelivr|fonts\.(googleapis|gstatic)/.test(u.hostname)) // bibliotecas e fontes: guardadas
    e.respondWith(caches.match(q).then(r=>r||fetch(q).then(guardar)));
});
