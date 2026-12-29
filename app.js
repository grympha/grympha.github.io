'use strict';
const key='beyond-games-portal-language-v1', items=[...document.querySelectorAll('[data-bm]')], english=new Map(items.map(el=>[el,el.innerHTML]));
const language=document.getElementById('language'),share=document.getElementById('share'),status=document.getElementById('share-status');
let lang='en';try{if(localStorage.getItem(key)==='ms')lang='ms'}catch{}
function renderLanguage(){document.documentElement.lang=lang;for(const el of items){if(lang==='ms')el.textContent=el.dataset.bm;else el.innerHTML=english.get(el)}language.textContent=lang==='en'?'BM':'EN';language.setAttribute('aria-label',lang==='en'?'Tukar ke Bahasa Melayu':'Switch to English');status.textContent='';}
language.addEventListener('click',()=>{lang=lang==='en'?'ms':'en';try{localStorage.setItem(key,lang)}catch{}renderLanguage()});renderLanguage();
const filters=[...document.querySelectorAll('[data-filter]')],games=[...document.querySelectorAll('[data-category]')];
for(const btn of filters)btn.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));games.forEach(game=>{game.hidden=btn.dataset.filter!=='all'&&game.dataset.category!==btn.dataset.filter;});});
share.addEventListener('click',async()=>{const url='https://grympha.github.io/';const message={title:'Beyond Games',text:lang==='ms'?'Main. Belajar. Berkembang.':'Play. Learn. Grow.',url};try{if(navigator.share){await navigator.share(message);return}await navigator.clipboard.writeText(url);status.textContent=lang==='ms'?'Pautan disalin!':'Portal link copied!'}catch(e){if(e.name!=='AbortError')status.textContent=lang==='ms'?'Salin pautan: '+url:'Copy this link: '+url}});
