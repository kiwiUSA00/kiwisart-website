/* LineUp Levels: a 10-level ladder. Each level adds one twist. Stars for fewer guesses. */
const P0='kll1-';
const LVS=[null,
 {t:'Warm Up',      bank:'easy',  gv:1,s3:9, s2:13,a:'#6cc36c',b:'#b6dc74',nw:'4×4 grid, two gold letters in every row.'},
 {t:'One Clue',     bank:'medium',gv:1,s3:14,s2:19,a:'#f5a04c',b:'#f2c94c',nw:'Only one gold letter per row.'},
 {t:'Top Down',     bank:'medium',gv:1,s3:15,s2:20,a:'#46bfae',b:'#5aa9ee',nw:'Solve the rows in order, top to bottom.',order:1},
 {t:'Five Wide',    bank:'hard',  gv:1,s3:14,s2:19,a:'#5aa9ee',b:'#a78bea',nw:'A 5×5 grid of five-letter words.'},
 {t:'Tight Budget', bank:'hard',  gv:1,s3:14,s2:18,a:'#f2c94c',b:'#f5a04c',nw:'Only 22 guesses for the whole grid.',cap:22},
 {t:'No Clues',     bank:'hard',  gv:0,s3:18,s2:23,a:'#ee7aa9',b:'#a78bea',nw:'No gold letters. The column rule is your only help.'},
 {t:'Fading Ink',   bank:'hard',  gv:1,s3:15,s2:20,a:'#a78bea',b:'#5aa9ee',nw:'Each row only remembers your latest guess.',fade:1},
 {t:'Six Pack',     bank:'insane',gv:1,s3:14,s2:19,a:'#46bfae',b:'#6cc36c',nw:'A 6×6 grid of six-letter words.'},
 {t:'Beat the Clock',bank:'hard', gv:1,s3:14,s2:19,a:'#ef6a6a',b:'#f5a04c',nw:'Five minutes on the clock.',clock:300},
 {t:'Master',       bank:'insane',gv:0,s3:17,s2:22,a:'#f2b705',b:'#f5a04c',nw:'6×6, no gold letters, 28 guesses.',cap:28}];
const TOP=LVS.length-1;
let S=null,typed=[],busy=false,timerT=null,viewRow=-1;
const prog=()=>ls.get(P0+'p',{top:1,stars:{}});
const NN=()=>S.p.w.length,L=()=>LVS[S.lvl];
function bxOf(r,c){const n=NN();return n===4?(r>>1)*2+(c>>1):n===6?(r>>1)*2+Math.floor(c/3):-1;}
const isGiven=i=>L().gv&&S.p.g.includes(i);
const solvedRow=r=>(S.gs[r]||[]).includes(S.p.w[r]);
const allSolved=()=>S.p.w.every((_,r)=>solvedRow(r));
const starsFor=(lvl,used)=>used<=LVS[lvl].s3?3:used<=LVS[lvl].s2?2:1;
const starTxt=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function save(){if(S)ls.set(P0+'run',S);}
function fresh(lvl){const c=LVS[lvl],b=BANK[c.bank],seed=newSeed(),p=b[Math.floor(rng(seed)()*b.length)];return {lvl,seed,p:{w:p.w.slice(),g:p.g.slice()},gs:{},row:0,used:0,secs:0,st:'play'};}
function known(){const n=NN(),k={};for(let r=0;r<n;r++)for(let c=0;c<n;c++){const i=r*n+c;if(isGiven(i)||solvedRow(r))k[i]=S.p.w[r][c];}return k;}
function clashes(r,c,ch){if(!ch)return false;const n=NN(),K=known();for(const i in K){const rr=Math.floor(i/n),cc=i%n;if(rr===r)continue;if(K[i]===ch&&(cc===c||(bxOf(r,c)>=0&&bxOf(rr,cc)===bxOf(r,c))))return true;}return false;}
function firstOpen(from){const n=NN();if(L().order)from=0;for(let k=0;k<n;k++){const r=(from+k)%n;if(!solvedRow(r))return r;}return -1;}
function freshTyped(){const n=NN();typed=[];for(let c=0;c<n;c++)typed.push(isGiven(S.row*n+c)?S.p.w[S.row][c]:'');}

