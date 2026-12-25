/* Slugger: the page. A ballpark at dusk seen from behind the plate. Drag to move the bat's sweet spot (the ring), press Pitch,
   then press Swing just before the ball arrives. Good contact sends the view up to follow the ball out. */
G={P0:'kslug1-',TABLE:'slugger_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:SL.CFG[n].t,sub:['Slow and straight · target shown','Quicker · a curve or two','Fast · late target','Faster · no target shown'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':sv.res==='t'?'Tied · ':'')+sv.score+' ft':sv&&sv.st==='play'?'In progress · '+(sv.score||0)+' ft':'',
  fmtScore:p=>(20000-p)+' ft',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,drag=null,P=null,fl=null,sw=null,camK=0;
const bat={x:0,y:.8},BATL=.86,MOUND=-18.4,CAM=5.0,FIELD=[[19,-22],[9,-36],[-9,-36],[-19,-22],[-45,-78],[0,-98],[45,-78]];
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},keys=(K,k)=>{/* blend between keyed poses: K is [[time,...values]] */let i=0;while(i<K.length-2&&k>K[i+1][0])i++;const A=K[i],B=K[i+1],t=ss(A[0],B[0],k);return A.map((v,j)=>j?v+(B[j]-v)*t:k);};
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1200);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000),V=(x,y,z)=>new THREE.Vector3(x,y,z);
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',got:S.got,score:SL.total(S.got),t:secs()});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=SL.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',got:[],t:0,t0:Date.now(),sv};if(sv&&sv.got){S.got=sv.got.slice(0,D.n);S.t=sv.t||0;}
  ph='idle';P=null;fl=null;sw=null;camK=0;bat.x=0;bat.y=.8;$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();card();firstHow(G.P0);
  if(S.st==='done'){ph='over';setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  if(!S.got.length)say('Beat '+D.rival.name+'’s '+D.rival.score+' ft. Drag the ring onto the ball and swing as it arrives.');ready();}
function hud(){const D=S.D,done=S.st==='done',n=S.got.length;$('gN').textContent=Math.min(n+(ph==='ready'||done?0:1),D.n)+'/'+D.n;$('gScore').textContent=SL.total(S.got);$('gRiv').textContent=D.rival.score;$('gRivN').textContent=D.rival.name;$('gHr').textContent=S.got.filter(g=>g.k==='hr').length;$('bRes').hidden=!done;
  const b=$('bGo');b.disabled=!(ph==='ready'||ph==='pitch'&&!sw);b.textContent=ph==='ready'?'Pitch':'Swing!';b.classList.toggle('fire',ph==='pitch'||ph==='set');}
function card(){const D=S.D,box=$('slCard');let h='';for(let i=0;i<D.n;i++){const g=S.got[i];h+='<i class="'+(g?g.k:i===S.got.length&&S.st==='play'?'now':'')+'">'+(g?(g.k==='hr'?'HR':g.k==='hit'?g.feet:g.k==='foul'?'F':g.k==='take'?'–':'K'):'')+'</i>';}box.innerHTML=h;}
/* ---------- the scene ---------- */
function fieldTex(){/* top-down: 260 m wide, from 20 m behind the plate to 240 m out */return S3D.tex(1024,1024,(x,W,H)=>{const sc=W/260,px=v=>W/2+v*sc,pz=z=>(z+240)*sc;
    for(let i=0;i<26;i++){x.fillStyle=i%2?'#3f8f3c':'#479a43';x.fillRect(0,i*H/26,W,H/26+1);}S3D.noise(x,W,H,9000,['rgba(0,0,0,.05)','rgba(255,255,255,.035)'],1.5,5);
    /* warning track and the dirt of the infield */
    x.strokeStyle='#b5824e';x.lineWidth=6*sc;x.beginPath();for(let a=-48;a<=48;a+=2){const r=SL.fence(a)-3,qx=px(Math.sin(a*Math.PI/180)*r),qz=pz(-Math.cos(a*Math.PI/180)*r);a===-48?x.moveTo(qx,qz):x.lineTo(qx,qz);}x.stroke();
    x.fillStyle='#b98753';x.beginPath();x.moveTo(px(0),pz(2));x.lineTo(px(-30),pz(-28));x.arc(px(0),pz(-18.4),30*sc,Math.PI*1.1,Math.PI*1.9);x.lineTo(px(30),pz(-28));x.closePath();x.fill();
    x.fillStyle='#479a43';x.beginPath();x.moveTo(px(0),pz(-3.5));x.lineTo(px(-16.5),pz(-19.4));x.lineTo(px(0),pz(-35.3));x.lineTo(px(16.5),pz(-19.4));x.closePath();x.fill();
    x.fillStyle='#b98753';x.beginPath();x.arc(px(0),pz(-18.4),2.9*sc,0,7);x.fill();x.beginPath();x.arc(px(0),pz(0),4*sc,0,7);x.fill();
    x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();x.moveTo(px(0),pz(0));x.lineTo(px(-100),pz(-100));x.moveTo(px(0),pz(0));x.lineTo(px(100),pz(-100));x.stroke();
    x.fillStyle='#fff';[[-19.4,-19.4],[0,-38.8],[19.4,-19.4]].forEach(b=>x.fillRect(px(b[0])-2,pz(b[1])-2,4,4));});}
