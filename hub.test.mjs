import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const origin='https://grympha.github.io';
test('portal and dedicated hub have different install entry behavior',()=>{
 const root=read('index.html'),hub=read('hub/index.html'),m=JSON.parse(read('hub/manifest.webmanifest'));
 assert(!root.includes('rel="manifest"'));assert(root.includes('href="hub/"'));assert(hub.includes('rel="manifest"'));
 assert.equal(m.id,'/hub/');assert.equal(m.scope,'/hub/');assert.equal(m.start_url,'/hub/');
 for(const i of m.icons){const b=fs.readFileSync(new URL('hub/'+i.src,import.meta.url));assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(b.readUInt32BE(16),Number(i.sizes.split('x')[0]));assert.equal(b.readUInt32BE(20),Number(i.sizes.split('x')[1]))}
});
test('every hub teaser stays in hub and points to the real individual game',()=>{
 for(const slug of ['gaji-challenge','business-adventure','mathquest-applied','sciencequest-applied','scam-shield','road-to-be-legend','mindquest-puzzle-adventure']){
  const home=read('hub/index.html'),detail=read('hub/games/'+slug+'.html');
  assert(home.includes('href="games/'+slug+'.html"'));
  assert(detail.includes('rel="manifest" href="../manifest.webmanifest"'));
  assert(detail.includes('href="'+origin+'/'+slug+'/" target="_blank"'));
 }
});
test('hub service worker precaches only hub routes and shared catalogue resources; other games untouched',async()=>{
 const handlers={},map=new Map(),deleted=[];
 const caches={open:async()=>({addAll:async reqs=>{for(const r of reqs){const p=new URL(r.url,origin).pathname;const f=p==='/hub/'?'hub/index.html':p.slice(1);assert(fs.existsSync(new URL(f,import.meta.url)),f);map.set(p,r.url)}},match:async k=>map.get(k),put:async()=>{}}),keys:async()=>['beyond-games-hub-shell-old','gaji-pages-shell-old','scam-shield-offline-old'],delete:async k=>deleted.push(k)};
 const self={location:{origin},addEventListener:(k,h)=>handlers[k]=h,skipWaiting:()=>{},clients:{claim:()=>{}}};
 class Req{constructor(url){this.url=new URL(url,origin).href}}
 vm.runInNewContext(read('hub/sw.js'),{self,caches,URL,Request:Req,Response:{error:()=>null},fetch:async()=>{throw Error('offline')}});
 let promise;handlers.install({waitUntil:x=>promise=x});await promise;handlers.activate({waitUntil:x=>promise=x});await promise;assert.deepEqual(deleted,['beyond-games-hub-shell-old']);
 for(const path of ['/','/business-adventure/','/gaji-challenge/','/scam-shield/','/road-to-be-legend/','/mathquest-applied/','/sciencequest-applied/','/mindquest-puzzle-adventure/']){
  let called=false;handlers.fetch({request:{url:origin+path,method:'GET',mode:'navigate'},respondWith:()=>called=true});assert(!called,path);
 }
 let r;handlers.fetch({request:{url:origin+'/hub/',method:'GET',mode:'navigate'},respondWith:x=>r=x});assert(await r);
});

const catalog=html=>[...html.matchAll(/class="game-btn"|class="btn game-btn" href="games\/([^"]+)\.html"/g)].map(x=>x[1]).filter(Boolean).sort();
const parity=(root,hub)=>assert.deepEqual(catalog(root),catalog(hub));
test('entire catalogue parity and seven teasers, including negative root-only regression',()=>{
 const root=read('index.html'),hub=read('hub/index.html');parity(root,hub);assert.equal(catalog(root).length,7);assert.throws(()=>parity(root,hub.replace('href="games/mindquest-puzzle-adventure.html"','href="games/missing.html"')));
 for(const slug of catalog(root)){const detail=read('games/'+slug+'.html'),mirror=read('hub/games/'+slug+'.html');assert(detail.includes('href="'+origin+'/'+slug+'/" target="_blank"'));assert(mirror.includes('href="'+origin+'/'+slug+'/" target="_blank"'));assert(read('hub/sw.js').includes('/hub/games/'+slug+'.html'));assert(read('hub/sw.js').includes('/assets/'+slug+'.png'))}
 assert(read('hub/sw.js').includes('/style.css?v=7'));assert(read('hub/sw.js').includes('/app.js?v=3'));assert(read('hub/sw.js').includes('/analytics.js'))
});
