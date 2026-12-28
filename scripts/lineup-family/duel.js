/* LineUp Duel: you and a bot take turns on one hidden 5×5 grid. Greens you find are yours (+1). Solve a row: +3. */
const P0='kld1-',TABLE='lineupduel_scores',N=5;
const A5=answers(5);
const LV=[{n:'easy',t:'Rookie',col:'var(--easy)',d:'Guesses a bit at random'},{n:'medium',t:'Sharp',col:'var(--med)',d:'Takes the best score going'},{n:'hard',t:'Shark',col:'var(--hard)',d:'Scores and blocks you'}];
let D=null,typed=[],busy=false,viewRow=-1; /* viewRow: the row whose guesses are shown once the duel is over */
const gridFor=(lv,mode)=>{const b=BANK.hard,i=mode==='daily'?((DAY*37+11+LV.indexOf(lv)*131)%b.length+b.length)%b.length:Math.floor(Math.random()*b.length);return b[i].w.slice();};
const keyOf=(lv,mode)=>mode==='daily'?P0+DAY+'-'+lv.n:P0+'prac';
const lvOf=n=>LV.find(l=>l.n===n)||LV[1];
function fresh(lv,mode){return {lv:lv.n,mode,w:gridFor(lv,mode),gs:[[],[],[],[],[]],claim:new Array(25).fill(0),solved:[0,0,0,0,0],turn:1,sc:[0,0],over:false,row:0,last:null,secs:0};}
function save(){if(D){D.st=D.over?'done':'play';ls.set(keyOf(lvOf(D.lv),D.mode),D);}}

/* rules */
function apply(by,r,w){const a=D.w[r],m=grade(w,a);let got=0;for(let c=0;c<N;c++)if(m[c]==='g'&&!D.claim[r*N+c]){D.claim[r*N+c]=by;got++;}
  let bonus=0;if(w===a){D.solved[r]=by;bonus=3;}D.sc[by-1]+=got+bonus;D.gs[r].push({w,by});D.last={by,r,got,bonus,w};
  if(D.solved.every(x=>x))D.over=true;else D.turn=by===1?2:1;return {got,bonus};}
/* resign: the rest of the board goes to the bot and is revealed */
function resign(){if(!D||D.over||busy)return;D.rev=[];for(let r=0;r<N;r++){if(D.solved[r])continue;for(let c=0;c<N;c++)if(!D.claim[r*N+c]){D.claim[r*N+c]=2;D.sc[1]++;}D.solved[r]=2;D.sc[1]+=3;D.rev.push(r);}
  D.over=true;D.resigned=true;D.last=null;viewRow=-1;freshTyped();save();render();finish();}
const firstOpen=from=>{for(let k=0;k<N;k++){const r=(from+k)%N;if(!D.solved[r])return r;}return -1;};
function knownAt(r,c){return D.claim[r*N+c]?D.w[r][c]:'';}
function colClash(r,c,ch){if(!ch)return false;for(let rr=0;rr<N;rr++)if(rr!==r&&knownAt(rr,c)===ch)return true;return false;}
function freshTyped(){typed=[];for(let c=0;c<N;c++)typed.push(knownAt(D.row,c));}

/* bot: sees only what you see */
function cands(r){const hist=D.gs[r].map(g=>[g.w,grade(g.w,D.w[r]).join('')]);
  return A5.filter(w=>{for(let c=0;c<N;c++){const k=knownAt(r,c);if(k&&k!==w[c])return false;if(!k&&colClash(r,c,w[c]))return false;}
    for(const h of hist){if(h[0]===w||grade(h[0],w).join('')!==h[1])return false;}return true;});}
function evalGuess(r,g,C){let ev=0,risk=0;const bk={};const open=[];for(let c=0;c<N;c++)if(!D.claim[r*N+c])open.push(c);
  for(const a of C){let p=0;for(const c of open)if(g[c]===a[c])p++;if(g===a)p+=3;ev+=p;const m=grade(g,a).join('');(bk[m]=bk[m]||[]).push(a);}
  for(const m in bk){if(m==='ggggg')continue;const b=bk[m].length;if(b<=2){let left=0;for(const c of open)if(m[c]!=='g')left++;risk+=b*(b===1?1:.5)*(3+left);}}
  return {ev:ev/C.length,risk:risk/C.length};}
