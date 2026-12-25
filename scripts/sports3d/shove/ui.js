/* Shove: the page. A long maple shuffleboard table in a bar, seen from the shoving end. Drag on the table to set your mark
   (where the puck should stop on a standard table), then press Shove. The camera rides down the table with the puck. */
G={P0:'kshove1-',TABLE:'shove_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:SH.CFG[n].t,sub:SH.CFG[n].ends+' ends · '+['gentle table','a little lean','quick or sticky','a real lean'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won ':sv.res==='t'?'Tied ':'Lost ')+sv.me+'–'+sv.riv:sv&&sv.st==='play'?'In progress · '+(sv.me||0)+'–'+(sv.riv||0):'',
  fmtScore:p=>{const m=(400-p)/10;return (m>0?'+':'')+m;},open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,peek=false,camU=0,drag=false;
const aim={sx:1,tx:0,ty:SH.Z3-.15},PH=.036,COL=[0xd8342c,0x2f6fe0],sleep=ms=>new Promise(r=>setTimeout(r,ms));
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1400);}
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',e:S.e,kr:S.kr,km:S.km,shot:S.shot,me:S.me,riv:S.riv,ends:S.ends,p:S.w.p.filter(p=>p.on).map(p=>[+p.x.toFixed(4),+p.y.toFixed(4),p.who]),t:Math.round(S.t+(Date.now()-S.t0)/1000)});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=SH.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',e:0,kr:0,km:0,shot:0,me:0,riv:0,ends:[],w:SH.world(),t:0,t0:Date.now(),sv,act:null,mark:null};
  if(sv&&sv.st==='play'){S.e=sv.e||0;S.kr=sv.kr||0;S.km=sv.km||0;S.shot=sv.shot||0;S.me=sv.me||0;S.riv=sv.riv||0;S.ends=sv.ends||[];S.t=sv.t||0;(sv.p||[]).forEach(q=>S.w.p.push({x:q[0],y:q[1],vx:0,vy:0,who:q[2],on:true,sp:0}));}
  if(S.st==='done'){S.me=sv.me;S.riv=sv.riv;S.ends=sv.ends||[];S.e=D.ends;}
  ph='idle';peek=false;camU=0;aim.sx=1;aim.tx=0;aim.ty=SH.Z3-.15;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();firstHow(G.P0);
  if(S.st==='done'){ph='over';setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(S.e===0&&S.kr===0)say('You v '+D.rival.name+'. '+D.rival.name+' shoves first, you shove last.');
  next(tok);}
function hud(){const D=S.D;$('gEnd').textContent=Math.min(S.e+1,D.ends)+'/'+D.ends;$('gMe').textContent=S.me;$('gRiv').textContent=S.riv;$('gRivN').textContent=D.rival.name;$('gLeft').textContent=S.st==='done'?0:D.per-S.km;$('bRes').hidden=S.st==='play';
  const on=ph==='aim';['bSide','bAl','bAr','bPm','bPp','bGo'].forEach(id=>$(id).disabled=!on);$('bSide').innerHTML='<small>From</small>'+['Left','Center','Right'][aim.sx];$('bPeek').textContent=peek?'👁 Near end':'👁 Far end';$('bPeek').disabled=S.st!=='play'&&false;}
