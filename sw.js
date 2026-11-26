// Vaststelling werkt ook zonder internet.
// - De app zelf: eerst het internet proberen (zo heb je altijd de nieuwste versie). Is er geen verbinding of duurt
//   het langer dan 4 seconden, dan komt de bewaarde kopie.
// - Hulpbibliotheken (PDF, ZIP, uitlezen) hebben een vast versienummer in hun adres: eenmaal bewaard, altijd uit de kopie.
// - Al de rest (bv. een adres opzoeken) gaat rechtstreeks naar het internet en wordt nooit bewaard.
// Bij een nieuwe versie van de app: verhoog het nummer in C.
const C='vaststelling-v7',LIB='vaststelling-lib-1';
const F=['./','index.html','manifest.json','icon.svg','ongeval.jpg','inbreuk.jpg','c1.svg','c39.svg'];
const L=['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'];
const CDN=['cdnjs.cloudflare.com','cdn.jsdelivr.net'];

self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(Promise.all([
  // de app zelf moet volledig bewaard zijn, anders is de installatie mislukt
  caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))),
  // de bibliotheken: elk apart; lukt er één niet, dan wordt ze bewaard bij het eerste gebruik
  caches.open(LIB).then(c=>Promise.all(L.map(u=>c.match(u).then(h=>h||fetch(u,{mode:'cors'}).then(r=>r.ok?c.put(u,r):null)).catch(()=>null))))
]))});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==LIB).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));

const bewaard=q=>caches.open(C).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?c.match('index.html'):undefined)));
function appBestand(q){
  const net=fetch(q,{cache:'no-cache'}).then(r=>{
    if(r.ok&&r.status===200){const k=r.clone();caches.open(C).then(c=>c.put(q,k)).catch(()=>{});return r}
    return bewaard(q).then(b=>b||r)}); // foutpagina van de server: liever de bewaarde kopie
  const wacht=new Promise(res=>setTimeout(res,4000)).then(()=>bewaard(q));
  return Promise.race([net.catch(()=>undefined),wacht]).then(r=>r||bewaard(q)).then(r=>r||net);
}
function bibliotheek(q){
  return caches.open(LIB).then(c=>c.match(q.url).then(h=>h||fetch(q.url,{mode:'cors'}).then(r=>{if(r.ok)c.put(q.url,r.clone()).catch(()=>{});return r})));
}
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const u=new URL(q.url);
  if(u.origin===self.location.origin)e.respondWith(appBestand(q));
  else if(CDN.includes(u.hostname)&&!/traineddata/.test(u.pathname))e.respondWith(bibliotheek(q)); // taalbestanden bewaart de leesmodule zelf
});
