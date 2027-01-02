/* Outlier: the page. One card holds everything so it stays in view with the phone keyboard open:
   the shared clock, the prompt, the banned answer, the box you type in, and after each answer where it sat from obvious to rare. */
G={P0:'koutl2-',TABLE:'outlier_scores',LV:OL.LV.map((n,i)=>({n,t:OL.CFG[n].t,sub:['150 seconds · everyday lists','120 seconds · more lists, trickier asks','100 seconds · letter counts and odd letters','80 seconds · two answers banned'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?sv.total+' of '+OL.MAX+' points':sv&&sv.st==='play'?'In progress · '+(sv.g&&sv.g.q?OL.N-sv.g.q.length:0)+' of 5 answered':'',
  fmtScore:p=>(OL.MAX-p)+' pts',open:openLevel,again:()=>openLevel(S?S.lv:'medium',true),leave:()=>{ph='idle';stopClock();SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',armed=false,timer=0,tick0=0;
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');},hx=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function fb(t,cls){const e=$('olFb');e.textContent=t||'';e.className='olfb'+(cls?' '+cls:'');}
const left=()=>ph==='play'?Math.max(0,S.left-(Date.now()-tick0)):S.left;
function save(){if(S.prac||S.st!=='play'||!S.begun)return;ls.set(keyOf(S.lv),{st:'play',g:S.g,left:Math.round(left()),armed:armed?1:0});}
function openLevel(lv,prac){const seed=prac?(window.__seed||newSeed()%100000+50000):20261206+DAY,sv=prac?null:savedOf(lv),D=OL.day(seed,lv);stopClock();S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:OL.start(D),left:D.C.secs*1000,begun:false,sv};
  if(sv&&sv.st==='done'&&sv.g)S.g=sv.g;if(sv&&sv.st==='play'&&sv.g){S.g=sv.g;S.left=sv.left;S.begun=true;armed=!!sv.armed&&!S.g.dbl;}else armed=false;
  $('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();firstHow(G.P0);
  if(S.st==='done'){ph='over';view();setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(S.begun&&!S.g.q.length){end();return;}ph='ready';view();say(S.begun?'Your clock is paused. Press Resume when you are ready.':'Five prompts, one clock. Any answer that fits scores; the less obvious, the more it earns.');}
/* ---------- the card ---------- */
function show(id){['olPlay','olRev','olReady','olDone'].forEach(k=>{$(k).hidden=k!==id;});}
function scale(score){let h='<div class="olsc" aria-hidden="true">';for(let i=1;i<=10;i++)h+='<i class="'+(i<=score?'f':'')+(i===score?' m':'')+'"></i>';return h+'</div><div class="olscl"><span>Obvious</span><span>Rare</span></div>';}
function view(){const D=S.D,g=S.g,C=D.C,idx=ph==='reveal'?S.last:(g.q.length?g.q[0]:0),P=D.prompts[idx],L=left();
  $('gScore').textContent=OL.total(g);$('gNo').textContent=(OL.N-g.q.length)+'/'+OL.N;$('gTime').textContent=clock(L);$('bRes').hidden=S.st!=='done';
  $('olBar').style.width=Math.max(0,Math.min(100,L/(C.secs*1000)*100))+'%';$('olClock').classList.toggle('low',L<=15000&&ph!=='over');$('olTime').textContent=clock(L);
  if(ph==='over'){$('olNo').textContent='YOUR ROUND';$('olQ').textContent=OL.total(g)+' of '+OL.MAX+' points';$('olBan').innerHTML='';fb('');
    $('olDone').innerHTML=D.prompts.map((p,k)=>{const a=g.ans[k]||{pass:true,pts:0},t=OL.top(p,1)[0];return '<div class="oldr"><span class="olchip'+(a.pts>=7?' hi':a.pts?'':' zero')+'">'+a.pts+'</span><em>'+hx(p.text)+'</em><b>'+(a.name?hx(a.name)+(a.dbl?' ✕2':''):a.time?'Out of time':'Passed')+'</b><small>Rarest: '+hx(t.name)+' ('+t.score+') · '+p.n+' fit</small></div>';}).join('');show('olDone');return;}
  $('olNo').textContent='PROMPT '+(idx+1)+' OF '+OL.N+(ph==='play'&&g.passed[idx]?' · BACK AGAIN':'');
  if(ph==='ready'){$('olQ').textContent=S.begun?'Paused':'Ready?';$('olBan').innerHTML='';$('olReady').innerHTML='<p>'+(S.begun?clock(L)+' left for '+g.q.length+' more prompt'+(g.q.length===1?'':'s')+'.':'You get <b>'+C.secs+' seconds</b> for all five prompts. Spend them where you like.')+'</p><p>The most obvious answer is <b>banned</b>. A wrong guess costs '+OL.MISS+' seconds. A passed prompt comes back at the end if there is time.</p><button type="button" class="olbig" id="olStart">'+(S.begun?'Resume':'Start the clock')+'</button>';show('olReady');fb('');return;}
  $('olQ').textContent=P.text;$('olBan').innerHTML='Not '+P.ban.map(b=>'<s>'+hx(OL.nameOf(P,b))+'</s>').join(' or ');
  if(ph==='reveal'){const a=g.ans[S.last],tp=OL.top(P,3),last=!g.q.length;$('olRev').innerHTML=(a.name?'<div class="olans">'+hx(a.name)+' <span>'+(a.dbl?(a.pts?a.score+' ✕2 = '+a.pts+' points':a.score+' · Double missed, 0 points'):a.score+' point'+(a.score===1?'':'s'))+'</span></div>'+scale(a.score):'<div class="olans">'+(a.time?'Out of time':'Passed')+' <span>0 points</span></div>')+'<div class="oltop">Rarest: '+tp.map(t=>hx(t.name)+' <b>'+t.score+'</b>').join(' · ')+'<br>'+P.n+' answers fit</div><button type="button" class="olbig" id="olNext">'+(last?'See your round':'Next prompt ▶')+'</button>';show('olRev');return;}
  show('olPlay');const d=$('olDbl');d.disabled=g.dbl;d.classList.toggle('on',armed&&!g.dbl);d.textContent=g.dbl?'✕2 Used':armed?'✕2 Armed':'✕2 Double';$('olPass').textContent=g.passed[idx]||g.q.length<2?'Give up on it':'Pass for now';}
/* ---------- the clock: one for the whole round; it only runs while a prompt is waiting for an answer ---------- */
function startClock(){tick0=Date.now();clearInterval(timer);let n=0;timer=setInterval(()=>{if(!S||ph!=='play'){return;}const L=left();$('gTime').textContent=$('olTime').textContent=clock(L);$('olBar').style.width=Math.max(0,L/(S.D.C.secs*1000)*100)+'%';$('olClock').classList.toggle('low',L<=15000);if(L<=10000&&Math.ceil(L/1000)!==X.beep){X.beep=Math.ceil(L/1000);SND.tone({f:880,d:.05,g:.07});}if(++n%10===0)save();if(L<=0)timeUp();},100);}
function stopClock(){if(S&&ph==='play')S.left=left();clearInterval(timer);timer=0;}
function begin(){if(!S||ph!=='ready')return;S.begun=true;ph='play';startClock();view();fb('');say('Type any answer that fits. Rarer is better.');focusIn();save();}
function focusIn(){const el=$('olIn');el.value='';try{el.focus({preventScroll:false});}catch(e){el.focus();}}
function timeUp(){const g=S.g;stopClock();S.left=0;SND.tone({f:180,d:.4,g:.14,type:'sawtooth'});g.q.forEach(i=>{g.ans[i]={pass:true,time:true,pts:0,score:0};});g.q=[];$('olIn').blur();end();}
function submit(){if(!S)return;if(ph==='reveal'){next();return;}if(ph!=='play')return;const el=$('olIn'),t=el.value.trim();if(!t){fb('Type an answer first.','bad');return;}const D=S.D,g=S.g,ci=g.q[0],P=D.prompts[ci],r=OL.judge(D,ci,t),cat=OL.BY[P.k];
  if(r.r==='ok'){stopClock();S.last=ci;const a=OL.give(D,g,r,armed);armed=false;ph='reveal';el.value='';fb('');if(a.dbl&&!a.pts)SND.tone({f:200,d:.25,g:.12,type:'square'});else{SND.tone({f:440+a.score*45,d:.09,g:.12,type:'triangle'});if(a.score>=7)SND.tone({f:660+a.score*45,at:.08,d:.14,g:.11,type:'triangle'});if(a.score===10){SND.chime();if(!calm())confetti(40);}}
    view();say(a.dbl?(a.pts?'Doubled! '+a.name+' was rare enough.':'The Double needed a '+OL.DBL+' or better. '+a.name+' was a '+a.score+'.'):a.score>=9?'A deep pull.':a.score>=7?'Nicely off the beaten track.':a.score>=4?'Solid.':'That fits, but plenty of people would say it.',a.dbl&&!a.pts?'warn':a.score>=7?'good':'');save();return;}
  if(r.r==='banned'){SND.tone({f:220,d:.1,g:.1,type:'square'});fb(r.name+' is banned for this one. Go further.','bad');el.select();return;}
  /* a word we do not know costs nothing: our lists have gaps, and a real answer we missed should not be punished */
  if(r.r==='unknown'){SND.tone({f:240,d:.09,g:.09,type:'square'});el.select();fb('“'+t+'” is not on our list of '+cat.p+'. No time lost: try another.','bad');suggestBtn(t,P,cat);return;}
  /* an answer we do know that does not fit costs time */
  S.left=Math.max(0,left()-OL.MISS*1000);tick0=Date.now();g.miss++;SND.tone({f:170,d:.12,g:.12,type:'square'});el.select();$('olCard').classList.remove('shake');void $('olCard').offsetWidth;$('olCard').classList.add('shake');
  fb(r.r==='nofit'?r.name+' is on the list, but it does not fit this prompt'+(r.other?' (try its other name)':'')+'. −'+OL.MISS+'s':r.name+' does not count here. −'+OL.MISS+'s','bad');save();if(S.left<=0)timeUp();}
/* "Suggest it": the player can send a refused answer to us so the list can grow. Only the answer, the list and the prompt are sent, with the device id so one device cannot flood it. */
function suggestBtn(t,P,cat){const ans=String(t).replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,40);if(ans.length<2||!SB_URL)return;const sent=ls.get('koutl2-sug',[]),key=P.k+'|'+OL.norm(ans);
  const b=document.createElement('button');b.type='button';b.className='olsug';b.textContent=sent.indexOf(key)>=0?'✓ Suggested':'Should it count? Suggest it';b.disabled=sent.indexOf(key)>=0;
  b.onclick=()=>{b.disabled=true;b.textContent='✓ Thanks, sent';sent.push(key);ls.set('koutl2-sug',sent.slice(-200));postRow('answer_suggestions',{game:'outlier',cat:P.k,prompt:String(P.text||'').slice(0,80),answer:ans,pid:pid()});track('suggest',{cat:P.k});focusIn();$('olIn').value='';};
  $('olFb').appendChild(document.createTextNode(' '));$('olFb').appendChild(b);}
function doPass(){if(!S||ph!=='play')return;const r=OL.pass(S.D,S.g);SND.tone({f:300,d:.08,g:.08});if(r.later){/* the clock keeps running and nothing is given away: the prompt returns after the others */view();fb('Passed for now. It comes back after the others if there is time.');say('Type any answer that fits. Rarer is better.');focusIn();save();return;}
  stopClock();S.last=r.i;armed=false;ph='reveal';fb('');view();say('Given up. Here is what would have scored.');save();}
function next(){if(!S||ph!=='reveal')return;if(!S.g.q.length){end();return;}ph='play';startClock();view();fb('');say('Type any answer that fits. Rarer is better.');focusIn();save();}
function end(){const g=S.g,D=S.D,tot=OL.total(g);stopClock();S.st='done';S.sv={st:'done',total:tot,g,left:Math.round(S.left),p:OL.MAX-tot,secs:Math.max(1,Math.round(D.C.secs-S.left/1000))};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';view();say('Round over. Here is what you missed.');if(tot>=35){SND.chime();if(!calm())confetti(tot>=45?110:60);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1300);}
function finish(quiet){const sv=S.sv,D=S.D,g=sv.g,best=g.ans.reduce((m,a)=>a&&a.name&&a.score>(m?m.score:0)?a:m,null),dbl=g.ans.find(a=>a&&a.dbl);if(!quiet)track('level_done',{level:S.lv,total:sv.total});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.total>=50?'A true outlier!':sv.total>=40?'Way off the beaten track':sv.total>=28?'Nicely unusual':sv.total>=15?'Playing it safe':'Too obvious today',big:String(sv.total),badge:'of '+OL.MAX+' points',
    stats:[[best?String(best.score):'–',best?'Best: '+best.name:'Best answer'],[dbl?(dbl.pts?'✕2 hit':'✕2 missed'):'Unused','Double'],[clock(sv.left||0),'Time left']],note:'Scores are fixed from 1 (the first thing most people say) to 10 (a deep pull).',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,g=sv.g;return `Outlier 🎯 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${g.ans.map(a=>!a||!a.name?'⬛':(a.dbl&&!a.pts?'💥':(a.score>=10?'🟪':a.score>=7?'🟩':a.score>=4?'🟨':'🟥')+a.score+(a.dbl?'✕2':''))).join(' ')}\n${sv.total}/${OL.MAX} points\nThe less obvious, the better. https://kiwisart.com/outlier/`;}
/* ---------- the backdrop: a field of dots with one gold dot out of line ---------- */
function scene(){const cv=$('cv'),fit=()=>{const a=sizeCv(.8,1.02),w=$('g3wrap').clientWidth||a[0];return [w,Math.max(300,Math.round(a[1]*w/a[0]))];},paint=()=>{const [w,h]=fit(),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';cv.style.display='block';const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
    const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1d2452');g.addColorStop(1,'#0f1330');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.07)';for(let yy=14;yy<h;yy+=22)for(let xx=14;xx<w;xx+=22){x.beginPath();x.arc(xx,yy,2,0,7);x.fill();}
    x.fillStyle='#ffd23f';x.shadowColor='#ffd23f';x.shadowBlur=14;x.beginPath();x.arc(w-25,h-19,5,0,7);x.fill();x.shadowBlur=0;};
  X=X||{};if(!X.bound){X.bound=1;X.w=0;bind();window.addEventListener('resize',()=>{/* the phone keyboard opening is a resize too: only repaint when the width changes */const w=$('g3wrap').clientWidth;if(S&&!isHome()&&w!==X.w){X.w=w;paint();}});}paint();X.w=$('g3wrap').clientWidth;}
function bind(){$('olForm').addEventListener('submit',e=>{e.preventDefault();submit();});$('olPass').addEventListener('click',doPass);
  $('olDbl').addEventListener('click',()=>{if(!S||ph!=='play'||S.g.dbl)return;armed=!armed;SND.tone({f:armed?700:400,d:.06,g:.09});view();fb(armed?'Double armed: a '+OL.DBL+' or better scores twice, anything less scores nothing.':'Double put away.',armed?'good':'');$('olIn').focus();save();});
  $('olCard').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='olStart')begin();else if(b.id==='olNext')next();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal())return;if(e.key==='Enter'&&document.activeElement!==$('olIn')){if(ph==='ready'){e.preventDefault();begin();}else if(ph==='reveal'){e.preventDefault();next();}}});
  document.addEventListener('visibilitychange',()=>{if(S&&ph==='play')save();});}
bindShell();homeTiles();
window.__g={get S(){return S;},get ph(){return ph;},get left(){return S?left():0;},OL,begin,submit,next,doPass,open:openLevel};