function loose(r,useGrey){const absent=new Set();if(useGrey)D.gs[r].forEach(g=>{const m=grade(g.w,D.w[r]);for(let c=0;c<N;c++)if(m[c]==='x'&&!D.w[r].includes(g.w[c]))absent.add(g.w[c]);});
  return A5.filter(w=>{if(D.gs[r].some(g=>g.w===w))return false;for(let c=0;c<N;c++){const k=knownAt(r,c);if(k&&k!==w[c])return false;if(absent.has(w[c]))return false;}return true;});}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function botMove(){const lv=D.lv,rows=[];for(let r=0;r<N;r++)if(!D.solved[r])rows.push(r);
  if(lv==='easy'){const r=pick(rows),C=loose(r,false);if(Math.random()<.15||!C.length){for(let t=0;t<40;t++){const w=pick(A5);if(!D.gs[r].some(g=>g.w===w))return {r,w};}}return {r,w:pick(C)};}
  if(lv==='medium'&&Math.random()<.5){const r=pick(rows),C=Math.random()<.5?cands(r):loose(r,true);if(C.length)return {r,w:pick(C)};}
  let best=null;for(const r of rows){const C=cands(r);if(!C.length)continue;const G=lv==='hard'?[pick(C),pick(C)]:[pick(C)];
    for(const g of G){const e=evalGuess(r,g,C),v=e.ev-.3*e.risk+Math.random()*.05;if(!best||v>best.v)best={r,w:g,v};}}
  if(!best){const r=rows[0];return {r,w:D.w[r]};}return best;}

/* home */
function renderHome(){
  $('dateline').hidden=false;$('dateline').textContent='Duel #'+(DAY+1)+' · '+new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  const stk=ls.get(P0+'streak',{last:-9,count:0}),sn=stk.last>=DAY-1?stk.count:0;$('streak').textContent=sn;$('tStreak').hidden=!(sn>0);
  const box=$('levels');box.innerHTML='';
  LV.forEach(lv=>{const sv=ls.get(keyOf(lv,'daily'),null),b=document.createElement('button');b.type='button';b.className='wl';b.dataset.lv=lv.n;b.style.background=lv.col;
    const sub=sv&&sv.over?((sv.sc[0]>sv.sc[1]?'Won ':sv.sc[0]<sv.sc[1]?'Lost ':'Drew ')+sv.sc[0]+'–'+sv.sc[1]):sv&&sv.gs.some(g=>g.length)?'In progress · '+sv.sc[0]+'–'+sv.sc[1]:lv.d;
    b.innerHTML='<span>'+lv.t+'<small>'+sub+'</small></span>'+(sv&&sv.over?'<span class="tick">✓</span>':'<span class="go">›</span>');b.onclick=()=>start(lv,'daily');box.appendChild(b);});
  const b=document.createElement('button');b.type='button';b.className='wl';b.id='bPrac';b.style.background='var(--c5)';b.innerHTML='<span>Practice<small>New grid, Sharp bot</small></span><span class="go">›</span>';b.onclick=()=>start(LV[1],'practice',true);box.appendChild(b);}
function start(lv,mode,forceNew){const sv=ls.get(keyOf(lv,mode),null);
  viewRow=-1;D=sv&&!forceNew&&(mode==='daily'||!sv.over)?sv:fresh(lv,mode);if(mode==='practice'&&forceNew&&sv&&!sv.over&&sv.gs.some(g=>g.length))D=sv;
  const f=firstOpen(D.row||0);D.row=f<0?0:f;freshTyped();showGame();build();firstHow(P0);track('duel_start',{level:D.lv,mode});
  if(D.over)setTimeout(()=>{if(!isHome()&&!anyModal())showEnd();},350);else if(D.turn===2)botTurn();}