/* ---------- the scene ---------- */
const P=(x,y,h)=>new THREE.Vector3(x,h||0,-y);
function boardTex(){const L=SH.L;return S3D.tex(256,1664,(x,W,H)=>{const yp=y=>H*(1-y/L);
    /* maple planks running down the table */
    const pl=6;for(let i=0;i<pl;i++){const g=x.createLinearGradient(i*W/pl,0,(i+1)*W/pl,0),b=198+((i*37)%19)-9;g.addColorStop(0,'rgb('+(b+10)+','+(b-28)+','+(b-92)+')');g.addColorStop(.5,'rgb('+(b+22)+','+(b-16)+','+(b-78)+')');g.addColorStop(1,'rgb('+(b+8)+','+(b-30)+','+(b-94)+')');x.fillStyle=g;x.fillRect(i*W/pl,0,W/pl+1,H);}
    const R=S3D.rng(11);for(let i=0;i<520;i++){x.strokeStyle='rgba(120,70,20,'+(.03+R()*.07)+')';x.lineWidth=.6+R()*1.2;const px=R()*W,py=R()*H,len=40+R()*220;x.beginPath();x.moveTo(px,py);x.bezierCurveTo(px+R()*5-2.5,py+len*.3,px+R()*5-2.5,py+len*.7,px+R()*4-2,py+len);x.stroke();}
    for(let i=1;i<pl;i++){x.fillStyle='rgba(70,40,10,.28)';x.fillRect(i*W/pl-.6,0,1.2,H);}
    /* painted lines and numerals */
    const line=(y,w,c)=>{x.fillStyle=c;x.fillRect(0,yp(y)-w/2,W,w);};line(SH.FOUL,5,'#1d1d1d');line(SH.Z2,4,'#8a1f18');line(SH.Z3,4,'#8a1f18');
    x.textAlign='center';x.textBaseline='middle';const num=(t,y0,y1,sz)=>{x.font='900 '+sz+'px Georgia,"Times New Roman",serif';x.fillStyle='rgba(120,22,16,.82)';x.fillText(t,W/2,(yp(y0)+yp(y1))/2+sz*.04);};
    num('3',SH.Z3,L,118);num('2',SH.Z2,SH.Z3,132);num('1',SH.FOUL+1.2,SH.Z2-.2,150);
    x.font='800 15px Arial,sans-serif';x.fillStyle='rgba(30,30,30,.7)';x.fillText('FOUL LINE',W/2,yp(SH.FOUL)+16);
    /* a dusting of table wax */
    for(let i=0;i<5200;i++){x.fillStyle='rgba(255,250,235,'+(.05+R()*.12)+')';x.fillRect(R()*W,R()*H,1,1);}
    const v=x.createLinearGradient(0,0,W,0);v.addColorStop(0,'rgba(0,0,0,.12)');v.addColorStop(.12,'rgba(0,0,0,0)');v.addColorStop(.88,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.12)');x.fillStyle=v;x.fillRect(0,0,W,H);});}
function mkPuck(who){const T=THREE,g=new T.Group(),steel=X.steel,cap=who?X.capB:X.capR;
  const body=new T.Mesh(X.gBody,steel);body.position.y=PH;body.castShadow=true;g.add(body);const rim=new T.Mesh(X.gRim,steel);rim.rotation.x=Math.PI/2;rim.position.y=PH*2-.004;g.add(rim);
  const c=new T.Mesh(X.gCap,cap);c.position.y=PH*2+.004;c.castShadow=true;g.add(c);const dot=new T.Mesh(X.gDot,X.capW);dot.position.y=PH*2+.0135;dot.rotation.x=-Math.PI/2;g.add(dot);X.grp.add(g);return g;}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.12,1.3),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.12,exposure:.95,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'||(X&&X.busy)}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);camFit();}});}
  if(X.key!=='room'){X.key='room';const T=THREE,sc=new T.Scene(),L=SH.L,W=SH.W;
    S3D.indoor(sc,X.st,{at:[0,0,-L/2],pos:[-3,7,2],box:L*.75,intensity:.62,key:1.35,amb:.42,hemi:.5,bg:0x1a120d,fogNear:40,fogFar:140});S3D.lens(cv.parentNode);
    /* bar room: plank floor, brick wall at the far end, a dado rail */
    const floor=new T.Mesh(new T.PlaneGeometry(40,50),S3D.std(0xffffff,{map:S3D.wood([8,10],5,20),roughness:.5,envMapIntensity:.6,color:0xb08a66}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.92,-L/2);floor.receiveShadow=true;sc.add(floor);
    const brick=S3D.tex(512,256,(x,Wd,Hh)=>{x.fillStyle='#3a2019';x.fillRect(0,0,Wd,Hh);const R=S3D.rng(3);for(let r=0;r<12;r++)for(let c=-1;c<9;c++){const bx=c*64+(r%2?32:0),by=r*22;x.fillStyle='rgb('+(118+R()*50|0)+','+(52+R()*26|0)+','+(40+R()*20|0)+')';x.fillRect(bx+2,by+2,60,18);}S3D.noise(x,Wd,Hh,3000,['rgba(0,0,0,.12)','rgba(255,220,190,.05)'],2,4,9);},[5,3]);
    const wall=new T.Mesh(new T.PlaneGeometry(40,16),S3D.std(0x8f7f78,{map:brick,roughness:.95}));wall.position.set(0,4,-L-5);sc.add(wall);
    const sign=new T.Mesh(new T.PlaneGeometry(4.2,1.1),new T.MeshBasicMaterial({map:S3D.tex(512,128,(x,Wd,Hh)=>{x.clearRect(0,0,Wd,Hh);x.font='italic 900 92px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff5a3c';x.shadowBlur=26;x.fillStyle='#ffd9c8';x.fillText('Shove',Wd/2,Hh/2+4);x.shadowBlur=10;x.fillText('Shove',Wd/2,Hh/2+4);}),transparent:true}));sign.position.set(0,3.5,-L-4.95);sc.add(sign);
    /* the table: walnut cradle, carpeted alley all round, maple playing board on top */
    const wal=S3D.std(0xffffff,{map:S3D.wood([1,6],9,16),roughness:.42,envMapIntensity:.8}),felt=S3D.std(0x1f4a3a,{roughness:1}),A=.2,wallT=.09,OW=W+2*A+2*wallT,OL=L+2*A+2*wallT,cz=-L/2;
    const bx=(wd,ht,dp,x,y,z,m)=>{const b=new T.Mesh(new T.BoxGeometry(wd,ht,dp),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;sc.add(b);return b;};
    bx(OW,.26,OL,0,-.28,cz,wal);bx(W+2*A,.02,L+2*A,0,-.14,cz,felt);
    bx(wallT,.26,OL,-(W/2+A+wallT/2),-.07,cz,wal);bx(wallT,.26,OL,W/2+A+wallT/2,-.07,cz,wal);bx(OW,.26,wallT,0,-.07,-(L+A+wallT/2),wal);bx(OW,.26,wallT,0,-.07,A+wallT/2,wal);
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([sx,sz])=>bx(.16,.56,.16,sx*(OW/2-.14),-.64,cz+sz*(OL/2-.3),wal));
    const board=new T.Mesh(new T.BoxGeometry(W,.12,L),[wal,wal,S3D.std(0xffffff,{map:boardTex(),roughness:.16,metalness:.05,envMapIntensity:1.15}),wal,wal,wal]);board.position.set(0,-.06,cz);board.receiveShadow=true;board.castShadow=true;sc.add(board);
    /* three pendant lamps over the table */
    for(let i=0;i<4;i++){const z=-(.6+i*(L-1.2)/3),lx=(i%2?1:-1)*2.15,shade=new T.Mesh(new T.ConeGeometry(.34,.26,24,1,true),S3D.std(0x1c3b2f,{roughness:.35,metalness:.4,side:T.DoubleSide}));shade.position.set(lx,2.25,z);sc.add(shade);const bulb=new T.Mesh(new T.SphereGeometry(.075,16,12),new T.MeshBasicMaterial({color:0xfff0c8}));bulb.position.set(lx,2.17,z);sc.add(bulb);const cord=new T.Mesh(new T.CylinderGeometry(.008,.008,6,6),S3D.std(0x111111,{}));cord.position.set(lx,5.38,z);sc.add(cord);const pl=new T.PointLight(0xffe2b0,.5,8,1.6);pl.position.set(lx*.6,2.1,z);sc.add(pl);}
    /* pucks */
    X.steel=S3D.std(0xdfe3e8,{metalness:1,roughness:.18,envMapIntensity:1.4});X.capR=S3D.std(COL[0],{roughness:.32,envMapIntensity:.7});X.capB=S3D.std(COL[1],{roughness:.32,envMapIntensity:.7});X.capW=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85});
    X.gBody=new T.CylinderGeometry(SH.R,SH.R*.96,PH*2,40);X.gRim=new T.TorusGeometry(SH.R-.012,.012,10,40);X.gCap=new T.CylinderGeometry(SH.R*.74,SH.R*.76,.018,36);X.gDot=new T.CircleGeometry(SH.R*.2,20);
    X.grp=new T.Group();sc.add(X.grp);
    /* aiming aids */
    X.hand=mkPuck(0);X.grp.remove(X.hand);sc.add(X.hand);
    X.dash=S3D.tex(8,64,(x,Wd,Hh)=>{x.clearRect(0,0,Wd,Hh);x.fillStyle='#fff';x.fillRect(0,0,Wd,Hh*.58);});X.dash.wrapT=T.RepeatWrapping;X.line=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:X.dash,transparent:true,opacity:.95,depthWrite:false,side:T.DoubleSide}));X.line.rotation.order='YXZ';sc.add(X.line);
    X.ring=new T.Mesh(new T.RingGeometry(SH.R*.86,SH.R*1.22,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false}));X.ring.rotation.x=-Math.PI/2;sc.add(X.ring);
    X.mark=new T.Mesh(new T.RingGeometry(SH.R*.5,SH.R*.62,32),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));X.mark.rotation.x=-Math.PI/2;X.mark.visible=false;sc.add(X.mark);
    X.halo=[];for(let i=0;i<8;i++){const hm=new T.Mesh(new T.RingGeometry(SH.R*1.1,SH.R*1.42,40),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));hm.rotation.x=-Math.PI/2;hm.visible=false;sc.add(hm);X.halo.push(hm);}
    X.sparks=S3D.spray(160,{size:.07,life:.5,gravity:5,color:0xfff1c0,opacity:1});sc.add(X.sparks);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(34,w/h,.1,200);}
  while(X.grp.children.length)X.grp.remove(X.grp.children[0]);S.w.p.forEach(p=>{p.m=mkPuck(p.who);p.m.position.copy(P(p.x,p.y));});X.mark.visible=false;X.halo.forEach(hm=>hm.visible=false);
  X.st.size(w,h);camFit();X.st.dirty=true;}
