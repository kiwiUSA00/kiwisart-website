/* LineUp Run: one endless grid. Solve a row, it locks, a new word arrives. Guesses are your fuel. */
const P0='klr1-',TABLE='lineuprun_scores',N=5,WIN=4,START=8,CAP=10;
const A5=answers(5);
const SEQ={};
function seqWord(seed,i){let s=SEQ[seed];if(!s){s=SEQ[seed]={pool:shuffled(A5,rng(seed)),out:[],idx:0};}
  while(s.out.length<=i){let got=null;for(let t=0;t<s.pool.length;t++){const w=s.pool[(s.idx+t)%s.pool.length];if(s.out.includes(w))continue;const prev=s.out.slice(-WIN);
      if(prev.every(p=>{for(let c=0;c<N;c++)if(p[c]===w[c])return false;return true;})){s.idx=(s.idx+t+1)%s.pool.length;got=w;break;}}
    s.out.push(got||s.pool[s.out.length%s.pool.length]);}
  return s.out[i];}
const dailySeed=()=>90001+DAY*7919;
const backFor=rows=>Math.max(1,4-Math.floor(rows/4));
const ptsFor=k=>Math.max(1,7-k)*10;
const QUICK=3,multFor=s=>s>=2?Math.min(3,1+(s-1)*.5):1; /* hot streak: quick rows in a row multiply points, and from the third on win one more guess back */
let R=null,typed=[],busy=false,timerT=null,CH=null,viewAll=false,viewRow=-1; /* viewAll: after the run, show every row instead of the last four */
const keyOf=m=>m==='daily'?P0+DAY+'-easy':P0+'prac'; /* hub format: <prefix>-<day>-<level> with st */
{const o=ls.get(P0+'d'+DAY,null);if(o&&!ls.get(P0+DAY+'-easy',null)){o.st=o.over?'done':'play';ls.set(P0+DAY+'-easy',o);}}
function fresh(mode,seed){return {mode,seed,done:[],gs:[],bank:START,pts:0,used:0,over:false,secs:0,streak:0,bestStk:0};}
function save(){if(R){R.st=R.over?'done':'play';ls.set(keyOf(R.mode),R);}}
const cur=()=>seqWord(R.seed,R.done.length);
const locked=()=>R.done.slice(-WIN);
function clash(c,ch){if(!ch)return false;return locked().some(d=>d.w[c]===ch);}

function renderHome(){
  $('dateline').hidden=false;$('dateline').textContent='Run #'+(DAY+1)+' · '+new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  const d=ls.get(keyOf('daily'),null),p=ls.get(keyOf('practice'),null),best=ls.get(P0+'best',null),box=$('levels');box.innerHTML='';
  const mk=(id,t,sub,col,done)=>{const b=document.createElement('button');b.type='button';b.className='wl';b.id=id;b.style.background=col;b.innerHTML='<span>'+t+'<small>'+sub+'</small></span>'+(done?'<span class="tick">✓</span>':'<span class="go">›</span>');box.appendChild(b);return b;};
  mk('bDaily','Today’s run',d&&d.over?(d.done.length+' rows · '+d.pts+' pts'):d&&d.used?('In progress · '+d.done.length+' rows'):'Same words for everyone','var(--easy)',d&&d.over).onclick=()=>start('daily');
  mk('bPrac','Practice',p&&!p.over&&p.used?('In progress · '+p.done.length+' rows'):'New words every time'+(best?' · best '+best.rows+' rows':''),'var(--med)').onclick=()=>start('practice');
  const cb=$('chalBox');if(CH){cb.hidden=false;cb.innerHTML='<b>'+esc(CH.n)+'</b> solved <b>'+CH.r+' row'+(CH.r===1?'':'s')+'</b> ('+CH.p+' pts) on this run.<br>Same words. Can you go further?<br><button class="btn primary" id="bChal" type="button" style="margin-top:8px">Play '+esc(CH.n)+'’s run</button>';$('bChal').onclick=()=>start('chal');}else cb.hidden=true;
}
function start(mode){
  if(mode==='chal'){R=fresh('practice',CH.seed);R.chal={n:CH.n,p:CH.p,r:CH.r};save();}
  else{const sv=ls.get(keyOf(mode),null);
    if(mode==='daily')R=sv&&sv.seed===dailySeed()?sv:fresh('daily',dailySeed());
    else R=sv&&!sv.over?sv:fresh('practice',newSeed());}
  typed=[];viewAll=false;viewRow=-1;showGame();build();firstHow(P0);if(R.over)setTimeout(()=>{if(!isHome()&&!anyModal())showEnd();},350);track('run_start',{mode:R.mode});}
