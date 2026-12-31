import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('./analytics.js',import.meta.url),'utf8');
function page({game='business-adventure',preference=null,origin='https://grympha.github.io',blocked=false}={}){
 const listeners={},storage=new Map(preference?[['beyond-games-analytics-consent-v1',preference]]:[]);
 const nodes=[];
 class Element {
   constructor(tag){this.tagName=tag;this.children=[];this.events={};this.style={};this.textContent=''}
   append(...els){this.children.push(...els);for(const e of els)e.parent=this}
   after(e){this.parent.append(e)}
   remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
   setAttribute(k,v){this[k]=v}
   addEventListener(e,f){this.events[e]=f}
   click(){this.events.click?.()}
 }
 const body=new Element('body'),head=new Element('head'),footer=new Element('footer');body.append(footer);
 const doc={currentScript:{dataset:{game}},head,body,documentElement:{lang:'en'},readyState:'complete',referrer:'https://www.linkedin.com/private/user?email=never-send',cookie:'_ga=abc; othergame=xyz',createElement(t){const n=new Element(t);nodes.push(n);return n},querySelector(q){return q==='footer'?footer:null},addEventListener(){}};
 const ctx={document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem(k,v){if(blocked)throw Error('disabled');storage.set(k,v)}},location:{origin,pathname:'/'+game+'/',search:'?utm_source=linkedin&email=private@example.com'},URL,URLSearchParams,MutationObserver:class{observe(){}},addEventListener:(k,f)=>listeners[k]=f};
 ctx.window=ctx;ctx.globalThis=ctx;vm.runInNewContext(code,ctx);
 return {ctx,body,head,nodes,storage,listeners,events:()=>Array.from(ctx.dataLayer||[]).map(x=>Array.from(x)),choose(text){nodes.find(n=>n.tagName==='button'&&n.textContent===text).click()},tags:()=>head.children.filter(n=>n.tagName==='script')};
}
test('default consent never loads or transmits on a visit or game action',()=>{const a=page();a.ctx.BeyondAnalytics.track('game_start');assert.equal(a.tags().length,0);assert.equal(a.events().length,0);assert.equal(a.ctx['ga-disable-G-X6N6TMSZ2H'],true)});
test('decline and persistence do not load tags',()=>{const a=page();a.choose('No thanks');a.ctx.BeyondAnalytics.track('game_start');assert.equal(a.tags().length,0);assert.equal(a.storage.get('beyond-games-analytics-consent-v1'),'off');assert.equal(page({preference:'off'}).tags().length,0)});
test('opt in sends only page view; game_play only on real hook; deduplicated per page',()=>{const a=page();a.choose('Allow analytics');assert.equal(a.tags().length,1);assert.deepEqual(a.events().filter(e=>e[0]==='event').map(e=>e[1]),['page_view']);a.ctx.BeyondAnalytics.track('game_start');a.ctx.BeyondAnalytics.track('game_play');a.ctx.BeyondAnalytics.track('game_milestone');a.ctx.BeyondAnalytics.track('arbitrary_private_data');assert.deepEqual(a.events().filter(e=>e[0]==='event').map(e=>e[1]),['page_view','game_play','game_start','game_milestone']);const payload=JSON.stringify(a.events());assert(!payload.includes('private@example.com'));assert(!payload.includes('/private/user'));assert(payload.includes('linkedin'));assert(payload.includes('business-adventure'));assert(payload.includes('ad_personalization":"denied'))});
test('opting out after accepting prevents future events, including across tabs',()=>{const a=page({preference:'adult-allow'});assert.equal(a.tags().length,1);a.storage.set('beyond-games-analytics-consent-v1','off');a.listeners.storage({key:'beyond-games-analytics-consent-v1'});a.ctx.BeyondAnalytics.track('game_start');assert.equal(a.events().filter(e=>e[0]==='event').length,1);assert.equal(a.ctx['ga-disable-G-X6N6TMSZ2H'],true)});
test('consent cannot track when storage is blocked or on testing origin',()=>{const a=page({blocked:true});a.choose('Allow analytics');a.ctx.BeyondAnalytics.track('game_start');assert.equal(a.tags().length,0);const b=page({origin:'http://localhost:4173',preference:'adult-allow'});b.ctx.BeyondAnalytics.track('game_start');assert.equal(b.tags().length,0)});
test('portal visits are recorded separately but never counted as players',()=>{const a=page({game:'portal',preference:'adult-allow'});a.ctx.BeyondAnalytics.track('game_start');assert.deepEqual(a.events().filter(e=>e[0]==='event').map(e=>e[1]),['page_view'])});
test('all six game IDs accepted; no user content in payload',()=>{for(const g of ['gaji-challenge','business-adventure','mathquest-applied','sciencequest-applied','scam-shield','road-to-be-legend']){const a=page({game:g,preference:'adult-allow'});a.ctx.BeyondAnalytics.track('game_start');const ev=a.events().find(e=>e[1]==='game_play');assert.equal(ev[2].game_id,g);assert.deepEqual(Object.keys(ev[2]).sort(),['campaign_source','game_id','page_location','page_referrer','page_title']);}});
