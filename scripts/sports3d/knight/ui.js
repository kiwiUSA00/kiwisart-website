/* Knight: the page. A wooden chess board on a felt table, an ivory knight and ebony pawns. Tap a glowing square to jump there. */
G={P0:'kknight1-',TABLE:'knight_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:KN.CFG[n].t,sub:KN.CFG[n].N+'×'+KN.CFG[n].N+' · '+KN.CFG[n].pawns+' pawns'})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':'')+sv.score+' moves'+(sv.score===sv.par?' · perfect':''):sv&&sv.st==='play'?'In progress · '+(sv.moves||0)+' moves':'',
  fmtScore:p=>p+' moves',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,busy=false,tw=[],hintQ=-1,hintT=0,showG=true;
try{showG=ls.get(G.P0+'guards',true)!==false;}catch(e){}
const TOP=.05,sleep=ms=>new Promise(r=>setTimeout(r,ms));
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1200);}
function save(){if(S.prac||S.st!=='play')return;const g=S.g;ls.set(keyOf(S.lv),{st:'play',pos:g.pos,mask:g.mask,moves:g.moves,hints:g.hints,hist:g.hist.slice(-60),t:Math.round(S.t+(Date.now()-S.t0)/1000)});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=KN.day(seed,lv);S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:KN.start(D),t:0,t0:Date.now(),sv};
  if(sv&&sv.st==='play'&&sv.pos!=null){const g=S.g;g.pos=sv.pos;g.mask=sv.mask;g.moves=sv.moves||0;g.hints=sv.hints||0;g.hist=sv.hist||[];S.t=sv.t||0;}
  if(S.st==='done'){S.g.mask=0;S.g.pos=sv.pos!=null?sv.pos:D.start;}
  ph=S.st==='done'?'over':'play';busy=false;tw=[];hintQ=-1;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();marks();hud();firstHow(G.P0);
  if(S.st==='done')setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);else say('Capture all '+D.pawns.length+' pawns. Tap a glowing square to jump. Fewest possible: '+D.par+'.');}
function hud(){const g=S.g,D=S.D,done=S.st==='done'&&S.sv;$('gMoves').textContent=done?S.sv.score:KN.score(g);$('gPar').textContent=D.par;$('gLeft').textContent=done?0:KN.left(g);$('gRiv').textContent=D.rival.score;$('gRivN').textContent=D.rival.name;$('bRes').hidden=S.st==='play';
  $('bUndo').disabled=S.st!=='play'||!g.hist.length;$('bHint').disabled=$('bRestart').disabled=S.st!=='play';$('bGuard').classList.toggle('on',showG);$('bGuard').textContent=showG?'🛡 Guards on':'🛡 Guards off';}
/* ---------- the pieces ---------- */
const pos=q=>{const N=S.D.N;return new THREE.Vector3(q%N-(N-1)/2,TOP,(q/N|0)-(N-1)/2);};
function lathe(pts,mat){const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),44),m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;return m;}
function mkPawn(){const g=new THREE.Group(),m=X.ebony;
  g.add(lathe([[0,0],[.3,0],[.325,.025],[.32,.06],[.27,.085],[.25,.1],[.26,.125],[.2,.16],[.14,.22],[.105,.32],[.09,.4],[.1,.43],[.17,.455],[.175,.475],[.11,.5],[.07,.52],[0,.52]],m));
  const head=new THREE.Mesh(X.gHead,m);head.position.y=.635;head.castShadow=true;g.add(head);X.grp.add(g);return g;}