function mkBat(){const T=THREE,pts=[[.012,0],[.015,.02],[.0125,.05],[.013,.3],[.02,.5],[.031,.66],[.033,.8],[.03,.85],[0,.862]].map(p=>new T.Vector2(p[0],p[1])),g=new T.LatheGeometry(pts,18),m=new T.Mesh(g,S3D.std(0xffffff,{map:S3D.wood([1,3],5,26),roughness:.35,envMapIntensity:.8,color:0xe9c58c}));const grp=new T.Group();grp.add(m);return grp;}
function scene(){const cv=$('cv');$('msg').style.minHeight='2.75em';if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(.82,1.16),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.2,exposure:.72,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();}});
    const T=THREE,sc=new T.Scene();S3D.atmos(sc,X.st,{az:205,el:7,at:[0,0,-40],box:60,ground:0x3f8f3c,seed:5,fogNear:400,fogFar:2600,turbidity:1.4,rayleigh:3.2,sunPower:2.6,clouds:3});S3D.lens(cv.parentNode);
    /* a dusk sky: deep blue overhead, warm at the horizon */
    const skyT=S3D.tex(8,256,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);[[0,'#0f1d3d'],[.3,'#1f3566'],[.44,'#5a5f8f'],[.5,'#e9a36a'],[.54,'#f6c98a'],[1,'#f6c98a']].forEach(q=>g.addColorStop(q[0],q[1]));x.fillStyle=g;x.fillRect(0,0,W,H);}),skyD=new T.Mesh(new T.SphereGeometry(2300,24,16),new T.MeshBasicMaterial({map:skyT,side:T.BackSide,fog:false,toneMapped:false}));sc.add(skyD);
    const gr=new T.Mesh(new T.PlaneGeometry(260,260),S3D.std(0xffffff,{map:fieldTex(),roughness:1}));gr.rotation.x=-Math.PI/2;gr.position.set(0,0,-110);gr.receiveShadow=true;sc.add(gr);
    const far=new T.Mesh(new T.PlaneGeometry(1600,1600),S3D.std(0x2c3a2e,{roughness:1}));far.rotation.x=-Math.PI/2;far.position.y=-.05;sc.add(far);
    /* the outfield wall, then stands full of people, light towers and a scoreboard */
    const wallT=S3D.tex(1024,64,(x,W,H)=>{x.fillStyle='#1f5a3c';x.fillRect(0,0,W,H);const ws=['KIWISART','TALLY','LINEUP','PLAY DAILY','KIWI PARK','GAMES'],cs=[['#10367a','#fff'],['#f2b705','#141414'],['#fffdf6','#141414'],['#b3261e','#fff']];for(let i=0;i<6;i++){if(i%2===0)continue;const c=cs[i%4];x.fillStyle=c[0];x.fillRect(i*W/6+8,8,W/6-16,H-16);x.fillStyle=c[1];x.font='900 30px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ws[i],i*W/6+W/12,H/2+2);}x.fillStyle='#ffd23f';x.fillRect(0,0,W,4);},[1,1]);
    const wallM=S3D.std(0xffffff,{map:wallT,roughness:.8});
    for(let a=-50;a<=50;a+=10){const r=SL.fence(a)+.5,th=a*Math.PI/180,wd=r*.177,seg=new T.Mesh(new T.BoxGeometry(wd,3.4,.5),wallM);seg.position.set(Math.sin(th)*r,1.7,-Math.cos(th)*r);seg.rotation.y=-th;sc.add(seg);
      const stn=S3D.stand((r+9)*.18,{rows:13,rise:.85,run:1.0,base:3.5,night:true,seed:a+60,mood:.3,roof:Math.abs(a)>=20});stn.position.set(Math.sin(th)*(r+2.5),0,-Math.cos(th)*(r+2.5));stn.rotation.y=-th;sc.add(stn);}
    [-45,45].forEach(a=>{const th=a*Math.PI/180,r=SL.fence(a)+.2;sc.add(S3D.cyl(.12,.14,15,S3D.std(0xffd23f,{roughness:.5,emissive:0x6a5200,emissiveIntensity:.4}),Math.sin(th)*r,7.5,-Math.cos(th)*r,8));});
    const pole=S3D.std(0x4a4f57,{metalness:.6,roughness:.5});X.lamps=[];[-38,-14,14,38].forEach(a=>{const th=a*Math.PI/180,r=SL.fence(a)+34;sc.add(S3D.cyl(.6,.8,44,pole,Math.sin(th)*r,22,-Math.cos(th)*r,8));const pn=new T.Mesh(new T.PlaneGeometry(13,7),new T.MeshBasicMaterial({color:0xfff6da}));pn.position.set(Math.sin(th)*r,46,-Math.cos(th)*r+.5);pn.rotation.y=-th;sc.add(pn);const gl=S3D.glow(0xfff2c8,46);gl.position.copy(pn.position);sc.add(gl);});
    const sb=new T.Mesh(new T.PlaneGeometry(34,13),new T.MeshBasicMaterial({map:S3D.tex(512,196,(x,W,H)=>{x.fillStyle='#0d1420';x.fillRect(0,0,W,H);x.strokeStyle='#ffd23f';x.lineWidth=8;x.strokeRect(6,6,W-12,H-12);x.font='900 92px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd23f';x.fillText('KIWI PARK',W/2,H/2+4);})}));sb.position.set(0,27,-(SL.fence(0)+30));sc.add(sb);
    /* a sharper patch of ground round the plate: dirt, chalk lines for the batter's boxes */
    const hpT=S3D.tex(512,512,(x,W,H)=>{x.fillStyle='#b98753';x.fillRect(0,0,W,H);S3D.noise(x,W,H,9000,['rgba(80,45,15,.12)','rgba(255,230,190,.08)'],1.2,3.5);const R=S3D.rng(3);for(let i=0;i<60;i++){x.strokeStyle='rgba(90,55,25,.12)';x.lineWidth=2+R()*4;x.beginPath();const px=R()*W,py=R()*H;x.moveTo(px,py);x.lineTo(px+R()*60-30,py+R()*30-15);x.stroke();}
      const sc2=W/8,px=v=>W/2+v*sc2,pz=z=>H/2+z*sc2;x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=5;[-1,1].forEach(sd=>x.strokeRect(px(sd*.9)-.6*sc2,pz(-.9),1.2*sc2,1.8*sc2));const g=x.createRadialGradient(W/2,H/2,W*.3,W/2,H/2,W*.5);g.addColorStop(0,'rgba(71,154,67,0)');g.addColorStop(1,'rgba(71,154,67,1)');x.fillStyle=g;x.fillRect(0,0,W,H);});
    const hpP=new T.Mesh(new T.CircleGeometry(4,40),S3D.std(0xffffff,{map:hpT,roughness:1}));hpP.rotation.x=-Math.PI/2;hpP.position.set(0,.006,0);hpP.receiveShadow=true;sc.add(hpP);
    /* mound, plate, strike zone frame */
    const md=new T.Mesh(new T.CylinderGeometry(1.2,2.8,.26,28),S3D.std(0xb98753,{roughness:1}));md.position.set(0,.13,MOUND);md.receiveShadow=true;sc.add(md);sc.add(S3D.box(.6,.03,.15,S3D.std(0xf4f4f0,{roughness:.6}),0,.27,MOUND));
    const hp=new T.Shape();hp.moveTo(-.216,0);hp.lineTo(.216,0);hp.lineTo(.216,.216);hp.lineTo(0,.432);hp.lineTo(-.216,.216);hp.closePath();const plate=new T.Mesh(new T.ShapeGeometry(hp),S3D.std(0xf6f6f2,{roughness:.6}));plate.rotation.x=-Math.PI/2;plate.position.set(0,.012,-.22);sc.add(plate);
    const Z=SL.ZONE;sc.add(S3D.line([V(-Z.x,Z.y0,0),V(Z.x,Z.y0,0),V(Z.x,Z.y1,0),V(-Z.x,Z.y1,0),V(-Z.x,Z.y0,0)],0xffffff,{opacity:.55}));
    /* pitcher */
    X.pit=S3D.person({h:1.88,shirt:0xf4f4f0,hoops:null,collar:0x1f3a5f,shorts:0xf4f4f0,long:true,sleeves:'short',boots:0x16181c,cap:0x1f3a5f,seed:6,num:21,numCol:'#1f3a5f'});X.pit.position.set(0,.26,MOUND);X.pit.rotation.y=Math.PI;sc.add(X.pit);
    const lea=S3D.std(0x7a4a22,{roughness:.8});{const gv=new T.Mesh(new T.SphereGeometry(.075,12,10),lea);gv.scale.set(1,1.25,.7);gv.position.set(0,-.36,0);X.pit.userData.elL.add(gv);}
    /* seven fielders in the same colors, and the batter beside the plate */
    X.field=FIELD.map((q,i)=>{const p=S3D.person({h:1.8+((i*7)%5)*.02,shirt:0xf4f4f0,hoops:null,collar:0x1f3a5f,shorts:0xf4f4f0,long:true,sleeves:'short',boots:0x16181c,cap:0x1f3a5f,seed:i+11});const gv=new T.Mesh(new T.SphereGeometry(.07,10,8),lea);gv.scale.set(1,1.25,.7);gv.position.set(0,-.35,0);p.userData.elL.add(gv);sc.add(p);return {p,home:q,x:q[0],z:q[1],run:0};});
    X.batter=S3D.person({h:1.86,shirt:0x9aa3ad,hoops:null,collar:0xb3261e,shorts:0x9aa3ad,long:true,sleeves:'short',boots:0x16181c,cap:0xb3261e,seed:9,num:8,numCol:'#b3261e'});X.batter.position.set(.86,0,.42);sc.add(X.batter);
    /* ball, shadow, trail of dust on contact, bat, the sweet-spot ring and the crossing target */
    X.ball=new T.Mesh(new T.SphereGeometry(.052,16,12),S3D.std(0xffffff,{roughness:.6,emissive:0xffffff,emissiveIntensity:.55,map:S3D.tex(64,32,(x,W,H)=>{x.fillStyle='#f7f4ec';x.fillRect(0,0,W,H);x.strokeStyle='#c8372d';x.lineWidth=2.5;x.beginPath();x.moveTo(0,8);x.bezierCurveTo(16,20,48,-4,64,8);x.moveTo(0,24);x.bezierCurveTo(16,12,48,36,64,24);x.stroke();})}));X.ball.castShadow=true;X.ball.visible=false;sc.add(X.ball);
    X.shadow=S3D.blob(.1,.5);X.shadow.visible=false;sc.add(X.shadow);X.bat=mkBat();sc.add(X.bat);
    const fm=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,depthTest:false});
    X.ring=new T.Mesh(new T.RingGeometry(.88,1,44),fm(0xffd23f,.95));X.ringO=new T.Mesh(new T.RingGeometry(.84,1.04,44),fm(0x141414,.5));X.tgt=new T.Mesh(new T.RingGeometry(.03,.05,24),fm(0xffffff,.95));X.tgt2=new T.Mesh(new T.CircleGeometry(.014,12),fm(0xffffff,.95));[X.ringO,X.ring,X.tgt,X.tgt2].forEach((m,i)=>{m.renderOrder=5+i;sc.add(m);});
    X.sparks=S3D.spray(180,{size:.5,life:1.1,gravity:3,color:0xffd35a,opacity:1});sc.add(X.sparks);X.dust=S3D.spray(140,{size:.5,life:.55,gravity:.2,color:0xffffff,opacity:.55});sc.add(X.dust);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(30,w/h,.08,3000);X.home={p:V(-.12,1.5,CAM),l:V(.12,.9,-17)};X.lookS=X.home.l.clone();}
  X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();X.st.cam.position.copy(X.home.p);X.st.cam.lookAt(X.home.l);X.ball.visible=false;X.lookS.copy(X.home.l);fieldReset();pitcher(0);batPose(0);X.st.dirty=true;}
