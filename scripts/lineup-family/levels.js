/* LineUp Levels: 50 levels in 5 worlds (lvdefs.js). Stars for fewer guesses, medals for quick rows, a streak that wins guesses back. */
const P0='kll1-';
const LVS=LV_DEFS.map((d,i)=>{if(!d)return null;const w=LV_WORLDS[Math.floor((i-1)/10)],s=LV_ST[i];return Object.assign({bank:d.b,s3:s[0],s2:s[1],wi:Math.floor((i-1)/10)},d,{ca:w.a,cb:w.b,cap:d.cap?s[2]:0});});
const TOP=LVS.length-1;
let S=null,typed=[],busy=false,timerT=null,viewRow=-1,openW=-1,lastStars=3;
function prog(){let p=ls.get(P0+'p',null);if(!p)return {v:2,top:1,stars:{},best:{}};
  if(p.v!==2){p={v:2,top:Math.max(1,Math.min(10,p.top||1)),stars:{},best:{}};ls.set(P0+'p',p);ls.del&&ls.del(P0+'run');} /* the first ladder had 10 different levels: keep how far you got, not its stars */
  return p;}
const NN=()=>S.p.w.length,L=()=>LVS[S.lvl];
const quickFor=c=>(c.gv&&!c.noy)?2:3; /* a "quick row": solved within this many guesses */
const net=()=>S.used?Math.max(1,S.used-(S.back||0)):0;
function bxOf(r,c){const n=NN();return n===4?(r>>1)*2+(c>>1):n===6?(r>>1)*2+Math.floor(c/3):-1;}
const isGiven=i=>L().gv&&S.p.g.includes(i);
const solvedRow=r=>(S.gs[r]||[]).includes(S.p.w[r]);
const allSolved=()=>S.p.w.every((_,r)=>solvedRow(r));
const starsFor=(lvl,used)=>used<=LVS[lvl].s3?3:used<=LVS[lvl].s2?2:1;
const starTxt=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const gr=(g,a)=>{const m=grade(g,a);return L().noy?m.map(x=>x==='y'?'x':x):m;}; /* greens-only levels never show yellow */
function save(){if(S)ls.set(P0+'run',S);}
function fresh(lvl){const c=LVS[lvl],b=BANK[c.bank],seed=newSeed(),p=b[Math.floor(rng(seed)()*b.length)];return {lvl,seed,p:{w:p.w.slice(),g:p.g.slice()},gs:{},md:{},row:0,used:0,back:0,streak:0,bestStk:0,aces:0,secs:0,st:'play'};}
function known(){const n=NN(),k={};for(let r=0;r<n;r++)for(let c=0;c<n;c++){const i=r*n+c;if(isGiven(i)||solvedRow(r))k[i]=S.p.w[r][c];}return k;}
function clashes(r,c,ch){if(!ch)return false;const n=NN(),K=known();for(const i in K){const rr=Math.floor(i/n),cc=i%n;if(rr===r)continue;if(K[i]===ch&&(cc===c||(bxOf(r,c)>=0&&bxOf(rr,cc)===bxOf(r,c))))return true;}return false;}
function firstOpen(from){const n=NN();if(L().order)from=0;for(let k=0;k<n;k++){const r=(from+k)%n;if(!solvedRow(r))return r;}return -1;}
function freshTyped(){const n=NN();typed=[];for(let c=0;c<n;c++)typed.push(isGiven(S.row*n+c)?S.p.w[S.row][c]:'');}
function tags(c){const n=c.bank==='hard'?5:c.bank==='insane'?6:4,t=[n+'×'+n];
  t.push(c.gv?(c.bank==='easy'?'2 gold letters a row':'1 gold letter a row'):'No gold letters');
  if(c.order)t.push('Top to bottom');if(c.noy)t.push('Greens only');if(c.blind)t.push('Blank keyboard');if(c.fade)t.push('Fading ink');
  if(c.cap)t.push('Budget '+c.cap);if(c.clock)t.push('⏱ '+fmt(c.clock));return t;}

