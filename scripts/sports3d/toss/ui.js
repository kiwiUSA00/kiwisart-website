/* Toss: the page. A cornhole board on a back lawn. Drag on the board to set your mark (where the bag should end up on a still day),
   pick Slide or Lob, then press Toss. The view cuts back to the throw and rides in with the bag. */
G={P0:'ktoss1-',TABLE:'toss_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:TO.CFG[n].t,sub:TO.CFG[n].frames+' frames · '+['light breeze','some breeze','gusty · quick board','windy · a sharp rival'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won ':sv.res==='t'?'Tied ':'Lost ')+sv.me+'–'+sv.riv:sv&&sv.st==='play'?'In progress · '+(sv.me||0)+'–'+(sv.riv||0):'',
  fmtScore:p=>{const m=(400-p)/10;return (m>0?'+':'')+m;},open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,camU=1,drag=false,fl=null;
const aim={tx:0,ty:TO.HY-.12,loft:0},TH=10.1*Math.PI/180,CT=Math.cos(TH),ST=Math.sin(TH),Y0=.09,DK=.018,COL=[0xc8372d,0x2c5fb8],sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* board coordinates to the world: x across, y up the board, h above its surface */
const BW=(x,y,h)=>new THREE.Vector3(x,Y0+(DK+(h||0))*CT+y*ST,(DK+(h||0))*ST-y*CT);
const GW=(x,y)=>new THREE.Vector3(x,.03,-y*CT);
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1400);}
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',e:S.e,kr:S.kr,km:S.km,shot:S.shot,me:S.me,riv:S.riv,ends:S.ends,holes:S.holes,b:S.w.b.filter(b=>!b.air).map(b=>[+b.x.toFixed(4),+b.y.toFixed(4),b.who,b.inn?1:b.on?0:2]),t:Math.round(S.t+(Date.now()-S.t0)/1000)});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=TO.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',e:0,kr:0,km:0,shot:0,me:0,riv:0,ends:[],holes:0,w:TO.world(),t:0,t0:Date.now(),sv,act:null};
  if(sv&&sv.st==='play'){S.e=sv.e||0;S.kr=sv.kr||0;S.km=sv.km||0;S.shot=sv.shot||0;S.me=sv.me||0;S.riv=sv.riv||0;S.ends=sv.ends||[];S.holes=sv.holes||0;S.t=sv.t||0;(sv.b||[]).forEach(q=>S.w.b.push({x:q[0],y:q[1],lx:q[0],ly:q[1],vx:0,vy:0,who:q[2],on:q[3]===0,inn:q[3]===1,off:q[3]===2?'ground':null,air:false,old:true,sp:0}));}
  if(S.st==='done'){S.me=sv.me;S.riv=sv.riv;S.ends=sv.ends||[];S.e=D.frames;}
  ph='idle';camU=1;fl=null;aim.tx=0;aim.ty=TO.HY-.12;aim.loft=0;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();firstHow(G.P0);
  if(S.st==='done'){ph='over';setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(S.e===0&&S.kr===0)say('You v '+D.rival.name+'. '+D.rival.name+' tosses first, you toss last.');
  next(tok);}
function hud(){const D=S.D;$('gEnd').textContent=Math.min(S.e+1,D.frames)+'/'+D.frames;$('gMe').textContent=S.me;$('gRiv').textContent=S.riv;$('gRivN').textContent=D.rival.name;$('gLeft').textContent=S.st==='done'?0:D.per-S.km;$('bRes').hidden=S.st==='play';
  const on=ph==='aim';['bLoft','bAl','bAr','bPm','bPp','bGo'].forEach(id=>$(id).disabled=!on);$('bLoft').innerHTML='<small>Style</small>'+(aim.loft?'⤴ Lob':'➜ Slide');}
