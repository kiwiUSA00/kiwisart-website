/* Slugger: the page. A ballpark at dusk seen from behind the plate. Drag to move the bat's sweet spot (the ring), press Pitch,
   then press Swing just before the ball arrives. Good contact sends the view up to follow the ball out. */
G={P0:'kslug1-',TABLE:'slugger_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:SL.CFG[n].t,sub:['Slow and straight · target shown','Quicker · a curve or two','Fast · late target','Faster · no target shown'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':sv.res==='t'?'Tied · ':'')+sv.score+' ft':sv&&sv.st==='play'?'In progress · '+(sv.score||0)+' ft':'',
  fmtScore:p=>(20000-p)+' ft',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,drag=null,P=null,fl=null,sw=null,camK=0;
const bat={x:0,y:.8},HANDS=[.56,.9,.4],BATL=.86,MOUND=-18.4;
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
  if(!X){X={st:S3D.stage(cv,{bloom:.2,exposure:.85,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();}});
    const T=THREE,sc=new T.Scene();S3D.atmos(sc,X.st,{az:150,el:9,at:[0,0,-40],box:60,ground:0x3f8f3c,seed:5,fogNear:260,fogFar:1500,turbidity:6,rayleigh:2.2,sunPower:2.2,clouds:6});S3D.lens(cv.parentNode);
    const gr=new T.Mesh(new T.PlaneGeometry(260,260),S3D.std(0xffffff,{map:fieldTex(),roughness:1}));gr.rotation.x=-Math.PI/2;gr.position.set(0,0,-110);gr.receiveShadow=true;sc.add(gr);
    const far=new T.Mesh(new T.PlaneGeometry(1600,1600),S3D.std(0x2c3a2e,{roughness:1}));far.rotation.x=-Math.PI/2;far.position.y=-.05;sc.add(far);
    /* the outfield wall, then stands full of people, light towers and a scoreboard */
    const wallM=S3D.std(0x1f5a3c,{roughness:.8}),crowd=S3D.tex(256,128,(x,W,H)=>{x.fillStyle='#232833';x.fillRect(0,0,W,H);const R=S3D.rng(21),cs=['#e5484d','#f2c12e','#3f9bdc','#f4f1ea','#4fbf63','#f0871c','#b9bec6'];for(let j=0;j<9;j++)for(let i=0;i<40;i++){if(R()<.12)continue;x.fillStyle=cs[Math.floor(R()*cs.length)];x.fillRect(i*6.4+(j%2)*3,j*14+5,4,7);x.fillStyle='#d8b090';x.fillRect(i*6.4+(j%2)*3+1,j*14+2,2.4,3);}},[3,1]);
    const crowdM=new T.MeshBasicMaterial({map:crowd,color:0xbfc3cc});
    for(let a=-50;a<=50;a+=5){const r=SL.fence(a)+.5,th=a*Math.PI/180,seg=new T.Mesh(new T.BoxGeometry(r*.0885,3.4,.5),wallM);seg.position.set(Math.sin(th)*r,1.7,-Math.cos(th)*r);seg.rotation.y=-th;sc.add(seg);
      const stn=new T.Mesh(new T.PlaneGeometry((r+16)*.089,15),crowdM);stn.position.set(Math.sin(th)*(r+14),9.5,-Math.cos(th)*(r+14));stn.rotation.y=-th;stn.rotation.x=.5;sc.add(stn);}
    const pole=S3D.std(0x4a4f57,{metalness:.6,roughness:.5});X.lamps=[];[-38,-14,14,38].forEach(a=>{const th=a*Math.PI/180,r=SL.fence(a)+34;sc.add(S3D.cyl(.6,.8,44,pole,Math.sin(th)*r,22,-Math.cos(th)*r,8));const pn=new T.Mesh(new T.PlaneGeometry(13,7),new T.MeshBasicMaterial({color:0xfff6da}));pn.position.set(Math.sin(th)*r,46,-Math.cos(th)*r+.5);pn.rotation.y=-th;sc.add(pn);const gl=S3D.glow(0xfff2c8,46);gl.position.copy(pn.position);sc.add(gl);});
    const sb=new T.Mesh(new T.PlaneGeometry(34,13),new T.MeshBasicMaterial({map:S3D.tex(512,196,(x,W,H)=>{x.fillStyle='#0d1420';x.fillRect(0,0,W,H);x.strokeStyle='#ffd23f';x.lineWidth=8;x.strokeRect(6,6,W-12,H-12);x.font='900 92px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd23f';x.fillText('KIWI PARK',W/2,H/2+4);})}));sb.position.set(0,27,-(SL.fence(0)+30));sc.add(sb);
    /* mound, plate, strike zone frame */
    const md=new T.Mesh(new T.CylinderGeometry(1.2,2.8,.26,28),S3D.std(0xb98753,{roughness:1}));md.position.set(0,.13,MOUND);md.receiveShadow=true;sc.add(md);sc.add(S3D.box(.6,.03,.15,S3D.std(0xf4f4f0,{roughness:.6}),0,.27,MOUND));
    const hp=new T.Shape();hp.moveTo(-.216,0);hp.lineTo(.216,0);hp.lineTo(.216,.216);hp.lineTo(0,.432);hp.lineTo(-.216,.216);hp.closePath();const plate=new T.Mesh(new T.ShapeGeometry(hp),S3D.std(0xf6f6f2,{roughness:.6}));plate.rotation.x=-Math.PI/2;plate.position.set(0,.012,-.22);sc.add(plate);
    const Z=SL.ZONE;sc.add(S3D.line([V(-Z.x,Z.y0,0),V(Z.x,Z.y0,0),V(Z.x,Z.y1,0),V(-Z.x,Z.y1,0),V(-Z.x,Z.y0,0)],0xffffff,{opacity:.55}));
    /* pitcher */
    X.pit=S3D.person({h:1.86,shirt:0xf4f4f0,hoops:null,collar:0x1f3a5f,shorts:0xf4f4f0,long:true,sleeves:'short',boots:0x16181c,cap:0x1f3a5f,seed:6});X.pit.position.set(0,.26,MOUND);sc.add(X.pit);
    /* ball, shadow, trail of dust on contact, bat, the sweet-spot ring and the crossing target */
    X.ball=new T.Mesh(new T.SphereGeometry(.052,16,12),S3D.std(0xffffff,{roughness:.6,emissive:0xffffff,emissiveIntensity:.55,map:S3D.tex(64,32,(x,W,H)=>{x.fillStyle='#f7f4ec';x.fillRect(0,0,W,H);x.strokeStyle='#c8372d';x.lineWidth=2.5;x.beginPath();x.moveTo(0,8);x.bezierCurveTo(16,20,48,-4,64,8);x.moveTo(0,24);x.bezierCurveTo(16,12,48,36,64,24);x.stroke();})}));X.ball.castShadow=true;X.ball.visible=false;sc.add(X.ball);
    X.shadow=S3D.blob(.1,.5);X.shadow.visible=false;sc.add(X.shadow);X.bat=mkBat();sc.add(X.bat);
    const fm=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,depthTest:false});
    X.ring=new T.Mesh(new T.RingGeometry(.88,1,44),fm(0xffd23f,.95));X.ringO=new T.Mesh(new T.RingGeometry(.84,1.04,44),fm(0x141414,.5));X.tgt=new T.Mesh(new T.RingGeometry(.03,.05,24),fm(0xffffff,.95));X.tgt2=new T.Mesh(new T.CircleGeometry(.014,12),fm(0xffffff,.95));[X.ringO,X.ring,X.tgt,X.tgt2].forEach((m,i)=>{m.renderOrder=5+i;sc.add(m);});
    X.sparks=S3D.spray(180,{size:.5,life:1.1,gravity:3,color:0xffd35a,opacity:1});sc.add(X.sparks);X.dust=S3D.spray(60,{size:.09,life:.4,gravity:2,color:0xf1e3c8,opacity:.9});sc.add(X.dust);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(30,w/h,.08,3000);X.home={p:V(0,1.28,3.3),l:V(0,.8,-17)};}
  X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();X.st.cam.position.copy(X.home.p);X.st.cam.lookAt(X.home.l);X.ball.visible=false;pitcher(0);batPose(0);X.st.dirty=true;}
