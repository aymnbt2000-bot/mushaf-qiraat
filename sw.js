const cacheName='mushafi-static-v5'
const assets=['./','fonts.css','style.css?v=5','app.js?v=4','data.js','hisn.js','prayers.js','install.js?v=5','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
const urls=assets.map(x=>new URL(x,self.registration.scope).href)
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(urls.map(u=>new Request(u,{cache:'reload'})))))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const r=e.request
 if(r.method!=='GET')return
 const u=new URL(r.url)
 const home=r.mode==='navigate'&&[urls[0],urls[0]+'index.html'].includes(u.origin+u.pathname)
 if(!home&&!urls.includes(r.url))return
 e.respondWith(fetch(r).catch(async()=> (await caches.open(cacheName)).match(home?urls[0]:r.url)))
}
