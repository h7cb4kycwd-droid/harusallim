/* 하루살림 홈 화면 웹앱: 앱 파일을 폰에 보관해 두고 그걸로 열어요. 가계부 기록은 여기 말고 폰 안 저장소에 있어요.
   새 버전은 이 파일이 바뀔 때만 받고, 받아 온 파일이 하루살림이 아니면 받지 않아요. 사이트를 지워도 폰에 있는 앱은 그대로 열려요. */
const V='hrsl-89ff8cb690';
const FILES=['./','index.html','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const got=await Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:'no-cache'});if(!r.ok||r.redirected)throw new Error(f);return[f,r]}));
 const html=await got[0][1].clone().text();
 if(!html.includes('id="hrsl-main"'))throw new Error('not the app');
 const c=await caches.open(V);await Promise.all(got.map(([f,r])=>c.put(f,r)));
 await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hrsl-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(V);
  const hit=(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await c.match('./'):undefined);
  if(hit)return hit;
  try{return await fetch(r)}catch(err){return new Response('인터넷에 연결되지 않았어요. 연결된 뒤 다시 열어 주세요.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})())});
