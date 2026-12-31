/* Sow: the page. A carved wooden mancala board with glass stones, seen from your seat. Your six pits run up the right side
   to your store at the far end; the rival's run back down the left to their store at the near end. Tap one of your pits to sow it. */
G={P0:'ksow1-',TABLE:'sow_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:SW.CFG[n].t,sub:['A rival who plays loose','Thinks a few moves ahead','Sets traps','Rarely gives anything away'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won ':sv.res==='t'?'Tied ':'Lost ')+sv.me+'–'+sv.riv:sv&&sv.st==='play'?'In progress · '+(sv.p?sv.p[6]:0)+'–'+(sv.p?sv.p[13]:0):'',
  fmtScore:p=>{const m=(400-p)/5;return (m>0?'+':'')+m;},open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,fly=[],shown=[],after=null,hint=-1;
const PR=.57,XR=1.04,DZ=1.24,SZ=4.5,BWd=4.3,BLn=11.3,SRX=1.5,SRZ=.56,COLS=[0x1fb5a8,0xf2a01f,0xd8364a,0x2f6fe0,0xf3efe2,0x7b5bd6],sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pitAt=i=>i===6?[0,-SZ]:i===13?[0,SZ]:i<6?[XR,3.1-i*DZ]:[-XR,-3.1+(i-7)*DZ];
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1300);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000);
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',p:S.g.p.slice(),turn:S.g.turn,n:S.g.n,cap:S.cap,extra:S.extra,hints:S.hints,t:secs()});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=SW.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',g:SW.start(D),cap:0,extra:0,hints:0,t:0,t0:Date.now(),sv};
  if(sv&&sv.p&&sv.p.length===14){S.g.p=sv.p.slice();S.g.turn=sv.turn||0;S.g.n=sv.n||0;S.cap=sv.cap||0;S.extra=sv.extra||0;S.hints=sv.hints||0;S.t=sv.t||0;if(sv.st==='done')S.g.over=true;}
  ph='idle';fly=[];after=null;hint=-1;shown=S.g.p.slice();$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();firstHow(G.P0);
  if(S.st==='done'){ph='over';setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(S.g.turn===0){ph='mine';hud();say(S.g.n?'Your turn.':'You v '+D.rival.name+'. Tap one of your pits on the right to sow its stones.');}else rivalTurn(tok);}
function hud(){const g=S.g;$('gMe').textContent=shown[6];$('gRiv').textContent=shown[13];$('gRivN').textContent=S.D.rival.name;$('gTurn').textContent=S.st==='done'?'–':ph==='mine'?'You':ph==='think'||g.turn===1?S.D.rival.name:'…';$('bRes').hidden=S.st!=='done';$('bHint').disabled=ph!=='mine';nums();}
function nums(){const box=$('swNums');if(!box||!X||!X.scr)return;if(box.children.length!==14){box.innerHTML='';for(let i=0;i<14;i++){const b=document.createElement('b');box.appendChild(b);}}
  for(let i=0;i<14;i++){const b=box.children[i],p=X.scr[i];b.textContent=i===6?'You '+shown[i]:i===13?S.D.rival.name+' '+shown[i]:shown[i];b.style.left=p.x+'px';b.style.top=p.y+'px';b.className=(i===6||i===13?'st ':'')+(i<=6?'me':'rv')+(ph==='mine'&&i<6&&S.g.p[i]>0?' can':'')+(i===hint?' hint':'');}}
/* ---------- the scene ---------- */
function slot(i,k){const c=pitAt(i);if(i===6||i===13){const col=k%6,row=Math.floor(k/6)%2,lay=Math.floor(k/12),ox=(col-2.5)*.42+(row?.1:-.1),oz=(row-.5)*.4;return new THREE.Vector3(c[0]+ox,-.12+lay*.17-.08*Math.abs(col-2.5)/2.5*0,c[1]+oz);}
  let r=0,a=0,y=-.15;if(k>=1&&k<7){r=.31;a=(k-1)*Math.PI/3;y=-.11;}else if(k>=7&&k<13){r=.22;a=(k-7)*Math.PI/3+.52;y=.04;}else if(k>=13){r=.1*((k-13)%3?1:0);a=(k-13)*2.1;y=.18+Math.floor((k-13)/3)*.15;}
  return new THREE.Vector3(c[0]+Math.cos(a)*r,y,c[1]+Math.sin(a)*r);}