function build(){const g=$('grid');g.innerHTML='';g.style.setProperty('--n',N);
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const e=document.createElement('button');e.type='button';e.className='rc';e.dataset.r=r;e.dataset.c=c;e.onclick=()=>pickRow(r);g.appendChild(e);}
  buildKb($('kb'));render();}
function render(){const mine=D.turn===1&&!D.over;
  $('dayChip').textContent=(D.mode==='daily'?'Duel #'+(DAY+1):'Practice')+' · '+lvOf(D.lv).t;
  document.querySelectorAll('#grid .rc').forEach(e=>{const r=+e.dataset.r,c=+e.dataset.c,i=r*N+c,gs=D.gs[r],last=gs[gs.length-1];let ch='',cl='rc';
    if(D.claim[i]){ch=D.w[r][c];cl+=' own'+D.claim[i];if((mine&&r===D.row)||(D.over&&r===viewRow))cl+=' selr';}
    else if(mine&&r===D.row){ch=typed[c]||'';cl+=' sel'+(colClash(r,c,ch)?' cf':'');}
    else if(last){ch=last.w[c];cl+=' '+grade(last.w,D.w[r])[c];}
    if(D.last&&D.last.r===r&&D.last.by===2&&!mine&&!D.over)cl+=' botlast';
    e.className=cl;e.textContent=ch;});
  const r=D.over?viewRow:D.row;
  if(r>=0)histChips($('hist'),'Row '+(r+1)+(D.over?((D.rev||[]).includes(r)?' · revealed':' · '+(D.solved[r]===1?'you':lvOf(D.lv).t)+' solved it'):D.gs[r].length?'':' · no guesses yet'),D.gs[r].map(g=>({w:g.w,a:D.w[r],cls:'by'+g.by})));
  paintKb($('kb'),r>=0?kbBest(D.gs[r].map(g=>[g.w,D.w[r]])):{});
  $('kb').hidden=D.over;$('hist').hidden=D.over&&viewRow<0;$('kb').classList.toggle('wait',!mine&&!D.over);
  $('sMe').textContent=D.sc[0];$('sBot').textContent=D.sc[1];$('botName').textContent=lvOf(D.lv).t;
  $('sbMe').classList.toggle('turn',mine);$('sbBot').classList.toggle('turn',D.turn===2&&!D.over);
  const left=D.solved.filter(x=>!x).length;
  if(D.over)setMsg((D.resigned?'You resigned':D.sc[0]>D.sc[1]?'You win':D.sc[0]<D.sc[1]?lvOf(D.lv).t+' wins':'A draw')+': you '+D.sc[0]+', '+lvOf(D.lv).t+' '+D.sc[1]+'. Blue squares are yours, pink are '+lvOf(D.lv).t+'’s. Tap a row to see its guesses.');
  else if(!mine)setMsg(lvOf(D.lv).t+' is thinking…');
  else if(D.last&&D.last.by===2)setMsg(lvOf(D.lv).t+' guessed '+D.last.w.toUpperCase()+' on row '+(D.last.r+1)+': '+(D.last.bonus?'solved it, ':'')+'+'+(D.last.got+D.last.bonus)+'. Your turn.');
  else setMsg('Your turn. Tap a row, type a word. Green squares you find are yours. '+left+' row'+(left===1?'':'s')+' left.');
  $('bRes').hidden=!D.over;$('bAgain').hidden=!(D.over&&D.mode==='practice');$('bQuit').hidden=D.over;}