/* the pitcher: set, leg lift, stride, throw, follow through. k runs 0 to 1 at release and on to 1.5.
   Columns: time, turn, lean, stride, drop, front hip, front knee, back hip, back knee, throwing hand x y z, glove x y z */
const PK=[[0,0,0,0,0,-.05,.1,-.05,.1, .06,1.22,-.2, -.05,1.2,-.22],[.3,1.25,.06,0,0,-1.55,1.75,-.08,.16, .08,1.3,-.16, -.04,1.28,-.2],[.58,1.35,.04,.25,.05,-1.0,.55,-.3,.5, .3,1.2,.25, -.2,1.4,-.5],[.8,.7,-.12,.62,.14,-.62,.42,.1,.6, .36,1.78,.36, -.28,1.38,-.55],[1,-.12,-.52,.72,.2,-.6,.62,.55,.85, .2,1.9,-.56, -.22,1.12,-.16],[1.25,-.5,-.82,.76,.24,-.66,.74,.25,1.35, -.3,.95,-.5, -.2,1.0,-.1],[1.5,-.38,-.6,.76,.2,-.5,.6,.1,.9, -.2,.95,-.4, -.16,1.02,-.12]];
function pitcher(k){const p=X.pit,u=p.userData,q=keys(PK,Math.max(0,Math.min(1.5,k)));p.rotation.y=Math.PI+q[1];u.spine.rotation.x=q[2];p.position.set(0,.26-q[4],MOUND+q[3]);
  u.hipL.rotation.set(q[5],0,-.06);u.kneeL.rotation.x=q[6];u.hipR.rotation.set(q[7],0,.06);u.kneeR.rotation.x=q[8];p.updateMatrixWorld(true);const h=V(q[9],q[10],q[11]);
  try{S3D.reach(p,'R',h.clone(),V(.5,-.3,.6));S3D.reach(p,'L',V(q[12],q[13],q[14]),V(-.5,-.6,.3));}catch(_){}return p.localToWorld(h);}
