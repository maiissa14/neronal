/* Ouverture sans connexion. Avec du réseau, la page vient toujours du site : une mise à jour n'est jamais bloquée.
   Chaque version a sa propre réserve ; les anciennes sont supprimées. Tes données ne passent pas par ici. */
const V=new URL(location.href).searchParams.get('v')||'0',CACHE='neronal-'+V;
const EXTRA=['manifest.webmanifest','icones/icone-192.png','lib/marked.min.js','lib/purify.min.js','lib/three.min.js','lib/points.bin','lib/mathjax/tex-svg.js','confidentialite.html'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const r=await fetch('index.html',{cache:'no-cache'});if(!r.ok)throw new Error('page indisponible');
  const html=await r.clone().text();
  /* la page et ses scripts vont ensemble : tout ou rien */
  if(!html.includes("APP_V='"+V+"'"))throw new Error('autre version');
  const c=await caches.open(CACHE);
  try{await c.addAll([...new Set([...html.matchAll(/src="(js\/[^"]+)"/g)].map(m=>m[1]))]);
    await c.put('index.html',r)}catch(x){await caches.delete(CACHE);throw x}
  await Promise.all(EXTRA.map(u=>c.add(u).catch(()=>{})));
  self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('neronal-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim()})()));
const old=async u=>(await caches.open(CACHE)).match(u,{ignoreSearch:true});
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/version.json')||u.pathname.endsWith('/sw.js'))return;
  const root=new URL('./',location.href).pathname;
  if(q.mode==='navigate'&&(u.pathname===root||u.pathname===root+'index.html')){
    e.respondWith((async()=>{const saved=await old('index.html');
      const net=fetch(q);if(!saved)return net;
      return Promise.race([net.then(r=>r.ok?r:saved),new Promise(ok=>setTimeout(()=>ok(saved),6000))]).catch(()=>saved)})());return}
  e.respondWith((async()=>{const c=await caches.open(CACHE);
    /* scripts numérotés : ils ne changent jamais pour une version donnée */
    if(u.searchParams.has('v')&&u.pathname.includes('/js/')){const hit=await c.match(q);if(hit)return hit}
    try{const r=await fetch(q);if(r.ok&&r.status===200)c.put(q,r.clone()).catch(()=>{});return r}
    catch(x){const hit=await c.match(q)||await c.match(q,{ignoreSearch:true});if(hit)return hit;throw x}})())});
