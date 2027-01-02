/* Connect: the page. Clues appear one at a time; pick what links them. One guess for each link. */
G={P0:'kconn1-',TABLE:'connect_scores',LV:CN.LV.map((n,i)=>({n,t:CN.CFG[n].t,sub:['6 links · 4 answers to pick from','6 links · 6 answers','7 links · close wrong answers','7 links · 8 close answers'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?sv.total+' of '+sv.max+' points'+(sv.secs?' · '+mmss(sv.secs):''):sv&&sv.st==='play'?'In progress · link '+(sv.g?sv.g.i+1:1):'',
  fmtScore:p=>(CN.BASE-p)+' pts',open:openLevel,again:()=>openLevel(S?S.lv:'medium',true),leave:()=>{if(S&&S.st==='play')save();ph='idle';clearInterval(clk);clk=0;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',last=null,clk=0;
const mmss=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
/* the clock: runs while a level is being played, stops at the finish; the time breaks ties on points */
function tick(){if(!S)return;$('gTime').textContent=mmss(S.st==='done'&&S.sv?S.sv.secs:secs());}
function clock(on){clearInterval(clk);clk=0;if(on)clk=setInterval(()=>{if(!S||isHome()||S.st!=='play'){clearInterval(clk);clk=0;return;}tick();},500);tick();}
const hx=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),secs=()=>Math.round(S.t+(S.away?0:(Date.now()-S.t0)/1000));
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',g:S.g,t:secs()});}
function openLevel(lv,prac){const seed=prac?(window.__seed||CN.rng(newSeed())()*9e5+2e7|0):20261206+DAY,sv=prac?null:savedOf(lv),D=CN.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:CN.start(D),t:0,t0:Date.now(),sv};
  if(sv&&sv.g){S.g=sv.g;S.t=sv.t||0;}last=null;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();firstHow(G.P0);
  if(S.st==='done'){ph='over';view();clock(false);setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}if(CN.over(D,S.g)){end();return;}ph='play';view();hint();clock(true);}
function hint(){say(S.g.shown<4?'Pick the link now for '+CN.worth(S.g)+', or take another clue.':'All four clues are showing. Pick the link for '+CN.worth(S.g)+'.');}
function view(){const D=S.D,g=S.g,n=D.puzzles.length,done=ph==='over';$('gScore').textContent=g.pts;$('gNo').textContent=Math.min(n,g.i+(last?0:1))+'/'+n;$('gWorth').textContent=done||last?'–':CN.worth(g);$('bRes').hidden=S.st!=='done';
  $('cnCard').classList.toggle('done',done);$('cnPlay').hidden=done;$('cnLog').hidden=!done;
  if(done){$('cnNo').textContent='TODAY\'S LINKS · '+g.pts+' OF '+(S.sv?S.sv.max:D.max)+' POINTS'+(S.sv&&S.sv.secs?' · '+mmss(S.sv.secs):'');$('cnLog').innerHTML=D.puzzles.map((p,i)=>{const l=g.log[i],st=l?(l.ok?'ok':'bad'):'dim';return '<div class="hlrow '+st+'"><small>'+(l?(l.ok?'Right with '+l.c+(l.c===1?' clue':' clues')+' · '+CN.WORTH[l.c-1]+' pts':'Missed'+(p.opts[l.o]?' · you picked '+hx(p.opts[l.o]):'')):'Not played')+'</small><span><b>'+hx(p.opts[p.ans])+'</b></span><span>'+p.shown.map(hx).join(' · ')+'</span></div>';}).join('');return;}
  const p=last?last.p:D.puzzles[g.i],shown=last?4:g.shown,no=last?g.i:g.i+1;$('cnNo').textContent='LINK '+no+' OF '+n;
  $('cnClues').innerHTML=[0,1,2,3].map(i=>i<shown?'<div class="cnclue'+(!last&&i===shown-1?' new':'')+'"><i>'+(i+1)+'</i><b>'+hx(last?p.shown[i]:p.items[i])+'</b></div>':'<div class="cnclue off"><i>'+(i+1)+'</i><b>?</b></div>').join('');
  const mb=$('cnMore');mb.disabled=!!last||shown>=4||ph!=='play';mb.textContent=shown>=4||last?'All four clues showing':'Next clue · then worth '+CN.WORTH[shown];
  const box=$('cnOpts');box.className='cnopts'+(p.opts.length>=6?' two':'');box.innerHTML=p.opts.map((o,i)=>'<button type="button" class="cnopt'+(last?(i===p.ans?' hi':i===last.o?' lo':' dim'):'')+'" data-o="'+i+'"'+(last||ph!=='play'?' disabled':'')+'>'+hx(o)+'</button>').join('');}
function more(){if(!S||ph!=='play')return;if(CN.more(S.D,S.g)){SND.tone({f:420,d:.06,g:.08,type:'triangle'});save();view();hint();}}
function pick(o){if(!S||ph!=='play')return;const D=S.D,g=S.g,res=CN.guess(D,g,o);if(!res)return;last={p:res.p,o,ok:res.ok};ph='show';
  if(res.ok){SND.tone({f:560,d:.09,g:.12,type:'triangle'});SND.tone({f:840,at:.08,d:.14,g:.1,type:'triangle'});say('Right: '+res.p.opts[res.p.ans]+'. +'+res.w+' points.','good');}
  else{SND.tone({f:180,d:.25,g:.13,type:'square'});$('cnCard').classList.remove('shake');void $('cnCard').offsetWidth;$('cnCard').classList.add('shake');say('No. The link was: '+res.p.opts[res.p.ans]+'.','warn');}
  save();view();const s1=S;setTimeout(()=>{if(S!==s1||isHome())return;last=null;if(res.over){end();return;}ph='play';view();hint();},window.__fast?30:(res.ok?1500:2600));}
function end(){const D=S.D,g=S.g,tot=g.pts;S.st='done';S.sv={st:'done',total:tot,max:D.max,g,p:CN.BASE-tot,secs:Math.max(5,secs())};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';last=null;view();clock(false);$('cnLog').scrollTop=0;
  say('All links played. Here is how each one went.');if(tot>=D.max*.75){SND.chime();if(!calm())confetti(tot>=D.max?110:60);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},window.__fast?50:1300);}
function finish(quiet){const sv=S.sv,D=S.D,g=sv.g,right=g.log.filter(l=>l.ok).length,first=g.log.filter(l=>l.ok&&l.c===1).length;if(!quiet)track('level_done',{level:S.lv,total:sv.total});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.total>=D.max?'Every link on the first clue!':right===D.puzzles.length?'Every link found':right?'Nicely connected':'Tough set',big:String(sv.total),badge:'of '+D.max+' points',
    stats:[[right+'/'+D.puzzles.length,'Links found'],[String(first),'On the first clue'],[mmss(sv.secs),'Time']],note:'A link is worth 40 on the first clue, then 30, 20 and 10. On equal points, the faster time ranks higher.',level:S.lv,putts:sv.p,secs:sv.secs,canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,g=sv.g;return `Connect 🔗 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${g.log.map(l=>l.ok?['🟩','🟨','🟧','🟫'][l.c-1]:'🟥').join('')}\n${sv.total}/${sv.max} points · ⏱ ${mmss(sv.secs)}\nWhat links them? https://kiwisart.com/connect/`;}
/* ---------- the backdrop: a dark board with a faint chain pattern ---------- */
function scene(){const cv=$('cv'),fit=()=>{const a=sizeCv(1.16,1.5),w=$('g3wrap').clientWidth||a[0];return [w,Math.max(330,Math.round(a[1]*w/a[0]))];},paint=()=>{const [w,h]=fit(),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';cv.style.display='block';const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
    const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#3a2466');g.addColorStop(1,'#1b1338');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=3;for(let yy=18,k=0;yy<h;yy+=44,k++)for(let xx=(k%2?10:32);xx<w;xx+=44){x.beginPath();x.ellipse(xx,yy,11,6,k%2?.6:-.6,0,7);x.stroke();}};
  X=X||{};X.paint=paint;if(!X.bound){X.bound=1;X.w=0;bind();window.addEventListener('resize',()=>{const w=$('g3wrap').clientWidth;if(S&&!isHome()&&w!==X.w){X.w=w;paint();}});}paint();X.w=$('g3wrap').clientWidth;}
function bind(){$('cnMore').addEventListener('click',more);$('cnOpts').addEventListener('click',e=>{const b=e.target.closest('.cnopt');if(b&&!b.disabled)pick(+b.dataset.o);});}
/* the clock does not run while the page is hidden (phone locked, another tab) */
document.addEventListener('visibilitychange',()=>{if(!S||S.st!=='play'||isHome())return;if(document.hidden){S.t=secs();S.t0=Date.now();S.away=1;save();}else{S.t0=Date.now();S.away=document.querySelector('.modal.on,.kaN,#kaAsk')?2:0;}});
/* the clock also waits while a box covers the game (How to play on the first visit, the result card, a name prompt) */
setInterval(()=>{if(!S||S.st!=='play'||isHome()||document.hidden)return;const cov=!!document.querySelector('.modal.on,.kaN,#kaAsk');if(cov&&!S.away){S.t=secs();S.t0=Date.now();S.away=2;tick();}else if(!cov&&S.away===2){S.t0=Date.now();S.away=0;}},150);

bindShell();homeTiles();
window.__g={get S(){return S;},get ph(){return ph;},CN,pick,more,open:openLevel};