/* the batter and the bat: s runs 0 (in the stance) to 1 (followed through); the barrel passes through the ring half way */
function batPose(s){const b=X.batter,u=b.userData,e=s<.5?2*s*s:1-Math.pow(-2*s+2,2)/2,load=Math.sin(Math.min(1,s*4)*Math.PI)*.0;
  b.rotation.y=Math.PI/2+.28-1.5*e;u.spine.rotation.x=-.22+.1*e;u.hipL.rotation.set(-.38,0,-.16);u.hipR.rotation.set(-.38,0,.16);u.kneeL.rotation.x=.62;u.kneeR.rotation.x=.62-.2*e;if(u.head)u.head.rotation.y=-(.28-1.5*e)-1.15;b.position.set(.86,-.07,.42);b.updateMatrixWorld(true);
  const H0=V(.6,1.32,.66),H1=V(.44,.9+(bat.y-.8)*.55,.2),H2=V(.2,1.42,.02),H=s<.5?H0.clone().lerp(H1,ss(0,.5,s)):H1.clone().lerp(H2,ss(.5,1,s));
  const a=(-70+e*265)*Math.PI/180,tilt=1.5*(1-Math.min(1,s*2.8))+.85*Math.max(0,(s-.66)/.34);let dir=V(-Math.sin(a)*.9+.2*(1-e),tilt,-Math.cos(a)).normalize();
  if(s>.3&&s<.7){const tip=V(bat.x-.05,bat.y,0),d2=tip.clone().sub(H).normalize(),w=1-Math.abs(s-.5)/.2;dir.lerp(d2,Math.max(0,w)).normalize();}
  X.bat.position.copy(H);X.bat.quaternion.setFromUnitVectors(V(0,1,0),dir);
  try{S3D.reach(b,'L',b.worldToLocal(H.clone().addScaledVector(dir,.04)),V(-.3,-.8,.3));S3D.reach(b,'R',b.worldToLocal(H.clone().addScaledVector(dir,.13)),V(.3,-.8,.3));}catch(_){}}