/* the near view shows the whole table; the far view looks down on the scoring end */
function camFit(){const c=X.st.cam,L=SH.L,W=SH.W,v=new THREE.Vector3(),look=new THREE.Vector3(0,0,-L*.5),dir=new THREE.Vector3(0,.4,.92).normalize(),pts=[[-W/2-.32,0,.15],[W/2+.32,0,.15],[-W/2-.32,.2,-L-.35],[W/2+.32,.2,-L-.35]];let lo=3,hi=60;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.copy(look).addScaledVector(dir,d);c.lookAt(look);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.97||Math.abs(v.y)>.97)ok=false;}if(ok)hi=d;else lo=d;}
  X.nearP=look.clone().addScaledVector(dir,hi);X.nearL=look.clone();
  /* far view: fit the scoring end */
  const fl=new THREE.Vector3(0,0,-(L-1.7)),fd=new THREE.Vector3(0,.82,.57).normalize(),fp=[[-W/2-.3,0,-(SH.FOUL-.2)],[W/2+.3,0,-(SH.FOUL-.2)],[-W/2-.3,0,-L-.4],[W/2+.3,0,-L-.4]];lo=1.5;hi=30;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.copy(fl).addScaledVector(fd,d);c.lookAt(fl);c.updateMatrixWorld();let ok=true;for(const q of fp){v.set(q[0],q[1],q[2]).project(c);if(Math.abs(v.x)>.95||Math.abs(v.y)>.95)ok=false;}if(ok)hi=d;else lo=d;}
  X.farP=fl.clone().addScaledVector(fd,hi);X.farL=fl.clone();camApply();}
