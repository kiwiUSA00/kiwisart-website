/* Who Am I: the page. Clues run from hard to easy. Name the subject early for more points; a wrong guess costs a clue. */
G={P0:'kwho1-',TABLE:'whoami_scores',LV:WH.LV.map((n,i)=>({n,t:WH.CFG[n].t,sub:['3 subjects · pick from 4','3 subjects · pick from 6','3 subjects · type the answer','3 subjects · only 3 clues'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?sv.total+' of '+sv.max+' points':sv&&sv.st==='play'?'In progress · subject '+(sv.g?sv.g.i+1:1):'',
  fmtScore:p=>(WH.BASE-p)+' pts',open:openLevel,again:()=>openLevel(S?S.lv:'medium',true),leave:()=>{ph='idle';SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',last=null;
const hx=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000),KIND={person:'a person',place:'a place',country:'a country',animal:'an animal',space:'something in space',thing:'a thing',food:'a food or drink'};
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',g:S.g,t:secs()});}
function openLevel(lv,prac){const seed=prac?(window.__seed||WH.rng(newSeed())()*9e5+2e7|0):20261206+DAY,sv=prac?null:savedOf(lv),D=WH.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:WH.start(D),t:0,t0:Date.now(),sv};
  if(sv&&sv.g){S.g=sv.g;S.t=sv.t||0;if(!S.g.out)S.g.out=[];}last=null;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();firstHow(G.P0);
  if(S.st==='done'){ph='over';view();setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}if(WH.over(D,S.g)){end();return;}ph='play';view();hint();}
function hint(){const g=S.g,s=S.D.subjects[g.i],left=s.clues.length-g.shown;say('I am '+KIND[s.k]+'. Name me now for '+WH.worth(g)+(left?', or take another clue.':'. This is the last clue.'));}
function view(){const D=S.D,g=S.g,n=D.subjects.length,done=ph==='over',type=!D.C.o;$('gScore').textContent=g.pts;$('gNo').textContent=Math.min(n,g.i+(last?0:1))+'/'+n;$('gWorth').textContent=done||last?'–':WH.worth(g);$('bRes').hidden=S.st!=='done';
  $('whCard').classList.toggle('done',done);$('whPlay').hidden=done;$('whLog').hidden=!done;
  if(done){$('whNo').textContent='TODAY\'S SUBJECTS · '+g.pts+' OF '+D.max+' POINTS';$('whLog').innerHTML=D.subjects.map((s,i)=>{const l=g.log[i],st=l?(l.ok?'ok':'bad'):'dim';return '<div class="hlrow '+st+'"><small>'+(l?(l.ok?'Named on clue '+l.c+' · '+l.w+' pts':'Not named'):'Not played')+'</small><span><b>'+hx(s.ans)+'</b></span><span>'+hx(s.clues[s.clues.length-1])+'</span></div>';}).join('');return;}
  const s=last?last.s:D.subjects[g.i],shown=last?s.clues.length:g.shown,no=last?g.i:g.i+1;$('whNo').textContent='SUBJECT '+no+' OF '+n+' · '+KIND[s.k].toUpperCase();
  $('whClues').innerHTML=s.clues.map((c,i)=>i<shown?'<div class="whclue'+(!last&&i===shown-1?' new':'')+'"><i>'+(i+1)+'</i><span>'+hx(c)+'</span></div>':'').join('')+(last?'<div class="whans '+(last.ok?'ok':'bad')+'">'+(last.ok?'✓ ':'I am ')+hx(s.ans)+'</div>':'');
  const mb=$('whMore'),lastClue=shown>=s.clues.length;mb.disabled=!!last||ph!=='play';mb.textContent=last?'…':lastClue?'Give up on this one':'Next clue · then worth '+WH.WORTH[shown];mb.classList.toggle('quit',lastClue&&!last);
  $('whType').hidden=!type||!!last;$('whOpts').hidden=type;if(type){if(!last&&document.activeElement!==$('whIn'))sug();}
  else $('whOpts').innerHTML=s.opts.map(o=>'<button type="button" class="cnopt'+(last?(o===s.ans?' hi':' dim'):g.out.indexOf(o)>=0?' lo':'')+'" data-o="'+hx(o)+'"'+(last||ph!=='play'||g.out.indexOf(o)>=0?' disabled':'')+'>'+hx(o)+'</button>').join('');}
function sug(){const q=$('whIn').value,box=$('whSug'),L=q.trim().length<2?[]:WH.find(q,5).filter(n=>S.g.out.indexOf(n)<0);box.innerHTML=L.map(n=>'<button type="button" class="whs" data-o="'+hx(n)+'">'+hx(n)+'</button>').join('')||(q.trim().length>=2?'<div class="whnone">No match in the list. Try another spelling.</div>':'');}
function more(){if(!S||ph!=='play')return;const r=WH.more(S.D,S.g);if(!r)return;if(r.more){SND.tone({f:420,d:.06,g:.08,type:'triangle'});save();view();hint();return;}lost(r);}
function lost(r){last={s:r.s,ok:false};ph='show';SND.tone({f:180,d:.25,g:.13,type:'square'});say('I am '+r.s.ans+'.','warn');after(r.over,2400);}
function after(over,ms){save();view();const s1=S;setTimeout(()=>{if(S!==s1||isHome())return;last=null;if(over){end();return;}ph='play';if($('whIn'))$('whIn').value='';view();hint();},window.__fast?30:ms);}
function pick(name){if(!S||ph!=='play'||!name)return;const D=S.D,g=S.g,res=WH.guess(D,g,name);if(!res)return;if($('whIn')){$('whIn').value='';$('whIn').blur();$('whSug').innerHTML='';}
  if(res.ok){last={s:res.s,ok:true};ph='show';SND.tone({f:560,d:.09,g:.12,type:'triangle'});SND.tone({f:840,at:.08,d:.14,g:.1,type:'triangle'});say('Yes! I am '+res.s.ans+'. +'+res.w+' points.','good');after(res.over,1700);return;}
  $('whCard').classList.remove('shake');void $('whCard').offsetWidth;$('whCard').classList.add('shake');if(res.lost){lost(res);return;}
  SND.tone({f:200,d:.18,g:.12,type:'square'});save();view();say('Not '+name+'. That cost a clue: now worth '+WH.worth(g)+'.','warn');}
function end(){const D=S.D,g=S.g,tot=g.pts;S.st='done';S.sv={st:'done',total:tot,max:D.max,g,p:WH.BASE-tot,secs:Math.max(5,secs())};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';last=null;view();$('whLog').scrollTop=0;
  say('All subjects played. Here is how each one went.');if(tot>=D.max*.7){SND.chime();if(!calm())confetti(tot>=D.max?110:60);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},window.__fast?50:1300);}
function finish(quiet){const sv=S.sv,D=S.D,g=sv.g,right=g.log.filter(l=>l.ok).length,first=g.log.filter(l=>l.ok&&l.c===1).length;if(!quiet)track('level_done',{level:S.lv,total:sv.total});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.total>=D.max?'All three on the first clue!':right===D.subjects.length?'Named them all':right?'Good guessing':'Tough crowd',big:String(sv.total),badge:'of '+D.max+' points',
    stats:[[right+'/'+D.subjects.length,'Named'],[String(first),'On the first clue'],[String(D.subjects.length-right),'Missed']],note:'Worth 50 on the first clue, then 40, 30, 20 and 10. A wrong guess costs a clue.',level:S.lv,putts:sv.p,secs:sv.secs,canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,g=sv.g;return `Who Am I ❓ ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${g.log.map(l=>l.ok?['🟩','🟩','🟨','🟧','🟫'][l.c-1]+l.c:'🟥').join(' ')}\n${sv.total}/${sv.max} points\nHow few clues do you need? https://kiwisart.com/whoami/`;}
/* ---------- the backdrop: a dark board with faint question marks ---------- */
function scene(){const cv=$('cv'),fit=()=>{const a=sizeCv(1.2,1.55),w=$('g3wrap').clientWidth||a[0];return [w,Math.max(340,Math.round(a[1]*w/a[0]))];},paint=()=>{const [w,h]=fit(),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';cv.style.display='block';const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
    const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0f4a44');g.addColorStop(1,'#0b2530');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.045)';x.font='900 26px system-ui,sans-serif';x.textAlign='center';for(let yy=34,k=0;yy<h+20;yy+=48,k++)for(let xx=(k%2?14:38);xx<w+10;xx+=48)x.fillText('?',xx,yy);};
  X=X||{};X.paint=paint;if(!X.bound){X.bound=1;X.w=0;bind();window.addEventListener('resize',()=>{const w=$('g3wrap').clientWidth;if(S&&!isHome()&&w!==X.w){X.w=w;paint();}});}paint();X.w=$('g3wrap').clientWidth;}
function bind(){$('whMore').addEventListener('click',more);$('whOpts').addEventListener('click',e=>{const b=e.target.closest('.cnopt');if(b&&!b.disabled)pick(b.dataset.o);});
  $('whIn').addEventListener('input',sug);$('whSug').addEventListener('click',e=>{const b=e.target.closest('.whs');if(b)pick(b.dataset.o);});
  $('whType').addEventListener('submit',e=>{e.preventDefault();const L=WH.find($('whIn').value,2).filter(n=>S.g.out.indexOf(n)<0);if(L.length===1||(L.length&&WH.norm(L[0])===WH.norm($('whIn').value)))pick(L[0]);else say(L.length?'Pick one of the names in the list.':'That name is not in the list. Try another spelling.','warn');});}
bindShell();homeTiles();
window.__g={get S(){return S;},get ph(){return ph;},WH,pick,more,open:openLevel};