/* ---------- the scene ---------- */
function boardTex(){return S3D.tex(512,1024,(x,W,H)=>{const yp=y=>H*(1-y/TO.L),xp=v=>W/2+v/TO.W*W;
    x.fillStyle='#f2ead8';x.fillRect(0,0,W,H);
    /* two painted wedges pointing up the board, a border, and a ring round the hole */
    x.fillStyle='#b3362c';x.beginPath();x.moveTo(0,H);x.lineTo(W*.5,yp(.62));x.lineTo(0,yp(.2));x.closePath();x.fill();x.beginPath();x.moveTo(0,yp(.34));x.lineTo(W*.5,yp(.76));x.lineTo(0,yp(.48));x.closePath();x.fill();
    x.fillStyle='#27508f';x.beginPath();x.moveTo(W,H);x.lineTo(W*.5,yp(.62));x.lineTo(W,yp(.2));x.closePath();x.fill();x.beginPath();x.moveTo(W,yp(.34));x.lineTo(W*.5,yp(.76));x.lineTo(W,yp(.48));x.closePath();x.fill();
    x.strokeStyle='#1d2a3a';x.lineWidth=14;x.strokeRect(7,7,W-14,H-14);
    x.strokeStyle='#5d9a3a';x.lineWidth=12;x.beginPath();x.arc(xp(0),yp(TO.HY),(TO.HR+.035)/TO.W*W,0,7);x.stroke();
    /* plywood grain showing through the paint, and scuffs from a summer of play */
    const R=S3D.rng(17);for(let i=0;i<260;i++){x.strokeStyle='rgba(90,60,20,'+(.02+R()*.05)+')';x.lineWidth=.8+R()*1.6;const px=R()*W,py=R()*H,len=60+R()*260;x.beginPath();x.moveTo(px,py);x.bezierCurveTo(px+R()*8-4,py+len*.3,px+R()*8-4,py+len*.7,px+R()*6-3,py+len);x.stroke();}
    for(let i=0;i<70;i++){x.strokeStyle='rgba(255,255,255,'+(.05+R()*.1)+')';x.lineWidth=2+R()*5;const px=R()*W,py=H*.1+R()*H*.6,len=20+R()*90;x.beginPath();x.moveTo(px,py);x.lineTo(px+R()*10-5,py-len);x.stroke();}
    S3D.noise(x,W,H,5000,['rgba(0,0,0,.05)','rgba(255,255,255,.06)'],1.5,5);});}
function bagTex(col){return S3D.tex(128,128,(x,W,H)=>{x.fillStyle=col;x.fillRect(0,0,W,H);for(let i=0;i<W;i+=3){x.fillStyle='rgba(255,255,255,'+(i%6?.05:.1)+')';x.fillRect(i,0,1,H);x.fillStyle='rgba(0,0,0,'+(i%6?.06:.1)+')';x.fillRect(0,i,W,1);}
    x.setLineDash([5,4]);x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=2;x.strokeRect(9,9,W-18,H-18);});}
function bagGeo(){const T=THREE,s=.158,g=new T.BoxGeometry(s,.044,s,12,4,12),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i)/(s/2),y=p.getY(i),z=p.getZ(i)/(s/2);const e=Math.max(Math.abs(x),Math.abs(z)),r=Math.hypot(x,z);
      /* a filled pillow: fat in the middle, pinched at the seam, corners pulled in */
      const k=1-.82*Math.pow(e,2.4);y*=Math.max(.12,k)*1.25;if(r>1.12){const q=1.12/r+ (1-1.12/r)*.55;x*=q;z*=q;}p.setXYZ(i,x*s/2,y,z*s/2);}g.computeVertexNormals();return g;}
