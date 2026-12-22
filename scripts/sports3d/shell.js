/* Shared flow for the 3D sports games (after lineup-family/core.js): daily levels on the home screen, one saved
   state per day and level in the hub's format, the end card, posting a score and the leaderboard.
   A game sets G = {P0, TABLE, LV:[{n,t,sub,col}], sub(lv,saved), open(lv,practice), fmtScore(putts), share()}. */
let G=null;
const keyOf=lv=>G.P0+DAY+'-'+lv;
const savedOf=lv=>ls.get(keyOf(lv),null);
function homeTiles(){const box=$('levels');box.innerHTML='';$('dateline').hidden=false;$('dateline').textContent='#'+(DAY+1)+' · '+new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  G.LV.forEach(L=>{const sv=savedOf(L.n),b=document.createElement('button');b.type='button';b.className='wl';b.dataset.lv=L.n;const done=sv&&sv.st==='done';
    b.innerHTML='<span>'+esc(L.t)+'<small>'+esc(G.sub(L,sv)||L.sub)+'</small></span>'+(done?'<span class="tick">✓</span>':'<span class="go">›</span>');b.onclick=()=>{track('level_open',{level:L.n});G.open(L.n,false);};box.appendChild(b);});
  if(G.practice!==false){const b=document.createElement('button');b.type='button';b.className='wl';b.id='bPrac';b.style.background='var(--c1)';b.innerHTML='<span>Practice<small>New conditions every time</small></span><span class="go">›</span>';b.onclick=()=>G.open('hard',true);box.appendChild(b);}
  const stk=ls.get(G.P0+'streak',{last:-9,count:0}),on=stk.last>=DAY-1&&stk.count>0;$('tStreak').hidden=!on;$('streak').textContent=stk.count;}
function dayDone(){const stk=ls.get(G.P0+'streak',{last:-9,count:0});if(stk.last!==DAY)ls.set(G.P0+'streak',{last:DAY,count:stk.last===DAY-1?stk.count+1:1});}
function goHome3(){closeM('mWin');homeTiles();showHome();}
/* o: {eyebrow,title,big,badge,stats:[[value,label]],note,level,putts,secs,canPost} */
let END=null;
function endCard(o){END=o;$('wEyebrow').textContent=o.eyebrow||'';$('wTitle').textContent=o.title||'';$('wBig').textContent=o.big;$('wBadge').textContent=o.badge||'';$('wNote').textContent=o.note||'';$('wNote').hidden=!o.note;
  $('wStats').innerHTML=(o.stats||[]).map(s=>'<div class="cstat"><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>').join('');
  const posted=ls.get(G.P0+'posted-'+DAY+'-'+o.level,false);$('gp').style.display=o.canPost&&!posted&&SB_URL?'':'none';$('nm').value=getName();$('postedNote').hidden=!(o.canPost&&posted);if(posted)$('postedNote').textContent='✓ You’re on today’s leaderboard.';
  $('bWAgain').hidden=!o.again;if(o.again)$('bWAgain').textContent=o.again;const i=G.LV.findIndex(L=>L.n===o.level),nx=o.canPost?G.LV[i+1]:null;$('bNext').hidden=!nx;if(nx){$('bNext').textContent='Next: '+nx.t;$('bNext').onclick=()=>{closeM('mWin');G.open(nx.n,false);};}
  openM('mWin');}
function bindShell(){
  $('bPost').onclick=async function(){const o=END;if(!o)return;const name=cleanName($('nm').value);if(!name){toast('Type a name first');return;}setName(name);this.disabled=true;
    const r=await postRow(G.TABLE,{day:DAY,level:o.level,name,secs:Math.max(5,Math.round(o.secs||5)),hints:0,pid:pid(),putts:Math.max(0,Math.min(32000,Math.round(o.putts)))});
    if(r==='ok'){ls.set(G.P0+'posted-'+DAY+'-'+o.level,true);$('gp').style.display='none';$('postedNote').hidden=false;$('postedNote').textContent='✓ You’re on today’s leaderboard as '+name+'.';track('post_score');}
    else toast(r==='offline'?'Offline – try again later':r&&r!=='fail'?'Could not post: '+r:'Could not post right now',2600);this.disabled=false;};
  let lbLv='easy';const openLb=async lv=>{lbLv=lv||lbLv;openM('mLb');$('lbLv').innerHTML=G.LV.map(L=>'<button type="button" class="'+(L.n===lbLv?'on':'')+'" data-l="'+L.n+'">'+esc(L.t)+'</button>').join('');$('lbLv').querySelectorAll('button').forEach(b=>b.onclick=()=>openLb(b.dataset.l));
    $('lbBody').innerHTML='<p class="lbn" style="text-align:center">Loading…</p>';const rows=await lbRows(G.TABLE,'select=name,putts,secs&day=eq.'+DAY+'&level=eq.'+lbLv+'&order=putts.asc,secs.asc&limit=50');$('lbBody').innerHTML=lbTable(rows,x=>'<b>'+esc(G.fmtScore(x.putts,lbLv))+'</b>');};
  $('bLb').onclick=()=>openLb();$('bLbOpen').onclick=()=>{closeM('mWin');openLb(END&&END.level);};
  $('bHow').onclick=$('bHelp').onclick=()=>openM('mHow');$('bBack').onclick=$('bWHome').onclick=()=>{if(G.leave)G.leave();goHome3();};
  $('bShare').onclick=()=>shareText(G.share(),'Result copied');$('bWAgain').onclick=()=>{closeM('mWin');if(G.again)G.again();};
  $('bSeeBoard').onclick=()=>{closeM('mWin');window.scrollTo(0,0);};$('bRes').onclick=()=>{if(END)openM('mWin');};}
function cvSize(ratio,maxW){const w=Math.max(260,Math.min(document.documentElement.clientWidth-16,maxW||420)-4);return [w,Math.round(w*(ratio||.8))];}
