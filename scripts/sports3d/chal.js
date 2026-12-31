/* chal:start — Challenge a friend for the games built on this shell. Race-first, the same as the older games: send a
   link, everyone plays the same daily level, each finish posts a run with vs = race code (tables game_races and
   game_runs). Storage keys match the older games so the hub's "Your challenges" list and the Results button see them:
   <P0>duel-<day>-<level> = {code,name,race,host}, <P0>run-<day>-<level> = my run code, <P0>res-<day>-<level> = my result. */
const SC_OFF=()=>{try{return !SB_URL||!SB_KEY||!G||typeof DU_T!=='undefined';}catch(e){return true;}};
const scG=()=>String(G.TABLE).replace(/_scores$/,''),scTitle=()=>(document.title.split(/ [·|–-] /)[0]||scG()).trim();
const scKey=(lv,k)=>G.P0+k+'-'+DAY+'-'+lv,scGet=lv=>ls.get(scKey(lv,'duel'),null),scRes=lv=>ls.get(scKey(lv,'res'),null),scRun=lv=>ls.get(scKey(lv,'run'),null);
const scLT=lv=>(G.LV.find(L=>L.n===lv)||{t:lv}).t,scDone=lv=>{const s=savedOf(lv);return !!(s&&s.st==='done');};
const scFmt=(p,lv)=>{try{return String(G.fmtScore(p,lv));}catch(e){return '';}};
function scCode(){const c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',a=crypto.getRandomValues(new Uint32Array(8));let s='';for(const x of a)s+=c[x%c.length];return s;}
(function(){const st=document.createElement('style');st.textContent=`
#bDuelHome{background:#ffd23f!important;color:#141414!important;border-color:#141414!important;grid-column:1/-1;justify-content:center;min-height:0;padding:9px 14px!important}#bDuelHome b{font-size:.95rem}
.duraces{grid-column:1/-1;display:flex;flex-direction:column;gap:4px;font:700 .78rem/1.3 var(--body);color:var(--mute,#666);text-align:left}.duraces p{margin:0;padding:6px 10px;border-radius:12px;background:var(--card,#fff);border:1.5px solid var(--line,#ddd)}.duraces b{color:var(--ink,#222)}
.dumenu{position:fixed;inset:0;z-index:80;background:rgba(10,20,35,.45);display:grid;place-items:center;padding:16px}
.dusheet{width:min(100%,420px);max-height:90vh;overflow:auto;background:var(--card,#fff);color:var(--ink,#141414);border:2px solid #141414;border-radius:24px;padding:20px;text-align:center}
.dusheet h2{margin:0 0 6px;font-size:1.25rem}.dusheet>p{margin:0 0 12px;color:var(--mute,#666);font-size:.9rem;line-height:1.4}
.durow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-top:1.5px solid var(--line,#e3e3e3);text-align:left}
.durow span{display:flex;flex-direction:column}.durow small{color:var(--mute,#777);font-weight:600}.durow .btn{flex:none;min-height:36px;padding:4px 14px}
.dusheet>.btn{margin-top:12px}
.ducard{margin:8px 0 4px;text-align:center}.ducard .res{font-weight:800;margin:0 0 4px}.ducard .rep{margin:0 0 6px;font-size:13px;line-height:1.35;color:var(--mute,#666);font-weight:600}.ducard .btn{min-height:38px;padding:6px 16px;font-size:.9rem}
.duban{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:0 0 10px;padding:10px 14px;border-radius:16px;background:#fff6d8;border:1.5px solid #f2c94c;color:#3a2f00;text-align:left}
.duban b{flex:1 1 60%}.duban small{flex:1 1 100%;font-weight:600}.duban .btn{padding:6px 14px}
`;document.head.appendChild(st);})();
/* standings of one race: best score first (lower stored number is better in every shell game), then time */
const scC={};
async function scStand(code,force){const c=scC[code];if(c&&!force&&Date.now()-c.at<20000)return c.rows;
  try{const r=await sb('game_runs?select=code,name,secs,putts&game=eq.'+scG()+'&vs=eq.'+encodeURIComponent(code)+'&order=putts.asc,secs.asc&limit=30');if(!r.ok)throw 0;const rows=await r.json();scC[code]={at:Date.now(),rows};return rows;}catch(e){return c?c.rows:null;}}
function scTxt(lv,d,rows){if(!rows)return 'Results aren’t available right now.';const my=scRun(lv),mine=r=>!!my&&r.code===my;
  if(!rows.length)return scDone(lv)&&scRes(lv)?'Your result is on its way…':scDone(lv)?'Nobody has played yet.':'Nobody has played yet. Your turn.';
  const me=rows.find(mine),oth=rows.filter(r=>!mine(r)),one=(r,i)=>(i+1)+'. '+(mine(r)?'You':esc(r.name))+' '+esc(scFmt(r.putts,lv));
  if(me&&!oth.length)return 'You: '+esc(scFmt(me.putts,lv))+'. Waiting for '+(d.host?'your friends':esc(d.name))+'.';
  const top=rows.slice(0,3).map(one).join(' · ');
  if(!me)return (scDone(lv)?'':'Your turn · ')+top;
  return (mine(rows[0])?'🏆 You’re in front · ':'')+top;}
async function scName(){let nm=cleanName(getName());if(!nm&&window.kaEnsureName){try{nm=cleanName(await window.kaEnsureName());}catch(e){}}return nm;}
/* post my finished result into the race I'm in for this level (once) */
const scBusy={};
async function scUpload(lv){const d=scGet(lv),res=scRes(lv);if(SC_OFF()||!d||!res||scRun(lv)||scBusy[lv])return;scBusy[lv]=1;
  try{const nm=await scName();if(!nm)return;const code=scCode();
    const r=await sb('game_runs',{method:'POST',headers:sbHeaders({Prefer:'return=minimal'}),body:JSON.stringify({game:scG(),code,day:DAY,level:lv,name:nm,secs:Math.max(3,Math.min(86400,Math.round(res.secs||0))),hints:0,vs:d.code,pid:pid(),putts:Math.max(0,Math.min(32000,Math.round(res.putts||0)))})});
    if(r.ok){ls.set(scKey(lv,'run'),code);const m=ls.get('du-mycodes',[]);m.push(code);ls.set('du-mycodes',m.slice(-80));delete scC[d.code];track('challenge_run',{game:scG()});}
    else if(r.status===409)ls.set(scKey(lv,'run'),'other');/* this level's run already went to another race today */
  }catch(e){}finally{scBusy[lv]=0;}}
/* start (or re-share) the race for a level, then play it */
async function scSend(lv){if(SC_OFF())return;let d=scGet(lv);
  if(!d){const nm=await scName();if(!nm){toast('Could not start a race right now. Try again.',2600);return;}const code=scCode();
    try{const r=await sb('game_races',{method:'POST',headers:sbHeaders({Prefer:'return=minimal'}),body:JSON.stringify({game:scG(),code,day:DAY,level:lv,name:nm,pid:pid(),re:scFrom||undefined})});if(!r.ok)throw 0;}catch(e){toast('Could not start the race. Check your connection.',2600);return;}
    d={code,name:nm,race:1,host:1,secs:null};ls.set(scKey(lv,'duel'),d);const m=ls.get('du-myraces',[]);m.push(code);ls.set('du-myraces',m.slice(-80));track('challenge_send',{game:scG(),level:lv});}
  const res=scDone(lv)?scRes(lv):null;if(res)scUpload(lv);
  const url=location.origin+location.pathname+'?challenge='+d.code;
  await shareText('🎯 '+(res?'Beat my '+scFmt(res.putts,lv)+' at ':'Race me at ')+scTitle()+' '+scLT(lv)+'! Same game for both of us, best score wins.\n'+url,'Link copied. Send it to a friend');
  if(!scDone(lv)&&isHome())G.open(lv,false);else if(isHome())homeTiles();}
function scMenu(){let m=$('duMenu');if(m)m.remove();m=document.createElement('div');m.id='duMenu';m.className='dumenu';
  const rows=G.LV.map(L=>{const lv=L.n,d=scGet(lv),dn=scDone(lv),res=scRes(lv),stuck=dn&&!res&&!d;
    const sub=stuck?'Played today':dn&&res?'You: '+esc(scFmt(res.putts,lv))+' · they try to beat it':d?(d.host?'Race sent':'Racing '+esc(d.name))+' · '+(savedOf(lv)?'keep playing':'play it now'):'Send now, then you both play';
    const act=stuck?'<button class="btn" type="button" disabled>Played</button>':'<button class="btn primary" type="button" data-dsend="'+lv+'">'+(d?'Send again':'Send')+'</button>';
    return '<div class="durow"><span><b>'+esc(L.t)+'</b><small>'+sub+'</small></span>'+act+'</div>';}).join('');
  m.innerHTML='<div class="dusheet" role="dialog" aria-label="Challenge a friend"><h2>🎯 Challenge a friend</h2><p>Pick a level and send the link. You both play the same game. Best score wins.</p>'+rows+'<button class="btn" type="button" data-dclose="1">Close</button></div>';
  document.body.appendChild(m);track('challenge_menu',{game:scG()});
  m.onclick=e=>{const t=e.target.closest('button');if(e.target===m||(t&&t.dataset.dclose)){m.remove();return;}if(!t||t.disabled||!t.dataset.dsend)return;m.remove();scSend(t.dataset.dsend);};}
/* a challenge link someone sent */
let scIn=null,scFrom=null;/* scFrom: the challenge link this visit arrived on, so a challenge made now is shown to that player as a challenge back */
function scAccept(){const lv=scIn.level;ls.set(scKey(lv,'duel'),{code:scIn.code,name:scIn.name,race:1,secs:null});scIn=null;track('challenge_accept',{game:scG()});
  if(scDone(lv)){scUpload(lv).then(()=>{if(isHome())homeTiles();});homeTiles();}else G.open(lv,false);}
function scHome(){const box=$('levels');if(!box||SC_OFF())return;
  let c=$('bDuelHome');if(c)c.remove();c=document.createElement('button');c.type='button';c.className='wl';c.id='bDuelHome';c.innerHTML='<b>🎯 Challenge a friend</b>';c.onclick=scMenu;
  const pr=$('bPrac');if(pr&&pr.parentNode===box)box.insertBefore(c,pr);else box.appendChild(c);
  const items=G.LV.map(L=>({lv:L.n,t:L.t,d:scGet(L.n)})).filter(x=>x.d&&x.d.race);
  {const old=$('duRaces');if(old)old.remove();}
  if(items.length){const w=document.createElement('div');w.className='duraces';w.id='duRaces';box.appendChild(w);
    const draw=()=>{w.innerHTML=items.map(x=>{const k=scC[x.d.code],hot=scIn&&scIn.played&&scIn.code===x.d.code;return '<p'+(hot?' style="border:2px solid #ffd23f;box-shadow:0 0 0 4px rgba(255,210,63,.3)"':'')+'><b>🎯 '+esc(x.t)+' race'+(x.d.host?'':' with '+esc(x.d.name))+':</b> '+(k?scTxt(x.lv,x.d,k.rows):'…')+'</p>';}).join('');};
    draw();items.forEach(x=>{scUpload(x.lv);scStand(x.d.code).then(()=>{if(document.body.contains(w))draw();});});}
  let bn=$('duBan');if(bn)bn.remove();if(!scIn||!G.LV.some(L=>L.n===scIn.level))return;
  /* already played today: no banner, the race line below is highlighted instead (it says the same thing) */
  if(scIn.played&&scIn.day===DAY&&$('duRaces'))return;
  bn=document.createElement('div');bn.id='duBan';bn.className='duban';const lv=scIn.level,nm=esc(scIn.name),cur=scGet(lv),t=esc(scLT(lv));
  if(scIn.played)bn.innerHTML='<b>🎯 You already played '+nm+'’s '+t+' challenge.</b><small>See the result in Your challenges.</small>';
  else if(scIn.day!==DAY)bn.innerHTML='<b>🎯 This challenge was for an earlier day.</b><small>Play today’s games instead.</small>';
  else if(ls.get('du-myraces',[]).includes(scIn.code))bn.innerHTML='<b>🎯 That’s your own challenge link.</b><small>Send it to a friend.</small>';
  else if(cur&&cur.code===scIn.code)bn.innerHTML='<b>🎯 You’re in '+nm+'’s '+t+' race.</b><small>'+(scDone(lv)?'Your result is below.':'Play '+t+' to post your result.')+'</small>';
  else if(cur&&scRun(lv))bn.innerHTML='<b>🎯 '+nm+' challenged you at '+t+'</b><small>Your '+t+' result already went to another race today.</small>';
  else if(scDone(lv)&&!scRes(lv))bn.innerHTML='<b>🎯 '+nm+' challenged you at '+t+'</b><small>You already played '+t+' today. Catch the next one tomorrow.</small>';
  else{bn.innerHTML='<b>🎯 '+nm+' challenged you</b><button class="btn primary" type="button">Accept</button><small>'+t+' · same game, best score wins'+(scDone(lv)?' · you already played, so your result goes straight in':'')+'</small>';bn.querySelector('button').onclick=scAccept;}
  box.before(bn);}
/* the finish card: keep my result, post it into my race, show how the race stands (or offer to start one) */
function scCard(o){let c=$('scCard');if(c)c.remove();if(SC_OFF()||!o||!o.canPost||!o.level||!G.LV.some(L=>L.n===o.level))return;const lv=o.level;
  if(!scRes(lv))ls.set(scKey(lv,'res'),{putts:Math.max(0,Math.min(32000,Math.round(o.putts||0))),secs:Math.round(o.secs||0)});
  const at=$('wNote')||$('gp');if(!at)return;c=document.createElement('div');c.id='scCard';c.className='ducard';if(at.id==='gp')at.before(c);else at.after(c);const d=scGet(lv);
  if(!d){c.innerHTML='<button class="btn" type="button">🎯 Challenge a friend to beat this</button>';c.querySelector('button').onclick=()=>scSend(lv).then(()=>{if(END===o&&$('scCard')===c)scCard(o);});return;}
  c.innerHTML='<p class="res">🎯 '+esc(scLT(lv))+' race'+(d.host?'':' with '+esc(d.name))+'</p><p class="rep">…</p><button class="btn" type="button">Send the link again</button>';
  /* group1 */c._grp={t:'game_runs',g:scG(),code:()=>d.code,run:()=>scRun(lv),fmt:x=>scFmt(x.putts,lv)};
  c.querySelector('button').onclick=()=>scSend(lv);
  const fill=()=>scStand(d.code,true).then(rows=>{if($('scCard')===c)c.querySelector('.rep').innerHTML=scTxt(lv,d,rows);});
  scUpload(lv).then(fill);}
{const h0=homeTiles;homeTiles=function(){h0.apply(this,arguments);try{scHome();}catch(e){}};
 const e0=endCard;endCard=function(o){e0.apply(this,arguments);try{scCard(o);}catch(e){}};}
window.addEventListener('load',async()=>{try{const code=new URLSearchParams(location.search).get('challenge');if(!code||!/^[A-Za-z0-9]{8}$/.test(code)||SC_OFF())return;
  const r=await sb('game_races?select=code,day,level,name&game=eq.'+scG()+'&code=eq.'+encodeURIComponent(code));if(!r.ok)return;const j=await r.json();if(!j[0])return;scIn=j[0];scFrom=j[0].code;/* played1: the server knows if this player already played this challenge somewhere else */try{const pr=await sb('rpc/ch_mine',{method:'POST',headers:sbHeaders(),body:JSON.stringify({p_pid:pid()})});if(pr.ok){const L=await pr.json(),m=Array.isArray(L)&&L.find(x=>x&&x.vs===code&&x.code);if(m){scIn.played=1;const lv=scIn.level;if(scIn.day===DAY){if(!scGet(lv))ls.set(scKey(lv,'duel'),{code:scIn.code,name:scIn.name,race:1,secs:null});if(!scRun(lv))ls.set(scKey(lv,'run'),m.code);}}}}catch(e){}if(isHome())homeTiles();}catch(e){}});
/* chal:end */
