(() => {
 'use strict';
 const n=id=>document.getElementById(id), main=n('np-dialog-body'), panel=n('np-dialog'), modal=panel.querySelector('[role=dialog]');
 const fields=['choice','sleeve','avatar','cpu-speed','effects-off'];
 const initial={name:'ネクロマンサー'}, storage='necropact-home-preview-v1';
 let state={...initial}, mode='title', source=null, played=false, currentPanel='';
 try { const raw=JSON.parse(localStorage.getItem(storage)||'null'); if(raw&&typeof raw==='object') state={...initial,...raw}; } catch {}
 function save(){try{localStorage.setItem(storage,JSON.stringify(state))}catch{}}
 function sync(){
  for(const id of fields){
   const e=n(id), val=state[id];
   if(e.type==='checkbox'){if(typeof val==='boolean')e.checked=val;}
   else if(typeof val==='string'&&Array.from(e.options).some(o=>o.value===val))e.value=val;
  }
  setCPUSpeed(n('cpu-speed').value);
  preview();
  n('np-home-avatar').src=AVATARS[Number(n('avatar').value)];
  n('np-player-name').textContent=String(state.name||initial.name).slice(0,20);
 }
 for(const id of fields) n(id).addEventListener('change', () => {const f=n(id);state[id]=f.type==='checkbox'?f.checked:f.value;save();sync();});
 function screen(to){
  if(!panel.hidden) closePanel(false);
  mode=to;
  for(const id of ['title','home','arena']) n('np-'+id).hidden=id!==to;
  document.body.classList.toggle('np-front',to!=='arena');
  if(to==='home'){ sync(); n('np-battle-menu').focus({preventScroll:true}); }
  else if(to==='arena'){n('np-arena-home').focus({preventScroll:true});}
  window.scrollTo(0,0);
 }
 let opening=false;
 window.npNewBattle=async function(){
  if(opening)return; opening=true;
  const fx=window.NecroGraveAwakening, side=fx.drawFirstSide();
  const overlay=n('grave-overlay'); closePanel(false); cpuEpoch++; cpuBusy=false; clearAttackVector(); cpuHide();
  overlay.hidden=false;
  try { await fx.play(n('grave-stage'),{leftName:state.name,rightName:'CPU',firstSide:side}); } catch(e){console.warn(e);}
  finally {overlay.hidden=true;}
  try {screen('arena');start(side==='left'?'P':'E');played=true;} finally {opening=false;}
 };
 function options(id, target){
  const e=n(id);if(!target)return;
  for(const o of e.options)target.append(new Option(o.text,o.value,false,o.value===e.value));
 }
 function bindChoice(id,target){
  options(id,target);target.addEventListener('change',()=>{n(id).value=target.value; n(id).dispatchEvent(new Event('change')); if(id==='avatar'&&played)render();});
 }
 function closePanel(restore=true){
  panel.hidden=true; currentPanel=''; if(restore && source && source.isConnected) source.focus({preventScroll:true}); source=null;
 }
 function put(title,html){n('np-dialog-title').textContent=title; main.innerHTML=html;}
 function show(key,opener){
  source=opener||document.activeElement; currentPanel=key;panel.hidden=false;
  if(key==='profile'){
   put('プロフィール','<p class="np-panel-note">名前とアバターは、このブラウザの設定に保存されます。</p><form id="np-profile-form"><label>名前<input id="np-name-input" type="text" maxlength="20" autocomplete="off" required></label><label>アバター<select id="np-avatar-choice"></select></label><div class="np-actions"><button class="np-action" type="submit">保存</button></div></form>');
   n('np-name-input').value=state.name||initial.name; options('avatar',n('np-avatar-choice'));
   n('np-profile-form').onsubmit=e=>{e.preventDefault();state.name=n('np-name-input').value.trim().slice(0,20)||initial.name;n('avatar').value=n('np-avatar-choice').value;state.avatar=n('avatar').value;save();sync();if(played)render();closePanel();};
  }else if(key==='battle'){
   put('対戦メニュー','<p class="np-panel-note">CPU対戦またはオンライン接続試験を選択してください。</p><label>契約死者<select id="np-battle-deck"></select></label><div class="np-actions">'+(played&&!over?'<button id="np-resume" type="button">続きから</button>':'')+'<button class="np-action" id="np-play" type="button">CPU対戦を始める</button><button id="np-online" type="button">オンライン対戦（接続試験）</button></div>');
   bindChoice('choice',n('np-battle-deck'));
   n('np-online').onclick=()=>{window.location.href='./online.html';};
   if(played&&!over)n('np-resume').onclick=()=>screen('arena');
   n('np-play').onclick=()=>{
    if(played&&!over&&!window.confirm('現在の対戦を終了して、新規対戦を始めますか？'))return;
    window.npNewBattle();
   };
  }else if(key==='decks'||key==='cards'){
   put(key==='decks'?'デッキ編成':'カード一覧',
    '<p class="np-panel-note">'+(key==='decks'?'初期デッキを選んで収録カードを確認できます。カードの入れ替えは未実装です。':'デッキごとの収録カードと契約死者のイラストを確認できます。')+'</p><label>デッキ<select id="np-list-deck"></select></label><div id="np-list" class="np-cards"></div><div id="np-card-info" class="np-card-info" aria-live="polite"></div>');
   if(key==='decks')bindChoice('choice',n('np-list-deck'));else options('choice',n('np-list-deck'));
   n('np-list-deck').addEventListener('change',renderList);renderList();
  }else if(key==='shop'){
   put('ショップ','<p class="np-panel-note">ショップと所持通貨はまだ実装されていません。このバージョンで購入や課金は発生しません。</p>');
  }else if(key==='settings'){
   put('設定','<label>CPU速度<select id="np-speed"></select></label><label>スリーブ<select id="np-sleeve"></select></label><label>対戦演出を省略<input id="np-fx" type="checkbox"></label><div class="np-actions"><button id="np-to-title" type="button">タイトルへ戻る</button></div>');
   bindChoice('cpu-speed',n('np-speed'));bindChoice('sleeve',n('np-sleeve')); n('np-fx').checked=n('effects-off').checked;
   n('np-fx').onchange=()=>{n('effects-off').checked=n('np-fx').checked;n('effects-off').dispatchEvent(new Event('change'));}; n('np-to-title').onclick=()=>{screen('title');n('np-start').focus({preventScroll:true});};
  }
  n('np-dialog-close').focus({preventScroll:true});
 }
 const cachedLists=new Map();
 function renderList(){
  const k=n('np-list-deck').value;
  if(!cachedLists.has(k)){
   const pv=player(k), counts=new Map();
   for(const x of pv.deck){const q=counts.get(x.n)||{x,count:0};q.count++;counts.set(x.n,q);}
   const order=new Map(D.map((d,i)=>[d[0],i]));
   cachedLists.set(k,[{x:{n:k},count:1,boss:true},...Array.from(counts.values()).sort((a,b)=>order.get(a.x.n)-order.get(b.x.n))]);
  }
  const cards=cachedLists.get(k), list=n('np-list'), info=n('np-card-info');list.replaceChildren();info.textContent='';
  for(const {x,count,boss} of cards){
   const tile=document.createElement('div');tile.className='np-catalog-card';
   const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label',x.n+'の詳細');
   const url=DECK_ART[k]?.[x.n]||ART[x.n];
   if(url){const img=document.createElement('img');img.loading='lazy';img.alt='';img.src=url;btn.append(img);}
   const name=document.createElement('strong');name.textContent=x.n;btn.append(name);tile.append(btn);
   const sub=document.createElement('small');sub.textContent=boss?'契約死者':('収録 '+count+' 枚');tile.append(sub);
   btn.onclick=()=>{info.textContent=x.n+'\n'+(boss?('契約死者 ／ 魂 '+(k==='魂の救済者'?7:4)+' ／ '+stats[k].join(' / ')+'\n'+(effects[k]||'')):('魂 '+x.c+(typeof x.a==='number'&&typeof x.h==='number'?' ／ '+x.a+' / '+x.h:'')+'\n'+(effects[x.n]||x.desc||'')));info.scrollIntoView({block:'nearest'});};
   list.append(tile);
  }
 }
 for(const btn of document.querySelectorAll('[data-panel]'))btn.addEventListener('click',()=>show(btn.dataset.panel,btn));
 n('np-start').onclick=()=>screen('home'); n('np-title').onclick=e=>{if(e.target===n('np-title')||e.target.closest('.np-title-frame'))screen('home');};
 n('np-dialog-close').onclick=()=>closePanel(); n('np-arena-home').onclick=()=>{closeGrave();closeDetail();screen('home');};
 panel.onclick=e=>{if(e.target===panel)closePanel();};
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();closePanel();return;}
  if(e.key!=='Tab')return;
  const controls=Array.from(modal.querySelectorAll('button:not([disabled]), select, input')).filter(el=>el.getClientRects().length);
  if(!controls.length)return;
  const first=controls[0],last=controls.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 });
 sync();
})();