function mkBag(who){const m=new THREE.Mesh(X.gBag,who?X.mB:X.mR);m.castShadow=true;m.receiveShadow=true;m.userData.yaw=Math.random()*6.28;X.grp.add(m);return m;}
function seatBag(b){const m=b.m;if(b.on){m.visible=true;m.position.copy(BW(b.x,b.y,.022));m.rotation.set(TH,0,0);m.rotateY(m.userData.yaw);}else if(b.inn){m.visible=false;}else if(b.off){m.visible=true;const g=b.gp||(b.gp=groundSpot(b));m.position.copy(g);m.rotation.set(0,m.userData.yaw,0);}}
/* where a dead bag ends up lying on the grass */
function groundSpot(b){let x=b.x,y=b.y;if(b.off==='side')x=Math.sign(x)*(TO.W/2+.14);else if(b.off==='back')y=TO.L+.2;else if(b.off==='front')y=-.16;return GW(x,y);}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.02,1.2),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.06,exposure:.95,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'||(X&&X.busy)}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);camFit();}});}
  if(X.key!=='lawn'){X.key='lawn';const T=THREE,sc=new T.Scene(),L=TO.L,W=TO.W;
    S3D.atmos(sc,X.st,{az:-52,el:36,at:[0,0,-.6],box:5,ground:0x4c8a3b,seed:4,fogNear:60,fogFar:420});S3D.lens(cv.parentNode);
    const gr=new T.Mesh(new T.PlaneGeometry(260,260),S3D.std(0xffffff,{map:S3D.grass('#56a049','#4d9441',14,[46,46],3),roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);
    /* a board fence along the back of the yard, trees over it, festoon lights, a cooler */
    const planks=S3D.tex(512,128,(x,Wd,Hh)=>{for(let i=0;i<16;i++){const b=150+((i*53)%40);x.fillStyle='rgb('+b+','+(b-34)+','+(b-74)+')';x.fillRect(i*32,0,31,Hh);x.fillStyle='rgba(40,20,5,.5)';x.fillRect(i*32+31,0,1,Hh);}S3D.noise(x,Wd,Hh,2600,['rgba(60,30,10,.12)','rgba(255,240,210,.07)'],2,9,7);},[5,1]);
    const fence=new T.Mesh(new T.PlaneGeometry(60,1.9),S3D.std(0xffffff,{map:planks,roughness:.9}));fence.position.set(0,.95,-5.4);fence.receiveShadow=true;sc.add(fence);const rail=S3D.box(60,.09,.06,S3D.std(0x8a5a36,{roughness:.9}),0,1.9,-5.38);sc.add(rail);
    const R=S3D.rng(8);for(let i=0;i<26;i++){const t=S3D.tree(5+R()*5,[0x2a5d34,0x356b3a,0x3d7a3f][i%3],i+3);t.position.set(-34+i*2.7+R()*1.4,0,-8.5-R()*9);sc.add(t);}
    const pole=S3D.std(0x3a2a1c,{roughness:.8});[-4.6,4.6].forEach(px=>sc.add(S3D.cyl(.045,.055,3.3,pole,px,1.65,-4.9,8)));
    const bulbM=new T.MeshBasicMaterial({color:0xfff0c0}),wire=[];for(let i=0;i<=22;i++){const u=i/22,px=-4.6+u*9.2,py=3.25-Math.sin(u*Math.PI)*.62;wire.push(new T.Vector3(px,py,-4.9));if(i%2===1){const bl=new T.Mesh(new T.SphereGeometry(.05,10,8),bulbM);bl.position.set(px,py-.07,-4.9);sc.add(bl);}}sc.add(S3D.line(wire,0x1c1c1c,{}));
    const cool=new T.Group();cool.add(S3D.box(.62,.36,.4,S3D.std(0xc23a2b,{roughness:.45}),0,.18,0));cool.add(S3D.box(.66,.08,.44,S3D.std(0xf3f1ea,{roughness:.5}),0,.4,0));cool.position.set(1.7,0,-4.3);cool.rotation.y=-.4;sc.add(cool);
    /* the board: a painted plywood deck with a real hole, on a timber frame */
    const B=new T.Group();B.position.set(0,Y0,0);B.rotation.x=TH;
    const shp=new T.Shape();shp.moveTo(-W/2,0);shp.lineTo(W/2,0);shp.lineTo(W/2,L);shp.lineTo(-W/2,L);shp.closePath();const hole=new T.Path();hole.absarc(TO.HX,TO.HY,TO.HR,0,Math.PI*2,true);shp.holes.push(hole);
    const tx=boardTex();tx.repeat.set(1/W,1/L);tx.offset.set(.5,0);
    const deck=new T.Mesh(new T.ExtrudeGeometry(shp,{depth:DK,bevelEnabled:false,curveSegments:40}),[S3D.std(0xffffff,{map:tx,roughness:.34,envMapIntensity:.7}),S3D.std(0xcaa873,{roughness:.8})]);deck.rotation.x=-Math.PI/2;deck.castShadow=deck.receiveShadow=true;B.add(deck);
    const tim=S3D.std(0xffffff,{map:S3D.wood([2,1],6,22),roughness:.7,color:0xd9b98a}),rl=(wd,ht,dp,px,py,pz)=>{const b=new T.Mesh(new T.BoxGeometry(wd,ht,dp),tim);b.position.set(px,py,pz);b.castShadow=b.receiveShadow=true;B.add(b);};
    rl(.036,.075,L,-W/2+.018,-.0375,-L/2);rl(.036,.075,L,W/2-.018,-.0375,-L/2);rl(W,.075,.036,0,-.0375,-.018);rl(W,.075,.036,0,-.0375,-L+.018);
    [-1,1].forEach(s=>{const lg=new T.Mesh(new T.BoxGeometry(.036,.32,.075),tim);lg.position.set(s*(W/2-.06),-.19,-L+.09);lg.rotation.x=-TH;lg.castShadow=true;B.add(lg);});
    const well=new T.Mesh(new T.CylinderGeometry(TO.HR,TO.HR,.07,36,1,true),S3D.std(0x8a6a40,{roughness:.9,side:T.BackSide}));well.position.set(TO.HX,-.035+DK*.2,-TO.HY);B.add(well);
    const dark=new T.Mesh(new T.CircleGeometry(TO.HR*1.6,30),new T.MeshBasicMaterial({color:0x0c0a08}));dark.rotation.x=-Math.PI/2;dark.position.set(TO.HX,-.072,-TO.HY);B.add(dark);sc.add(B);X.board=B;
    /* a pennant beside the board that shows the breeze */
    const fp=S3D.cyl(.01,.014,1.05,S3D.std(0xe9e4d6,{roughness:.6}),W/2+.3,.525,-1.0,8);fp.castShadow=true;sc.add(fp);
    const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([0,.11,0, 0,-.11,0, .2,.07,0, 0,-.11,0, .2,-.07,0, .2,.07,0, .2,.07,0, .2,-.07,0, .42,0,0],3));fg.computeVertexNormals();
    X.flag=new T.Mesh(fg,S3D.std(0xff7a1a,{roughness:.7,side:T.DoubleSide}));X.flag.position.set(W/2+.3,.93,-1.0);X.flag.castShadow=true;sc.add(X.flag);
    /* bags */
    X.gBag=bagGeo();X.mR=S3D.std(0xffffff,{map:bagTex('#c8372d'),roughness:.95});X.mB=S3D.std(0xffffff,{map:bagTex('#2c5fb8'),roughness:.95});X.grp=new T.Group();sc.add(X.grp);
    /* aiming aids, drawn on the board */
    const flatM=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false});
    X.ring=new T.Mesh(new T.RingGeometry(TO.BR*.86,TO.BR*1.12,40),flatM(0xffffff,.95));X.ringO=new T.Mesh(new T.RingGeometry(TO.BR*.78,TO.BR*1.22,40),flatM(0x141414,.75));X.spot=new T.Mesh(new T.CircleGeometry(.03,20),flatM(0xffe14a,1));X.spot2=new T.Mesh(new T.CircleGeometry(.042,24),flatM(0x141414,.8));
    X.dash=S3D.tex(8,64,(x,Wd,Hh)=>{x.clearRect(0,0,Wd,Hh);x.fillStyle='#141414';x.fillRect(0,0,Wd,Hh*.6);x.fillStyle='#fff';x.fillRect(1.5,2,Wd-3,Hh*.6-4);});X.dash.wrapT=T.RepeatWrapping;X.line=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:X.dash,transparent:true,opacity:.95,depthWrite:false,side:T.DoubleSide}));
    X.mark=new T.Mesh(new T.RingGeometry(TO.BR*.45,TO.BR*.56,28),flatM(0xffffff,.5));[X.ringO,X.ring,X.spot2,X.spot,X.line,X.mark].forEach((m,i)=>{m.renderOrder=3+i;sc.add(m);});X.mark.visible=false;
    X.halo=[];for(let i=0;i<8;i++){const hm=new T.Mesh(new T.RingGeometry(TO.BR*1.15,TO.BR*1.45,40),flatM(0xffd23f,.9));hm.visible=false;hm.renderOrder=3;sc.add(hm);X.halo.push(hm);}
    X.shadow=S3D.blob?S3D.blob(.12,.5):null;if(X.shadow)sc.add(X.shadow);
    X.dust=S3D.spray(120,{size:.05,life:.55,gravity:2.2,color:0xf4ecd8,opacity:.9});sc.add(X.dust);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(30,w/h,.1,900);}
  while(X.grp.children.length)X.grp.remove(X.grp.children[0]);S.w.b.forEach(b=>{b.m=mkBag(b.who);seatBag(b);});X.mark.visible=false;X.halo.forEach(hm=>hm.visible=false);
  const D=S.D,wm=Math.hypot(D.wx,D.wy);X.flagA=Math.atan2(D.wy,D.wx);X.flagK=Math.min(1,wm/.3);
  X.st.size(w,h);camFit();X.st.dirty=true;}
