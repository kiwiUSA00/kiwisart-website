/* Higher or Lower: the page. A question, two things, tap the one with the bigger figure. Both figures show after each pick. */
G={P0:'khigh1-',TABLE:'higher_scores',LV:HL.LV.map((n,i)=>({n,t:HL.CFG[n].t,sub:['12 rounds · one is at least double','14 rounds · closer calls','15 rounds · within about a half','15 rounds · nearly level'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?sv.total+' of '+sv.max+' points'+(sv.secs?' · '+mmss(sv.secs):''):sv&&sv.st==='play'?'In progress · round '+(sv.g?sv.g.i+1:1):'',
  fmtScore:p=>(HL.BASE-p)+' pts',open:openLevel,again:()=>openLevel(S?S.lv:'medium',true),leave:()=>{if(S&&S.st==='play')save();ph='idle';clearInterval(clk);clk=0;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',last=null,clk=0;
const mmss=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
/* the clock: runs while a level is being played, stops at the finish; the time breaks ties on points */
function tick(){if(!S)return;$('gTime').textContent=mmss(S.st==='done'&&S.sv?S.sv.secs:secs());}
function clock(on){clearInterval(clk);clk=0;if(on)clk=setInterval(()=>{if(!S||isHome()||S.st!=='play'){clearInterval(clk);clk=0;return;}tick();},500);tick();}
const hx=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),secs=()=>Math.round(S.t+(S.away?0:(Date.now()-S.t0)/1000));
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',g:S.g,t:secs()});}
function openLevel(lv,prac){const seed=prac?(window.__seed||newSeed()%100000+50000):20261206+DAY,sv=prac?null:savedOf(lv),D=HL.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:HL.start(D),t:0,t0:Date.now(),sv};
  if(sv&&sv.g){S.g=sv.g;S.t=sv.t||0;}last=null;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();firstHow(G.P0);
  if(S.st==='done'){ph='over';view();clock(false);setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}if(HL.over(D,S.g)){end();return;}ph='play';view();say('Tap the one with the bigger figure.');clock(true);}
function tile(id,o,r,shown,pickd){const b=$(id),win=shown&&((id==='hlA'?0:1)===r.ans);b.disabled=!!shown||ph!=='play';b.className='hlt'+(shown?(win?' hi':' lo'):'')+(shown&&pickd===(id==='hlA'?0:1)?' pk':'');b.innerHTML='<b>'+hx(o.n)+'</b>'+(shown?'<i>'+hx(HL.fmt(o.v,r.u))+'</i>':'<i class="q">?</i>');}
function view(){const D=S.D,g=S.g,done=ph==='over'||(HL.over(D,g)&&!last),n=D.rounds.length;$('gScore').textContent=HL.score(D,g);$('gNo').textContent=Math.min(n,g.i+(last||ph==='over'?0:1))+'/'+n;$('gStr').textContent='✕'.repeat(g.strikes)+'·'.repeat(HL.STRIKES-g.strikes);$('bRes').hidden=S.st!=='done';
  const card=$('hlCard');card.classList.toggle('done',done);
  if(done){$('hlNo').textContent='YOUR ROUNDS';$('hlQ').innerHTML='<b>'+(S.sv?S.sv.total:HL.score(D,g))+' of '+(S.sv?S.sv.max:D.max)+' points'+(S.sv&&S.sv.secs?' · '+mmss(S.sv.secs):'')+'</b>';$('hlPair').hidden=true;
    $('hlLog').innerHTML=D.rounds.map((r,i)=>{const st=i<g.log.length?(g.log[i]?'ok':'bad'):'dim',hi=r.ans===0?r.a:r.b,lo=r.ans===0?r.b:r.a;return '<div class="hlrow '+st+'"><small>'+hx(r.q)+'</small><span><b>'+hx(hi.n)+'</b> '+hx(HL.fmt(hi.v,r.u))+'</span><span>'+hx(lo.n)+' '+hx(HL.fmt(lo.v,r.u))+'</span></div>';}).join('');$('hlLog').hidden=false;return;}
  const r=last?last.r:D.rounds[g.i],no=last?g.i:g.i+1;$('hlNo').textContent='ROUND '+no+' OF '+n;$('hlQ').innerHTML='<b>'+hx(r.q)+'</b>';$('hlPair').hidden=false;$('hlLog').hidden=true;tile('hlA',r.a,r,!!last,last&&last.side);tile('hlB',r.b,r,!!last,last&&last.side);}
function pick(side){if(!S||ph!=='play')return;const D=S.D,g=S.g,res=HL.pick(D,g,side);if(!res)return;const r=res.r,hi=r.ans===0?r.a:r.b;last={r,side,ok:res.ok};ph='show';
  if(res.ok){SND.tone({f:560+g.right*24,d:.09,g:.12,type:'triangle'});SND.tone({f:840+g.right*24,at:.08,d:.12,g:.1,type:'triangle'});say('Right. '+hi.n+': '+HL.fmt(hi.v,r.u)+'.','good');}
  else{SND.tone({f:180,d:.25,g:.13,type:'square'});$('hlCard').classList.remove('shake');void $('hlCard').offsetWidth;$('hlCard').classList.add('shake');say('No: '+hi.n+' is bigger. Strike '+g.strikes+' of '+HL.STRIKES+'.','warn');}
  save();view();const s1=S;setTimeout(()=>{if(S!==s1||isHome())return;last=null;if(res.over){end();return;}ph='play';view();say('Tap the one with the bigger figure.');},window.__fast?30:(res.ok?1900:2600));}
function end(){const D=S.D,g=S.g,tot=HL.score(D,g);S.st='done';S.sv={st:'done',total:tot,max:D.max,g,p:HL.BASE-tot,secs:Math.max(5,secs())};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';last=null;view();clock(false);$('hlLog').scrollTop=0;
  say(g.strikes>=HL.STRIKES&&g.i<D.rounds.length?'Three strikes. Here are all the answers.':'Every round played. Here are the answers.');if(tot>=D.max-10){SND.chime();if(!calm())confetti(tot>=D.max?110:60);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},window.__fast?50:1300);}
function finish(quiet){const sv=S.sv,D=S.D,g=sv.g,all=g.i>=D.rounds.length;if(!quiet)track('level_done',{level:S.lv,total:sv.total});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.total>=D.max?'Every one right!':all&&g.strikes===1?'One slip':all?'Good eye':'Three strikes',big:String(sv.total),badge:'of '+D.max+' points',
    stats:[[g.right+'/'+D.rounds.length,'Right'],[String(g.strikes),'Strikes'],[mmss(sv.secs),'Time']],note:'10 points for each round right, and 20 more for no strikes. On equal points, the faster time ranks higher.',level:S.lv,putts:sv.p,secs:sv.secs,canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,g=sv.g;return `Higher or Lower ⬆️⬇️ ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${g.log.map(x=>x?'🟩':'🟥').join('')}${'⬜'.repeat(S.D.rounds.length-g.log.length)}\n${sv.total}/${sv.max} points · ⏱ ${mmss(sv.secs)}\nWhich is bigger? https://kiwisart.com/higher/`;}
/* ---------- the backdrop: a dark board with a faint up and down arrow pattern ---------- */
function scene(){const cv=$('cv'),fit=()=>{const a=sizeCv(1.02,1.42),w=$('g3wrap').clientWidth||a[0];return [w,Math.max(300,Math.round(a[1]*w/a[0]))];},paint=()=>{const [w,h]=fit(),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';cv.style.display='block';const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
    const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#143a5c');g.addColorStop(1,'#0d2036');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=3;x.lineCap='round';x.lineJoin='round';for(let yy=14,k=0;yy<h;yy+=46,k++)for(let xx=(k%2?8:31);xx<w;xx+=46){const up=(k+Math.round(xx/46))%2===0;x.beginPath();x.moveTo(xx-7,yy+(up?4:-4));x.lineTo(xx,yy+(up?-4:4));x.lineTo(xx+7,yy+(up?4:-4));x.stroke();}};
  X=X||{};X.paint=paint;if(!X.bound){X.bound=1;X.w=0;bind();window.addEventListener('resize',()=>{const w=$('g3wrap').clientWidth;if(S&&!isHome()&&w!==X.w){X.w=w;paint();}});}paint();X.w=$('g3wrap').clientWidth;}
function bind(){$('hlA').addEventListener('click',()=>pick(0));$('hlB').addEventListener('click',()=>pick(1));}
/* the clock does not run while the page is hidden (phone locked, another tab) */
document.addEventListener('visibilitychange',()=>{if(!S||S.st!=='play'||isHome())return;if(document.hidden){S.t=secs();S.t0=Date.now();S.away=1;save();}else{S.t0=Date.now();S.away=document.querySelector('.modal.on,.kaN,#kaAsk')?2:0;}});
/* the clock also waits while a box covers the game (How to play on the first visit, the result card, a name prompt) */
setInterval(()=>{if(!S||S.st!=='play'||isHome()||document.hidden)return;const cov=!!document.querySelector('.modal.on,.kaN,#kaAsk');if(cov&&!S.away){S.t=secs();S.t0=Date.now();S.away=2;tick();}else if(!cov&&S.away===2){S.t0=Date.now();S.away=0;}},150);

bindShell();homeTiles();
window.__g={get S(){return S;},get ph(){return ph;},HL,pick,open:openLevel};