/* fielders: crouched and ready, then the nearest two run for the ball */
function fieldPose(f,dt,now){const p=f.p,u=p.userData;if(f.run>0&&f.to){const dx=f.to[0]-f.x,dz=f.to[1]-f.z,d=Math.hypot(dx,dz),st=Math.min(d,7.6*dt);if(d>.4){f.x+=dx/d*st;f.z+=dz/d*st;f.ph=(f.ph||0)+dt*11;const sw=Math.sin(f.ph);p.rotation.y=Math.atan2(-dx,-dz);u.hipL.rotation.set(-.2-sw*.8,0,0);u.hipR.rotation.set(-.2+sw*.8,0,0);u.kneeL.rotation.x=.5+Math.max(0,-sw)*1.1;u.kneeR.rotation.x=.5+Math.max(0,sw)*1.1;u.spine.rotation.x=-.3;p.position.set(f.x,Math.abs(Math.cos(f.ph))*.05,f.z);
      try{S3D.reach(p,'L',V(-.2,1.15-sw*.2,-.1-sw*.25));S3D.reach(p,'R',V(.2,1.15+sw*.2,-.1+sw*.25));}catch(_){}return;}
    /* there: stand tall and look up for it */p.position.set(f.x,0,f.z);u.hipL.rotation.set(-.1,0,-.08);u.hipR.rotation.set(-.1,0,.08);u.kneeL.rotation.x=.2;u.kneeR.rotation.x=.2;u.spine.rotation.x=.12;try{S3D.reach(p,'L',V(-.12,1.95,-.25));S3D.reach(p,'R',V(.2,1.2,-.2));}catch(_){}return;}
  const br=Math.sin(now/700+f.home[0])*.02;p.position.set(f.x,-.1,f.z);p.rotation.y=Math.atan2(f.x,f.z);u.hipL.rotation.set(-.62,0,-.22);u.hipR.rotation.set(-.62,0,.22);u.kneeL.rotation.x=.95;u.kneeR.rotation.x=.95;u.spine.rotation.x=-.5+br;try{S3D.reach(p,'L',V(-.2,.72,-.3));S3D.reach(p,'R',V(.2,.72,-.3));}catch(_){}}