function mkKnight(){const T=THREE,g=new T.Group(),m=X.ivory;
  g.add(lathe([[0,0],[.34,0],[.365,.028],[.36,.07],[.3,.095],[.28,.11],[.29,.14],[.22,.18],[.18,.215],[.19,.24],[0,.24]],m));
  /* the horse's head: a side silhouette, extruded and rounded */
  const s=new T.Shape();s.moveTo(-.17,.2);s.quadraticCurveTo(-.27,.42,-.2,.62);s.quadraticCurveTo(-.15,.78,-.06,.86);s.lineTo(-.045,.97);s.lineTo(.03,.88);s.quadraticCurveTo(.1,.86,.15,.8);s.quadraticCurveTo(.25,.72,.33,.6);s.quadraticCurveTo(.38,.54,.35,.48);s.quadraticCurveTo(.3,.44,.24,.47);s.quadraticCurveTo(.17,.52,.1,.5);s.quadraticCurveTo(.07,.4,.14,.32);s.quadraticCurveTo(.2,.26,.19,.2);s.lineTo(-.17,.2);
  const geo=new T.ExtrudeGeometry(s,{depth:.17,bevelEnabled:true,bevelThickness:.06,bevelSize:.045,bevelSegments:6,curveSegments:18});geo.translate(0,0,-.085);const head=new T.Mesh(geo,m);head.castShadow=true;g.add(head);
  /* mane ridge, eyes, nostril */
  const mane=new T.Mesh(new T.TorusGeometry(.33,.03,8,20,1.5),m);mane.position.set(.1,.52,0);mane.rotation.z=2.05;mane.castShadow=true;g.add(mane);
  [-1,1].forEach(sd=>{const e=new T.Mesh(new T.SphereGeometry(.022,10,8),X.ebony);e.position.set(.12,.74,sd*.14);g.add(e);const n=new T.Mesh(new T.SphereGeometry(.014,8,6),X.ebony);n.position.set(.31,.53,sd*.13);g.add(n);});
  g.scale.setScalar(1.12);X.grp.add(g);return g;}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(.96,1.02),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit(),N=S.D.N;
  if(!X){X={st:S3D.stage(cv,{bloom:.08,exposure:.95,live:()=>!isHome()&&X&&(tw.length>0||hintT>0||X.busy||ph==='play')}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);cam();}});}
  if(X.key!==S.lv+'|'+S.seed){X.key=S.lv+'|'+S.seed;const T=THREE,sc=new T.Scene(),D=S.D;
    S3D.indoor(sc,X.st,{at:[0,0,0],pos:[-4,9,5],box:N*.9,intensity:.6,key:1.4,amb:.34,hemi:.42,bg:0x16110d,fogNear:60,fogFar:200});S3D.lens(cv.parentNode);
    /* a baize table top under the board */
    const baize=new T.Mesh(new T.PlaneGeometry(60,60),S3D.std(0xffffff,{map:S3D.tex(256,256,(x,Wd,Hh)=>{x.fillStyle='#1d4a3a';x.fillRect(0,0,Wd,Hh);S3D.noise(x,Wd,Hh,9000,['rgba(255,255,255,.04)','rgba(0,0,0,.12)'],1,2,5);},[14,14]),roughness:1}));baize.rotation.x=-Math.PI/2;baize.position.y=-.16;baize.receiveShadow=true;sc.add(baize);
    /* the board: a walnut tray, with each square its own tile so missing squares are real gaps */
    const wal=S3D.std(0xffffff,{map:S3D.wood([2,2],9,16),roughness:.4,envMapIntensity:.8}),bx=(wd,ht,dp,x,y,z,m)=>{const b=new T.Mesh(new T.RoundedBoxGeometry(wd,ht,dp,3,.03),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;sc.add(b);return b;};
    const B=.34,O=N+2*B;bx(O,.1,O,0,-.19,0,wal);bx(O,.19,B,0,-.005,-(N/2+B/2),wal);bx(O,.19,B,0,-.005,N/2+B/2,wal);bx(B,.19,N,-(N/2+B/2),-.005,0,wal);bx(B,.19,N,N/2+B/2,-.005,0,wal);
    const pit=new T.Mesh(new T.PlaneGeometry(N,N),S3D.std(0x0d2a20,{roughness:1}));pit.rotation.x=-Math.PI/2;pit.position.y=-.135;pit.receiveShadow=true;sc.add(pit);
    const grain=(base,seed)=>S3D.tex(128,128,(x,Wd,Hh)=>{x.fillStyle=base;x.fillRect(0,0,Wd,Hh);const R=S3D.rng(seed);for(let i=0;i<46;i++){x.strokeStyle='rgba(60,30,8,'+(.03+R()*.06)+')';x.lineWidth=.8+R()*1.6;const y=R()*Hh;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(Wd*.3,y+R()*10-5,Wd*.7,y+R()*10-5,Wd,y+R()*8-4);x.stroke();}});
    const tileG=new T.RoundedBoxGeometry(.985,.18,.985,2,.02),light=S3D.std(0xffffff,{map:grain('#f1dcb2',3),roughness:.28,envMapIntensity:.9}),dark=S3D.std(0xffffff,{map:grain('#a8754c',7),roughness:.28,envMapIntensity:.9});
    const cells=[...Array(N*N).keys()].filter(q=>!D.hole[q]),mk=(par,mat)=>{const list=cells.filter(q=>((q%N)+(q/N|0))%2===par),im=new T.InstancedMesh(tileG,mat,list.length),o=new T.Object3D();list.forEach((q,i)=>{o.position.set(q%N-(N-1)/2,TOP-.09,(q/N|0)-(N-1)/2);o.rotation.y=(q*7%4)*Math.PI/2;o.updateMatrix();im.setMatrixAt(i,o.matrix);});im.receiveShadow=true;im.castShadow=true;sc.add(im);};mk(0,light);mk(1,dark);
    X.ivory=S3D.std(0xf4ead4,{roughness:.28,envMapIntensity:1.05});X.ebony=S3D.std(0x1a1512,{roughness:.2,metalness:.12,envMapIntensity:1.3});X.gHead=new T.SphereGeometry(.135,28,20);
    X.grp=new T.Group();sc.add(X.grp);
    /* markers: where the knight may land, guarded squares, the hint */
    const flat=(geo,col,op)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;sc.add(m);return m;};
    X.dots=[...Array(8)].map(()=>flat(new T.CircleGeometry(.2,28),0xff9d00,.95));X.rings=[...Array(8)].map(()=>flat(new T.RingGeometry(.36,.47,36),0xff9d00,.95));
    X.guards=[...Array(24)].map(()=>flat(new T.PlaneGeometry(.94,.94),0xe0263c,.34));X.hint=flat(new T.RingGeometry(.3,.47,40),0x3ddc6a,1);X.here=flat(new T.PlaneGeometry(.95,.95),0x2f7de1,.38);
    X.sparks=S3D.spray(140,{size:.1,life:.55,gravity:5,color:0xffe9a8,opacity:1});sc.add(X.sparks);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(32,w/h,.3,300);}
  while(X.grp.children.length)X.grp.remove(X.grp.children[0]);X.pawn=S.D.pawns.map((q,i)=>{const m=mkPawn();m.position.copy(pos(q));m.rotation.y=(i*1.7)%6.28;m.visible=!!(S.g.mask>>i&1);return m;});X.kn=mkKnight();X.kn.position.copy(pos(S.g.pos));X.kn.rotation.y=.3;
  X.st.size(w,h);cam();X.st.dirty=true;}
