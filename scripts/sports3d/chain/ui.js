/* Chain: the page. Seven enamel letter keys on a workbench and a real chain across the top that gains a gold link for every word.
   Tap keys (or type) to spell a word, then Enter. Each word has to start with the letter the last one ended on. */
G={P0:'kchain1-',TABLE:'chain_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:CH.CFG[n].t,sub:['4 words · a gentle target','5 words','6 words · long ones needed','7 words · nearly the best possible'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':'')+sv.score+' letters'+(sv.loop?' · loop':''):sv&&sv.st==='play'?'In progress · '+(sv.words?sv.words.length:0)+' words':'',
  fmtScore:p=>(1000-p)+' letters',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',word='',armed=0;
const SPOT=[[-2.25,0],[-.75,0],[.75,0],[2.25,0],[-1.5,1.55],[0,1.55],[1.5,1.55]],CZ=-2.0;
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t){const b=$('big');b.textContent=t;b.className='g3big on';clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},1300);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000);
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',words:S.g.words.slice(),hints:S.g.hints,t:secs()});}
function openLevel(lv,prac){const seed=prac?20261206+newSeed()%5000+400:20261206+DAY,sv=prac?null:savedOf(lv),D=CH.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:CH.start(D),t:0,t0:Date.now(),sv};
  if(sv&&sv.words){const g=S.g;sv.words.forEach(w=>{CH.guess(D,g,w);});g.hints=sv.hints||0;S.t=sv.t||0;}
  ph=S.st==='done'?'over':'play';armed=0;word=S.st==='done'?'':(CH.need(S.g)||'');$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();line();list();firstHow(G.P0);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);else say(S.g.words.length?prompt():'Beat '+D.rival.name+'’s '+D.target+' letters with a chain of '+D.n+' words. Start with any word.');}
const prompt=()=>{const g=S.g,D=S.D,nd=CH.need(g);return g.words.length>=D.n?'Chain complete'+(CH.isLoop(D,g)?', and it loops!':'.')+' Undo to improve it, or press Finish.':'Next word starts with '+nd.toUpperCase()+'.'+(g.words.length===D.n-1?' End on '+g.words[0][0].toUpperCase()+' to close the loop for +'+CH.LOOP+'.':'');};
function hud(){const g=S.g,D=S.D,done=S.st==='done',sc=CH.score(D,g),full=g.words.length>=D.n;$('gScore').textContent=sc;$('gNeed').textContent=D.target;$('gRiv').textContent=D.rival.name;$('gWords').textContent=g.words.length+'/'+D.n;$('bRes').hidden=!done;
  $('hvFill').style.width=Math.min(100,sc/D.best*100)+'%';$('hvMark').style.left=Math.min(100,D.target/D.best*100)+'%';$('hvMark').classList.toggle('on',sc>=D.target);
  $('bDel').disabled=done||full;$('bEnter').disabled=done||full;$('bUndo').disabled=done||!g.words.length;$('bHint').disabled=done||full;$('bFin').disabled=done||!g.words.length;$('bFin').textContent=armed?'Finish?':'Finish';$('bFin').classList.toggle('ready',full&&!done);links();}
function line(bad){const box=$('chWord'),nd=S.st==='play'?CH.need(S.g):null;box.className='hvword'+(bad?' bad':'');box.innerHTML=word?word.split('').map((c,i)=>'<b class="'+(i===0&&nd?'c':'')+'">'+c.toUpperCase()+'</b>').join(''):'<i>'+(S.st==='done'||S.g.words.length>=S.D.n?'':'Tap the letters')+'</i>';}
function list(){const g=S.g,D=S.D,box=$('chList'),done=S.st==='done';let h=g.words.map((w,i)=>'<span>'+(i?'':'<u>'+w[0]+'</u>')+w.slice(i?0:1,-1)+'<b>'+w.slice(-1)+'</b></span>').join('<i>→</i>');if(CH.isLoop(D,g))h+='<i>↺ +'+CH.LOOP+'</i>';
  if(done&&S.sv&&S.sv.score<D.best)h+='<p>Best chain today, '+D.best+': '+D.bestWords.join(' → ')+' ↺</p>';box.innerHTML=h||'<em>Your chain appears here.</em>';box.classList.toggle('all',done);box.scrollTop=box.scrollHeight;}