function fieldReset(){if(!X.field)return;X.field.forEach(f=>{f.x=f.home[0];f.z=f.home[1];f.run=0;f.to=null;fieldPose(f,0,0);});}
function fieldChase(x,z,hr){const o=X.field.map(f=>({f,d:Math.hypot(f.x-x,f.z-z)})).sort((a,b)=>a.d-b.d);o.slice(0,2).forEach((q,i)=>{const f=q.f;let tx=x,tz=z;if(hr){const r=Math.hypot(x,z),k=(SL.fence(Math.atan2(x,-z)*180/Math.PI)-2.5)/r;tx=x*k;tz=z*k;}f.to=[tx+(i?2.5:0),tz+(i?2:0)];f.run=1;});}
/* the hit ball's whole journey, worked out once: flight with air drag, then bounces and a roll */
function flightPath(r){const P=[],dt=1/60,la=Math.max(2,r.la)*Math.PI/180,g=9.81;const fly=c=>{let s=0,y=1,vx=r.ev*Math.cos(la),vy=r.ev*Math.sin(la),n=0;const o=[];while(n++<900){const v=Math.hypot(vx,vy);vx-=c*v*vx*dt;vy-=(g+c*v*vy)*dt;s+=vx*dt;y+=vy*dt;o.push([s,Math.max(.04,y),vx,vy]);if(y<=.04)break;}return o;};
  let lo=0,hi=.05,o=fly(0);if(r.la>=7){for(let i=0;i<26;i++){const c=(lo+hi)/2;o=fly(c);if(o[o.length-1][0]>r.d)lo=c;else hi=c;}}else{o=fly(.004);const k=Math.min(1,r.d*.35/Math.max(1,o[o.length-1][0]));o.forEach(q=>q[0]*=k);}
  o.forEach(q=>P.push([q[0],q[1]]));let s=o[o.length-1][0],vx=Math.max(4,o[o.length-1][2]*(r.la>=7?.45:.8)),vy=Math.min(9,-o[o.length-1][3]*.38),y=.04,n=0;const stop=r.la>=7?Math.min(r.d+14,(r.k==='hr'?1e9:r.fence-.6)):r.d,land=P.length;
  if(r.k!=='hr')while(n++<420&&vx>.4&&s<stop){vy-=g*dt;y+=vy*dt;if(y<.04){y=.04;vy=vy<-1.2?-vy*.42:0;vx*=vy?.8:1;}vx-=(vy?1.2:(r.la>=7?5.5:Math.max(1.5,vx*vx/(2*Math.max(.5,stop-s)))))*dt;s+=vx*dt;if(s>=stop){s=stop;vx=0;}P.push([s,y]);}
  return {P,land,dt};}
function ringDraw(){const r=S.D.bar;[X.ring,X.ringO].forEach(m=>{m.position.set(bat.x,bat.y,0);m.scale.set(r,r,1);});X.st.dirty=true;}
function ready(){if(!S||S.st!=='play')return;if(S.got.length>=S.D.n){end();return;}ph='ready';P=null;fl=null;sw=null;X.ball.visible=false;X.ball.scale.setScalar(1);X.tgt.visible=X.tgt2.visible=false;X.pk=0;X.pkGoal=0;fieldReset();pitcher(0);batPose(0);ringDraw();hud();card();}
function pitch(){if(!S||ph!=='ready')return;P={p:S.D.P[S.got.length],t:0,set:1.05};ph='set';X.ball.visible=true;hud();say('Here it comes…');}
function swing(dtForce){if(!S||ph!=='pitch'||sw)return;const p=P.p,dt=dtForce==null?(P.t+SL.LEAD)-p.T:dtForce;sw={t:0,dt,res:SL.swing(S.D,p,dt,bat.x,bat.y),done:false,at:dtForce==null?P.t+SL.LEAD:p.T+dtForce};SND.noise({f:500,f2:1400,q:.5,d:.16,g:.12});hud();}
function contact(){const r=sw.res,p=P.p;sw.done=true;if(r.k==='miss'){SND.noise({f:900,q:.5,d:.1,g:.06});return;}
  SND.tone({f:r.k==='foul'?700:1150,f2:r.k==='foul'?400:600,d:.07,g:.35,type:'square'});SND.noise({f:2600,q:1,d:.05,g:.3});X.dust.emit(V(p.x,p.y,0),V(0,.5,-1),1.5,8);
  if(r.k==='foul'){fl={foul:true,t:0,T:.8,a:V(p.x,p.y,0),v:V((r.why==='late'?1:r.why==='early'?-1:.3)*14,9,r.why==='tip'?6:-8)};ph='foul';return;}
  const th=r.spray*Math.PI/180,fp=flightPath(r);fl={r,t:0,fp,sp:Math.max(1,fp.land/60/3.1),dir:V(Math.sin(th),0,-Math.cos(th)),from:V(p.x,p.y,0),hold:0};ph='fly';fieldChase(Math.sin(th)*r.d,-Math.cos(th)*r.d,r.k==='hr');if(r.q>.55)SND.crowd(.12,1.5);}
