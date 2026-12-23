const CACHE='scorewind-shell-v4-'+self.registration.scope;
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./pdf.mjs','./pdf.worker.mjs'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  const page=new URL(request.url);
  const home=new URL('./',self.registration.scope);
  if(request.mode==='navigate'&&(page.pathname===home.pathname||page.pathname===home.pathname+'index.html')){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(request);
        if(response.ok)await cache.put('./index.html',response.clone());
        return response;
      }catch(e){return (await cache.match('./index.html'))||Response.error();}
    })());
    return;
  }
  event.respondWith(caches.open(CACHE).then(async cache=>
    (await cache.match(request))||fetch(request)));
});
