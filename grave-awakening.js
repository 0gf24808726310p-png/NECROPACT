/* NECROPACT / 墓場の目覚め. Presentation only: the caller owns turn order. */
(function(root) {
  'use strict';
  const runs = new WeakMap();
  const assets = Object.freeze({
    graveyard:'./ga-graveyard.webp', headstone:'./ga-headstone.webp',
    skeleton:'./ga-skeleton.webp', dust:'./ga-dust.webp', debris:'./ga-debris.webp'
  });
  const timing = Object.freeze({shake:620, rise:1440, label:2070, done:3000});

  function drawFirstSide(coin) {
    // Floor-free unsigned bit: exactly half of getRandomValues outputs are each side.
    if (typeof coin === 'function') {
      const v=coin();
      if (v!==0 && v!==1) throw new RangeError('The test coin must return 0 or 1');
      return v===0 ? 'left' : 'right';
    }
    const binary = new Uint8Array(1);
    root.crypto.getRandomValues(binary);
    return (binary[0] & 1) === 0 ? 'left' : 'right';
  }
  function element(tag, className) {
    const x=root.document.createElement(tag);
    if(className) x.className=className;
    return x;
  }
  function image(className,url) {
    const x=element('img',className); x.alt=''; x.draggable=false; x.src=url;
    return x;
  }
  function cleanName(s,fallback) {
    const name=String(s??'').trim();
    return Array.from(name||fallback).slice(0,40).join('');
  }
  function prepare(stage, options={}) {
    if(!stage || typeof stage.replaceChildren!=='function') throw new TypeError('A presentation host is required');
    if(runs.has(stage)) throw new Error('Presentation already running');
    const a={...assets,...options.assets};
    const left=cleanName(options.leftName,'ネクロマンサー'),right=cleanName(options.rightName,'CPU');
    stage.classList.add('np-grave-stage');
    stage.dataset.gravePhase='waiting';
    delete stage.dataset.graveWinner;
    const bg=image('np-grave-bg',a.graveyard);
    const shade=element('div','np-grave-shade');
    const caption=element('p','np-grave-caption');caption.textContent='先攻・後攻決定';
    const sides={}; const images=[bg];
    for(const side of ['left','right']) {
      const sideEl = element('div','np-grave-side np-grave-'+side);
      sideEl.dataset.graveSide=side;
      const stone=element('div','np-grave-stone');
      const stoneImage=image('np-grave-stone-art',a.headstone); images.push(stoneImage);
      const name=element('span','np-grave-name'); name.textContent=side==='left'?left:right;
      const label=element('div','np-grave-role');label.hidden=true;
      stone.append(stoneImage,name);
      sideEl.append(stone,label);
      sides[side]={sideEl,label,stone};
    }
    stage.replaceChildren(bg,shade,caption,sides.left.sideEl,sides.right.sideEl);
    return {a,sides,caption,images};
  }
  function notify(fn,name, result) {
    if(typeof fn!=='function') return;
    try {Promise.resolve(fn(name,result)).catch(()=>{});} catch (_) {/* audio cannot interrupt the match */}
  }
  async function decodeImages(images,signal) {
    if(!images.some(i=>typeof i.decode==='function'))return;
    let timeout;
    let abort;
    try {
      await Promise.race([
        Promise.allSettled(images.map(i=>typeof i.decode==='function'?i.decode():null)),
        new Promise(resolve=>{timeout=root.setTimeout(resolve,1000)}),
        new Promise(resolve=>{if(signal){abort=resolve;signal.addEventListener('abort',abort,{once:true});}})
      ]);
    } finally {
      root.clearTimeout(timeout);
      if(signal&&abort)signal.removeEventListener('abort',abort);
    }
  }
  async function play(stage, options={}) {
    const {firstSide,signal,onCue}=options;
    if(firstSide!=='left'&&firstSide!=='right') throw new RangeError('Supply the authoritative firstSide: left or right');
    if(signal?.aborted) throw new DOMException('Presentation cancelled','AbortError');
    const view=prepare(stage,options);
    const result=Object.freeze({firstSide,secondSide:firstSide==='left'?'right':'left'});
    const winner=view.sides[result.firstSide], loser=view.sides[result.secondSide];
    const burst=element('div','np-grave-burst');
    const skeleton=image('np-grave-skeleton',view.a.skeleton);
    const dust=image('np-grave-dust',view.a.dust);
    const debris=image('np-grave-debris',view.a.debris);
    burst.append(skeleton,dust,debris);burst.setAttribute('aria-hidden','true');
    winner.sideEl.insertBefore(burst,winner.stone);
    view.images.push(skeleton,dust,debris);
    const lock={}; runs.set(stage,lock);
    try {
      await decodeImages(view.images,signal);
      if(signal?.aborted) throw new DOMException('Presentation cancelled','AbortError');
      return await new Promise((resolve,reject)=>{
        const ids=[];
        const clean=()=>{ ids.forEach(id=>root.clearTimeout(id));signal?.removeEventListener('abort',cancel); };
        const cancel=()=>{
          clean(); stage.dataset.gravePhase='waiting';burst.remove();
          delete stage.dataset.graveWinner;
          winner.label.hidden=true;loser.label.hidden=true;
          reject(new DOMException('Presentation cancelled','AbortError'));
        };
        signal?.addEventListener('abort',cancel,{once:true});
        const mark=phase=>{stage.dataset.gravePhase=phase;notify(onCue,phase,result);const names={shake:['grave-rumble'],rise:['grave-burst','skeleton-rise'],label:['turn-order']}[phase]||[];for(const name of names)root.NPAudio?.playSE(name);};
        ids.push(root.setTimeout(()=>mark('shake'),timing.shake));
        ids.push(root.setTimeout(()=>{stage.dataset.graveWinner=firstSide;mark('rise');},timing.rise));
        ids.push(root.setTimeout(()=>{
          winner.label.textContent='先攻';winner.label.hidden=false;
          loser.label.textContent='後攻';loser.label.hidden=false;
          mark('label');
        },timing.label));
        ids.push(root.setTimeout(()=>{ clean();mark('done');resolve(result); },timing.done));
        mark('intro');
      });
    } finally {
      if(runs.get(stage)===lock)runs.delete(stage);
    }
  }
  root.NecroGraveAwakening=Object.freeze({drawFirstSide,prepare,play,timing});
})(typeof window==='undefined'?globalThis:window);
