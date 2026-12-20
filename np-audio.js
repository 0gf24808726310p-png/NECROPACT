(() => {
 'use strict';
 const title=document.getElementById('np-title'), home=document.getElementById('np-home'), start=document.getElementById('np-start');
 const tracks={title:'./np-title-bgm.mp3',home:'./np-home-bgm.mp3'};
 const music=new Audio(tracks.title);
 music.loop=true; music.preload='metadata'; music.volume=0.55;
 let unlocked=false, current='title';
 start.textContent='TAP TO ENABLE SOUND';
 function sync(){
  const next=!title.hidden?'title':!home.hidden?'home':null;
  if(!unlocked||document.hidden||!next){music.pause();return;}
  if(current!==next){music.pause();music.src=tracks[next];current=next;}
  if(music.paused)music.play().catch(()=>{});
 }
 title.addEventListener('click',e=>{
  if(title.hidden||unlocked)return;
  e.preventDefault();e.stopImmediatePropagation();
  unlocked=true;start.textContent='TAP TO START';sync();
 },true);
 const observer=new MutationObserver(sync);
 for(const screen of [title,home])observer.observe(screen,{attributes:true,attributeFilter:['hidden']});
 // Retry within the original user gesture after screen navigation, including Safari.
 document.addEventListener('click',()=>{if(unlocked)sync();});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>music.pause());
 window.addEventListener('pageshow',sync);
})();
