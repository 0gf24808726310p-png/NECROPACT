(function(w){
const mounts=new WeakMap();
function show(host,o){
if(!['win','lose'].includes(o.outcome)||!['male','female'].includes(o.avatar))throw new RangeError('Invalid outcome or avatar');
mounts.get(host)?.();
const win=o.outcome==='win';
const el=document.createElement('section');el.className='np-result np-result--'+o.outcome;el.tabIndex=-1;el.setAttribute('aria-label',win?'勝利':'敗北');
const asset=o.assets||'./result-';
el.innerHTML='<img class="np-result-bg" alt=""><div class="np-result-fx" aria-hidden="true"></div><img class="np-result-avatar" alt=""><h1 class="np-result-title"></h1><div class="np-result-buttons"><button type="button">再戦</button><button type="button">ホームへ</button></div>';
el.querySelector('.np-result-bg').src=asset+o.outcome+'-bg.webp';
el.querySelector('.np-result-avatar').src=asset+o.avatar+'-'+o.outcome+'.webp';
el.querySelector('h1').textContent=win?'WIN':'LOSE';
const [rematch,home]=el.querySelectorAll('button');
let clicked=false,timer,sound,firstFrame,secondFrame;
function invoke(fn){if(!clicked&&typeof fn==='function'){clicked=true;try{Promise.resolve(fn()).catch(()=>{clicked=false;});}catch(_){clicked=false;}}}
rematch.onclick=()=>invoke(o.onRematch);home.onclick=()=>invoke(o.onHome);
function cue(label){try{Promise.resolve(o.onCue?.(label,o.outcome)).catch(()=>{});}catch(_){}}
function cleanup(){clearTimeout(timer);clearTimeout(sound);cancelAnimationFrame(firstFrame);cancelAnimationFrame(secondFrame);el.remove();if(mounts.get(host)===cleanup)mounts.delete(host);}
mounts.set(host,cleanup);host.append(el);el.focus({preventScroll:true});
firstFrame=requestAnimationFrame(()=>{secondFrame=requestAnimationFrame(()=>{el.dataset.reveal='yes';cue('start');sound=setTimeout(()=>cue('title'),520);timer=setTimeout(()=>cue('ready'),2400);});});
return cleanup;
}
w.NecroResult=Object.freeze({show});
})(window);