function seatAll(){for(let i=0;i<14;i++)X.pits[i].forEach((m,k)=>{m.position.copy(slot(i,k));});}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.18,1.46),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.1,exposure:.95,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);camFit();nums();}});
    const T=THREE,sc=new T.Scene();S3D.indoor(sc,X.st,{at:[0,0,0],pos:[-4,9,3],box:8,intensity:.7,key:1.5,amb:.3,hemi:.42,bg:0x15100b,fogNear:40,fogFar:120});S3D.lens(cv.parentNode);
    /* a woven mat on a dark table */
    const mat=S3D.tex(256,256,(x,W,H)=>{x.fillStyle='#b99866';x.fillRect(0,0,W,H);for(let j=0;j<32;j++)for(let i=0;i<32;i++){const v=(i+j)%2;x.fillStyle=v?'rgba(90,60,25,.28)':'rgba(255,235,190,.2)';x.fillRect(i*8,j*8,v?8:4,v?4:8);}S3D.noise(x,W,H,3000,['rgba(0,0,0,.08)','rgba(255,255,255,.05)'],1.5,5);},[7,9]);
    const tb=new T.Mesh(new T.PlaneGeometry(60,60),S3D.std(0x2a211a,{roughness:.8}));tb.rotation.x=-Math.PI/2;tb.position.y=-.36;tb.receiveShadow=true;sc.add(tb);
    const mt=new T.Mesh(new T.BoxGeometry(BWd+2.6,.04,BLn+1.4),S3D.std(0xffffff,{map:mat,roughness:.95}));mt.position.y=-.32;mt.receiveShadow=true;sc.add(mt);
    /* the board: one slab with twelve round pits and two long stores cut right through, and a carved bowl under each */
    const rr=(wd,ln,r)=>{const s=new T.Shape(),a=wd/2,b=ln/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s;};
    const shp=rr(BWd,BLn,.55);for(let i=0;i<14;i++){const c=pitAt(i),hp=new T.Path();if(i===6||i===13)hp.absellipse(c[0],-c[1],SRX,SRZ,0,Math.PI*2,true,0);else hp.absarc(c[0],-c[1],PR,0,Math.PI*2,true);shp.holes.push(hp);}
    const wtx=S3D.tex(512,1024,(x,W,H)=>{const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#9a5f2c');g.addColorStop(.5,'#b97a3e');g.addColorStop(1,'#96592a');x.fillStyle=g;x.fillRect(0,0,W,H);const R=S3D.rng(31);for(let i=0;i<900;i++){x.strokeStyle='rgba(60,28,6,'+(.04+R()*.1)+')';x.lineWidth=.8+R()*1.8;const px=R()*W,py=R()*H,len=80+R()*300;x.beginPath();x.moveTo(px,py);x.bezierCurveTo(px+R()*14-7,py+len*.3,px+R()*14-7,py+len*.7,px+R()*10-5,py+len);x.stroke();}
      for(let i=0;i<5;i++){const kx=R()*W,ky=R()*H;for(let k=0;k<7;k++){x.strokeStyle='rgba(50,22,4,'+(.2-k*.02)+')';x.lineWidth=1.4;x.beginPath();x.ellipse(kx,ky,4+k*5,7+k*9,0,0,7);x.stroke();}}});wtx.repeat.set(1/BWd,1/BLn);wtx.offset.set(.5,.5);
    const wood=S3D.std(0xffffff,{map:wtx,roughness:.36,envMapIntensity:.8}),edge=S3D.std(0x7a4720,{roughness:.5}),inner=S3D.std(0x6e3f1b,{roughness:.6,side:T.BackSide});
    const slab=new T.Mesh(new T.ExtrudeGeometry(shp,{depth:.3,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:3,curveSegments:36}),[wood,edge]);slab.rotation.x=-Math.PI/2;slab.position.y=-.335;slab.castShadow=slab.receiveShadow=true;sc.add(slab);
    const under=new T.Mesh(new T.BoxGeometry(BWd-.2,.06,BLn-.2),edge);under.position.y=-.3;sc.add(under);
    for(let i=0;i<14;i++){const c=pitAt(i),st=i===6||i===13,bg=new T.SphereGeometry(1,36,14,0,Math.PI*2,Math.PI/2,Math.PI/2),bm=new T.Mesh(bg,inner);bm.scale.set(st?SRX:PR,.27,st?SRZ:PR);bm.position.set(c[0],0,c[1]);bm.receiveShadow=true;sc.add(bm);}
    /* stones */
    X.sg=new T.SphereGeometry(.165,18,12);X.sm=COLS.map(c=>S3D.std(c,{roughness:.07,metalness:.05,envMapIntensity:1.7,emissive:c,emissiveIntensity:.12}));X.grp=new T.Group();sc.add(X.grp);
    X.rings=[];for(let i=0;i<6;i++){const c=pitAt(i),rg=new T.Mesh(new T.RingGeometry(PR+.03,PR+.1,44),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.position.set(c[0],.012,c[1]);rg.visible=false;sc.add(rg);X.rings.push(rg);}
    X.mark=new T.Mesh(new T.RingGeometry(PR+.03,PR+.12,44),new T.MeshBasicMaterial({color:0x6fc6ff,transparent:true,opacity:.95,depthWrite:false,side:T.DoubleSide}));X.mark.rotation.x=-Math.PI/2;X.mark.visible=false;sc.add(X.mark);
    X.sparks=S3D.spray(120,{size:.12,life:.6,gravity:4,color:0xfff1c0,opacity:1});sc.add(X.sparks);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(30,w/h,.2,200);}
  /* lay the stones out for this position */
  while(X.grp.children.length)X.grp.remove(X.grp.children[0]);X.pits=[];let n=0;const R=S3D.rng(S.seed%977+5);for(let i=0;i<14;i++){X.pits.push([]);for(let k=0;k<S.g.p[i];k++){const m=new THREE.Mesh(X.sg,X.sm[Math.floor(R()*6)]);m.scale.set(1,.62,1);m.rotation.y=R()*6;m.castShadow=true;X.grp.add(m);X.pits[i].push(m);n++;}}seatAll();X.mark.visible=false;
  X.st.size(w,h);camFit();X.st.dirty=true;}
