/* Cipher: the page. The coded saying is written on a codebreaker's pad; each cell shows your letter above the code letter.
   Tap a cell, then a key. Every cell with the same code letter fills at once. */
G={P0:'kcipher1-',TABLE:'cipher_scores',LV:CI.LV.map((n,i)=>({n,t:CI.CFG[n].t,sub:['4 letters given · wrong letters turn red','2 letters given · wrong letters turn red','1 letter given · 3 checks','No help · 1 check'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Cracked · '+clock(sv.secs)+(sv.p?' · '+sv.p+' penalty':''):'Gave up'):sv&&sv.st==='play'?'In progress':'',
  fmtScore:p=>p>=900?'Gave up':p===0?'Clean solve':p+' penalty',open:openLevel,again:()=>openLevel(S?S.lv:'medium',true),leave:()=>{ph='idle';SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',cur=0,armed=0,cells=[];
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1200);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000);
function save(){if(S.prac||S.st!=='play')return;const g=S.g;ls.set(keyOf(S.lv),{st:'play',g:{map:g.map,lock:g.lock,bad:g.bad,mistakes:g.mistakes,hints:g.hints,checks:g.checks},t:secs()});}
function openLevel(lv,prac){const seed=prac?(window.__seed||newSeed()%100000+5000):20261206+DAY,sv=prac?null:savedOf(lv),D=CI.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:CI.start(D),t:0,t0:Date.now(),sv};
  if(sv&&sv.g){Object.assign(S.g,sv.g);S.t=sv.t||0;}if(S.st==='done'){D.used.forEach(c=>{S.g.map[c]=D.dec[c];S.g.lock[c]=1;});S.g.bad={};}
  ph=S.st==='done'?'over':'play';armed=0;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();build();scene();cur=firstOpen(0);draw();hud();firstHow(G.P0);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);else say(D.C.give?'The green letters are given. Tap a cell, then a key. The same code letter is always the same real letter.':'Tap a cell, then a key. The same code letter is always the same real letter.');}
/* the saying as rows of cells, kept in words so a word never splits across lines */
function build(){const D=S.D,box=$('ciBox');let h='',n=0;cells=[];D.code.split(' ').forEach(w=>{h+='<span class="ciw">';for(const ch of w){if(D.cnt[ch]){h+='<button type="button" class="cic" data-i="'+n+'"><b></b><i>'+ch+'</i></button>';cells.push(ch);n++;}else h+='<span class="cip">'+ch+'</span>';}h+='</span>';});box.innerHTML=h;X=X||{};X.els=[].slice.call(box.querySelectorAll('.cic'));}
const firstOpen=from=>{const n=cells.length;for(let k=0;k<n;k++){const i=(from+k)%n;if(!S.g.map[cells[i]])return i;}return Math.min(from,n-1);};
function draw(shake){const g=S.g,c=cells[cur],done=S.st==='done';X.els.forEach((el,i)=>{const ch=cells[i];el.firstChild.textContent=g.map[ch]||'';el.className='cic'+(g.lock[ch]?' lock':'')+(g.bad[ch]?' bad':'')+(!done&&ch===c?' same':'')+(!done&&i===cur?' on':'')+(shake&&ch===c?' shake':'');});
  const used={};Object.keys(g.map).forEach(k=>{used[g.map[k]]=1;});[].forEach.call($('ciKb').querySelectorAll('button[data-k]'),b=>{b.classList.toggle('used',!!used[b.dataset.k]);b.disabled=done;});}
function hud(){const D=S.D,g=S.g,done=S.st==='done';$('gLeft').textContent=CI.leftN(D,g);$('gMiss').textContent=D.C.marks?g.mistakes:Math.max(0,D.C.checks-g.checks);$('gMissL').textContent=D.C.marks?'Mistakes':'Checks left';$('gHints').textContent=g.hints;$('bRes').hidden=!done;
  $('bHint').disabled=done;$('bCheck').hidden=!D.C.checks;$('bCheck').disabled=done||g.checks>=D.C.checks;$('bCheck').textContent='✓ Check ('+Math.max(0,D.C.checks-g.checks)+')';$('bQuit').disabled=done;$('bQuit').textContent=armed?'Sure?':'Give up';}
/* ---------- the pad: lined paper drawn once behind the cells ---------- */
function scene(){const cv=$('cv'),box=$('ciBox'),fit=()=>{const a=sizeCv(.6,.92),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];},paint=()=>{const [w,h]=fit(),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';cv.style.display='block';
    const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f8f0dc');g.addColorStop(1,'#eadcbd');x.fillStyle=g;x.fillRect(0,0,w,h);let s=7;const R=()=>{s=(s*16807)%2147483647;return s/2147483647;};for(let i=0;i<1400;i++){x.fillStyle=R()<.5?'rgba(120,90,40,.05)':'rgba(255,255,255,.12)';x.fillRect(R()*w,R()*h,1+R()*2,1+R());}
    x.strokeStyle='rgba(60,110,170,.13)';x.lineWidth=1;for(let y=26;y<h;y+=26){x.beginPath();x.moveTo(0,y+.5);x.lineTo(w,y+.5);x.stroke();}x.strokeStyle='rgba(200,60,60,.22)';x.beginPath();x.moveTo(22.5,0);x.lineTo(22.5,h);x.stroke();
    x.fillStyle='rgba(60,40,20,.5)';[h*.2,h*.5,h*.8].forEach(y=>{x.beginPath();x.arc(11,y,4,0,7);x.fill();});
    /* the biggest cell size that lets the whole saying show without scrolling */
    for(let cw=26;cw>=15;cw--){box.style.setProperty('--cw',cw+'px');if(box.scrollHeight<=h+1&&box.scrollWidth<=w+1)break;}};
  if(!X.bound){X.bound=1;bind();window.addEventListener('resize',()=>{if(S&&!isHome())paint();});}paint();}
function sel(i){if(!S||S.st!=='play')return;cur=i;armed=0;const c=cells[i],n=S.D.cnt[c];draw();say(S.g.lock[c]?c+' is '+S.g.map[c]+'. That one is settled.':c+' appears '+n+' time'+(n===1?'':'s')+'. Which letter is it?');hud();}
function type(p){if(!S||S.st!=='play')return;const D=S.D,g=S.g,c=cells[cur];armed=0;if(g.lock[c]){cur=firstOpen(cur+1);draw();return;}const r=CI.set(D,g,c,p);
  if(!r.ok){SND.tone({f:170,d:.08,g:.1,type:'square'});draw(true);say(r.err==='self'?'No letter stands for itself. '+c+' is not '+c+'.':p+' is already settled for another code letter.','warn');return;}
  if(r.done){draw();hud();win();return;}
  if(r.wrong){SND.tone({f:190,d:.12,g:.12,type:'square'});draw(true);say(c+' is not '+p+'. Try another letter.','warn');hud();save();return;}
  SND.tone({f:520+(p.charCodeAt(0)-65)*12,d:.06,g:.1,type:'triangle'});cur=firstOpen(cur+1);draw();hud();save();
  if(CI.filled(D,g)){const w=D.used.filter(k=>g.map[k]!==D.dec[k]).length;say('Every cell is filled, but '+(w===1?'one letter is':'some letters are')+' wrong. '+(D.C.checks>g.checks?'Check will show which.':'Read it through and change what does not make sense.'),'warn');}
  else say(r.moved?p+' moved from '+r.moved+' to '+c+'.':D.C.marks?'Good. '+c+' is '+p+'.':c+' set to '+p+'.',D.C.marks?'good':'');}
function back(){if(!S||S.st!=='play')return;const g=S.g,c=cells[cur];if(g.map[c]&&!g.lock[c]){CI.clear(S.D,g,c);SND.tone({f:300,d:.04,g:.07});}else{cur=(cur-1+cells.length)%cells.length;}draw();hud();save();}
function doHint(){if(!S||S.st!=='play')return;const D=S.D,g=S.g;let c=cells[cur];if(g.lock[c]){const i=cells.findIndex(k=>!g.lock[k]);if(i<0)return;cur=i;c=cells[i];}const r=CI.hint(D,g,c);if(!r.ok)return;SND.tone({f:740,d:.1,g:.1});if(r.done){draw();hud();win();return;}cur=firstOpen(cur+1);draw();hud();save();say(c+' is '+r.p+'. That reveal adds 3 to your penalty.','warn');}
function doCheck(){if(!S||S.st!=='play')return;const D=S.D,g=S.g,r=CI.check(D,g);if(!r.ok)return;SND.tone({f:r.wrong.length?220:820,d:.12,g:.11,type:'triangle'});draw();hud();save();say(r.wrong.length?r.wrong.length+' wrong, shown in red. The right ones are locked green.':'All correct so far. They are locked green.',r.wrong.length?'warn':'good');}
function win(){const g=S.g;S.st='done';S.sv={st:'done',res:'w',mist:g.mistakes,hints:g.hints,checks:g.checks,p:CI.score(g),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';S.D.used.forEach(c=>{g.lock[c]=1;});g.bad={};draw();hud();big('Code cracked!','',1600);SND.chime();SND.crowd(.14,1.4);if(!calm())confetti(S.sv.p?60:110);say(S.D.text.charAt(0)+S.D.text.slice(1).toLowerCase()+'.','good');const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1500);}
function quit(){const D=S.D,g=S.g;S.st='done';S.sv={st:'done',res:'l',mist:g.mistakes,hints:g.hints,checks:g.checks,p:900,secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';D.used.forEach(c=>{g.map[c]=D.dec[c];g.lock[c]=1;});g.bad={};draw();hud();say(D.text.charAt(0)+D.text.slice(1).toLowerCase()+'.');const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1600);}
function finish(quiet){const sv=S.sv,D=S.D;$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,p:sv.p});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?(sv.p===0?'A clean solve!':'Code cracked!'):'The code held',big:sv.res==='w'?clock(sv.secs):'–',badge:sv.res==='w'?(sv.p?sv.p+' penalty':'No penalty'):'Answer revealed',
    stats:[[String(sv.hints||0),'Reveals'],[D.C.marks?String(sv.mist||0):String(sv.checks||0),D.C.marks?'Mistakes':'Checks'],[String(D.used.length),'Letters']],note:'“'+D.text.charAt(0)+D.text.slice(1).toLowerCase()+'.”',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice code'});}
function shareTxt(){const sv=S.sv;return `Cipher 🔐 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${sv.res==='w'?'Cracked in '+clock(sv.secs)+(sv.p?' · penalty '+sv.p:' · clean ✅'):'The code held ❌'}\n${'💡'.repeat(Math.min(8,sv.hints||0))}${'🟥'.repeat(Math.min(8,sv.mist||0))}\nCrack the daily code. https://kiwisart.com/cipher/`.replace(/\n\n/g,'\n');}
function bind(){const kb=$('ciKb');kb.innerHTML=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map((r,i)=>'<div>'+r.split('').map(k=>'<button type="button" data-k="'+k+'">'+k+'</button>').join('')+(i===2?'<button type="button" class="wide" id="bDel" aria-label="Delete">⌫</button>':'')+'</div>').join('');
  kb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='bDel')back();else if(b.dataset.k)type(b.dataset.k);});
  $('ciBox').addEventListener('click',e=>{const b=e.target.closest('.cic');if(b)sel(+b.dataset.i);});
  $('bHint').addEventListener('click',doHint);$('bCheck').addEventListener('click',doCheck);
  $('bQuit').addEventListener('click',()=>{if(!S||S.st!=='play')return;if(!armed){armed=1;hud();say('Give up and see the answer? Press again to confirm.','warn');return;}quit();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||e.altKey||S.st!=='play')return;const k=e.key;if(k==='Backspace'||k==='Delete'){e.preventDefault();back();}else if(k==='ArrowRight'){sel((cur+1)%cells.length);}else if(k==='ArrowLeft'){sel((cur-1+cells.length)%cells.length);}else if(k.length===1&&/[a-z]/i.test(k))type(k.toUpperCase());});}
bindShell();homeTiles();
window.__g={get S(){return S;},get cur(){return cur;},get cells(){return cells;},get ph(){return ph;},CI,sel,type,back,doHint,doCheck,open:openLevel};