function onPlane(m,x,y,h){m.position.copy(BW(x,y,h));m.rotation.set(TH-Math.PI/2,0,0);}
/* two views: close on the board for aiming, and from behind the throw */
function camFit(){const c=X.st.cam,L=TO.L,W=TO.W,v=new THREE.Vector3(),look=BW(0,L*.52,0),dir=new THREE.Vector3(0,.43,.9).normalize(),pts=[BW(-W/2-.3,-.2,0),BW(W/2+.3,-.2,0),BW(-W/2-.3,L+.1,.5),BW(W/2+.3,L+.1,.5)];let lo=1,hi=30;
  for(let i=0;i<22;i++){const d=(lo+hi)/2;c.position.copy(look).addScaledVector(dir,d);c.lookAt(look);c.updateMatrixWorld();c.updateProjectionMatrix();let ok=true;for(const q of pts){v.copy(q).project(c);if(Math.abs(v.x)>.95||Math.abs(v.y)>.93)ok=false;}if(ok)hi=d;else lo=d;}
  X.farP=look.clone().addScaledVector(dir,hi);X.farL=look.clone();X.nearP=new THREE.Vector3(.0,1.62,6.3);X.nearL=BW(0,L*.5,.5);camApply();}
function camApply(){const c=X.st.cam,u=camU*camU*(3-2*camU);c.position.lerpVectors(X.nearP,X.farP,u);const l=X.nearL.clone().lerp(X.farL,u);c.lookAt(l);X.st.dirty=true;}
function aimDraw(){const p=TO.plan(aim.tx,aim.ty,aim.loft),dx=aim.tx-p.lx,dy=aim.ty-p.ly,len=Math.hypot(dx,dy),on=TO.onBoard(p.lx,p.ly);
  onPlane(X.ring,aim.tx,aim.ty,.005);onPlane(X.ringO,aim.tx,aim.ty,.004);const lp=on?BW(p.lx,p.ly,.005):GW(p.lx,p.ly);X.spot.position.copy(lp);X.spot2.position.copy(lp);X.spot.rotation.set(on?TH-Math.PI/2:-Math.PI/2,0,0);X.spot2.rotation.copy(X.spot.rotation);X.spot.material.color.setHex(on?0xffe14a:0xff5a4a);
  X.line.scale.set(.034,len,1);onPlane(X.line,aim.tx-dx/2,aim.ty-dy/2,.003);X.line.rotateZ(-Math.atan2(dx,dy));X.dash.repeat.set(1,Math.max(1,len/.07));X.st.dirty=true;}