function camFit(){const c=X.st.cam,v=new THREE.Vector3(),look=new THREE.Vector3(0,0,.15),dir=new THREE.Vector3(0,.84,.54).normalize(),ex=BWd/2+.5,ez=BLn/2+.2,pts=[[-ex,0,-ez],[ex,0,-ez],[-ex,0,ez],[ex,0,ez]];let lo=4,hi=90;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.copy(look).addScaledVector(dir,d);c.lookAt(look);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.98||Math.abs(v.y)>.97)ok=false;}if(ok)hi=d;else lo=d;}
  c.position.copy(look).addScaledVector(dir,hi);c.lookAt(look);c.updateMatrixWorld();const t=v.set(0,0,-ez).project(c).y,b=v.set(0,0,ez).project(c).y,off=(t+b)/2;if(c.setViewOffset){const H=X.st.h||1,W=X.st.w||1;c.setViewOffset(W,H,0,Math.round(-off*H/2),W,H);}c.updateProjectionMatrix();
  const cv=$('cv');X.scr=[];for(let i=0;i<14;i++){const p=pitAt(i),st=i===6||i===13,q=new THREE.Vector3(st?0:p[0]+(i<6?1:-1)*(PR+.33),.05,st?p[1]+(i===6?-1:1)*(SRZ+.02):p[1]);X.scr.push(S3D.toScreen(q,c,cv));}X.st.dirty=true;}