function record(g){S.got.push(g);save();hud();card();const my=tok;setTimeout(()=>{if(tok===my&&S)ready();},g.k==='hr'?1700:g.k==='hit'?1200:950);}
function landed(){const r=fl.r,g={k:r.k,feet:r.feet,pts:r.pts,sp:Math.round(r.spray),la:Math.round(r.la)};fl.called=true;
  if(r.k==='hr'){big('Home run! '+r.feet+' ft','',1900);SND.chime();SND.crowd(.3,2.4);if(!calm())confetti(60);const e=X.ball.position.clone();[0,1,2].forEach(i=>setTimeout(()=>{if(X)X.sparks.emit(e.clone().add(V((i-1)*14,16+i*5,0)),V(0,2,0),14,50);},i*260));say('Gone! '+r.feet+' feet, plus 100 for the home run.','good');}
  else{big(r.feet+' ft',r.feet>=250?'':'blue');SND.thud(.3);say(r.la<7?'A ground ball, '+r.feet+' feet. Get under it a little.':r.la>46?'Popped up, '+r.feet+' feet. You were too far under it.':r.d>r.fence-12?'Off the wall! '+r.feet+' feet.':r.feet+' feet.'+(Math.abs(r.dt)>S.D.W*.5?(r.dt<0?' A touch early.':' A touch late.'):''),r.feet>=250?'good':'');}
  const my=tok;S.got.push(g);save();hud();card();const wait=()=>{if(tok!==my||!S)return;if(fl||ph==='fly'){setTimeout(wait,120);return;}setTimeout(()=>{if(tok===my&&S)ready();},r.k==='hr'?700:350);};setTimeout(wait,300);}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05)*(window.__ts||1);X.sparks.step(dt);X.dust.step(dt);const c=X.st.cam;
  if(ph==='set'){P.set-=dt;X.pk=1-Math.max(0,P.set)/1.05;const hw=pitcher(X.pk);X.ball.position.copy(hw);if(P.set<=0){ph='pitch';P.t=0;P.rel=hw.clone();hud();}}else if(X.pk>=1&&X.pk<1.5&&ph!=='ready'){X.pk=Math.min(1.5,X.pk+dt/.95);pitcher(X.pk);}else if(X.pk>0&&ph==='ready'){X.pk=Math.max(0,X.pk-dt*2.4);pitcher(Math.min(.3,X.pk*.2));}
  X.field.forEach(f=>fieldPose(f,dt,now));
  if(ph==='pitch'){P.t+=dt;const p=P.p,u=P.t/p.T,q=SL.pos(p,Math.min(u,1.14));{const bl=Math.max(0,1-u*8);X.ball.position.set(q[0]+(P.rel.x-SL.REL[0])*bl,q[1]+(P.rel.y-SL.REL[1])*bl,q[2]+(P.rel.z-SL.REL[2])*bl);}X.ball.rotation.x-=dt*40;
    const show=u>=S.D.show&&u<1;X.tgt.visible=X.tgt2.visible=show;if(show){X.tgt.position.set(p.x,p.y,0);X.tgt2.position.set(p.x,p.y,0);const k=1+(1-u)*2.2;X.tgt.scale.set(k,k,1);}
    if(sw&&!sw.done&&P.t>=sw.at)contact();
    if(ph==='pitch'&&u>=1.14){X.ball.visible=false;X.tgt.visible=X.tgt2.visible=false;SND.thud(.25);const inZ=Math.abs(p.x)<=SL.ZONE.x+.04&&p.y>=SL.ZONE.y0-.04&&p.y<=SL.ZONE.y1+.04;
      if(sw){const r=sw.res,why={early:'Too early.',late:'Too late.',over:'Over the top of it.',under:'Under it.',inside:'It was farther inside.',outside:'It was farther outside.'}[r.why]||'Missed.';big('Swing and a miss','no',1000);say(why+(p.type!=='fast'?' That was a '+p.type+'.':''),'warn');ph='rest';record({k:'miss',pts:0});}
      else{say(inZ?'You let a strike go by.':'Ball. Good eye, but no points for taking.','warn');ph='rest';record({k:'take',pts:0});}}}
  if(sw){sw.t+=dt;batPose(Math.min(1,sw.t/.2));}else batPose(0);
  if(ph==='foul'&&fl){fl.t+=dt;fl.v.y-=9.8*dt;X.ball.position.addScaledVector(fl.v,dt);if(fl.t>=fl.T){X.ball.visible=false;big('Foul','blue',800);say(sw.res.why==='early'?'Foul: you were early and pulled it.':sw.res.why==='late'?'Foul: you were late.':'Just a piece of it. Foul.');fl=null;ph='rest';record({k:'foul',pts:0});}}
  if(ph==='fly'&&fl){fl.t+=dt*fl.sp;const r=fl.r,Pp=fl.fp.P,f=fl.t*60,i=Math.min(Pp.length-1,Math.floor(f)),j=Math.min(Pp.length-1,i+1),k=f-Math.floor(f),s=Pp[i][0]+(Pp[j][0]-Pp[i][0])*k,y=Pp[i][1]+(Pp[j][1]-Pp[i][1])*k;
    X.ball.position.set(fl.from.x*Math.max(0,1-s/3)+fl.dir.x*s,y,fl.dir.z*s);X.ball.rotation.x+=dt*26;X.ball.scale.setScalar(1+Math.min(5,s*.045));if(!fl.called&&Math.random()<.6)X.dust.emit(X.ball.position,V(0,0,0),.15,1);
    if(!fl.called){$('big').textContent=Math.round(Math.min(s,r.d)*SL.FT)+' ft';$('big').className='g3big on blue';if(f>=fl.fp.land-1)landed();}
    if(f>=Pp.length-1){fl.hold+=dt;if(fl.hold>.55){X.ball.visible=r.k!=='hr';fl=null;ph='rest';}}}
  /* the view rises behind the plate and turns smoothly to follow a hit, then eases home */
  {const goal=ph==='fly'?1:0;camK+=(goal-camK)*Math.min(1,dt*(goal?3.2:1.9));const k=camK*camK*(3-2*camK),bp=X.ball.position,far=Math.hypot(bp.x,bp.z);
    if(ph==='fly')X.lookS.lerp(bp,Math.min(1,dt*7));else X.lookS.lerp(X.home.l,Math.min(1,dt*2.4));
    if(k>.002||X.lookS.distanceToSquared(X.home.l)>.01){const hp=V(X.lookS.x*.1,4.5+Math.min(16,far*.1),CAM+3.5);c.position.lerpVectors(X.home.p,hp,k);c.lookAt(X.lookS);c.fov=30+k*4;}else{c.position.copy(X.home.p);c.lookAt(X.home.l);c.fov=30;}c.updateProjectionMatrix();}
  X.shadow.visible=X.ball.visible;X.shadow.position.set(X.ball.position.x,.02,X.ball.position.z);const on=ph==='ready'||ph==='set'||ph==='pitch';X.ring.visible=X.ringO.visible=on;if(on)X.ring.material.opacity=.75+.2*Math.sin(now/200);
  X.st.dirty=true;}