function fx(ev){for(const e of ev){const b=e.b;
    if(e.k==='land'){SND.thud(.3);SND.noise({f:900,q:.6,d:.25,g:.07});X.dust.emit(BW(b.x,b.y,.03),new THREE.Vector3(0,.5,0),.8,10);}
    else if(e.k==='ground'){SND.thud(.22);b.gp=GW(b.lx,b.ly);b.x=b.lx;b.y=b.ly;}
    else if(e.k==='in'){b.ft=0;SND.tone({f:150,f2:70,d:.2,g:.22,type:'sine'});SND.noise({f:420,q:.7,d:.12,g:.1});if(b.who===0){SND.chime();S.holes++;}}
    else if(e.k==='off'){b.ft=0;b.gp=groundSpot(b);SND.thud(.2);}
    else if(e.k==='hit'){S.hit=true;SND.noise({f:600,q:.6,d:.07,g:Math.min(.16,.04+e.v*.06)});X.dust.emit(BW(e.x,e.y,.04),new THREE.Vector3(0,.4,0),.6,5);}}}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.busy=X.dust.step(dt);const w=S.w,D=S.D;
  if(ph==='air'&&fl){fl.t+=dt;const u=Math.min(1,fl.t/fl.T),b=fl.b,m=b.m,p=fl.s.clone().lerp(fl.e,u);p.y+=4*fl.H*u*(1-u);m.position.copy(p);m.rotation.set(fl.r0+u*fl.spin,m.userData.yaw+u*1.4,Math.sin(u*9)*.12);
    if(X.shadow){X.shadow.visible=true;X.shadow.position.set(p.x,.012,p.z);}
    if(u>=1){const ev=[];TO.land(D,w,b,ev);fx(ev);fl=null;if(X.shadow)X.shadow.visible=false;if(b.inn){m.position.copy(BW(TO.HX,TO.HY,.02));ph='fly';}else if(b.on){seatBag(b);ph='fly';}else{seatBag(b);ph='fly';}}}
  else if(ph==='fly'){const n=Math.max(1,Math.min(16,Math.round(dt/TO.DT)));let moving=true;for(let i=0;i<n&&moving;i++){const ev=[];moving=TO.step(D,w,ev);if(ev.length)fx(ev);}if(!moving&&!w.b.some(b=>b.ft!=null&&b.ft<.5))rest();}
  for(const b of w.b){const m=b.m;if(!m||b.air)continue;if(b.on){m.position.copy(BW(b.x,b.y,.022));}
    else if(b.inn&&b.ft!=null){b.ft+=dt;const q=Math.min(1,b.ft/.38);m.visible=q<1;m.position.copy(BW(b.x+(TO.HX-b.x)*Math.min(1,q*2.4),b.y+(TO.HY-b.y)*Math.min(1,q*2.4),.022-q*q*.2));m.rotation.x=TH+q*.9;m.scale.setScalar(1-q*.3);if(q>=1)b.ft=null;}
    else if(b.off&&b.off!=='ground'&&b.ft!=null){b.ft+=dt;const q=Math.min(1,b.ft/.3),a=BW(b.x,b.y,.022),g=b.gp;m.position.lerpVectors(a,g,q);m.position.y+=Math.sin(q*Math.PI)*.05;m.rotation.x=TH*(1-q);if(q>=1){b.ft=null;seatBag(b);}}}
  /* camera: cut back for the throw, ride in with the bag */
  let goal=1;if(ph==='air'&&fl)goal=Math.min(1,Math.max(0,(fl.t/fl.T-.12)/.7));if(Math.abs(goal-camU)>.002){camU+=(goal-camU)*Math.min(1,dt*(ph==='air'?5:3.5));camApply();}
  const on=ph==='aim';X.ring.visible=X.ringO.visible=X.spot.visible=X.spot2.visible=X.line.visible=on;if(on)X.ring.material.opacity=.7+.3*Math.sin(now/200);
  X.halo.forEach((hm,i)=>{if(hm.visible)hm.material.opacity=.55+.4*Math.sin(now/160+i);});
  if(X.flag){const k=X.flagK;X.flag.rotation.y=X.flagA+Math.sin(now/(260-k*120))*(.1+.22*k)+Math.sin(now/97)*.05*k;X.flag.rotation.z=-(1-k)*.9;}
  X.st.dirty=true;}
