const files=["./", "game.js", "icon.png","apple-touch-icon.png", "app.webmanifest", "abyss.mp3", "adventure.mp3", "azure.mp3", "bull1.mp3", "bull1Drums.mp3", "bull2.mp3", "bull2Drums.mp3", "coast.mp3", "coastDrums.mp3", "desert.mp3", "desertDrums.mp3", "ember.mp3", "frost.mp3", "garage.mp3", "hound1.mp3", "hound1Drums.mp3", "hound2.mp3", "hound2Drums.mp3", "lose.mp3", "machine.mp3", "menu-sunrise.mp3", "prep.mp3", "snake1.mp3", "snake1Drums.mp3", "snake2.mp3", "snake2Drums.mp3", "win.mp3"],key='dice-1.0.final-pages-'+(self.registration?.scope||'local');
self.addEventListener('install',e=>e.waitUntil((async()=>{
const c=await caches.open(key);
for(let i=0;i<files.length;i+=5)await Promise.all(files.slice(i,i+5).map(async path=>{
const r=await fetch(path,{cache:'reload'});
if(!r.ok||r.redirected||(path!=='./'&&/text\/html/.test(r.headers.get('content-type'))))throw Error(path);
await c.put(path,r)
}));
await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();
const scope=self.registration?.scope||'local'
if(caches.keys)for(const old of await caches.keys()){
 if(old!==key && old.startsWith('dice-1.0.') && old.endsWith('-final-'+scope))await caches.delete(old)
}
await caches.delete(self.registration?.scope.endsWith('/drive/')?'dice-app-161-trial':'dice-app-152-trial')})()));
self.addEventListener('fetch',e=>{
if(self.registration?.scope===location.origin+'/'&&new URL(e.request.url).pathname.startsWith('/drive/'))return;
if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)
e.respondWith(caches.open(key).then(async c=>await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreVary:true})||fetch(e.request)))
});