function camApply(){const c=X.st.cam,u=camU*camU*(3-2*camU);c.position.lerpVectors(X.nearP,X.farP,u);const l=X.nearL.clone().lerp(X.farL,u);c.lookAt(l);X.st.dirty=true;}
function aimDraw(){const sx=SH.STARTS[aim.sx],dx=aim.tx-sx,dy=aim.ty-SH.START_Y,len=Math.hypot(dx,dy);X.line.scale.set(.045,len,1);X.line.position.set(sx+dx/2,.012,-(SH.START_Y+dy/2));X.line.rotation.set(-Math.PI/2,0,0);X.line.rotation.y=-Math.atan2(dx,dy);X.dash.repeat.set(1,len/.3);X.ring.position.copy(P(aim.tx,Math.min(aim.ty,SH.L+1.2),.014));X.hand.position.copy(P(sx,SH.START_Y));X.st.dirty=true;}
/* a small top-down map of the scoring end, so the far zones can be read while aiming from the near end */
function mapDraw(){const cv=$('shMap');if(!cv||!S)return;const x=cv.getContext('2d'),Wd=cv.width,Hh=cv.height,y0=SH.FOUL-.35,y1=SH.L+.25,sc=Hh/(y1-y0),px=v=>Wd/2+v*sc,py=v=>Hh-(v-y0)*sc,r=SH.R*sc;
  x.clearRect(0,0,Wd,Hh);x.fillStyle='#17382c';x.fillRect(0,0,Wd,Hh);x.fillStyle='#e2bd83';x.fillRect(px(-SH.W/2),py(SH.L),SH.W*sc,(SH.L-y0)*sc);
  x.strokeStyle='#8a1f18';x.lineWidth=1.5;[SH.Z2,SH.Z3].forEach(v=>{x.beginPath();x.moveTo(px(-SH.W/2),py(v));x.lineTo(px(SH.W/2),py(v));x.stroke();});x.strokeStyle='#1d1d1d';x.beginPath();x.moveTo(px(-SH.W/2),py(SH.FOUL));x.lineTo(px(SH.W/2),py(SH.FOUL));x.stroke();
  x.fillStyle='rgba(138,31,24,.5)';x.font='900 '+Math.round(sc*.5)+'px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('3',Wd/2,py((SH.Z3+SH.L)/2));x.fillText('2',Wd/2,py((SH.Z2+SH.Z3)/2));x.fillText('1',Wd/2,py((SH.FOUL+SH.Z2)/2));
  if(S.mark&&ph!=='aim'&&X.mark.visible){x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=1.5;x.beginPath();x.arc(px(S.mark.tx),py(S.mark.ty),r*.55,0,7);x.stroke();}
  for(const p of S.w.p){if(!p.on||p.y<y0-.2)continue;x.beginPath();x.arc(px(p.x),py(p.y),r,0,7);x.fillStyle='#d9dde2';x.fill();x.beginPath();x.arc(px(p.x),py(p.y),r*.72,0,7);x.fillStyle=p.who?'#2f6fe0':'#d8342c';x.fill();}
  if(ph==='aim'){const sx=SH.STARTS[aim.sx];x.setLineDash([4,3]);x.strokeStyle='#fff';x.lineWidth=1.6;x.beginPath();x.moveTo(px(sx+(aim.tx-sx)*(y0-SH.START_Y)/(aim.ty-SH.START_Y)),py(y0));x.lineTo(px(aim.tx),py(aim.ty));x.stroke();x.setLineDash([]);x.lineWidth=2.2;x.beginPath();x.arc(px(aim.tx),py(aim.ty),r,0,7);x.stroke();}}