/* the pitcher's arm through the wind-up and throw: k from 0 (set) to 1 (released) */
function pitcher(k){const p=X.pit,h=1.86,e=k<.5?k*2:1,f=k<.5?0:(k-.5)*2;p.rotation.y=Math.sin(Math.min(1,k*1.4)*Math.PI)*-.9;
  try{S3D.reach(p,'R',V(-.12+.5*e-.25*f,h*(.62+.28*e+.08*f),.12-.5*e+1.05*f),V(.4,-.6,-.4));S3D.reach(p,'L',V(.14,h*(.6+.1*e-.12*f),.26+.1*e),V(-.5,-.7,.2));}catch(_){}
  p.position.z=MOUND+.5*Math.max(0,k-.45);}
/* the bat: s from 0 (cocked) to 1 (followed through); the barrel passes through the ring half way */
function batPose(s){const e=s<.5?2*s*s:1-Math.pow(-2*s+2,2)/2,a=(-55+e*255)*Math.PI/180,tilt=.95*(1-Math.min(1,s*2.6))+.55*Math.max(0,(s-.68)/.32),H=V(HANDS[0],HANDS[1]+(bat.y-.8)*.9*Math.sin(Math.min(1,s*2)*Math.PI/2)*(s<.6?1:1-(s-.6)*.6),HANDS[2]-.3*Math.sin(e*Math.PI));
  let dir=V(-Math.sin(a),tilt,-Math.cos(a)).normalize();if(s>.3&&s<.7){/* at contact the barrel is on the ring */const tip=V(bat.x-.05,bat.y,0),d2=tip.clone().sub(H).normalize(),w=1-Math.abs(s-.5)/.2;dir.lerp(d2,Math.max(0,w)).normalize();}
  X.bat.position.copy(H);X.bat.quaternion.setFromUnitVectors(V(0,1,0),dir);}