function renderHome(){const p=prog(),box=$('lvGrid');box.innerHTML='';let tot=0;for(let i=1;i<=TOP;i++)tot+=p.stars[i]||0;
  if(openW===-1)openW=Math.min(LV_WORLDS.length-1,Math.floor((p.top-1)/10));
  LV_WORLDS.forEach((w,wi)=>{const lo=wi*10+1,open=p.top>=lo;let ws=0,cl=0;for(let i=lo;i<lo+10;i++){ws+=p.stars[i]||0;if(p.stars[i])cl++;}
    const sec=document.createElement('div');sec.className='lvwd'+(open?'':' lock')+(wi===openW&&open?' open':'');sec.style.setProperty('--la',w.a);sec.style.setProperty('--lb',w.b);
    const h=document.createElement('button');h.type='button';h.className='lvwh';h.dataset.w=wi;h.setAttribute('aria-expanded',wi===openW&&open?'true':'false');
    h.innerHTML='<span class="we">'+(open?w.e:'🔒')+'</span><span class="wn">World '+(wi+1)+' · '+w.n+'<small>'+(open?w.d:'Clear level '+(lo-1)+' to open')+'</small></span><span class="ws">'+(open?(cl===10?'✓ ':'')+'★ '+ws+'/30':'Levels '+lo+'–'+(lo+9))+'</span>';
    h.onclick=()=>{if(!open){toast('Clear level '+(lo-1)+' to open this world');return;}openW=wi===openW?-2:wi;renderHome();};sec.appendChild(h);
    if(wi===openW&&open){const g=document.createElement('div');g.className='lvg5';
      for(let i=lo;i<lo+10;i++){const c=LVS[i],st=p.stars[i]||0,ok=i<=p.top,b=document.createElement('button');b.type='button';b.dataset.lv=i;
        b.className='lvt'+(ok?'':' lock')+(st?' done':'')+(st===3?' s3':'')+(c.boss?' boss':'')+(ok&&!st&&i===p.top?' cur':'');b.title=c.t;b.setAttribute('aria-label','Level '+i+': '+c.t+(st?', '+st+' stars':ok?'':', locked'));
        b.innerHTML='<b>'+(ok?i:'🔒')+'</b><span>'+(st?starTxt(st):ok?'Play':'·')+'</span>';
        b.onclick=()=>{if(!ok){toast('Clear level '+(i-1)+' first');return;}startLevel(i);};g.appendChild(b);}
      sec.appendChild(g);}
    box.appendChild(sec);});
  $('lvTot').textContent='⭐ '+tot+' of '+TOP*3+' · Level '+Math.min(p.top,TOP)+' of '+TOP+(p.stars[TOP]?' · 👑 Master':'');
  const run=ls.get(P0+'run',null);$('bResume').hidden=!(run&&run.st==='play'&&run.used>0&&LVS[run.lvl]&&run.md);if(!$('bResume').hidden)$('bResume').textContent='Resume level '+run.lvl+' ›';}
function startLevel(i,resume){const run=ls.get(P0+'run',null);
  if(resume&&run&&run.st==='play'&&LVS[run.lvl]&&run.md)S=run;else S=fresh(i);
  viewRow=-1;lastStars=3;const f=firstOpen(S.row||0);S.row=f<0?0:f;freshTyped();applyLook();showGame();build();
  if(!resume||!S.used)intro();else tick();track('level_start',{level:S.lvl});}
function applyLook(){const c=L();document.body.style.setProperty('--lvA',c.ca);document.body.style.setProperty('--lvB',c.cb);document.body.classList.add('lvlook');}
function intro(){const c=L(),w=LV_WORLDS[c.wi],p=prog(),firstOfWorld=(S.lvl-1)%10===0&&!p.stars[S.lvl];
  $('inBig').textContent=c.boss?'👑':w.e;$('inNum').textContent=(firstOfWorld&&S.lvl>1?'New world · ':'World '+(c.wi+1)+' · ')+w.n;$('inLv').textContent='Level '+S.lvl+' of '+TOP;$('inName').textContent=c.t;$('inNew').textContent=c.nw;
  $('inChips').innerHTML=tags(c).map(t=>'<span>'+esc(t)+'</span>').join('');
  const q=quickFor(c);$('inGoal').textContent='★★★ in '+c.s3+' guesses or fewer. A row solved in '+(q===2?'1 or 2':'3 or fewer')+' is quick: two quick rows running wins a guess back.';
  openM('mIntro');if(firstOfWorld&&S.lvl>1){confetti(50);bump($('inBig'),'inbig');}}
