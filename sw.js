const RELEASE='office-battle-v81-stage136';
const CACHE=RELEASE+'-refresh';
const CORE=['./index.html','./bgm-stage130.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./title-v34.webp'];
const FILES=['./index.html','./bgm-stage130.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./title-v34.webp','./audio/attack.mp3','./audio/battle.mp3','./audio/click.mp3','./audio/collection.mp3','./audio/connect.mp3','./audio/damage.mp3','./audio/danger.mp3','./audio/edit.mp3','./audio/gacha.mp3','./audio/lose.mp3','./audio/magic.mp3','./audio/miss.mp3','./audio/pulse.mp3','./audio/summon.mp3','./audio/title.mp3','./audio/menu.mp3','./audio/ur.mp3','./audio/win.mp3','./audio/workshop.mp3','./audio/challenge.mp3','./audio/lan-battle.mp3','./audio/lan-danger.mp3','./audio/metal-win.mp3'];
const AUDIO=FILES.filter(f=>f.startsWith('./audio/'));
// Do not activate this worker with an older or misnamed index file.
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 const url=new URL('./index.html',self.registration.scope);
 const r=await fetch(new Request(url,{cache:'reload'}));
 if(!r.ok||!(await r.clone().text()).includes("STAGE=136, BONUS_VERSION=VERSION+'.'+STAGE"))throw Error('Stage 136 index.html not deployed');
 await c.addAll(CORE.filter(f=>f!=='./index.html').map(f=>new Request(f,{cache:'reload'})));
 await c.put(url.href,r);
})()));
self.addEventListener('message',e=>{
 if(e.data?.type==='SKIP_WAITING')e.waitUntil(self.skipWaiting());
 else if(e.data?.type==='GET_RELEASE'&&e.ports?.[0])e.ports[0].postMessage({type:'OFFICE_RELEASE',cache:RELEASE});
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);const keys=await caches.keys();for(const k of keys.filter(k=>k.startsWith('office-battle-v')&&k!==CACHE)){const prev=await caches.open(k);for(const f of AUDIO){try{const r=await prev.match(f);if(r&&!await c.match(f))await c.put(f,r);}catch(e){}}await caches.delete(k);}await self.clients.claim();await Promise.allSettled(AUDIO.map(async f=>{if(!await c.match(f))await c.add(f);}));})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;if(e.request.mode==='navigate' && (new URL(e.request.url).pathname===new URL('./index.html',self.registration.scope).pathname||new URL(e.request.url).pathname===new URL(self.registration.scope).pathname)){e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||fetch(e.request)));return;}const url=new URL(e.request.url);if(url.pathname===new URL('./shared-cards/cards.json',self.registration.scope).pathname||url.pathname===new URL('./sw.js',self.registration.scope).pathname)return;const audio=AUDIO.some(f=>new URL(f,self.registration.scope).href===url.href);e.respondWith((async()=>{const c=await caches.open(CACHE);const r=await c.match(e.request);if(r)return r;const n=await fetch(e.request);if(audio&&n.ok&&n.status===200){try{await c.put(e.request,n.clone());}catch(e){}}return n;})());});