function ringDraw(){const r=S.D.bar;[X.ring,X.ringO].forEach(m=>{m.position.set(bat.x,bat.y,0);m.scale.set(r,r,1);});X.st.dirty=true;}
function ready(){if(!S||S.st!=='play')return;if(S.got.length>=S.D.n){end();return;}ph='ready';P=null;fl=null;sw=null;X.ball.visible=false;X.tgt.visible=X.tgt2.visible=false;pitcher(0);batPose(0);ringDraw();hud();card();}
function pitch(){if(!S||ph!=='ready')return;P={p:S.D.P[S.got.length],t:0,set:.85};ph='set';hud();say('Here it comes…');}
function swing(dtForce){if(!S||ph!=='pitch'||sw)return;const p=P.p,dt=dtForce==null?(P.t+SL.LEAD)-p.T:dtForce;sw={t:0,dt,res:SL.swing(S.D,p,dt,bat.x,bat.y),done:false,at:dtForce==null?P.t+SL.LEAD:p.T+dtForce};SND.noise({f:500,f2:1400,q:.5,d:.16,g:.12});hud();}
function contact(){const r=sw.res,p=P.p;sw.done=true;if(r.k==='miss'){SND.noise({f:900,q:.5,d:.1,g:.06});return;}
  SND.tone({f:r.k==='foul'?700:1150,f2:r.k==='foul'?400:600,d:.07,g:.35,type:'square'});SND.noise({f:2600,q:1,d:.05,g:.3});X.dust.emit(V(p.x,p.y,0),V(0,.5,-1),1.5,8);
  if(r.k==='foul'){fl={foul:true,t:0,T:.8,a:V(p.x,p.y,0),v:V((r.why==='late'?1:r.why==='early'?-1:.3)*14,9,r.why==='tip'?6:-8)};ph='foul';return;}
  const th=r.spray*Math.PI/180;fl={r,t:0,T:SL.hang(r),dir:V(Math.sin(th),0,-Math.cos(th)),from:V(p.x,p.y,0)};ph='fly';if(r.q>.55)SND.crowd(.12,1.5);}