const shown=()=>R.over&&viewAll?R.done:locked();
function build(){const g=$('grid');g.innerHTML='';g.style.setProperty('--n',N);const rows=R.over&&viewAll?R.done.length:WIN;
  for(let r=0;r<=rows;r++)for(let c=0;c<N;c++){const e=document.createElement('div');e.className='rc';e.dataset.r=r;e.dataset.c=c;e.onclick=()=>{if(R.over&&viewAll){viewRow=r;render();}};g.appendChild(e);}
  buildKb($('kb'));const bk=$('bank');bk.innerHTML='';for(let i=0;i<CAP;i++){const d=document.createElement('i');bk.appendChild(d);}
  render();}
function render(){const full=R.over&&viewAll,L=shown(),WINR=full?L.length:WIN,off=WINR-L.length,ans=cur();
  $('dayChip').textContent=R.mode==='daily'?'Run #'+(DAY+1):R.chal?'vs '+R.chal.n:'Practice';
  document.querySelectorAll('#grid .rc').forEach(e=>{const r=+e.dataset.r,c=+e.dataset.c;let ch='',cl='rc';
    if(r<WINR){const d=L[r-off];if(d){ch=d.w[c];cl+=' g lk'+(r-off===L.length-1&&!full?' new':'');}else cl+=' ghost';}
    else if(R.over){ch=ans[c];cl+=' rv';}
    else{ch=typed[c]||'';cl+=' sel'+(clash(c,ch)?' cf':'');}
    if(full&&r===viewRow)cl+=' selr';
    e.className=cl;e.textContent=ch;});
  if(full&&viewRow>=0&&viewRow<R.done.length){const d=R.done[viewRow];histChips($('hist'),'Row '+(viewRow+1)+' · solved in '+d.k,(d.gs||[]).map(w=>({w,a:d.w})));}
  else histChips($('hist'),'Row '+(R.done.length+1)+(R.over?' · not solved':R.gs.length?'':' · no guesses yet'),R.gs.map(w=>({w,a:ans})));
  paintKb($('kb'),kbBest(R.gs.map(w=>[w,ans])));
  $('kb').hidden=R.over;$('hist').hidden=R.over&&!full;
  hud();
  const b=backFor(R.done.length),sk=R.streak||0;
  if(R.over)setMsg('Run over. The word was '+ans.toUpperCase()+'.'+(full?' Tap a row to see its guesses.':''));
  else if(R.chal&&!R.used)setMsg('Beat '+R.chal.n+': '+R.chal.r+' rows, '+R.chal.p+' pts. Same words.');
  else if(sk>=1)setMsg('🔥 Streak '+sk+'. Solve in 3 or fewer for ×'+multFor(sk+1)+' points'+(sk>=2?' and a bonus guess':'')+'.');
  else setMsg('Solve this row to win back '+b+' guess'+(b>1?'es':'')+'. In 3 or fewer: +1 more.');
  $('bEnd').hidden=R.over;$('bAgain').hidden=!(R.over&&R.mode==='practice');$('bRes').hidden=!R.over;}
function hud(){$('bank').querySelectorAll('i').forEach((d,i)=>d.className=i<R.bank?'on':'');
  $('gRows').textContent=R.done.length;$('gPts').textContent=R.pts;$('bankN').textContent=R.bank;
  const sk=$('gStreak'),s=R.streak||0;sk.hidden=!(s>=1&&!R.over);if(s>=1){const was=sk.dataset.n|0;sk.textContent='🔥 '+s+(s>=2?' · ×'+multFor(s):'');sk.className='stk'+(s>=3?' s3':'');if(s>was)bump(sk,'bump');}sk.dataset.n=s;}