/* ---------- the flow of a frame ---------- */
function next(my){if(tok!==my||!S||S.st!=='play')return;const D=S.D;hud();if(S.km>=D.per&&S.kr>=D.per){endFrame(my);return;}if(S.kr<=S.km)rivalTurn(my);else myTurn();}
function launch(b){b.m=mkBag(b.who);const on=TO.onBoard(b.lx,b.ly),e=on?BW(b.lx,b.ly,.022):GW(b.lx,b.ly);fl={b,t:0,T:b.loft?1.25:.95,H:b.loft?2.5:1.25,s:new THREE.Vector3(b.who?-.3:.3,1.0,TO.THROW*.96),e,r0:Math.random()*2,spin:b.loft?5.5:2.2};b.m.position.copy(fl.s);camU=0;camApply();
  SND.noise({f:700,f2:1500,q:.5,d:fl.T*.8,g:.05});ph='air';}
function rivalTurn(my){ph='think';flagWind(TO.wind(S.D,tossNo()));hud();say(S.D.rival.name+' steps up…');setTimeout(()=>{if(tok!==my||!S)return;const D=S.D,pk=TO.rivalPick(D,S.w,S.shot++,tossNo()),b=TO.toss(D,S.w,1,pk.tx,pk.ty,pk.loft,tossNo());S.kr++;S.act=b;S.last=1;S.hit=false;X.mark.visible=false;launch(b);hud();},800);}
/* which toss of the level this is (rival and you, every frame): it picks the gust, the same for everyone today */
const tossNo=()=>S.e*S.D.per*2+S.km+S.kr;
/* the pennant turns and flaps with this toss's breeze */
function flagWind(wd){X.flagA=Math.atan2(wd.wy,wd.wx);X.flagK=Math.min(1,Math.hypot(wd.wx,wd.wy)/.3);}
function windText(D,wd){const h=D.C.hint||0,m=Math.hypot(wd.wx,wd.wy);if(!h)return '';const cm=v=>Math.round(Math.abs(v)*170);
  if(h===2){const a=cm(wd.wx),b=cm(wd.wy),p=[];if(a>=2)p.push(a+' cm '+(wd.wx>0?'right':'left'));if(b>=2)p.push(b+' cm '+(wd.wy>0?'long':'short'));return p.length?' Lob drift: '+p.join(', ')+'.':' No breeze this toss.';}
  const side=[];if(Math.abs(wd.wx)>m*.38)side.push(wd.wx>0?'right':'left');if(Math.abs(wd.wy)>m*.38)side.push(wd.wy>0?'long':'short');return ' Breeze '+Math.max(1,Math.min(10,Math.round(m/.03)))+' of 10: '+side.join(' and ')+'.';}