function fx(ev){for(const e of ev){if(e.k==='hit'){S.hit=true;const g=Math.min(.3,.05+e.v*.07);SND.tone({f:1700+Math.random()*300,f2:900,d:.05,g,type:'triangle'});SND.noise({f:3200,q:1.2,d:.03,g:g*.7});if(e.v>.5)X.sparks.emit(P(e.x,e.y,PH*2),new THREE.Vector3(0,1.2,0),1.6,Math.min(10,3+e.v*3|0));}
    else if(e.k==='off'){SND.thud(.35);e.p.ft=0;}}}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.busy=X.sparks.step(dt);const w=S.w,D=S.D;
  if(ph==='fly'){const n=Math.max(1,Math.min(16,Math.round(dt/SH.DT)));let moving=true;for(let i=0;i<n&&moving;i++){const ev=[];moving=SH.step(D,w,ev);if(ev.length)fx(ev);}if(!moving)rest();}
  for(const p of w.p){const m=p.m;if(!m)continue;if(p.on){m.position.set(p.x,0,-p.y);m.rotation.y+=Math.hypot(p.vx,p.vy)*dt*.6;}
    else if(p.off==='short'){p.ft=(p.ft||0)+dt;const s=Math.max(0,1-p.ft*1.6);m.scale.setScalar(Math.max(.001,s));m.position.y=p.ft*.5;if(s<=0)m.visible=false;}
    else{p.ft=(p.ft||0)+dt;/* tips into the alley and lies there */const out=Math.min(1,p.ft*3),dx=p.off==='side'?Math.sign(p.x)*.13*out:0,dz=p.off==='end'?-.13*out:0;m.position.set(p.x+dx+(p.vx||0)*0,-.118*out,-(p.y)+dz);m.rotation.z=p.off==='side'?-Math.sign(p.x)*Math.sin(out*Math.PI)*.5:0;m.rotation.x=p.off==='end'?-Math.sin(out*Math.PI)*.5:0;}}
  /* camera: follow the moving puck down the table, or look where asked */
  let goal=peek?1:0;if(ph==='fly'&&S.act){goal=Math.max(0,Math.min(1,((S.act.on?S.act.y:SH.L)-1.6)/(SH.FOUL-.4)));}else if(ph==='rest'||ph==='think'||ph==='show')goal=1;
  if(Math.abs(goal-camU)>.002){camU+=(goal-camU)*Math.min(1,dt*(ph==='fly'?2.2:3.2));camApply();}
  const on=ph==='aim';X.line.visible=X.ring.visible=X.hand.visible=on;if(on){X.ring.material.opacity=.7+.3*Math.sin(now/200);}
  X.halo.forEach((hm,i)=>{if(hm.visible)hm.material.opacity=.55+.4*Math.sin(now/160+i);});const mp=$('shMap');if(mp){mp.style.opacity=camU>.6?0:1;if(camU<=.6)mapDraw();}X.st.dirty=true;}