function renderHome(){const p=prog(),box=$('lvGrid');box.innerHTML='';let tot=0;
  for(let i=1;i<=TOP;i++){const c=LVS[i],st=p.stars[i]||0,open=i<=p.top;tot+=st;const b=document.createElement('button');b.type='button';b.className='lvb'+(open?'':' lock')+(st?' done':'');b.dataset.lv=i;
    b.style.setProperty('--la',c.a);b.style.setProperty('--lb',c.b);
    b.innerHTML='<span class="ln">'+(open?i:'🔒')+'</span><span class="lt">'+c.t+'</span><span class="ls">'+(st?starTxt(st):open?'Play':'Locked')+'</span>';
    b.onclick=()=>{if(!open){toast('Clear level '+(i-1)+' first');return;}startLevel(i);};box.appendChild(b);}
  $('lvTot').textContent='⭐ '+tot+' of '+TOP*3+(p.stars[TOP]?' · 👑 Master':'');
  const run=ls.get(P0+'run',null);$('bResume').hidden=!(run&&run.st==='play'&&run.used>0);if(!$('bResume').hidden)$('bResume').textContent='Resume level '+run.lvl+' ›';}
function startLevel(i,resume){const run=ls.get(P0+'run',null);
  if(resume&&run&&run.st==='play')S=run;else S=fresh(i);
  viewRow=-1;const f=firstOpen(S.row||0);S.row=f<0?0:f;freshTyped();applyLook();showGame();build();
  if(!resume||!S.used)intro();else tick();track('level_start',{level:S.lvl});}
function applyLook(){const c=L();document.body.style.setProperty('--lvA',c.a);document.body.style.setProperty('--lvB',c.b);document.body.classList.add('lvlook');}
function intro(){const c=L();$('inNum').textContent='Level '+S.lvl+' of '+TOP;$('inName').textContent=c.t;$('inNew').textContent=c.nw;$('inGoal').textContent='★★★ in '+c.s3+' guesses or fewer';openM('mIntro');}
$('bInGo').onclick=()=>{closeM('mIntro');if(!ls.get(P0+'seenhow',false)){ls.set(P0+'seenhow',true);openM('mHow');}tick();};
function build(){const n=NN(),g=$('grid');g.innerHTML='';g.style.setProperty('--n',n);
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const e=document.createElement('button');e.type='button';e.className='rc';e.dataset.r=r;e.dataset.c=c;
    const bi=bxOf(r,c);if(bi>=0&&((bi+(bi>>1))%2===1))e.classList.add('alt');e.onclick=()=>pickRow(r);g.appendChild(e);}
  buildKb($('kb'));render();}
