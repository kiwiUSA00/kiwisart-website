/* Timeline: the page. The event to place sits at the top; under it is the line so far, oldest first, with a gap to tap between every pair. */
G={P0:'ktline1-',TABLE:'timeline_scores',LV:TL.LV.map((n,i)=>({n,t:TL.CFG[n].t,sub:['6 events · at least 25 years apart','7 events · at least 10 years apart','8 events · at least 4 years apart','9 events · some only a year apart'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?sv.total+' of '+sv.max+' points':sv&&sv.st==='play'?'In progress · '+(sv.g?sv.g.next-1:0)+' placed':'',
  fmtScore:p=>(110-p)+' pts',open:openLevel,again:()=>openLevel(S?S.lv:'medium',true),leave:()=>{ph='idle';SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',flash=null;
const hx=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000);
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',g:S.g,t:secs()});}
function openLevel(lv,prac){const seed=prac?(window.__seed||newSeed()%100000+50000):20261206+DAY,sv=prac?null:savedOf(lv),D=TL.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:TL.start(D),t:0,t0:Date.now(),sv};
  if(sv&&sv.g){S.g=sv.g;S.t=sv.t||0;}flash=null;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();firstHow(G.P0);
  if(S.st==='done'){ph='over';view();setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}if(TL.over(D,S.g)){end();return;}ph='play';view();say('Tap the gap where this event belongs. Oldest is at the top.');}
function view(){const D=S.D,g=S.g,done=ph==='over'||TL.over(D,g),cur=done?null:D.ev[g.next];$('gScore').textContent=TL.score(D,g);$('gNo').textContent=Math.min(D.ev.length-1,g.next-(done?0:0))+'/'+(D.ev.length-1);$('gStr').textContent='✕'.repeat(g.strikes)+'·'.repeat(TL.STRIKES-g.strikes);$('bRes').hidden=S.st!=='done';
  $('tlNo').textContent=done?'YOUR TIMELINE':'EVENT '+g.next+' OF '+(D.ev.length-1);$('tlNow').innerHTML=done?'<b>'+TL.score(D,g)+' of '+D.max+' points</b>'+(g.next<D.ev.length?'<small>Three strikes: '+(D.ev.length-g.next)+' not placed</small>':'<small>'+(g.strikes?g.strikes+' strike'+(g.strikes===1?'':'s'):'Not a single strike')+'</small>'):'<small>When did this happen?</small><b>'+hx(cur.name)+'</b>';
  let h='';const slot=i=>done?'':'<button type="button" class="tlslot" data-s="'+i+'">'+(i===0?'▲ before all of these':i===g.line.length?'▼ after all of these':'place here')+'</button>';
  g.line.forEach((k,i)=>{const e=D.ev[k];h+=slot(i)+'<div class="tlrow'+(flash&&flash.k===k?(flash.ok?' ok':' bad'):'')+(k===0?' first':'')+'" data-k="'+k+'"><b>'+e.year+'</b><span>'+hx(e.name)+'</span></div>';});h+=slot(g.line.length);
  if(done&&g.next<D.ev.length){h+='<div class="tlmiss">Not placed</div>';D.ev.slice(g.next).sort((a,b)=>a.year-b.year).forEach(e=>{h+='<div class="tlrow dim"><b>'+e.year+'</b><span>'+hx(e.name)+'</span></div>';});}
  const L=$('tlList'),keep=L.scrollTop;L.innerHTML=h;L.scrollTop=keep;if(flash){const el=L.querySelector('[data-k="'+flash.k+'"]');if(el&&el.scrollIntoView)try{el.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});}catch(e){}}}
function put(s){if(!S||ph!=='play')return;const D=S.D,g=S.g,r=TL.place(D,g,s);if(!r)return;const e=D.ev[r.k];flash={k:r.k,ok:r.ok};
  if(r.ok){SND.tone({f:560+g.right*30,d:.09,g:.12,type:'triangle'});SND.tone({f:840+g.right*30,at:.08,d:.12,g:.1,type:'triangle'});say('Right. '+e.name+': '+e.year+'.','good');}
  else{SND.tone({f:180,d:.25,g:.13,type:'square'});$('tlCard').classList.remove('shake');void $('tlCard').offsetWidth;$('tlCard').classList.add('shake');say('Not there. It was '+e.year+'. Strike '+g.strikes+' of '+TL.STRIKES+'.','warn');}
  save();if(r.over){const s1=S;ph='wait';view();setTimeout(()=>{if(S===s1&&!isHome())end();},r.ok?700:1300);return;}view();}
function end(){const D=S.D,g=S.g,tot=TL.score(D,g);S.st='done';S.sv={st:'done',total:tot,max:D.max,g,p:110-tot,secs:Math.max(5,secs())};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';flash=null;view();$('tlList').scrollTop=0;
  say(g.strikes>=TL.STRIKES&&g.next<D.ev.length?'Three strikes. Here is how the line stood.':'Every event placed. Here is your timeline.');if(tot>=D.max-10){SND.chime();if(!calm())confetti(tot>=D.max?110:60);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1300);}
function finish(quiet){const sv=S.sv,D=S.D,g=sv.g,all=g.next>=D.ev.length;if(!quiet)track('level_done',{level:S.lv,total:sv.total});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.total>=D.max?'A perfect timeline!':all&&g.strikes===1?'One slip in all of history':all?'History, more or less':'Lost in time',big:String(sv.total),badge:'of '+D.max+' points',
    stats:[[g.right+'/'+(D.ev.length-1),'Placed right'],[String(g.strikes),'Strikes'],[D.ev.reduce((m,e)=>Math.min(m,e.year),9999)+'–'+D.ev.reduce((m,e)=>Math.max(m,e.year),0),'Years covered']],note:'10 points for each event placed right, and 20 more for a round with no strikes.',level:S.lv,putts:sv.p,secs:sv.secs,canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,g=sv.g;return `Timeline 🕰️ ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${g.log.map(x=>x?'🟩':'🟥').join('')}${'⬜'.repeat(S.D.ev.length-1-g.log.length)}\n${sv.total}/${sv.max} points\nPut history in order. https://kiwisart.com/timeline/`;}
/* ---------- the backdrop: aged paper with a ruled line down the side ---------- */
function scene(){const cv=$('cv'),fit=()=>{const a=sizeCv(1.02,1.42),w=$('g3wrap').clientWidth||a[0];return [w,Math.max(300,Math.round(a[1]*w/a[0]))];},paint=()=>{const [w,h]=fit(),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';cv.style.display='block';const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
    const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#2b2118');g.addColorStop(1,'#1a130d');x.fillStyle=g;x.fillRect(0,0,w,h);let s=5;const R=()=>{s=(s*16807)%2147483647;return s/2147483647;};for(let i=0;i<900;i++){x.fillStyle=R()<.5?'rgba(255,220,160,.035)':'rgba(0,0,0,.08)';x.fillRect(R()*w,R()*h,1+R()*2,1+R()*2);}};
  X=X||{};X.paint=paint;if(!X.bound){X.bound=1;X.w=0;bind();window.addEventListener('resize',()=>{const w=$('g3wrap').clientWidth;if(S&&!isHome()&&w!==X.w){X.w=w;paint();}});}paint();X.w=$('g3wrap').clientWidth;}
function bind(){$('tlList').addEventListener('click',e=>{const b=e.target.closest('.tlslot');if(b)put(+b.dataset.s);});}
bindShell();homeTiles();
window.__g={get S(){return S;},get ph(){return ph;},TL,put,open:openLevel};