/* ---------- the scene ---------- */
function letterTex(ch){return S3D.tex(192,192,(x,W,H)=>{x.clearRect(0,0,W,H);x.font='900 124px "Libre Franklin",system-ui,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(255,255,255,.6)';x.fillText(ch.toUpperCase(),W/2+2,H/2+11);x.fillStyle='#1d2a3a';x.fillText(ch.toUpperCase(),W/2,H/2+8);});}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(.8,.95),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.08,exposure:.9,live:()=>!isHome()&&X&&ph!=='idle'}),key:'',nl:0};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);cam();}});
    const T=THREE,sc=new T.Scene();S3D.indoor(sc,X.st,{at:[0,0,0],pos:[-3,9,5],box:6,intensity:.6,key:1.35,amb:.22,hemi:.3,bg:0x14110e,fogNear:40,fogFar:120});S3D.lens(cv.parentNode);
    /* a workbench of dark planks, with a strip of leather under the keys */
    const bench=new T.Mesh(new T.PlaneGeometry(40,40),S3D.std(0xffffff,{map:S3D.wood([5,5],12,16),roughness:.55,envMapIntensity:.5,color:0x6a5242}));bench.rotation.x=-Math.PI/2;bench.position.y=-.02;bench.receiveShadow=true;sc.add(bench);
    const lth=S3D.tex(256,256,(x,W,H)=>{x.fillStyle='#2c3f4f';x.fillRect(0,0,W,H);S3D.noise(x,W,H,6000,['rgba(255,255,255,.04)','rgba(0,0,0,.14)'],1.6,8);x.setLineDash([7,6]);x.strokeStyle='rgba(235,215,170,.7)';x.lineWidth=2.5;x.strokeRect(9,9,W-18,H-18);});
    const pad=new T.Mesh(new T.BoxGeometry(6.5,.05,3.75),S3D.std(0xffffff,{map:lth,roughness:.8}));pad.position.set(0,.025,.78);pad.receiveShadow=true;pad.castShadow=true;sc.add(pad);
    /* keys: an enamel disc in a steel rim */
    X.steel=S3D.std(0xcfd4da,{metalness:1,roughness:.24,envMapIntensity:1.3});X.enamel=S3D.std(0xf3ecd9,{roughness:.22,envMapIntensity:.8});X.kg=new T.CylinderGeometry(.62,.66,.24,44);X.cg=new T.CylinderGeometry(.53,.53,.03,40);X.lg=new T.PlaneGeometry(.95,.95);
    X.tiles=[];X.grp=new T.Group();sc.add(X.grp);for(let k=0;k<7;k++){const g=new T.Group(),b=new T.Mesh(X.kg,X.steel);b.position.y=.17;b.castShadow=b.receiveShadow=true;b.userData.k=k;g.add(b);const c=new T.Mesh(X.cg,X.enamel.clone());c.position.y=.3;c.userData.k=k;g.add(c);
      const f=new T.Mesh(X.lg,new T.MeshBasicMaterial({transparent:true,depthWrite:false}));f.rotation.x=-Math.PI/2;f.position.y=.32;g.add(f);g.position.set(SPOT[k][0],0,SPOT[k][1]);X.grp.add(g);X.tiles.push({g,b,c,f,dip:0});}
    /* the chain: iron links that turn to gold as words go in */
    X.iron=S3D.std(0x8a919b,{metalness:1,roughness:.42,envMapIntensity:1});X.gold=S3D.std(0xf2c14e,{metalness:1,roughness:.2,envMapIntensity:1.5,emissive:0x6a4400,emissiveIntensity:.25});X.next=S3D.std(0xe8ecf1,{metalness:1,roughness:.2,envMapIntensity:1.4,emissive:0xffffff,emissiveIntensity:.1});
    X.lgeo=new T.TorusGeometry(.4,.1,14,36);X.chain=new T.Group();sc.add(X.chain);X.links=[];
    X.sparks=S3D.spray(160,{size:.13,life:.7,gravity:4,color:0xffd35a,opacity:1});sc.add(X.sparks);
    const cm=new T.PerspectiveCamera(30,w/h,.3,300);X.st.scene=sc;X.st.cam=cm;}
  if(X.key!==S.lv+'|'+S.seed){X.key=S.lv+'|'+S.seed;X.tiles.forEach((t,k)=>{if(t.f.material.map)t.f.material.map.dispose();t.f.material.map=letterTex(S.D.L[k]);t.f.material.needsUpdate=true;});}
  if(X.nl!==S.D.n){X.nl=S.D.n;while(X.chain.children.length)X.chain.remove(X.chain.children[0]);X.links=[];const n=S.D.n,sp=Math.min(.98,6.1/n);for(let i=0;i<n;i++){const m=new THREE.Mesh(X.lgeo,X.iron);m.scale.set(1.25,1,1);m.position.set((i-(n-1)/2)*sp,.3,CZ);m.rotation.x=i%2?Math.PI/2-1.15:Math.PI/2;m.castShadow=true;X.chain.add(m);X.links.push(m);}}
  X.st.size(w,h);cam();links();X.st.dirty=true;}