/* ---------- the flow of an end ---------- */
function next(my){if(tok!==my||!S||S.st!=='play')return;const D=S.D;hud();if(S.km>=D.per&&S.kr>=D.per){endEnd(my);return;}if(S.kr<=S.km)rivalTurn(my);else myTurn();}
function rivalTurn(my){ph='think';hud();say(S.D.rival.name+' is lining up…');setTimeout(()=>{if(tok!==my||!S)return;const D=S.D,pk=SH.rivalPick(D,S.w,S.shot++),p=SH.shoot(S.w,1,pk.sx,pk.tx,pk.ty);S.kr++;p.m=mkPuck(1);p.m.position.copy(P(p.x,p.y));S.act=p;S.last=1;S.hit=false;X.mark.visible=false;slideSnd(p);ph='fly';hud();},850);}
function myTurn(){ph='aim';if(!drag){aim.tx=Math.max(-.45,Math.min(.45,aim.tx));}aimDraw();hud();say(S.km===0&&S.e===0?'Your shove. Drag on the table to set your mark, then press Shove.':'Your shove: '+(S.D.per-S.km)+' left this end.');}
function slideSnd(p){const v=Math.hypot(p.vx,p.vy),d=Math.min(4.5,v/(SH.A0*S.D.f));SND.noise({f:520,q:.5,d,g:.1});SND.noise({f:2400,q:.8,d:d*.8,g:.035});}
function shove(){if(!S||ph!=='aim')return;const p=SH.shoot(S.w,0,SH.STARTS[aim.sx],aim.tx,aim.ty);S.km++;p.m=mkPuck(0);p.m.position.copy(P(p.x,p.y));S.act=p;S.last=0;S.hit=false;S.mark={tx:aim.tx,ty:aim.ty};X.mark.position.copy(P(aim.tx,Math.min(aim.ty,SH.L),.013));X.mark.visible=aim.ty<=SH.L;peek=false;slideSnd(p);ph='fly';hud();say('Away it goes…');}
function rest(){const my=tok,out=SH.settle(S.w),p=S.act,D=S.D;ph='rest';out.forEach(q=>{q.ft=0;});
  if(S.last===0){let t;if(!p.on)t=p.off==='short'?'Short of the foul line: that puck comes off.':p.off==='end'?'Too hard: off the end.':'Off the side.';else if(S.hit)t='It clipped a puck on the way.';else{const dy=p.y-S.mark.ty,dx=p.x-S.mark.tx;t=D.C.see?'It stopped '+Math.abs(dy).toFixed(1)+' m '+(dy>0?'long':'short')+(Math.abs(dx)>.04?' and drifted '+(dx>0?'right':'left'):'')+' of your mark.':(p.y>=SH.HANG?'A hanger!':'In the '+SH.zone(p)+'.');}
    say(t,p.on&&p.y>=SH.Z3?'good':'');if(p.on&&p.y>=SH.HANG){big('Hanger! 4','',1200);SND.chime();}}
  else say(p.on?S.D.rival.name+' is in the '+(p.y>=SH.HANG?'4':SH.zone(p))+'.':S.D.rival.name+(p.off==='short'?' came up short.':' slid off.'));
  save();setTimeout(()=>next(my),S.last===0?1500:1250);}