function myTurn(){ph='aim';const D=S.D,wd=TO.wind(D,tossNo());flagWind(wd);aimDraw();hud();say((S.km===0&&S.e===0?'Set your mark, then Toss.':'Your toss: '+(S.D.per-S.km)+' left.')+windText(D,wd));}
function toss(){if(!S||ph!=='aim')return;const b=TO.toss(S.D,S.w,0,aim.tx,aim.ty,aim.loft,tossNo());S.km++;S.act=b;S.last=0;S.hit=false;S.mark={tx:aim.tx,ty:aim.ty};onPlane(X.mark,aim.tx,aim.ty,.003);X.mark.visible=true;launch(b);hud();say(aim.loft?'Up it goes…':'Low and flat…');}
function rest(){const my=tok,b=S.act,D=S.D,nm=D.rival.name;ph='rest';
  if(S.last===0){let t;const p=TO.plan(b.tx,b.ty,b.loft),ddx=b.lx-p.lx,ddy=b.ly-p.ly,cm=v=>Math.round(Math.abs(v)*100),drift=D.C.see&&(cm(ddx)>=2||cm(ddy)>=2)?' The breeze moved it '+(cm(ddx)>=2?cm(ddx)+' cm '+(ddx>0?'right':'left'):'')+(cm(ddx)>=2&&cm(ddy)>=2?' and ':'')+(cm(ddy)>=2?cm(ddy)+' cm '+(ddy>0?'long':'short'):'')+'.':'';
    if(b.inn)t=(b.mail?'Straight in the hole!':'It slid in!')+' Three.';else if(b.on){const dy=b.y-b.ty;t=(S.hit?'It bumped a bag and stayed on.':'On the board'+(D.C.see&&Math.abs(dy)>.05?', '+Math.round(Math.abs(dy)*100)+' cm '+(dy>0?'past':'short of')+' your mark.':'.'))+drift;}
    else t=(b.off==='ground'?'It missed the board.':b.off==='back'?'Too much: off the back.':'It slid off the '+(b.off==='front'?'front':'side')+'.')+drift;
    say(t,b.inn?'good':'');if(b.inn){big(b.mail?'Airmail! 3':'In the hole! 3','',1300);}}
  else say(b.inn?nm+' drops one in the hole.':b.on?nm+' is on the board.':nm+' misses the board.');
  save();setTimeout(()=>next(my),S.last===0?1500:1200);}
async function endFrame(my){ph='show';const D=S.D,sc=TO.score(S.w);X.mark.visible=false;let hi=0;S.w.b.forEach(b=>{if(b.on&&b.who===sc.who&&X.halo[hi]){const hm=X.halo[hi++];onPlane(hm,b.x,b.y,.004);hm.material.color.setHex(sc.who===0?0xffd23f:0x8fd0ff);hm.visible=true;}});
  if(sc.who===0){S.me+=sc.pts;big('You +'+sc.pts,'',1900);SND.chime();if(sc.pts>=5&&!calm())confetti(40);}else if(sc.who===1){S.riv+=sc.pts;big(D.rival.name+' +'+sc.pts,'no',1900);SND.thud(.3);}else big('A wash','blue',1600);
  S.ends.push([sc.who===0?sc.pts:0,sc.who===1?sc.pts:0]);say('Frame '+(S.e+1)+': you '+sc.me+', '+D.rival.name+' '+sc.riv+'. '+(sc.who<0?'Nobody scores.':(sc.who===0?'You score ':D.rival.name+' scores ')+sc.pts+'.'),sc.who===0?'good':'');
  S.e++;S.kr=S.km=0;hud();await sleep(2600);if(tok!==my||!S)return;X.halo.forEach(hm=>hm.visible=false);
  while(X.grp.children.length)X.grp.remove(X.grp.children[0]);S.w=TO.world();if(S.e>=D.frames){end();return;}
  save();say('Frame '+(S.e+1)+' of '+D.frames+'. '+D.rival.name+' tosses first.');next(my);}