$('bInGo').onclick=()=>{closeM('mIntro');if(!ls.get(P0+'seenhow',false)){ls.set(P0+'seenhow',true);openM('mHow');}tick();};
function build(){const n=NN(),g=$('grid');g.innerHTML='';g.style.setProperty('--n',n);
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const e=document.createElement('button');e.type='button';e.className='rc';e.dataset.r=r;e.dataset.c=c;
    const bi=bxOf(r,c);if(bi>=0&&((bi+(bi>>1))%2===1))e.dataset.alt=1;e.onclick=()=>pickRow(r);g.appendChild(e);}
  buildKb($('kb'));render();}
function hud(){const c=L(),done=S.st!=='play',u=net(),st=starsFor(S.lvl,u);
  $('dayChip').textContent='Level '+S.lvl+' · '+c.t;
  $('gUsed').textContent=u+(c.cap?' / '+c.cap:'');const gs=$('gStars');gs.textContent=starTxt(st);
  if(st<lastStars)bump(gs,'gdrop');else if(st>lastStars)bump(gs,'gbump');lastStars=st;
  const scale=c.cap||c.s2+4;$('lvFill').style.width=Math.min(100,u/scale*100)+'%';
  const t3=$('lvT3'),t2=$('lvT2');t3.style.left=Math.min(100,c.s3/scale*100)+'%';t2.style.left=Math.min(100,c.s2/scale*100)+'%';t3.title='★★★ within '+c.s3;t2.title='★★ within '+c.s2;
  const sk=$('gStreak'),s=S.streak||0;sk.hidden=!(s>=1&&!done);if(s>=1){const was=sk.dataset.n|0;sk.textContent='🔥 '+s+(S.back?' · −'+S.back:'');sk.className='stk'+(s>=3?' s3':'');if(s>was)bump(sk,'bump');}sk.dataset.n=s;
  $('gClock').hidden=!c.clock;if(c.clock)$('gClock').textContent='⏱ '+fmt(Math.max(0,c.clock-S.secs));
  $('bRes').hidden=!done;$('bGive').hidden=done;}
function render(){const n=NN(),c=L(),done=S.st!=='play';
  document.querySelectorAll('#grid .rc').forEach(e=>{const r=+e.dataset.r,cc=+e.dataset.c,i=r*n+cc;let ch='',cl='rc'+(e.dataset.alt?' alt':'');const gs=S.gs[r]||[],last=gs[gs.length-1];
    if(solvedRow(r)){ch=S.p.w[r][cc];cl+=' g';}
    else if(done){ch=S.p.w[r][cc];cl+=' rv';}
    else if(r===S.row){ch=typed[cc];cl+=' sel'+(isGiven(i)?' gv':'')+(clashes(r,cc,ch)&&!isGiven(i)?' cf':'');}
    else if(last){ch=last[cc];cl+=' '+gr(last,S.p.w[r])[cc];}
    else if(isGiven(i)){ch=S.p.w[r][cc];cl+=' gv';}
    if(c.order&&!done&&!solvedRow(r)&&r!==firstOpen(0))cl+=' dim';
    if(done&&r===viewRow)cl+=' selr';
    const md=cc===n-1&&solvedRow(r)&&S.md?S.md[r]:'';if(md)e.dataset.md=md==='a'?'🎯':'⚡';else delete e.dataset.md;
    e.style.animationDelay='';e.className=cl;e.textContent=ch;});
  const r=done?viewRow:S.row;
  if(r>=0){let gs=S.gs[r]||[];if(c.fade&&!done)gs=gs.slice(-1);histChips($('hist'),'Row '+(r+1)+(done?(solvedRow(r)?' · solved in '+(S.gs[r]||[]).length:' · not solved'):(S.gs[r]||[]).length?(c.fade&&(S.gs[r]||[]).length>1?' · latest guess only':''):' · no guesses yet'),gs.map(w=>({w,a:S.p.w[r],m:gr(w,S.p.w[r])})));
    const best={};if(!c.blind||done)gs.forEach(w=>{const m=gr(w,S.p.w[r]);w.split('').forEach((ch,k)=>{const v=m[k]==='g'?3:m[k]==='y'?2:c.noy?0:1;if(v&&(!best[ch]||best[ch]<v))best[ch]=v;});});paintKb($('kb'),best);}
  $('kb').hidden=done;$('hist').hidden=done&&viewRow<0;hud();
  if(S.st==='done')setMsg('Level cleared in '+net()+' guesses.'+(viewRow>=0?' Tap a row to see its guesses.':''));
  else if(S.st==='fail')setMsg((S.why||'Out of guesses.')+(viewRow>=0?' Tap a row to see your guesses.':''));
  else{const u=net(),nxt=u<c.s3?('★★★ within '+c.s3+' guesses'):u<c.s2?('★★ within '+c.s2+' guesses'):'Finish to earn ★';
    setMsg((c.order?'Top row first. ':c.fade?'Rows forget older guesses. ':c.noy?'Greens only. ':c.blind?'Keys stay blank. ':'')+nxt+(c.cap?' · '+(c.cap-u)+' left':'')+'.');}}