function cam(){const c=X.st.cam,N=S.D.N,v=new THREE.Vector3(),look=new THREE.Vector3(0,.1,.1),dir=new THREE.Vector3(0,.8,.6).normalize(),e=N/2+.4,pts=[[-e,0,-e],[e,0,-e],[-e,0,e],[e,0,e],[-e,.95,-e],[e,.95,-e]];let lo=4,hi=80;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.copy(look).addScaledVector(dir,d);c.lookAt(look);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.97||Math.abs(v.y)>.97)ok=false;}if(ok)hi=d;else lo=d;}
  c.position.copy(look).addScaledVector(dir,hi);c.lookAt(look);X.st.dirty=true;}
/* show the legal landings and the guarded squares for the current position */
function marks(){const g=S.g,D=S.D,on=S.st==='play'&&!busy,mv=on?KN.moves(D,g.pos,g.mask):[],gd=KN.guarded(D,g.mask);let di=0,ri=0,gi=0;X.dots.forEach(m=>m.visible=false);X.rings.forEach(m=>m.visible=false);X.guards.forEach(m=>m.visible=false);
  mv.forEach(q=>{const i=D.pawns.indexOf(q),cap=i>=0&&(g.mask>>i&1),m=cap?X.rings[ri++]:X.dots[di++];if(!m)return;const p=pos(q);m.position.set(p.x,TOP+.012,p.z);m.visible=true;});
  if(showG&&S.st==='play')for(let q=0;q<D.N*D.N&&gi<X.guards.length;q++){if(gd[q]&&!D.hole[q]){const m=X.guards[gi++],p=pos(q);m.position.set(p.x,TOP+.008,p.z);m.visible=true;}}
  const hp=pos(g.pos);X.here.position.set(hp.x,TOP+.01,hp.z);X.here.visible=on;X.st.dirty=true;}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.busy=X.sparks.step(dt);
  if(tw.length)tw=tw.filter(a=>{a.t+=dt;if(a.t<0)return true;const u=Math.min(1,a.t/a.d);a.f(u);return u<1;});
  const pulse=.7+.3*Math.sin(now/190);X.dots.forEach(m=>{if(m.visible)m.material.opacity=pulse;});X.rings.forEach(m=>{if(m.visible){m.material.opacity=pulse;m.scale.setScalar(1+.05*Math.sin(now/190));}});
  if(hintT>0){hintT-=dt;const p=pos(hintQ);X.hint.visible=true;X.hint.position.set(p.x,TOP+.016,p.z);X.hint.material.opacity=.6+.4*Math.sin(now/110);X.hint.scale.setScalar(1+.12*Math.sin(now/110));if(hintT<=0)X.hint.visible=false;}else X.hint.visible=false;
  X.st.dirty=true;}