function hop(m,to,k,delay,T,H,cb){fly.push({m,a:null,b:slot(to,k),t:-delay,T:T||.26,H:H==null?.75:H,cb});}
/* play out what the rules say happened */
function animate(ev,done){ph='anim';const src=X.pits[ev.from].splice(0),cnt=X.pits.map(a=>a.length);shown[ev.from]=0;nums();let d=0;
  ev.seq.forEach((to,j)=>{const m=src.pop();if(!m)return;const k=cnt[to]++;X.pits[to].push(m);hop(m,to,k,d,.24,.7,()=>{shown[to]++;nums();$('gMe').textContent=shown[6];$('gRiv').textContent=shown[13];SND.tone({f:to===6||to===13?880:520+((to*37)%160),d:.05,g:.12,type:'triangle'});SND.noise({f:3000,q:2,d:.02,g:.05});});d+=.13;});
  d+=.2;const st=SW.store(ev.who);
  if(ev.cap){[ev.cap.pit,ev.cap.opp].forEach(pi=>{X.pits[pi].splice(0).forEach(m=>{const k=cnt[st]++;X.pits[st].push(m);const from=pi;fly.push({m,b:slot(st,k),t:-d,T:.42,H:1.3,pre:()=>{shown[from]--;nums();},cb:()=>{shown[st]++;nums();$('gMe').textContent=shown[6];$('gRiv').textContent=shown[13];SND.tone({f:940,d:.05,g:.1,type:'triangle'});}});d+=.07;});});d+=.3;}
  if(ev.sweep){d+=.25;ev.sweep.forEach(([pi,to])=>{X.pits[pi].splice(0).forEach(m=>{const k=cnt[to]++;X.pits[to].push(m);const from=pi;fly.push({m,b:slot(to,k),t:-d,T:.4,H:1.1,pre:()=>{shown[from]--;nums();},cb:()=>{shown[to]++;nums();$('gMe').textContent=shown[6];$('gRiv').textContent=shown[13];SND.tone({f:700,d:.04,g:.08,type:'triangle'});}});d+=.05;});});}
  after=()=>{shown=S.g.p.slice();hud();done();};}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.sparks.step(dt);
  if(fly.length){for(const f of fly){f.t+=dt;if(f.t<0)continue;if(!f.a){f.a=f.m.position.clone();if(f.pre)f.pre();}const u=Math.min(1,f.t/f.T),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;f.m.position.lerpVectors(f.a,f.b,e);f.m.position.y+=4*f.H*u*(1-u);f.m.rotation.x+=dt*7;if(u>=1){f.m.position.copy(f.b);f.done=true;if(f.cb)f.cb();}}
    fly=fly.filter(f=>!f.done);if(!fly.length&&after){const a=after;after=null;a();}}
  const mine=ph==='mine';X.rings.forEach((rg,i)=>{rg.visible=mine&&S.g.p[i]>0;if(rg.visible){rg.material.opacity=i===hint?1:.45+.3*Math.sin(now/260+i);rg.material.color.setHex(i===hint?0x52e07a:0xffd23f);}});if(X.mark.visible)X.mark.material.opacity=.6+.35*Math.sin(now/120);
  X.st.dirty=true;}
/* ---------- turns ---------- */
function myMove(i){if(!S||ph!=='mine'||S.g.p[i]<=0)return;const my=tok;hint=-1;X.mark.visible=false;const ev=SW.play(S.g,0,i);if(ev.cap)S.cap+=ev.cap.n;if(ev.extra)S.extra++;
  animate(ev,()=>{if(tok!==my)return;if(ev.cap){big('Capture! +'+ev.cap.n);SND.chime();const c=pitAt(6);X.sparks.emit(new THREE.Vector3(c[0],.3,c[1]),new THREE.Vector3(0,2,0),3,30);}
    save();if(S.g.over){end(ev);return;}if(ev.extra){ph='mine';hud();say('Last stone in your store: go again.','good');SND.tone({f:660,d:.1,g:.1});}else{say(ev.cap?'You captured '+ev.cap.n+' stones.':'');rivalTurn(my);}});}
