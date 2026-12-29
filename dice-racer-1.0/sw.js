const files=["./", "game.js", "icon.png","apple-touch-icon.png", "app.webmanifest", "prep.mp3", "snake2.mp3", "snake2Drums.mp3", "bull2.mp3", "desert.mp3", "adventure.mp3", "bull2Drums.mp3", "machine.mp3", "hound1Drums.mp3", "hit.mp3", "wing.mp3", "hound2.mp3", "lose.mp3", "gate.mp3", "desertDrums.mp3", "sea.mp3", "sun.mp3", "build.mp3", "garage.mp3", "bull1.mp3", "win.mp3", "staff.mp3", "hound1.mp3", "coast.mp3", "menu-sunrise.mp3", "snake1.mp3", "hound2Drums.mp3", "snake1Drums.mp3", "coastDrums.mp3", "wheel.mp3", "bull1Drums.mp3"],key='dice-1.0-pages-'+(self.registration?.scope||'local');
self.addEventListener('install',e=>e.waitUntil((async()=>{
const c=await caches.open(key);
for(let i=0;i<files.length;i+=5)await Promise.all(files.slice(i,i+5).map(async path=>{
const r=await fetch(path,{cache:'reload'});
if(!r.ok||r.redirected||(path!=='./'&&/text\/html/.test(r.headers.get('content-type'))))throw Error(path);
await c.put(path,r)
}));
await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();await caches.delete(self.registration?.scope.endsWith('/drive/')?'dice-app-161-trial':'dice-app-152-trial')})()));
self.addEventListener('fetch',e=>{
if(self.registration?.scope===location.origin+'/'&&new URL(e.request.url).pathname.startsWith('/drive/'))return;
if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)
e.respondWith(caches.open(key).then(async c=>await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreVary:true})||fetch(e.request)))
});
