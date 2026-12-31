(() => {
 'use strict';
 let pending=null;
 const help=document.getElementById('hub-install-help'),btn=document.getElementById('hub-install'),status=document.getElementById('hub-install-status');
 const t=(en,ms)=>document.documentElement.lang==='ms'?ms:en;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e});
 window.addEventListener('appinstalled',()=>{pending=null;status.textContent=t('Hub installation completed.','Pemasangan hub selesai.');});
 btn?.addEventListener('click',async()=>{
   if(!pending){help.open=true;return}
   const p=pending;pending=null;
   try{await p.prompt();const choice=await p.userChoice;status.textContent=choice.outcome==='accepted'?t('Installation accepted.','Pemasangan diterima.'):t('Installation dismissed.','Pemasangan dibatalkan.')}catch{help.open=true}
 });
 if(location.origin==='https://grympha.github.io'&&'serviceWorker' in navigator)navigator.serviceWorker.register('/hub/sw.js',{scope:'/hub/',updateViaCache:'none'}).catch(()=>{});
})();
