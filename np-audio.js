(() => {
 'use strict';
 const n=id=>document.getElementById(id), title=n('np-title'), home=n('np-home'), start=n('np-start'), arena=n('np-arena'), grave=n('grave-overlay'), game=n('game');
 const tracks={title:'./np-title-bgm.mp3',home:'./np-home-bgm.mp3',battle:'./np-battle-bgm.mp3',win:'./np-win-bgm.mp3',lose:'./np-lose-bgm.mp3'};
 const music=new Audio(tracks.title); music.loop=true; music.preload='metadata';
 const key='necropact-audio-v1'; let prefs={bgm:55,se:70,mute:false};
 try {const p=JSON.parse(localStorage.getItem(key)); if(p){for(const k of ['bgm','se'])if(Number.isFinite(p[k]))prefs[k]=Math.max(0,Math.min(100,p[k]));prefs.mute=p.mute===true;}}catch{}
 let unlocked=false,current='title',wanted=null,seq=0,frame=0,gain=0,ctx=null,source=null,bus=null;
 function level(v){gain=v; if(bus){bus.gain.value=v;music.volume=1;}else music.volume=v;music.muted=prefs.mute||v===0;}
 function unlock(){try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(C){ctx=new C();}}if(ctx?.state==='suspended')ctx.resume().catch(()=>{});if(ctx&&!source){try{bus=ctx.createGain();bus.gain.value=gain;source=ctx.createMediaElementSource(music);source.connect(bus);bus.connect(ctx.destination);music.volume=1;}catch(e){bus=null;}}}catch{}}
 const target=()=>prefs.mute?0:prefs.bgm/100;
 function fade(to,ms,token,done){cancelAnimationFrame(frame);const from=gain,t=performance.now();function tick(now){if(token!==seq)return;const f=Math.min(1,(now-t)/ms);level(from+(to-from)*f);if(f<1)frame=requestAnimationFrame(tick);else if(done)done();}frame=requestAnimationFrame(tick);}
 function play(){music.play().catch(()=>{});}
 function sync(){const next=!grave.hidden?null:!title.hidden?'title':!home.hidden?'home':!arena.hidden?(over?(P.hp<=0?'lose':'win'):'battle'):null;
  const desired=unlocked&&!document.hidden?next:null;
  if(desired===wanted)return;wanted=desired;const token=++seq;
  const change=()=>{if(token!==seq)return;music.pause();if(!desired)return;if(current!==desired){music.src=tracks[desired];current=desired;music.loop=desired!=='win'&&desired!=='lose';}level(target());if(!music.ended)play();};
  if(music.paused||gain===0||document.hidden){cancelAnimationFrame(frame);change();}else change();
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(prefs));}catch{} level(wanted?target():0);if(seBus)seBus.gain.value=prefs.mute?0:prefs.se/100;}
 start.textContent='TAP TO ENABLE SOUND';level(0);
 title.addEventListener('click',e=>{if(title.hidden||unlocked)return;e.preventDefault();e.stopImmediatePropagation();unlocked=true;unlock();start.textContent='TAP TO START';prepare();sync();},true);
 const observer=new MutationObserver(sync);for(const screen of [title,home,arena,grave])observer.observe(screen,{attributes:true,attributeFilter:['hidden']});observer.observe(game,{childList:true,subtree:true});
 document.addEventListener('click',()=>{if(unlocked){unlock();sync();if(wanted&&current===wanted&&music.paused&&!music.ended)play();}});
 document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',()=>{++seq;cancelAnimationFrame(frame);wanted=null;music.pause();level(0);});window.addEventListener('pageshow',sync);
 function settings(){const body=n('np-dialog-body');if(!n('np-speed')||n('np-audio-settings'))return;const box=document.createElement('section');box.id='np-audio-settings';box.style.cssText='border-top:1px solid #77648e;padding-top:10px;margin-top:10px';box.innerHTML='<h3>音響設定</h3><label>BGM音量 <output id="np-bgm-value"></output><input id="np-bgm-volume" type="range" min="0" max="100" step="1"></label><label>SE音量 <output id="np-se-value"></output><input id="np-se-volume" type="range" min="0" max="100" step="1"></label><label>すべての音をミュート <input id="np-mute" type="checkbox"></label><small>SE音量を離すと試聴できます。</small>';body.insertBefore(box,body.querySelector('.np-actions'));for(const k of ['bgm','se']){const el=n('np-'+k+'-volume'),out=n('np-'+k+'-value');el.value=prefs[k];out.textContent=prefs[k]+'%';el.oninput=()=>{prefs[k]=Number(el.value);out.textContent=prefs[k]+'%';save();};if(k==='se')el.onchange=()=>window.NPAudio.playSE('tap');}n('np-mute').checked=prefs.mute;n('np-mute').onchange=()=>{prefs.mute=n('np-mute').checked;save();};}
 new MutationObserver(settings).observe(n('np-dialog-body'),{childList:true});
 const sounds=new Map(Object.entries({tap:'./se-tap.wav',select:'./se-card-select.wav',draw:'./se-card-draw.wav',turn:'./se-turn-change.wav',"grave-rumble":"./se-grave-rumble.wav","grave-burst":"./se-grave-burst.wav","skeleton-rise":"./se-skeleton-rise.wav","turn-order":"./se-turn-order.wav","summon":"./se-summon.wav","attack":"./se-attack.wav","hit":"./se-hit.wav","destroy":"./se-destroy.wav","guard":"./se-guard.wav","purify":"./se-purify.wav","revive":"./se-revive.wav","sacrifice":"./se-sacrifice.wav","spell":"./se-spell.wav","artifact":"./se-artifact.wav","descent-savior":"./se-descent-savior.wav","descent-master":"./se-descent-master.wav","descent-cauldron":"./se-descent-cauldron.wav","descent-king":"./se-descent-king.wav"}));
 const buffers=new Map();const active=new Map(),last=new Map();let seBus=null;
 function load(name){if(!buffers.has(name)){const promise=fetch(sounds.get(name)).then(r=>{if(!r.ok)throw Error('SE');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(e=>{buffers.delete(name);throw e});buffers.set(name,promise);}return buffers.get(name);}
 function prepare(){if(!ctx)return;if(!seBus){seBus=ctx.createGain();seBus.gain.value=prefs.mute?0:prefs.se/100;seBus.connect(ctx.destination);}for(const name of sounds.keys())load(name).catch(()=>{});}
 window.NPAudio={registerSE(name,url){sounds.set(name,url);buffers.delete(name);},async playSE(name){if(!unlocked||prefs.mute||!prefs.se||document.hidden||!sounds.has(name))return;try{if(!ctx)return;prepare();const b=await load(name);if(prefs.mute||!prefs.se||document.hidden)return;const now=ctx.currentTime;if(now-(last.get(name)??-10)<0.09)return;last.set(name,now);if(active.size>=6)return;const s=ctx.createBufferSource(),g=ctx.createGain();g.gain.value=name.startsWith("descent-")?0.85:0.65;s.buffer=b;s.connect(g);g.connect(seBus);active.set(s,name);s.onended=()=>{active.delete(s);s.disconnect();g.disconnect();};s.start();}catch{}}};
 document.addEventListener('click',e=>{if(!unlocked)return;prepare();const b=e.target.closest?.('button');if(b&&!b.disabled&&!b.matches('.card,.info')&&!b.closest('#detail')&&!b.matches('#np-start'))window.NPAudio.playSE('tap');},true);
})();