async function tap(q){if(!S||S.st!=='play'||busy||q<0)return;const g=S.g,D=S.D,from=g.pos;if(q===from)return;const my=tok;
  if(KN.moves(D,g.pos,g.mask).indexOf(q)<0){const N=D.N,dr=Math.abs((q/N|0)-(from/N|0)),dc=Math.abs(q%N-from%N),L=dr*dc===2;SND.tone({f:170,d:.08,g:.1,type:'square'});
    say(D.hole[q]?'That square is missing.':L&&KN.guarded(D,g.mask)[q]?'That square is guarded by a pawn. Take the guard first.':'A knight jumps in an L: two squares one way, one across.','warn');return;}
  const r=KN.jump(D,g,q);if(!r)return;busy=true;hintT=0;marks();const k=X.kn,a=pos(from),b=pos(q),ang=(b.x>=a.x?0:Math.PI)+(b.x>=a.x?-1:1)*Math.sign(b.z-a.z)*.38,a0=k.rotation.y;let da=ang-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
  SND.tone({f:320,f2:520,d:.12,g:.06,type:'sine'});
  tw.push({t:0,d:.42,f:u=>{const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;k.position.set(a.x+(b.x-a.x)*e,TOP+Math.sin(Math.PI*u)*1.05,a.z+(b.z-a.z)*e);k.rotation.y=a0+da*Math.min(1,u*2.2);k.rotation.z=Math.sin(Math.PI*u)*-.18;}});
  await sleep(430);if(tok!==my)return;k.position.copy(b);k.rotation.z=0;SND.tone({f:140,f2:80,d:.09,g:.2});SND.noise({f:1200,q:.9,d:.05,g:.14});
  if(r.took>=0){const pm=X.pawn[r.took],p0=pm.position.clone(),dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;X.sparks.emit(new THREE.Vector3(b.x,.4,b.z),new THREE.Vector3(0,2,0),2.2,9);SND.tone({f:900,f2:500,d:.1,g:.16,type:'triangle'});SND.noise({f:2600,q:1,d:.06,g:.12});
    tw.push({t:0,d:.5,f:u=>{pm.position.set(p0.x+dx/l*u*1.3,TOP+Math.sin(Math.PI*Math.min(1,u*1.2))*.7,p0.z+dz/l*u*1.3);pm.rotation.z=u*2.4;pm.scale.setScalar(Math.max(.01,1-u*u));if(u>=1){pm.visible=false;pm.scale.setScalar(1);pm.rotation.z=0;pm.position.copy(p0);}}});
    const left=KN.left(g);say(left?'Captured! '+left+' to go.':'All captured!','good');await sleep(260);if(tok!==my)return;}
  busy=false;hud();save();if(r.done){end();return;}marks();if(!KN.moves(D,g.pos,g.mask).length)say('No way out from here. Undo is free.','warn');else if(r.took<0)say(KN.left(g)+' pawns left · '+g.moves+' moves so far.');}
