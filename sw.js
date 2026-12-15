const id='poc-shell-20261215-2'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(id)
 await cache.addAll(['./','./index.html','./reader.js','./manifest.webmanifest','./logo.svg'].map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('poc-shell-')&&k!==id)await caches.delete(k)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(!e.request.url.startsWith(self.registration.scope)||e.request.method!=='GET')return
 e.respondWith((async()=>{const c=await caches.open(id);return await c.match(e.request,{ignoreSearch:true})||fetch(e.request)})())
})