function setMsg(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function say(t,ms,cls){setMsg(t,cls);clearTimeout(say.t);say.t=setTimeout(render,ms||1600);}
function shake(){document.querySelectorAll('#grid .rc.sel').forEach(e=>{e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake');});}
function pickRow(r){if(!D)return;if(D.over){viewRow=r;render();return;}if(D.solved[r]){say('Row '+(r+1)+' is solved.',1200);return;}D.row=r;freshTyped();render();}
function press(ch){if(!D||D.over||busy||D.turn!==1)return;for(let c=0;c<N;c++)if(!typed[c]){typed[c]=ch;break;}render();}
function del(){if(!D||D.over||busy||D.turn!==1)return;for(let c=N-1;c>=0;c--)if(typed[c]&&!knownAt(D.row,c)){typed[c]='';break;}render();}
function enter(){if(!D||D.over||busy||D.turn!==1)return;const w=typed.join(''),r=D.row;
  if(w.length<N){say('Fill all 5 letters first.',1400,'warn');shake();return;}
  if(!inDict(w)){say('“'+w.toUpperCase()+'” isn’t in the word list.',1700,'warn');shake();return;}
  if(D.gs[r].some(g=>g.w===w)){say(w.toUpperCase()+' was already tried on this row.',1600,'warn');shake();return;}
  const res=apply(1,r,w);toast(res.bonus?'Row solved! +'+(res.got+3):res.got?'+'+res.got+' square'+(res.got>1?'s':''):'No new squares',1300);
  if(!D.over){const f=firstOpen(D.solved[r]?r:D.row);D.row=f<0?0:f;}freshTyped();save();render();
  if(D.over)finish();else botTurn();}
function botTurn(){busy=true;render();setTimeout(()=>{const mv=botMove();apply(2,mv.r,mv.w);busy=false;
    if(!D.over&&D.solved[D.row]){const f=firstOpen(D.row);D.row=f<0?0:f;}freshTyped();save();render();
    document.querySelectorAll('#grid .rc').forEach(e=>{if(+e.dataset.r===mv.r){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');}});
    if(D.over)finish();},900+Math.random()*500);}
function finish(){const win=D.sc[0]>D.sc[1];
  if(D.mode==='daily'){const stk=ls.get(P0+'streak',{last:-9,count:0});if(stk.last!==DAY)ls.set(P0+'streak',{last:DAY,count:stk.last===DAY-1?stk.count+1:1});}
  const rec=ls.get(P0+'rec',{});const k=D.lv;rec[k]=rec[k]||[0,0,0];rec[k][win?0:D.sc[0]===D.sc[1]?2:1]++;ls.set(P0+'rec',rec);
  track('duel_end',{level:D.lv,mode:D.mode,win:win?1:0});setTimeout(()=>{if(!isHome()&&!anyModal())showEnd();},900);}
function showEnd(){const me=D.sc[0],bot=D.sc[1],lv=lvOf(D.lv),win=me>bot,rec=(ls.get(P0+'rec',{})[D.lv])||[0,0,0];
  $('wEyebrow').textContent=(D.mode==='daily'?'Duel #'+(DAY+1):'Practice')+' · vs '+lv.t;$('wTitle').textContent=D.resigned?'You resigned':win?'You win!':me===bot?'A draw':lv.t+' wins';
  $('wBig').textContent=me+'–'+bot;$('wRows').textContent=D.solved.filter(x=>x===1).length;$('wSq').textContent=D.claim.filter(x=>x===1).length;$('wRec').textContent=rec[0]+'–'+rec[1];
  if(win)confetti(70);
  const pk=P0+'posted-'+DAY+'-'+D.lv,posted=ls.get(pk,false);$('gp').style.display=D.mode==='daily'&&!posted&&SB_URL?'':'none';$('nm').value=getName();
  /* once the player has a name, post the score automatically, so a finished duel is stored even while the Post box is hidden */
  {const AP=window.__ap=window.__ap||{};if(D.mode==='daily'&&!posted&&SB_URL&&getName()&&!AP[pk]){AP[pk]=1;const nm=cleanName(getName()),d0=D;if(nm)postRow(TABLE,{day:DAY,level:D.lv,name:nm,secs:Math.max(8,D.secs||0),hints:0,pid:pid(),putts:32000-(D.sc[0]-D.sc[1]+100)}).then(r=>{if(r!=='ok'){AP[pk]=0;return;}ls.set(pk,true);track('post_score',{level:d0.lv});if(D===d0){$('gp').style.display='none';$('postedNote').hidden=false;$('postedNote').textContent='✓ You’re on today’s leaderboard as '+nm+'.';}});}}
  $('postedNote').hidden=!(D.mode==='daily'&&posted);if(posted)$('postedNote').textContent='✓ You’re on today’s leaderboard.';
  const i=LV.indexOf(lv);$('bNext').hidden=!(i<LV.length-1);$('bNext').textContent='Try '+(LV[i+1]||{}).t;$('bWAgain').hidden=D.mode==='daily';
  openM('mWin');}
$('bShare').onclick=()=>{const lv=lvOf(D.lv),rows=D.solved.map(s=>s===1?'🟦':'🟥').join('');
  shareText(`LineUp Duel ⚔️ ${D.mode==='daily'?'#'+(DAY+1):'practice'} vs ${lv.t}\n${D.sc[0]>D.sc[1]?'Won':D.sc[0]<D.sc[1]?'Lost':'Drew'} ${D.sc[0]}–${D.sc[1]}\nRows: ${rows}\nCan you beat the bot? https://kiwisart.com/lineupduel/`,'Result copied');};
$('bPost').onclick=async function(){const name=cleanName($('nm').value);if(!name){toast('Type a name first');return;}setName(name);this.disabled=true;
  const r=await postRow(TABLE,{day:DAY,level:D.lv,name,secs:Math.max(8,D.secs||0),hints:0,pid:pid(),putts:32000-(D.sc[0]-D.sc[1]+100)});
  if(r==='ok'){ls.set(P0+'posted-'+DAY+'-'+D.lv,true);$('gp').style.display='none';$('postedNote').hidden=false;$('postedNote').textContent='✓ You’re on today’s leaderboard as '+name+'.';track('post_score',{level:D.lv});}
  else{toast(r==='offline'?'Offline – try again later':r&&r!=='fail'?'Could not post: '+r:'Could not post right now',2600);this.disabled=false;}};
let lbLv='medium';
async function openLb(){openM('mLb');const tabs=$('lbLv');tabs.innerHTML='';LV.forEach(lv=>{const b=document.createElement('button');b.className='lbt';b.textContent=lv.t;b.setAttribute('aria-pressed',lv.n===lbLv);b.onclick=()=>{lbLv=lv.n;openLb();};tabs.appendChild(b);});
  $('lbBody').innerHTML='<p class="lbn" style="text-align:center">Loading…</p>';
  const rows=await lbRows(TABLE,'select=name,putts,secs&day=eq.'+DAY+'&level=eq.'+lbLv+'&order=putts.asc,secs.asc&limit=50');
  $('lbBody').innerHTML=lbTable(rows,x=>{const m=32000-x.putts-100;return 'won by <b>'+(m>0?'+':'')+m+'</b>';});}
$('bLb').onclick=()=>{if(D)lbLv=D.lv;openLb();};$('bLbOpen').onclick=()=>{closeM('mWin');lbLv=D.lv;openLb();};
$('bHow').onclick=$('bHelp').onclick=()=>openM('mHow');
$('bBack').onclick=$('bWHome').onclick=()=>{closeM('mWin');save();renderHome();showHome();};
$('bRes').onclick=showEnd;
$('bQuit').onclick=function(){if(!D||D.over||busy)return;if(this.dataset.arm){delete this.dataset.arm;this.textContent='Resign';resign();}else{this.dataset.arm=1;this.textContent='Tap again';setTimeout(()=>{delete this.dataset.arm;this.textContent='Resign';},2200);}};
$('bSeeBoard').onclick=()=>{closeM('mWin');if(viewRow<0)viewRow=0;render();window.scrollTo(0,0);};
$('bNext').onclick=()=>{closeM('mWin');const i=LV.indexOf(lvOf(D.lv));start(LV[i+1],D.mode,D.mode==='practice');};
$('bAgain').onclick=$('bWAgain').onclick=()=>{closeM('mWin');const lv=lvOf(D.lv);ls.del(keyOf(lv,'practice'));D=null;start(lv,'practice',true);};
KB={press,del,enter,on:()=>!isHome()&&D&&!D.over};
setInterval(()=>{if(D&&!D.over&&!document.hidden&&!isHome()&&!anyModal())D.secs=(D.secs||0)+1;},1000);
renderHome();
window.__ld={resign,get D(){return D;},cands,botMove,start,LV,pickRow,press,enter,apply,evalGuess};