function record(g){S.got.push(g);save();hud();card();const my=tok;setTimeout(()=>{if(tok===my&&S)ready();},g.k==='hr'?1700:g.k==='hit'?1200:950);}
function landed(){const r=fl.r,g={k:r.k,feet:r.feet,pts:r.pts,sp:Math.round(r.spray),la:Math.round(r.la)};ph='rest';
  if(r.k==='hr'){big('Home run! '+r.feet+' ft','',1900);SND.chime();SND.crowd(.3,2.4);if(!calm())confetti(60);const e=X.ball.position.clone();[0,1,2].forEach(i=>setTimeout(()=>{if(X)X.sparks.emit(e.clone().add(V((i-1)*14,16+i*5,0)),V(0,2,0),14,50);},i*260));say('Gone! '+r.feet+' feet, plus 100 for the home run.','good');}
  else{big(r.feet+' ft',r.feet>=250?'':'blue');SND.thud(.3);say(r.la<7?'A ground ball, '+r.feet+' feet. Get under it a little.':r.la>46?'Popped up, '+r.feet+' feet. You were too far under it.':r.d>r.fence-12?'Off the wall! '+r.feet+' feet.':r.feet+' feet.'+(Math.abs(r.dt)>S.D.W*.5?(r.dt<0?' A touch early.':' A touch late.'):''),r.feet>=250?'good':'');}
  record(g);}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.sparks.step(dt);X.dust.step(dt);const c=X.st.cam;
  if(ph==='set'){P.set-=dt;pitcher(1-Math.max(0,P.set)/.85);if(P.set<=0){ph='pitch';P.t=0;X.ball.visible=true;hud();}}
  if(ph==='pitch'){P.t+=dt;const p=P.p,u=P.t/p.T,q=SL.pos(p,Math.min(u,1.14));X.ball.position.set(q[0],q[1],q[2]);X.ball.rotation.x-=dt*40;pitcher(Math.max(0,1-P.t*2.5)*.0+1);
    const show=u>=S.D.show&&u<1;X.tgt.visible=X.tgt2.visible=show;if(show){X.tgt.position.set(p.x,p.y,0);X.tgt2.position.set(p.x,p.y,0);const k=1+(1-u)*2.2;X.tgt.scale.set(k,k,1);}
    if(sw&&!sw.done&&P.t>=sw.at)contact();
    if(ph==='pitch'&&u>=1.14){X.ball.visible=false;X.tgt.visible=X.tgt2.visible=false;SND.thud(.25);const inZ=Math.abs(p.x)<=SL.ZONE.x+.04&&p.y>=SL.ZONE.y0-.04&&p.y<=SL.ZONE.y1+.04;
      if(sw){const r=sw.res,why={early:'Too early.',late:'Too late.',over:'Over the top of it.',under:'Under it.',inside:'It was farther inside.',outside:'It was farther outside.'}[r.why]||'Missed.';big('Swing and a miss','no',1000);say(why+(p.type!=='fast'?' That was a '+p.type+'.':''),'warn');ph='rest';record({k:'miss',pts:0});}
      else{say(inZ?'You let a strike go by.':'Ball. Good eye, but no points for taking.','warn');ph='rest';record({k:'take',pts:0});}}}
  if(sw){sw.t+=dt;batPose(Math.min(1,sw.t/.2));if(sw.t>.9&&ph==='ready'){sw=null;batPose(0);}}
  if(ph==='foul'&&fl){fl.t+=dt;fl.v.y-=9.8*dt;X.ball.position.addScaledVector(fl.v,dt);if(fl.t>=fl.T){X.ball.visible=false;big('Foul','blue',800);say(sw.res.why==='early'?'Foul: you were early and pulled it.':sw.res.why==='late'?'Foul: you were late.':'Just a piece of it. Foul.');fl=null;ph='rest';record({k:'foul',pts:0});}}
  if(ph==='fly'&&fl){fl.t+=dt;const r=fl.r,u=Math.min(1,fl.t/fl.T),s=r.d*(1-Math.pow(1-u,1.6)),y=SL.height(r,s)+(1-u)*0;X.ball.position.set(fl.from.x+fl.dir.x*s,Math.max(.04,y*(1-s/r.d)+fl.from.y*(1-Math.min(1,s/4))*0+y*(s/r.d)),fl.dir.z*s);X.ball.rotation.x+=dt*30;
    $('big').textContent=Math.round(s*SL.FT)+' ft';$('big').className='g3big on blue';if(u>=1){landed();fl=null;}}
  /* the view lifts to follow a hit, then comes home */
  const goal=ph==='fly'?1:0;if(Math.abs(goal-camK)>.001||ph==='fly'){camK+=(goal-camK)*Math.min(1,dt*(goal?4:2.6));const k=camK*camK*(3-2*camK),bp=X.ball.position;if(k>.002){const hp=V(bp.x*.12,6+bp.y*.25,7),hl=ph==='fly'||X.ball.visible?bp.clone():X.lastL||X.home.l;X.lastL=hl.clone();c.position.lerpVectors(X.home.p,hp,k);c.lookAt(X.home.l.clone().lerp(hl,k));c.fov=30+k*6;}else{c.position.copy(X.home.p);c.lookAt(X.home.l);c.fov=30;}c.updateProjectionMatrix();}
  X.shadow.visible=X.ball.visible;X.shadow.position.set(X.ball.position.x,.02,X.ball.position.z);const on=ph==='ready'||ph==='set'||ph==='pitch';X.ring.visible=X.ringO.visible=on;X.bat.visible=camK<.5;if(on)X.ring.material.opacity=.75+.2*Math.sin(now/200);
  X.st.dirty=true;}
