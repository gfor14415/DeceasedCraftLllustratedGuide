/* 亡者世界 · 仅处理本图鉴的静态资源，不缓存 API、用户信息和其他站点。 */
const PREFIX = "wz-field:" + self.registration.scope + ":";
const CACHE = PREFIX + "guide-camp-5-11-22-r48";
const CORE = [
  "./index.html",
  "./manifest.webmanifest",
  "./css/blocks.css",
  "./css/app.css",
  "./css/base.css",
  "./css/art.css",
  "./css/interaction.css",
  "./css/guide.css",
  "./js/config.js",
  "./data/loot.js",
  "./data/textures.js",
  "./data/guides.js",
  "./data/craft.js",
  "./data/gunsmith.js",
  "./js/seed.js",
  "./js/music.js",
  "./js/gunsmith.js",
  "./data/building_content.js",
  "./data/changelog.js",
  "./data/monsters-difficulty.js",
  "./data/monster-spawn-tiers.js",
  "./data/horde-buildings.js",
  "./data/beta-art.js",
  "./js/art.js",
  "./data/garage.js",
  "./data/vehicle-build.js",
  "./js/lazy-lab.js",
  "./js/app.js",
  "./js/community-media.js",
  "./fonts/fusion-pixel-10px-monospaced-latin.otf.woff2",
  "./fonts/fusion-pixel-10px-monospaced-zh_hans.otf.woff2",
  "./icons/icon.svg",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const req=p=>new Request(new URL(p,self.registration.scope));
  for(let i=0;i<CORE.length;i+=16)await cache.addAll(CORE.slice(i,i+16).map(req));
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  const req=event.request,scope=self.registration.scope;
  if(req.method!=="GET"||!req.url.startsWith(scope))return;
  const path=req.url.slice(scope.length).split(/[?#]/)[0];
  if(path.startsWith("api/")|| (path && !/\.(js|json|txt|html|css|woff2?|ttf|m4a|mp3|png|jpe?g|gif|svg|webp|webmanifest)$/i.test(path)))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const key=path?scope+path:scope+"index.html";
    let cached=await cache.match(key);
    if(!cached){
      const live=await fetch(req);
      if(live.ok && !req.headers.get("range") && path!=="images/manifest.json"){
        const len=Number(live.headers.get("content-length")||0);
        if(len>=0 && len<40*1024*1024){ try{await cache.put(key,live.clone())}catch(_){} }
      }
      return live;
    }
    const range=req.headers.get("range");
    if(range && (path.endsWith(".m4a")||path.endsWith(".mp3"))){
      const parts=/^bytes=([0-9]*)-([0-9]*)$/.exec(range);
      if(!parts)return fetch(req);
      const data=await cached.blob(),size=data.size;
      const start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]));
      const end=parts[1]&&parts[2]?Math.min(size-1,Number(parts[2])):size-1;
      if(start>end)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
      return new Response(data.slice(start,end+1),{status:206,headers:{"Content-Type":data.type||(path.endsWith(".mp3")?"audio/mpeg":"audio/mp4"),"Content-Length":String(end-start+1),"Accept-Ranges":"bytes","Content-Range":"bytes "+start+"-"+end+"/"+size}});
    }
    return cached;
  })());
});