function end(){const D=S.D,sc=SL.total(S.got),res=sc>D.rival.score?'w':sc===D.rival.score?'t':'l';S.st='done';S.sv={st:'done',res,score:sc,got:S.got,p:Math.max(0,20000-sc),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';hud();card();
  if(res==='w'){SND.crowd(.25,2.4);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},900);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival,got=sv.got||[];$('big').className='g3big';hud();card();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You out-slugged '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' hit it farther',big:sv.score+' ft',badge:R.name+' '+R.score+' ft',
    stats:[[String(got.filter(g=>g.k==='hr').length),'Home runs'],[Math.max(0,...got.map(g=>g.feet||0))+' ft','Longest'],[got.filter(g=>g.k==='hit'||g.k==='hr').length+'/'+D.n,'Fair hits']],note:'Meet the ball a little below its middle to lift it. Swing just before it reaches the plate.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Slugger ⚾ ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${(sv.got||[]).map(g=>g.k==='hr'?'💥':g.k==='hit'?(g.feet>=250?'🟩':'🟨'):g.k==='foul'?'🟦':'⬛').join('')}\n${sv.score} ft · ${(sv.got||[]).filter(g=>g.k==='hr').length} HR ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'· '+R.name+' had '+R.score}\nTen pitches. Swing away. https://kiwisart.com/slugger/`;}
function go(){if(ph==='ready')pitch();else if(ph==='pitch')swing();}
function bind(cv){const cl=()=>{bat.x=Math.max(-.42,Math.min(.42,bat.x));bat.y=Math.max(.3,Math.min(1.3,bat.y));ringDraw();},mpp=()=>{const c=X.st.cam;return 2*Math.tan(30*Math.PI/360)*CAM/cv.clientHeight;};
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play')return;e.preventDefault();if(e.pointerType==='mouse'){go();return;}try{cv.setPointerCapture(e.pointerId);}catch(_){}drag={x:e.clientX,y:e.clientY,bx:bat.x,by:bat.y};});
  cv.addEventListener('pointermove',e=>{if(!S||S.st!=='play'||camK>.3)return;const k=mpp();if(e.pointerType==='mouse'){const r=cv.getBoundingClientRect(),p=S3D.pick(e,cv,X.st.cam,V(0,0,0),V(0,0,1));if(p){bat.x=p.x;bat.y=p.y;cl();}}else if(drag){bat.x=drag.bx+(e.clientX-drag.x)*k*1.25;bat.y=drag.by-(e.clientY-drag.y)*k*1.25;cl();}});
  const up=()=>{drag=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);$('bGo').addEventListener('pointerdown',e=>{e.preventDefault();go();});$('bGo').addEventListener('click',e=>{if(e.detail===0)go();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase(),st=.025;if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat)go();}else if(k==='arrowleft'){e.preventDefault();bat.x-=st;cl();}else if(k==='arrowright'){e.preventDefault();bat.x+=st;cl();}else if(k==='arrowup'){e.preventDefault();bat.y+=st;cl();}else if(k==='arrowdown'){e.preventDefault();bat.y-=st;cl();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get P(){return P;},get camK(){return camK;},bat,SL,pitch,swing,go,auto:(dt,ex,ey)=>{if(ph!=='pitch'||sw)return false;const p=P.p;bat.x=p.x+(ex||0);bat.y=p.y-S.D.bar*.12+(ey||0);ringDraw();swing(dt||0);return true;},open:openLevel};