function links(){if(!X||!X.links)return;const g=S.g,n=g.words.length,lp=CH.isLoop(S.D,g);X.links.forEach((m,i)=>{m.material=i<n?X.gold:i===n&&S.st==='play'?X.next:X.iron;});X.loop=lp;X.st.dirty=true;}
function cam(){const c=X.st.cam,el=1.12,v=new THREE.Vector3(),pts=[[-3.35,0,CZ-.95],[3.35,0,CZ-.95],[-3.35,.4,2.75],[3.35,.4,2.75]];let lo=4,hi=70;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.set(0,Math.sin(el)*d,Math.cos(el)*d+.4);c.lookAt(0,0,.4);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.97||Math.abs(v.y)>.95)ok=false;}if(ok)hi=d;else lo=d;}
  c.position.set(0,Math.sin(el)*hi,Math.cos(el)*hi+.4);c.lookAt(0,0,.4);c.updateMatrixWorld();const t=v.set(0,0,CZ-.95).project(c).y,b=v.set(0,.4,2.75).project(c).y,off=(t+b)/2;if(c.setViewOffset){const H=X.st.h||1,W=X.st.w||1;c.setViewOffset(W,H,0,Math.round(-off*H/2),W,H);}X.st.dirty=true;}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.sparks.step(dt);const nd=S.st==='play'?CH.need(S.g):null;
  X.tiles.forEach((t,k)=>{if(t.dip>0)t.dip=Math.max(0,t.dip-dt*5);t.g.position.y=-.1*Math.sin(Math.min(1,t.dip)*Math.PI);const on=nd&&S.D.L[k]===nd&&word.length<=1;t.c.material.color.setHex(on?0xffd98a:0xf3ecd9);});
  const n=S.g.words.length;X.links.forEach((m,i)=>{const base=i%2?Math.PI/2-1.15:Math.PI/2;m.rotation.x=base+(i===n&&S.st==='play'?Math.sin(now/300)*.12:0);m.position.y=.3+(X.loop?Math.sin(now/260+i*.7)*.05:0);});X.next.emissiveIntensity=.1+.14*(.5+.5*Math.sin(now/220));
  X.st.dirty=true;}
function pickTile(e){const cv=$('cv'),r=cv.getBoundingClientRect(),rc=X.rc||(X.rc=new THREE.Raycaster());rc.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),X.st.cam);const h=rc.intersectObjects(X.tiles.map(t=>t.b).concat(X.tiles.map(t=>t.c)),false);if(h.length)return h[0].object.userData.k;
  /* a near miss still counts for the closest key */
  const p=S3D.pick(e,cv,X.st.cam,new THREE.Vector3(0,.3,0),new THREE.Vector3(0,1,0));if(!p)return -1;let best=-1,bd=.95;SPOT.forEach((s,k)=>{const d=Math.hypot(p.x-s[0],p.z-s[1]);if(d<bd){bd=d;best=k;}});return best;}
function press(k){if(!S||S.st!=='play'||k<0)return;if(S.g.words.length>=S.D.n){say('The chain is full. Undo a word to change it, or press Finish.','warn');return;}if(word.length>=12){say('That is long enough.','warn');return;}armed=0;word+=S.D.L[k];X.tiles[k].dip=1;SND.tone({f:420+k*55,d:.07,g:.12,type:'triangle'});line();hud();}
function del(){if(!S||S.st!=='play')return;const lock=CH.need(S.g)?1:0;if(word.length<=lock)return;word=word.slice(0,-1);SND.tone({f:300,d:.04,g:.07});line();}
function undo(){if(!S||S.st!=='play'||!S.g.words.length)return;armed=0;const w=CH.undo(S.g);word=CH.need(S.g)||'';SND.noise({f:1200,f2:500,q:.7,d:.14,g:.1});line();list();hud();save();say('Took '+w.toUpperCase()+' off. '+(S.g.words.length?prompt():'Start with any word.'));}
function enter(){if(!S||S.st!=='play'||!word)return;const g=S.g,D=S.D,w=word,r=CH.guess(D,g,w);armed=0;
  if(!r.ok){SND.tone({f:170,d:.12,g:.13,type:'square'});line(true);say({full:'The chain is full.',short:'Words need 3 letters or more.',letters:'Use only these seven letters.',start:'It has to start with '+(r.need||'').toUpperCase()+'.',used:'That word is already in your chain.',unknown:'“'+w.toUpperCase()+'” is not in the word list.'}[r.err],'warn');const keep=CH.need(g)||'';setTimeout(()=>{if(S&&S.g===g&&word===w){word=keep;line();}},520);hud();return;}
  word=CH.need(g)||'';if(r.full)word='';line();list();const li=X.links[g.words.length-1];if(li)X.sparks.emit(li.position.clone(),new THREE.Vector3(0,2.6,0),2.6,10+r.len*2);
  [0,1,2].forEach(i=>SND.tone({f:[520,660,820][i]+r.len*10,at:i*.06,d:.12,g:.13,type:'triangle'}));SND.tone({f:1900,f2:1300,at:.02,d:.09,g:.07,type:'sine'});
  if(r.full&&r.loop){SND.chime();if(!calm())confetti(50);big('Loop closed! +'+CH.LOOP);}else if(r.len>=8)big(r.len+' letters!');
  say((r.rare?'A rare one! ':'')+'+'+r.len+'. '+prompt(),'good');save();hud();}