function render(){const n=NN(),c=L(),done=S.st!=='play';
  $('dayChip').textContent='Level '+S.lvl+' · '+c.t;
  document.querySelectorAll('#grid .rc').forEach(e=>{const r=+e.dataset.r,cc=+e.dataset.c,i=r*n+cc;let ch='',cl='rc'+(e.classList.contains('alt')?' alt':'');const gs=S.gs[r]||[],last=gs[gs.length-1];
    if(solvedRow(r)){ch=S.p.w[r][cc];cl+=' g';}
    else if(done){ch=S.p.w[r][cc];cl+=' rv';}
    else if(r===S.row){ch=typed[cc];cl+=' sel'+(isGiven(i)?' gv':'')+(clashes(r,cc,ch)&&!isGiven(i)?' cf':'');}
    else if(last){ch=last[cc];cl+=' '+grade(last,S.p.w[r])[cc];}
    else if(isGiven(i)){ch=S.p.w[r][cc];cl+=' gv';}
    if(c.order&&!done&&!solvedRow(r)&&r!==firstOpen(0))cl+=' dim';
    if(done&&r===viewRow)cl+=' selr';
    e.className=cl;e.textContent=ch;});
  const r=done?viewRow:S.row;
  if(r>=0){let gs=S.gs[r]||[];if(c.fade&&!done)gs=gs.slice(-1);histChips($('hist'),'Row '+(r+1)+(done?(solvedRow(r)?' · solved in '+(S.gs[r]||[]).length:' · not solved'):(S.gs[r]||[]).length?(c.fade&&(S.gs[r]||[]).length>1?' · latest guess only':''):' · no guesses yet'),gs.map(w=>({w,a:S.p.w[r]})));paintKb($('kb'),kbBest(gs.map(w=>[w,S.p.w[r]])));}
  $('kb').hidden=done;$('hist').hidden=done&&viewRow<0;
  $('gUsed').textContent=S.used+(c.cap?' / '+c.cap:'');$('gStars').textContent=starTxt(starsFor(S.lvl,Math.max(S.used,1)));
  const bar=$('lvFill');const pct=Math.min(100,S.used/(c.cap||c.s2+4)*100);bar.style.width=pct+'%';
  $('gClock').hidden=!c.clock;if(c.clock)$('gClock').textContent='⏱ '+fmt(Math.max(0,c.clock-S.secs));
  if(S.st==='done')setMsg('Level cleared in '+S.used+' guesses.'+(viewRow>=0?' Tap a row to see its guesses.':''));
  else if(S.st==='fail')setMsg((S.why||'Out of guesses.')+(viewRow>=0?' Tap a row to see your guesses.':''));
  else{const nxt=S.used<c.s3?('★★★ if you finish within '+c.s3+' guesses'):S.used<c.s2?('★★ if you finish within '+c.s2+' guesses'):'Finish to earn ★';
    setMsg((c.order?'Top row first. ':c.fade?'Rows forget older guesses. ':'')+nxt+(c.cap?' · '+(c.cap-S.used)+' left':'')+'.');}
  $('bRes').hidden=!done;$('bGive').hidden=done;}