function end(){const D=S.D,sc=SL.total(S.got),res=sc>D.rival.score?'w':sc===D.rival.score?'t':'l';S.st='done';S.sv={st:'done',res,score:sc,got:S.got,p:Math.max(0,20000-sc),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';hud();card();
  if(res==='w'){SND.crowd(.25,2.4);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},900);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival,got=sv.got||[];$('big').className='g3big';hud();card();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.res==='w'?'You out-slugged '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' hit it farther',big:sv.score+' ft',badge:R.name+' '+R.score+' ft',
    stats:[[String(got.filter(g=>g.k==='hr').length),'Home runs'],[Math.max(0,...got.map(g=>g.feet||0))+' ft','Longest'],[got.filter(g=>g.k==='hit'||g.k==='hr').length+'/'+D.n,'Fair hits']],note:'Meet the ball a little below its middle to lift it. Swing just before it reaches the plate.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,R=S.D.rival;return `Slugger ⚾ ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${(sv.got||[]).map(g=>g.k==='hr'?'💥':g.k==='hit'?(g.feet>=250?'🟩':'🟨'):g.k==='foul'?'🟦':'⬛').join('')}\n${sv.score} ft · ${(sv.got||[]).filter(g=>g.k==='hr').length} HR ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'· '+R.name+' had '+R.score}\nTen pitches. Swing away. https://kiwisart.com/slugger/`;}
function go(){if(ph==='ready')pitch();else if(ph==='pitch')swing();}
function bind(cv){const cl=()=>{bat.x=Math.max(-.42,Math.min(.42,bat.x));bat.y=Math.max(.3,Math.min(1.3,bat.y));ringDraw();},mpp=()=>{const c=X.st.cam;return 2*Math.tan(30*Math.PI/360)*3.3/cv.clientHeight;};
  cv.addEventListener('pointerdown',e=>{if(!S||S.st!=='play')return;e.preventDefault();if(e.pointerType==='mouse'){go();return;}try{cv.setPointerCapture(e.pointerId);}catch(_){}drag={x:e.clientX,y:e.clientY,bx:bat.x,by:bat.y};});
  cv.addEventListener('pointermove',e=>{if(!S||S.st!=='play'||camK>.3)return;const k=mpp();if(e.pointerType==='mouse'){const r=cv.getBoundingClientRect(),p=S3D.pick(e,cv,X.st.cam,V(0,0,0),V(0,0,1));if(p){bat.x=p.x;bat.y=p.y;cl();}}else if(drag){bat.x=drag.bx+(e.clientX-drag.x)*k*1.25;bat.y=drag.by-(e.clientY-drag.y)*k*1.25;cl();}});
  const up=()=>{drag=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);$('bGo').addEventListener('pointerdown',e=>{e.preventDefault();go();});$('bGo').addEventListener('click',e=>{if(e.detail===0)go();});
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase(),st=.025;if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat)go();}else if(k==='arrowleft'){e.preventDefault();bat.x-=st;cl();}else if(k==='arrowright'){e.preventDefault();bat.x+=st;cl();}else if(k==='arrowup'){e.preventDefault();bat.y+=st;cl();}else if(k==='arrowdown'){e.preventDefault();bat.y-=st;cl();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get P(){return P;},get camK(){return camK;},bat,SL,pitch,swing,go,auto:(dt,ex,ey)=>{if(ph!=='pitch'||sw)return false;const p=P.p;bat.x=p.x+(ex||0);bat.y=p.y-S.D.bar*.12+(ey||0);ringDraw();swing(dt||0);return true;},open:openLevel};
