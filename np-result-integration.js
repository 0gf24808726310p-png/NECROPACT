(()=>{
 const arena=document.getElementById('np-arena'), grave=document.getElementById('grave-overlay'), game=document.getElementById('game');
 const host=document.createElement('div');host.id='np-result-host';host.hidden=true;document.body.append(host);
 let cleanup=null, shown=null;
 function hide(){if(cleanup)cleanup();cleanup=null;host.hidden=true;}
 function sync(){
  if(!over){hide();shown=null;return;}
  if(arena.hidden||!grave.hidden){hide();return;}
  if(shown===P)return;
  shown=P;closeGrave();closeDetail();host.hidden=false;
  cleanup=NecroResult.show(host,{outcome:P.hp<=0?'lose':'win',avatar:document.getElementById('avatar').value==='1'?'female':'male',onRematch:async()=>{hide();await window.npNewBattle();},onHome:()=>{hide();document.getElementById('np-arena-home').click();}});
 }
 const observer=new MutationObserver(sync);observer.observe(game,{childList:true});for(const el of [arena,grave])observer.observe(el,{attributes:true,attributeFilter:['hidden']});sync();
})();