function endSoon(ms){const s=S;setTimeout(()=>{if(S===s&&!isHome()&&!anyModal())showEnd();},FX.fast?0:ms);}
function setMsg(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function say(t,ms,cls){setMsg(t,cls);clearTimeout(say.t);say.t=setTimeout(()=>{if(!fxBusy()&&!isHome())render();},ms||1600);}
function shake(){document.querySelectorAll('#grid .rc.sel').forEach(e=>{e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake');});}
function pickRow(r){if(!S)return;if(fxBusy())fxFlush();if(S.st!=='play'){viewRow=r;render();return;}if(solvedRow(r)){say('Row '+(r+1)+' is solved.',1200);return;}
  if(L().order&&r!==firstOpen(0)){say('Top down: solve row '+(firstOpen(0)+1)+' first.',1500,'warn');return;}S.row=r;freshTyped();render();}
function press(ch){if(!S||S.st!=='play'||busy)return;if(fxBusy())fxFlush();if(S.st!=='play')return;const n=NN();for(let c=0;c<n;c++)if(!typed[c]){typed[c]=ch;break;}render();}
function del(){if(!S||S.st!=='play'||busy)return;if(fxBusy())fxFlush();const n=NN();for(let c=n-1;c>=0;c--)if(typed[c]&&!isGiven(S.row*n+c)){typed[c]='';break;}render();}
function enter(){if(!S||S.st!=='play'||busy)return;if(fxBusy()){fxFlush();return;}const n=NN(),w=typed.join(''),r=S.row,c=L(),ans=S.p.w[r];
  if(w.length<n){say('Fill all '+n+' letters first.',1400,'warn');shake();return;}
  if(!inDict(w)){say('“'+w.toUpperCase()+'” isn’t in the word list.',1700,'warn');shake();return;}
  if((S.gs[r]||[]).includes(w)){say('You already tried '+w.toUpperCase()+' in this row.',1600,'warn');shake();return;}
  const cells=[...document.querySelectorAll('#grid .rc')].filter(e=>+e.dataset.r===r),mask=gr(w,ans);
  (S.gs[r]=S.gs[r]||[]).push(w);S.used++;
  const hit=w===ans;let note='',cls='',fx=null;
  if(hit){const k=S.gs[r].length,q=quickFor(c);S.md=S.md||{};
    if(k===1){S.aces=(S.aces||0)+1;S.md[r]='a';}else if(k<=q)S.md[r]='q';
    if(k<=q){S.streak=(S.streak||0)+1;S.bestStk=Math.max(S.bestStk||0,S.streak);
      if(S.streak>=2){S.back=(S.back||0)+1;note='🔥 Streak ×'+S.streak+' · guess won back';cls='hot';fx=['🔥','✨','⭐'];}
      else if(k===1){note='🎯 Ace! First guess';cls='ace';fx=['🎯','✨','⭐'];}
      else{note='⚡ Quick row';cls='ace';fx=['⚡','✨'];}
      if(k===1&&S.streak>=2)note='🎯 Ace! '+note;}
    else{S.streak=0;note='Row '+(r+1)+' solved';}}
  const all=allSolved();
  if(!all&&hit){const f=firstOpen(r);if(f>=0)S.row=f;}
  if(!all&&c.cap&&net()>=c.cap){S.st='fail';S.why='Out of guesses. The answers are shown.';}
  const failed=S.st==='fail';freshTyped();save();hud();
  const ms=flipRow(cells,w,mask);
  if(hit)fxLater(ms-120,()=>{waveRow(cells);floatMsg(note,cells[Math.floor(n/2)],cls);if(fx)burst(cells[Math.floor(n/2)],fx,S.streak>=2?16:10);});
  fxAfter(ms+(hit?420:120),()=>{render();
    if(all){busy=true;const s=S;setTimeout(()=>{busy=false;if(S===s&&S.st==='play')win();},FX.fast?0:350);}
    else if(failed)endSoon(900);
    else if(hit&&cls)say(note,1700,'good');});}
function tick(){clearInterval(timerT);timerT=setInterval(()=>{if(!S||S.st!=='play'||document.hidden||isHome()||anyModal())return;S.secs++;const c=L();
    if(c.clock){$('gClock').textContent='⏱ '+fmt(Math.max(0,c.clock-S.secs));$('gClock').classList.toggle('low',c.clock-S.secs<=30);if(S.secs>=c.clock){if(fxBusy())fxFlush();if(S.st!=='play')return;S.st='fail';S.why='Time’s up. The answers are shown.';save();render();endSoon(900);}}
    if(S.secs%5===0)save();},1000);}
/* level credit: each level cleared is sent with the player's name (1 point per level on the hidden site leaderboard), like Tally Slide Levels.
   Sent again on a later visit if it did not get through, and when a name first arrives. */
let luLvBusy=false;
async function luLvSync(){if(luLvBusy||typeof sb!=='function'||!SB_URL)return;let nm='';try{nm=String(localStorage.getItem('hd-name')||'').replace(/^"|"$/g,'');}catch(e){}if(!nm)return;
  const p=prog(),done=ls.get(P0+'sync',{}),best=p.best||{},lv=Object.keys(p.stars||{}).map(Number).filter(k=>k>=1&&k<=50&&(p.stars[k]||0)>(done[k]||0)).map(k=>({l:k,s:Math.max(1,Math.min(3,p.stars[k])),sc:best[k]||0}));if(!lv.length)return;
  luLvBusy=true;try{const r=await sb('rpc/lineup_level_credit',{method:'POST',body:JSON.stringify({p_pid:pid(),p_name:nm.slice(0,16),p_day:DAY,p_levels:lv})});if(r.ok){lv.forEach(x=>done[x.l]=x.s);ls.set(P0+'sync',done);}}catch(e){}luLvBusy=false;}
addEventListener('ka-name',()=>setTimeout(luLvSync,300));setTimeout(luLvSync,1500);
function win(){S.st='done';const p=prog(),u=net(),st=starsFor(S.lvl,u),first=!p.stars[S.lvl];S.first=first;
  if(!p.stars[S.lvl]||st>p.stars[S.lvl])p.stars[S.lvl]=st;if(S.lvl>=p.top&&S.lvl<TOP)p.top=S.lvl+1;
  const b=p.best=p.best||{};if(!b[S.lvl]||u<b[S.lvl])b[S.lvl]=u;ls.set(P0+'p',p);save();render();
  track('level_done',{level:S.lvl,stars:st});luLvSync();const world=S.lvl%10===0&&first;confetti(world?130:40+st*25);
  if(world)burst($('grid'),[LV_WORLDS[L().wi].e,'⭐','✨'],22);endSoon(700);}
function showEnd(){const c=L(),ok=S.st==='done',u=net(),st=ok?starsFor(S.lvl,u):0,p=prog(),world=ok&&S.lvl%10===0;
  $('wEyebrow').textContent='Level '+S.lvl+' · '+c.t;$('wTitle').textContent=ok?(world?(S.lvl===TOP?'Every level cleared!':'World cleared!'):st===3?'Perfect!':st===2?'Nicely done':'Level cleared'):'Not this time';
  $('wStars').innerHTML=[0,1,2].map(i=>'<span class="'+(i<st?'on':'off')+'" style="animation-delay:'+(.15+i*.26)+'s">★</span>').join('');$('wStars').className='wstars s'+st;$('wStars').setAttribute('aria-label',st+' of 3 stars');
  $('wUsed').textContent=u;$('wTime').textContent=fmt(S.secs);$('wBest').textContent=(p.best&&p.best[S.lvl])||'–';
  const m=[];if(S.aces)m.push('🎯 '+S.aces+' ace'+(S.aces>1?'s':''));if((S.bestStk||0)>=2)m.push('🔥 streak of '+S.bestStk);if(S.back)m.push(S.back+' won back');
  $('wMed').textContent=m.join(' · ');$('wMed').hidden=!m.length;
  const nx=LVS[S.lvl+1];
  $('wNext').textContent=ok?(nx?(st<3?'★★★ needs '+c.s3+' guesses or fewer. ':'')+(world?'Next world: '+LV_WORLDS[nx.wi].n+'. '+LV_WORLDS[nx.wi].d:'Next: '+nx.t+'. '+nx.nw):'You cleared all '+TOP+' levels. 👑'):(S.why||'')+' Each try gets a new grid.';
  $('bNext').hidden=!(ok&&nx);$('bNext').textContent=world&&nx?'Next world':'Next level';$('bRetry').textContent=ok?'Replay':'Try again';
  openM('mWin');}
$('bShare').onclick=()=>{const p=prog();let tot=0;for(let i=1;i<=TOP;i++)tot+=p.stars[i]||0;const x=[];if(S.aces)x.push('🎯×'+S.aces);if((S.bestStk||0)>=2)x.push('🔥×'+S.bestStk);
  shareText(`LineUp Levels 🔠 Level ${S.lvl} of ${TOP} · ${L().t}\n${S.st==='done'?starTxt(starsFor(S.lvl,net()))+' in '+net()+' guesses'+(x.length?' · '+x.join(' '):''):'So close…'}\n⭐ ${tot} of ${TOP*3} so far\nHow far can you climb? https://kiwisart.com/lineup/levels/`,'Result copied');};
$('bHow').onclick=$('bHelp').onclick=()=>openM('mHow');
function goHome(){if(fxBusy())fxFlush();closeM('mWin');clearInterval(timerT);save();document.body.classList.remove('lvlook');openW=-1;renderHome();showHome();}
$('bBack').onclick=$('bWHome').onclick=goHome;
$('bRes').onclick=showEnd;
$('bSeeBoard').onclick=()=>{closeM('mWin');if(viewRow<0)viewRow=0;render();window.scrollTo(0,0);};
$('bNext').onclick=()=>{closeM('mWin');startLevel(S.lvl+1);};
$('bRetry').onclick=()=>{closeM('mWin');startLevel(S.lvl);};
$('bResume').onclick=()=>{const run=ls.get(P0+'run',null);if(run)startLevel(run.lvl,true);};
$('bGive').onclick=function(){if(!S||S.st!=='play')return;if(fxBusy())fxFlush();if(S.st!=='play')return;if(this.dataset.arm){delete this.dataset.arm;this.textContent='Reveal';S.st='fail';S.why='Revealed. The answers are shown.';save();render();endSoon(600);}else{this.dataset.arm=1;this.textContent='Tap again';setTimeout(()=>{delete this.dataset.arm;this.textContent='Reveal';},2200);}};
KB={press,del,enter,on:()=>!isHome()&&S&&S.st==='play'};
renderHome();
window.__ll={get S(){return S;},startLevel,prog,LVS,press,enter,del,pickRow,net,FX,goHome};