function end(){const g=S.g,D=S.D,sc=CH.score(D,g),res=sc>=D.target?'w':'l';S.st='done';S.sv={st:'done',res,score:sc,words:g.words.slice(),hints:g.hints,loop:CH.isLoop(D,g)?1:0,best:D.best,p:Math.max(0,1000-sc),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';word='';line();list();hud();
  if(res==='w'){SND.chime();SND.crowd(.18,1.8);if(!calm())confetti(sc>=D.best?110:70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},700);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival,ws=sv.words||[];$('big').className='g3big';hud();list();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.score>=D.best?'The best chain there is!':sv.res==='w'?'You beat '+R.name+'!':R.name+'’s chain was longer',big:String(sv.score),badge:R.name+' '+D.target+' · best '+D.best,
    stats:[[String(Math.max(0,...ws.map(w=>w.length))),'Longest word'],[sv.loop?'Yes':'No','Loop closed'],[ws.length+'/'+D.n,'Links']],note:sv.hints?sv.hints+' hint'+(sv.hints===1?'':'s')+' cost '+sv.hints*CH.HINT+' letters.':sv.score<D.best?'The best chain is shown under the letters.':'',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice chain'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Chain 🔗 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${(sv.words||[]).map(w=>'🟨'.repeat(Math.min(10,w.length))).join('\n')}\n${sv.score} letters${sv.loop?' ↺':''} ${sv.res==='w'?'✅ beat '+R.name:'· target '+S.D.target}\nEvery word starts where the last one ended. https://kiwisart.com/chain/`;}
function bind(cv){cv.addEventListener('pointerdown',e=>{if(!S)return;e.preventDefault();press(pickTile(e));});
  $('bDel').addEventListener('click',del);$('bUndo').addEventListener('click',undo);$('bEnter').addEventListener('click',enter);
  $('bHint').addEventListener('click',()=>{if(!S||S.st!=='play')return;const h=CH.hint(S.D,S.g);armed=0;if(!h){say('No everyday word fits here. Undo a word and try another way.','warn');return;}SND.tone({f:740,d:.1,g:.1});say('Hint: a '+h.len+'-letter word starting '+h.start.toUpperCase()+'. '+CH.HINT+' letters taken off.','warn');save();hud();});
  $('bFin').addEventListener('click',()=>{if(!S||S.st!=='play'||!S.g.words.length)return;const full=S.g.words.length>=S.D.n;if(!full&&!armed){armed=1;hud();say('Only '+S.g.words.length+' of '+S.D.n+' links. Press Finish again to stop here.','warn');return;}end();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||e.altKey||S.st!=='play')return;const k=e.key.toLowerCase();if(k==='backspace'){e.preventDefault();if(word.length<=(CH.need(S.g)?1:0)&&e.shiftKey)undo();else del();}else if(k==='enter'){e.preventDefault();if(S.g.words.length>=S.D.n)$('bFin').click();else enter();}else if(k.length===1&&k>='a'&&k<='z'){const i=S.D.L.indexOf(k);if(i>=0)press(i);else SND.tone({f:170,d:.05,g:.08,type:'square'});}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get word(){return word;},CH,press,enter,undo,del,type:w=>{const lock=CH.need(S.g)?1:0;word=lock?word.slice(0,1):'';for(const c of w.slice(lock))press(S.D.L.indexOf(c));},open:openLevel};