async function endEnd(my){ph='show';const D=S.D,sc=SH.score(S.w);X.mark.visible=false;sc.list.forEach((p,i)=>{const hm=X.halo[i];if(hm){hm.position.copy(P(p.x,p.y,.015));hm.material.color.setHex(sc.who===0?0xffd23f:0x8fd0ff);hm.visible=true;}});
  if(sc.who===0){S.me+=sc.pts;big('You +'+sc.pts,'',1900);SND.chime();if(sc.pts>=5&&!calm())confetti(40);}else if(sc.who===1){S.riv+=sc.pts;big(D.rival.name+' +'+sc.pts,'no',1900);SND.thud(.3);}else big('No score','blue',1600);
  S.ends.push([sc.who===0?sc.pts:0,sc.who===1?sc.pts:0]);say('End '+(S.e+1)+': '+(sc.who<0?'nobody scores.':(sc.who===0?'you score ':D.rival.name+' scores ')+sc.pts+(sc.list.length>1?' with '+sc.list.length+' pucks.':'.')),sc.who===0?'good':'');
  S.e++;S.kr=S.km=0;hud();await sleep(2600);if(tok!==my||!S)return;X.halo.forEach(hm=>hm.visible=false);
  if(S.e>=D.ends){S.w=SH.world();end();return;}
  while(X.grp.children.length)X.grp.remove(X.grp.children[0]);S.w=SH.world();save();say('End '+(S.e+1)+' of '+D.ends+'. '+D.rival.name+' shoves first.');next(my);}
function end(){const D=S.D,res=S.me>S.riv?'w':S.me===S.riv?'t':'l';S.st='done';S.sv={st:'done',res,me:S.me,riv:S.riv,ends:S.ends,p:Math.max(0,400-(S.me-S.riv)*10),secs:Math.round(S.t+(Date.now()-S.t0)/1000)};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';hud();
  if(res==='w'){SND.crowd(.2,2);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},900);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival;$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,me:sv.me,riv:sv.riv});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You beat '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' took it',big:sv.me+' – '+sv.riv,badge:(sv.ends||[]).map(e=>e[0]?'+'+e[0]:e[1]?'−'+e[1]:'0').join(' · '),
    stats:[[String((sv.ends||[]).filter(e=>e[0]).length),'Ends won'],[String(Math.max(0,...(sv.ends||[[0]]).map(e=>e[0]))),'Best end'],[D.f<1?'Fast':'Slow','Table']],
    note:'Today’s table ran '+(D.f<1?'fast: pucks slid farther':'slow: pucks stopped shorter')+' than the dashed line, and leaned '+(D.lean>0?'right':'left')+'.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice match'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Shove 🥌 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${(sv.ends||[]).map(e=>e[0]?'🟥'.repeat(Math.min(6,e[0])):e[1]?'🟦'.repeat(Math.min(6,e[1])):'⬜').join(' ')}\n${sv.me}–${sv.riv} ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'lost to '+R.name}\nRead the table. https://kiwisart.com/shove/`;}
function clampAim(){aim.tx=Math.max(-SH.W/2+.05,Math.min(SH.W/2-.05,aim.tx));aim.ty=Math.max(SH.FOUL-.5,Math.min(SH.L+1.1,aim.ty));}
function bind(cv){const at=e=>S3D.pick(e,cv,X.st.cam,new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0));
  const set=e=>{const p=at(e);if(!p)return;aim.tx=p.x;aim.ty=-p.z;clampAim();aimDraw();};
  cv.addEventListener('pointerdown',e=>{if(!S||ph!=='aim')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}drag=true;set(e);});
  cv.addEventListener('pointermove',e=>{if(drag&&S&&ph==='aim')set(e);});const up=()=>{drag=false;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const nud=(dx,dy)=>{if(!S||ph!=='aim')return;aim.tx+=dx;aim.ty+=dy;clampAim();aimDraw();SND.tone({f:500,d:.03,g:.05});};
  $('bAl').addEventListener('click',()=>nud(-.03,0));$('bAr').addEventListener('click',()=>nud(.03,0));$('bPm').addEventListener('click',()=>nud(0,-.08));$('bPp').addEventListener('click',()=>nud(0,.08));
  $('bSide').addEventListener('click',()=>{if(!S||ph!=='aim')return;aim.sx=(aim.sx+1)%3;aimDraw();hud();SND.tone({f:420,d:.04,g:.06});});
  $('bPeek').addEventListener('click',()=>{if(!S)return;peek=!peek;hud();X.st.dirty=true;});$('bGo').addEventListener('click',shove);
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase();if(k==='arrowleft'){e.preventDefault();nud(-.03,0);}else if(k==='arrowright'){e.preventDefault();nud(.03,0);}else if(k==='arrowup'){e.preventDefault();nud(0,.08);}else if(k==='arrowdown'){e.preventDefault();nud(0,-.08);}else if(k===' '||k==='enter'){e.preventDefault();shove();}else if(k==='s'){$('bSide').click();}else if(k==='v'){$('bPeek').click();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get camU(){return camU;},aim,SH,shove,open:openLevel};
