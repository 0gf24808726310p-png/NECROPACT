(() => {
 'use strict';
 const title=document.getElementById('np-title'), start=document.getElementById('np-start');
 const music=new Audio('./np-title-bgm.mp3');
 music.loop=true; music.preload='metadata'; music.volume=0.55;
 let unlocked=false;
 start.textContent='TAP TO ENABLE SOUND';
 function play(){if(!title.hidden&&!document.hidden)music.play().catch(()=>{});}
 title.addEventListener('click',e=>{
  if(title.hidden||unlocked)return;
  e.preventDefault();e.stopImmediatePropagation();
  unlocked=true;start.textContent='TAP TO START';play();
 },true);
 new MutationObserver(()=>{
  if(title.hidden){music.pause();music.currentTime=0;}
  else if(unlocked)play();
 }).observe(title,{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(unlocked)play();});
 window.addEventListener('pagehide',()=>music.pause());
 window.addEventListener('pageshow',()=>{if(unlocked)play();});
})();
