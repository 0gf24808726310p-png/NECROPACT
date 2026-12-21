(() => {
 'use strict';
 const n=id=>document.getElementById(id), title=n('np-title'), home=n('np-home'), start=n('np-start'), arena=n('np-arena'), grave=n('grave-overlay'), game=n('game');
 const tracks={title:'./np-title-bgm.mp3',home:'./np-home-bgm.mp3',battle:'./np-battle-bgm.mp3'};
 const music=new Audio(tracks.title); music.loop=true; music.preload='metadata';
 const key='necropact-audio-v1'; let prefs={bgm:55,se:70,mute:false};
 try {const p=JSON.parse(localStorage.getItem(key)); if(p){for(const k of ['bgm','se'])if(Number.isFinite(p[k]))prefs[k]=Math.max(0,Math.min(100,p[k]));prefs.mute=p.mute===true;}}catch{}
 let unlocked=false,current='title',wanted=null,seq=0,frame=0,gain=0,ctx=null,source=null,bus=null;
 function level(v){gain=v;if(bus)bus.gain.value=v;else {music.volume=v;music.muted=prefs.mute||v===0;}}
 function unlock(){try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(C){ctx=new C();bus=ctx.createGain();bus.gain.value=gain;source=ctx.createMediaElementSource(music);source.connect(bus);bus.connect(ctx.destination);}}if(ctx?.state==='suspended')ctx.resume().catch(()=>{});}catch{}}
 const target=()=>prefs.mute?0:prefs.bgm/100;
 function fade(to,ms,token,done){cancelAnimationFrame(frame);const from=gain,t=performance.now();function tick(now){if(token!==seq)return;const f=Math.min(1,(now-t)/ms);level(from+(to-from)*f);if(f<1)frame=requestAnimationFrame(tick);else if(done)done();}frame=requestAnimationFrame(tick);}
 function play(){music.play().catch(()=>{});}
 function sync(){const next=!grave.hidden?null:!title.hidden?'title':!home.hidden?'home':!arena.hidden&&!over?'battle':null;
  const desired=unlocked&&!document.hidden?next:null;
  if(desired===wanted)return;wanted=desired;const token=++seq;
  const change=()=>{if(token!==seq)return;music.pause();if(!desired)return;if(current!==desired){music.src=tracks[desired];current=desired;}level(0);play();fade(target(),450,token);};
  if(music.paused||gain===0||document.hidden){cancelAnimationFrame(frame);change();}else fade(0,300,token,change);
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(prefs));}catch{} if(wanted&&current===wanted&&!music.paused){cancelAnimationFrame(frame);level(target());}else if(!wanted)level(0);}
 start.textContent='TAP TO ENABLE SOUND';level(0);
 title.addEventListener('click',e=>{if(title.hidden||unlocked)return;e.preventDefault();e.stopImmediatePropagation();unlocked=true;unlock();start.textContent='TAP TO START';sync();},true);
 const observer=new MutationObserver(sync);for(const screen of [title,home,arena,grave])observer.observe(screen,{attributes:true,attributeFilter:['hidden']});observer.observe(game,{childList:true,subtree:true});
 document.addEventListener('click',()=>{if(unlocked){unlock();sync();if(wanted&&current===wanted&&music.paused)play();}});
 document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',()=>{++seq;cancelAnimationFrame(frame);wanted=null;music.pause();level(0);});window.addEventListener('pageshow',sync);
 function settings(){const body=n('np-dialog-body');if(!n('np-speed')||n('np-audio-settings'))return;const box=document.createElement('section');box.id='np-audio-settings';box.style.cssText='border-top:1px solid #77648e;padding-top:10px;margin-top:10px';box.innerHTML='<h3>音響設定</h3><label>BGM音量 <output id="np-bgm-value"></output><input id="np-bgm-volume" type="range" min="0" max="100" step="1"></label><label>SE音量 <output id="np-se-value"></output><input id="np-se-volume" type="range" min="0" max="100" step="1"></label><label>すべての音をミュート <input id="np-mute" type="checkbox"></label><small>SEは今後追加予定です。</small>';body.insertBefore(box,body.querySelector('.np-actions'));for(const k of ['bgm','se']){const el=n('np-'+k+'-volume'),out=n('np-'+k+'-value');el.value=prefs[k];out.textContent=prefs[k]+'%';el.oninput=()=>{prefs[k]=Number(el.value);out.textContent=prefs[k]+'%';save();};}n('np-mute').checked=prefs.mute;n('np-mute').onchange=()=>{prefs.mute=n('np-mute').checked;save();};}
 new MutationObserver(settings).observe(n('np-dialog-body'),{childList:true});
 const sounds=new Map();window.NPAudio={registerSE(name,url){sounds.set(name,url);},async playSE(name){if(!unlocked||prefs.mute||!prefs.se||document.hidden||!sounds.has(name))return;try{if(!ctx)return;const r=await fetch(sounds.get(name));const buffer=await ctx.decodeAudioData(await r.arrayBuffer());if(prefs.mute||document.hidden)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer;g.gain.value=prefs.se/100;s.connect(g);g.connect(ctx.destination);s.start();}catch{}}};
})();