function rivalTurn(my){ph='think';hud();if(!$('msg').textContent||/^Your|Tap|go again/.test($('msg').textContent))say(S.D.rival.name+' is thinking…');setTimeout(()=>{if(tok!==my||!S||S.st!=='play')return;const i=SW.rivalPick(S.D,S.g);if(i<0){return;}const c=pitAt(i);X.mark.position.set(c[0],.014,c[1]);X.mark.visible=true;SND.tone({f:380,d:.08,g:.08});
    setTimeout(()=>{if(tok!==my||!S)return;const n=S.g.p[i],ev=SW.play(S.g,1,i);animate(ev,()=>{if(tok!==my)return;X.mark.visible=false;const nm=S.D.rival.name;save();if(ev.cap){big(nm+' captures '+ev.cap.n,'no');SND.thud(.3);}
      if(S.g.over){end(ev);return;}if(ev.extra){say(nm+' landed in their store and goes again.');rivalTurn(my);}else{ph='mine';hud();say(ev.cap?nm+' captured '+ev.cap.n+'. Your turn.':nm+' sowed '+n+'. Your turn.');}});},520);},650);}
function end(ev){const g=S.g,me=g.p[6],riv=g.p[13],res=me>riv?'w':me===riv?'t':'l';S.st='done';S.sv={st:'done',res,me,riv,p:g.p.slice(),turn:g.turn,n:g.n,cap:S.cap,extra:S.extra,hints:S.hints,secs:secs()};S.sv.pp=Math.max(0,400-(me-riv)*5);if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';hud();
  say('The board is cleared: '+me+' to '+riv+'.',res==='w'?'good':'');if(res==='w'){SND.crowd(.2,2);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},1100);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival;$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,me:sv.me,riv:sv.riv});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You beat '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' took it',big:sv.me+' – '+sv.riv,badge:'48 stones',
    stats:[[String(sv.cap||0),'Captured'],[String(sv.extra||0),'Extra turns'],[String(sv.hints||0),'Hints']],note:'An extra turn comes from landing your last stone in your own store. A capture comes from landing it in an empty pit on your side.',level:S.lv,putts:sv.pp==null?Math.max(0,400-(sv.me-sv.riv)*5):sv.pp,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice game'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Sow 🫘 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${sv.me}–${sv.riv} ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'lost to '+R.name}\n${sv.cap||0} captured · ${sv.extra||0} extra turns\nSow, capture, count. https://kiwisart.com/sow/`;}
function bind(cv){cv.addEventListener('pointerdown',e=>{if(!S||ph!=='mine')return;e.preventDefault();const p=S3D.pick(e,cv,X.st.cam,new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0));if(!p)return;let best=-1,bd=9;for(let i=0;i<6;i++){const c=pitAt(i),d=Math.hypot(p.x-c[0],p.z-c[1]);if(d<bd){bd=d;best=i;}}
    if(best<0||bd>1.05||p.x<0)return;if(S.g.p[best]<=0){say('That pit is empty.','warn');SND.tone({f:170,d:.1,g:.1,type:'square'});return;}myMove(best);});
  $('bHint').addEventListener('click',()=>{if(!S||ph!=='mine')return;if(S.hints>=3){say('No hints left: three per game.','warn');return;}hint=SW.pick(S.D,S.g,0,6,0);S.hints++;SND.tone({f:740,d:.1,g:.1});say('Hint: try the pit with the green ring.');nums();save();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key;if(k>='1'&&k<='6'){e.preventDefault();myMove(+k-1);}else if(k.toLowerCase()==='h')$('bHint').click();});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get shown(){return shown;},SW,myMove,pitAt,open:openLevel};