function setMsg(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function say(t,ms,cls){setMsg(t,cls);clearTimeout(say.t);say.t=setTimeout(render,ms||1600);}
function shake(){document.querySelectorAll('#grid .rc.sel').forEach(e=>{e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake');});}
function pickRow(r){if(!S)return;if(S.st!=='play'){viewRow=r;render();return;}if(solvedRow(r)){say('Row '+(r+1)+' is solved.',1200);return;}
  if(L().order&&r!==firstOpen(0)){say('Top down: solve row '+(firstOpen(0)+1)+' first.',1500,'warn');return;}S.row=r;freshTyped();render();}
function press(ch){if(!S||S.st!=='play'||busy)return;const n=NN();for(let c=0;c<n;c++)if(!typed[c]){typed[c]=ch;break;}render();}
function del(){if(!S||S.st!=='play')return;const n=NN();for(let c=n-1;c>=0;c--)if(typed[c]&&!isGiven(S.row*n+c)){typed[c]='';break;}render();}
function enter(){if(!S||S.st!=='play'||busy)return;const n=NN(),w=typed.join(''),r=S.row,c=L();
  if(w.length<n){say('Fill all '+n+' letters first.',1400,'warn');shake();return;}
  if(!inDict(w)){say('“'+w.toUpperCase()+'” isn’t in the word list.',1700,'warn');shake();return;}
  (S.gs[r]=S.gs[r]||[]).push(w);S.used++;
  const hit=w===S.p.w[r];if(hit)toast('Row '+(r+1)+' solved');
  const all=allSolved();
  if(!all&&hit){const f=firstOpen(r);if(f>=0)S.row=f;}
  if(!all&&c.cap&&S.used>=c.cap){S.st='fail';S.why='Out of guesses. The answers are shown.';}
  freshTyped();save();render();
  if(all){busy=true;setTimeout(()=>{busy=false;win();},450);}else if(S.st==='fail')setTimeout(showEnd,900);}
function tick(){clearInterval(timerT);timerT=setInterval(()=>{if(!S||S.st!=='play'||document.hidden||isHome()||anyModal())return;S.secs++;const c=L();
    if(c.clock){$('gClock').textContent='⏱ '+fmt(Math.max(0,c.clock-S.secs));$('gClock').classList.toggle('low',c.clock-S.secs<=30);if(S.secs>=c.clock){S.st='fail';S.why='Time’s up. The answers are shown.';save();render();setTimeout(showEnd,900);}}
    if(S.secs%5===0)save();},1000);}
function win(){S.st='done';const p=prog(),st=starsFor(S.lvl,S.used),first=!p.stars[S.lvl];S.first=first;
  if(!p.stars[S.lvl]||st>p.stars[S.lvl])p.stars[S.lvl]=st;if(S.lvl>=p.top&&S.lvl<TOP)p.top=S.lvl+1;
  const b=p.best=p.best||{};if(!b[S.lvl]||S.used<b[S.lvl])b[S.lvl]=S.used;ls.set(P0+'p',p);save();render();
  track('level_done',{level:S.lvl,stars:st});confetti(40+st*25);setTimeout(showEnd,700);}
function showEnd(){const c=L(),ok=S.st==='done',st=ok?starsFor(S.lvl,S.used):0,p=prog();
  $('wEyebrow').textContent='Level '+S.lvl+' · '+c.t;$('wTitle').textContent=ok?(st===3?'Perfect!':st===2?'Nicely done':'Level cleared'):'Not this time';
  $('wStars').textContent=starTxt(st);$('wStars').className='wstars s'+st;
  $('wUsed').textContent=S.used;$('wTime').textContent=fmt(S.secs);$('wBest').textContent=(p.best&&p.best[S.lvl])||'–';
  const nx=LVS[S.lvl+1];
  $('wNext').textContent=ok?(nx?(st<3?'★★★ needs '+c.s3+' guesses or fewer. ':'')+'Next: '+nx.t+' — '+nx.nw:'You cleared every level. 👑'):(S.why||'')+' Each try gets a new grid.';
  $('bNext').hidden=!(ok&&nx);$('bRetry').textContent=ok?'Replay':'Try again';
  openM('mWin');}
$('bShare').onclick=()=>{const p=prog();let tot=0;for(let i=1;i<=TOP;i++)tot+=p.stars[i]||0;
  shareText(`LineUp Levels 🔠 Level ${S.lvl} · ${L().t}\n${S.st==='done'?starTxt(starsFor(S.lvl,S.used))+' in '+S.used+' guesses':'So close…'}\n⭐ ${tot} of ${TOP*3} so far\nHow far can you climb? https://kiwisart.com/lineup/levels/`,'Result copied');};
$('bHow').onclick=$('bHelp').onclick=()=>openM('mHow');
function goHome(){closeM('mWin');clearInterval(timerT);save();document.body.classList.remove('lvlook');renderHome();showHome();}
$('bBack').onclick=$('bWHome').onclick=goHome;
$('bRes').onclick=showEnd;
$('bSeeBoard').onclick=()=>{closeM('mWin');if(viewRow<0)viewRow=0;render();window.scrollTo(0,0);};
$('bNext').onclick=()=>{closeM('mWin');startLevel(S.lvl+1);};
$('bRetry').onclick=()=>{closeM('mWin');startLevel(S.lvl);};
$('bResume').onclick=()=>{const run=ls.get(P0+'run',null);if(run)startLevel(run.lvl,true);};
$('bGive').onclick=function(){if(!S||S.st!=='play')return;if(this.dataset.arm){delete this.dataset.arm;this.textContent='Reveal';S.st='fail';S.why='Revealed. The answers are shown.';save();render();setTimeout(showEnd,600);}else{this.dataset.arm=1;this.textContent='Tap again';setTimeout(()=>{delete this.dataset.arm;this.textContent='Reveal';},2200);}};
KB={press,del,enter,on:()=>!isHome()&&S&&S.st==='play'};
renderHome();
window.__ll={get S(){return S;},startLevel,prog,LVS,press,enter,pickRow};
