(() => {
 'use strict';
 const title=document.getElementById('np-title'), home=document.getElementById('np-home'), start=document.getElementById('np-start');
 const arena=document.getElementById('np-arena'), grave=document.getElementById('grave-overlay'), game=document.getElementById('game');
 const tracks={title:'./np-title-bgm.mp3',home:'./np-home-bgm.mp3',battle:'./np-battle-bgm.mp3'};
 const music=new Audio(tracks.title);
 music.loop=true; music.preload='metadata'; music.volume=0.55;
 let unlocked=false, current='title';
 start.textContent='TAP TO ENABLE SOUND';
 function sync(){
  const next=!grave.hidden?null:!title.hidden?'title':!home.hidden?'home':!arena.hidden&&!over?'battle':null;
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
 for(const screen of [title,home,arena,grave])observer.observe(screen,{attributes:true,attributeFilter:['hidden']});
 observer.observe(game,{childList:true,subtree:true});
 // Retry within the original user gesture after screen navigation, including Safari.
 document.addEventListener('click',()=>{if(unlocked)sync();});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>music.pause());
 window.addEventListener('pageshow',sync);
})();