function setMsg(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function say(t,ms,cls){setMsg(t,cls);clearTimeout(say.t);say.t=setTimeout(()=>{if(!fxBusy()&&!isHome())render();},ms||1600);}
function shake(){document.querySelectorAll('#grid .rc.sel').forEach(e=>{e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake');});}
function press(ch){if(!R||R.over||busy)return;if(fxBusy())fxFlush();if(R.over||typed.length>=N)return;typed.push(ch);render();}
function del(){if(!R||R.over||busy)return;if(fxBusy())fxFlush();typed.pop();render();}
function enter(){if(!R||R.over||busy)return;if(fxBusy()){fxFlush();return;}const w=typed.join('');
  if(w.length<N){say('Type all 5 letters first.',1400,'warn');shake();return;}
  if(!inDict(w)){say('“'+w.toUpperCase()+'” isn’t in the word list.',1700,'warn');shake();return;}
  if(R.gs.includes(w)){say('You already tried '+w.toUpperCase()+'.',1500,'warn');shake();return;}
  const ans=cur(),cells=[...document.querySelectorAll('#grid .rc.sel')],mask=grade(w,ans);if(!timerT)tick();R.gs.push(w);R.bank--;R.used++;typed=[];
  if(w===ans){const k=R.gs.length,rows=R.done.length,quick=k<=QUICK;R.streak=quick?(R.streak||0)+1:0;R.bestStk=Math.max(R.bestStk||0,R.streak);
    const m=multFor(R.streak),back=backFor(rows)+(quick?1:0)+(R.streak>=3?1:0),gain=Math.min(CAP,R.bank+back)-R.bank,p=Math.round(ptsFor(k)*m);
    R.done.push({w:ans,k,gs:R.gs.slice()});R.gs=[];R.bank+=gain;R.pts+=p;save();hud();
    const note=(R.streak>=2?'🔥 ×'+m+' · ':k===1?'🎯 Ace · ':'')+'+'+p+' pts · +'+gain+' guess'+(gain===1?'':'es'),ms=flipRow(cells,w,mask);
    fxLater(ms-120,()=>{waveRow(cells);floatMsg(note,cells[2],R.streak>=2?'hot':'ace');if(R.streak>=2||k===1)burst(cells[2],R.streak>=2?['🔥','✨','⭐']:['🎯','✨'],R.streak>=3?16:10);});
    fxAfter(ms+420,()=>{render();if(R.done.length%4===0)say('Row '+R.done.length+' done. Guesses are getting scarcer.',2200);else say(note,1500,'good');});}
  else{const over=R.bank<=0;if(over)R.over=true;save();hud();
    fxAfter(flipRow(cells,w,mask)+120,()=>{render();if(over)finish();else if(R.bank<=2)say(R.bank+' guess'+(R.bank===1?'':'es')+' left. Make '+(R.bank===1?'it':'them')+' count.',1800,'warn');});}}
function tick(){clearInterval(timerT);timerT=setInterval(()=>{if(R&&!R.over&&!document.hidden&&!isHome()&&!anyModal()){R.secs++;if(R.secs%5===0)save();}},1000);}
function finish(){clearInterval(timerT);timerT=null;const best=ls.get(P0+'best',null);if(!best||R.pts>best.pts)ls.set(P0+'best',{rows:R.done.length,pts:R.pts});
  if(R.mode==='daily'){const stk=ls.get(P0+'streak',{last:-9,count:0});if(stk.last!==DAY){ls.set(P0+'streak',{last:DAY,count:stk.last===DAY-1?stk.count+1:1});}}
  track('run_end',{mode:R.mode,rows:R.done.length,pts:R.pts});setTimeout(()=>{if(!isHome()&&!anyModal())showEnd();},650);}
function showEnd(){const rows=R.done.length,best=ls.get(P0+'best',null);
  $('wEyebrow').textContent=R.mode==='daily'?'Run #'+(DAY+1):R.chal?'Run vs '+R.chal.n:'Practice run';
  let title=rows>=16?'Unstoppable!':rows>=11?'Great run!':rows>=6?'Good run':'Run over';let sent='';
  if(R.chal){const win=R.pts>R.chal.p,tie=R.pts===R.chal.p;title=win?'You beat '+R.chal.n+'!':tie?'Dead heat':R.chal.n+' wins';sent=R.pts+' pts vs '+R.chal.p+' pts';if(win)confetti(70);}
  else if(rows>=6)confetti(rows>=11?90:40);
  $('wTitle').textContent=title;$('wSent').textContent=sent;$('wSent').hidden=!sent;
  $('wBig').textContent=rows;$('wPts').textContent=R.pts;$('wUsed').textContent=R.used;$('wAvg').textContent=rows?(R.done.reduce((a,d)=>a+d.k,0)/rows).toFixed(1):'–';$('wBest').textContent=best?best.rows:'–';
  $('wMiss').textContent='Stopped on '+cur().toUpperCase()+((R.bestStk||0)>=2?' · 🔥 best streak '+R.bestStk:'');
  const posted=ls.get(P0+'posted-'+DAY,false);$('gp').style.display=R.mode==='daily'&&rows>0&&!posted&&SB_URL?'':'none';$('nm').value=getName();
  /* once the player has a name, post the score automatically, so a finished run is stored even while the Post box is hidden */
  {const AP=window.__ap=window.__ap||{},k='r'+DAY;if(R.mode==='daily'&&rows>0&&!posted&&SB_URL&&getName()&&!AP[k]){AP[k]=1;const nm=cleanName(getName()),r0=R;if(nm)postRow(TABLE,{day:DAY,level:'easy',name:nm,secs:Math.max(5,R.secs),hints:0,pid:pid(),putts:Math.max(0,32000-R.pts)}).then(r=>{if(r!=='ok'){AP[k]=0;return;}ls.set(P0+'posted-'+DAY,true);track('post_score');if(R===r0){$('gp').style.display='none';$('postedNote').hidden=false;$('postedNote').textContent='✓ You’re on today’s leaderboard as '+nm+'.';}});}}
  $('postedNote').hidden=!(R.mode==='daily'&&posted);if(posted)$('postedNote').textContent='✓ You’re on today’s leaderboard.';
  $('bSend').textContent=R.chal?'Send it back':'Send this run';$('bWAgain').hidden=R.mode==='daily';$('bWPrac').hidden=R.mode!=='daily';
  openM('mWin');}
function runLink(){return location.origin+location.pathname+'?run='+R.seed+'&p='+R.pts+'&r='+R.done.length+'&n='+encodeURIComponent(cleanName(getName())||'A friend');}
function squares(){return R.done.map(d=>'🟩'.repeat(5)+' '+d.k).slice(0,14).join('\n')+(R.done.length>14?'\n…':'');}
$('bShare').onclick=()=>shareText(`LineUp Run 🔠 ${R.mode==='daily'?'#'+(DAY+1):'practice'}\n${R.done.length} rows · ${R.pts} pts · ${R.used} guesses\n${squares()}\nHow far can you run? https://kiwisart.com/lineuprun/`,'Result copied');
$('bSend').onclick=async()=>{let name=getName();if(!name&&window.kaAskName)name=cleanName(await kaAskName()||'');if(name&&!getName())setName(name);
  track('run_send');shareText(`🏃 I solved ${R.done.length} rows (${R.pts} pts) on this LineUp Run. Same words for you. Can you go further?\n${runLink()}`,'Run link copied');};
$('bPost').onclick=async function(){const name=cleanName($('nm').value);if(!name){toast('Type a name first');return;}setName(name);this.disabled=true;
  const r=await postRow(TABLE,{day:DAY,level:'easy',name,secs:Math.max(5,R.secs),hints:0,pid:pid(),putts:Math.max(0,32000-R.pts)});
  if(r==='ok'){ls.set(P0+'posted-'+DAY,true);$('gp').style.display='none';$('postedNote').hidden=false;$('postedNote').textContent='✓ You’re on today’s leaderboard as '+name+'.';track('post_score');}
  else{toast(r==='offline'?'Offline – try again later':r&&r!=='fail'?'Could not post: '+r:'Could not post right now',2600);this.disabled=false;}};
async function openLb(){openM('mLb');$('lbBody').innerHTML='<p class="lbn" style="text-align:center">Loading…</p>';
  const rows=await lbRows(TABLE,'select=name,putts,secs&day=eq.'+DAY+'&level=eq.easy&order=putts.asc,secs.asc&limit=50');
  $('lbBody').innerHTML=lbTable(rows,x=>'<b>'+(32000-x.putts)+'</b> pts');}
$('bLb').onclick=openLb;$('bLbOpen').onclick=()=>{closeM('mWin');openLb();};
$('bHow').onclick=$('bHelp').onclick=()=>openM('mHow');
$('bBack').onclick=$('bWHome').onclick=()=>{if(fxBusy())fxFlush();closeM('mWin');save();renderHome();showHome();};
$('bRes').onclick=showEnd;
$('bSeeBoard').onclick=()=>{closeM('mWin');viewAll=true;viewRow=R.done.length;build();window.scrollTo(0,0);};
$('bEnd').onclick=function(){if(!R||R.over)return;if(fxBusy())fxFlush();if(R.over)return;if(this.dataset.arm){delete this.dataset.arm;this.textContent='End run';R.over=true;save();render();finish();}else{this.dataset.arm=1;this.textContent='Tap again';setTimeout(()=>{delete this.dataset.arm;this.textContent='End run';},2200);}};
$('bAgain').onclick=$('bWAgain').onclick=()=>{closeM('mWin');ls.del(keyOf('practice'));start('practice');};
$('bWPrac').onclick=()=>{closeM('mWin');start('practice');};
KB={press,del,enter,on:()=>!isHome()&&R&&!R.over};
(function(){const q=new URLSearchParams(location.search),s=parseInt(q.get('run'),10);
  if(s>0){CH={seed:s,p:Math.max(0,parseInt(q.get('p'),10)||0),r:Math.max(0,parseInt(q.get('r'),10)||0),n:cleanName(q.get('n'))||'A friend'};try{history.replaceState(null,'',location.pathname);}catch(e){}}
  renderHome();})();
window.__lr={FX,get R(){return R;},cur:()=>cur(),seqWord,start,press,enter,del};