function undo(){if(!S||S.st!=='play'||busy)return;const g=S.g,m0=g.mask;if(!KN.undo(S.D,g))return;X.pawn.forEach((pm,i)=>{pm.visible=!!(g.mask>>i&1);});X.kn.position.copy(pos(g.pos));hintT=0;SND.tone({f:300,f2:220,d:.08,g:.08});marks();hud();save();say('Taken back.');}
function restart(){if(!S||S.st!=='play'||busy)return;const g=S.g,h=g.hints;S.g=KN.start(S.D);S.g.hints=h;X.pawn.forEach(pm=>{pm.visible=true;});X.kn.position.copy(pos(S.g.pos));hintT=0;marks();hud();save();say('Back to the start.'+(h?' Hints used still count.':''));}
function hint(){if(!S||S.st!=='play'||busy)return;if(S.g.hints>=3){say('No hints left: three per puzzle.','warn');return;}const g=S.g,s=KN.solve(S.D,g.pos,g.mask);if(!s){say('No way to finish from here. Undo first.','warn');return;}g.hints++;hintQ=s.first;hintT=4;SND.tone({f:660,f2:880,d:.14,g:.1});hud();save();say('Jump to the green ring. From here the fewest is '+s.n+' more. (+2 for the hint)');}
function end(){const g=S.g,D=S.D,sc=KN.score(g),res=sc<=D.rival.score?'w':'l';S.st='done';S.sv={st:'done',res,score:sc,moves:g.moves,hints:g.hints,par:D.par,pos:g.pos,p:sc,secs:Math.round(S.t+(Date.now()-S.t0)/1000)};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';marks();hud();
  big(sc===D.par?'Perfect!':'Board cleared','',1500);SND.chime();if(res==='w'){SND.crowd(.15,1.6);if(!calm())confetti(sc===D.par?90:50);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1500);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival;$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score,par:sv.par});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.score===sv.par?'Perfect: the fewest possible!':sv.res==='w'?'You beat '+R.name+'!':R.name+' needed '+R.score,big:sv.score+' moves',badge:'Fewest possible '+sv.par,
    stats:[[String(sv.moves),'Jumps'],[String(sv.hints),'Hints'],['+'+(sv.score-sv.par),'Over the best']],note:sv.score===sv.par?'':'A board can always be done in '+sv.par+'. Take the guards first, and plan the jump after next.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice board'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Knight ♞ ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${sv.score} moves${sv.score===sv.par?' ⭐ fewest possible':' (best '+sv.par+')'}${sv.hints?' · '+sv.hints+' hint'+(sv.hints>1?'s':''):''}${sv.res==='w'?' ✅ beat '+R.name:''}\nTake every pawn. https://kiwisart.com/knight/`;}
function bind(cv){const at=e=>{const p=S3D.pick(e,cv,X.st.cam,new THREE.Vector3(0,TOP,0),new THREE.Vector3(0,1,0));if(!p)return -1;const N=S.D.N,c=Math.round(p.x+(N-1)/2),r=Math.round(p.z+(N-1)/2);return c<0||r<0||c>=N||r>=N?-1:r*N+c;};
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play')return;e.preventDefault();tap(at(e));});
  $('bUndo').addEventListener('click',undo);$('bHint').addEventListener('click',hint);$('bRestart').addEventListener('click',restart);
  $('bGuard').addEventListener('click',()=>{showG=!showG;try{ls.set(G.P0+'guards',showG);}catch(e){}if(S){marks();hud();}});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase();if(k==='u'||k==='z'||k==='backspace'){e.preventDefault();undo();}else if(k==='h'){hint();}else if(k==='g'){$('bGuard').click();}else if(k==='r'){restart();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get busy(){return busy||tw.length>0;},KN,tap,undo,hint,restart,open:openLevel};