function end(){const res=S.me>S.riv?'w':S.me===S.riv?'t':'l';S.st='done';S.sv={st:'done',res,me:S.me,riv:S.riv,ends:S.ends,holes:S.holes,p:Math.max(0,400-(S.me-S.riv)*10),secs:Math.round(S.t+(Date.now()-S.t0)/1000)};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';hud();
  if(res==='w'){SND.crowd(.2,2);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},900);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival;$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,me:sv.me,riv:sv.riv});
  const wd=(Math.abs(D.wx)>.02?(D.wx>0?'right':'left'):'')+(Math.abs(D.wx)>.02&&Math.abs(D.wy)>.02?' and ':'')+(Math.abs(D.wy)>.02?(D.wy>0?'long':'short'):'');
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You beat '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' took it',big:sv.me+' – '+sv.riv,badge:(sv.ends||[]).map(e=>e[0]?'+'+e[0]:e[1]?'−'+e[1]:'0').join(' · '),
    stats:[[String((sv.ends||[]).filter(e=>e[0]).length),'Frames won'],[String(sv.holes||0),'In the hole'],[D.f<1?'Slick':'Sticky','Board']],
    note:'Today’s breeze carried bags '+(wd||'hardly at all')+', and the board was '+(D.f<1?'slick: bags slid farther':'sticky: bags stopped sooner')+' than the dashed line.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice match'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Toss 🎯 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${(sv.ends||[]).map(e=>e[0]?'🟥'.repeat(Math.min(6,e[0])):e[1]?'🟦'.repeat(Math.min(6,e[1])):'⬜').join(' ')}\n${sv.me}–${sv.riv} ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'lost to '+R.name}\nRead the breeze. https://kiwisart.com/toss/`;}
function clampAim(){aim.tx=Math.max(-TO.W/2+.03,Math.min(TO.W/2-.03,aim.tx));aim.ty=Math.max(.06,Math.min(TO.L-.03,aim.ty));}
function bind(cv){const n=new THREE.Vector3(0,CT,ST),at=e=>S3D.pick(e,cv,X.st.cam,BW(0,0,0),n);
  const set=e=>{const p=at(e);if(!p)return;aim.tx=p.x;aim.ty=-(p.z-DK*ST)/CT;clampAim();aimDraw();};
  cv.addEventListener('pointerdown',e=>{if(!S||ph!=='aim')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}drag=true;set(e);});
  cv.addEventListener('pointermove',e=>{if(drag&&S&&ph==='aim')set(e);});const up=()=>{drag=false;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const nud=(dx,dy)=>{if(!S||ph!=='aim')return;aim.tx+=dx;aim.ty+=dy;clampAim();aimDraw();SND.tone({f:500,d:.03,g:.05});};
  $('bAl').addEventListener('click',()=>nud(-.015,0));$('bAr').addEventListener('click',()=>nud(.015,0));$('bPm').addEventListener('click',()=>nud(0,-.025));$('bPp').addEventListener('click',()=>nud(0,.025));
  $('bLoft').addEventListener('click',()=>{if(!S||ph!=='aim')return;aim.loft=1-aim.loft;aimDraw();hud();SND.tone({f:aim.loft?560:420,d:.05,g:.06});});$('bGo').addEventListener('click',toss);
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase();if(k==='arrowleft'){e.preventDefault();nud(-.015,0);}else if(k==='arrowright'){e.preventDefault();nud(.015,0);}else if(k==='arrowup'){e.preventDefault();nud(0,.025);}else if(k==='arrowdown'){e.preventDefault();nud(0,-.025);}else if(k===' '||k==='enter'){e.preventDefault();toss();}else if(k==='s'||k==='l'){$('bLoft').click();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get camU(){return camU;},aim,TO,toss,BW,open:openLevel};
