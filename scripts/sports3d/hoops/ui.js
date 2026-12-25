/* Hoops: the page. A gym, five spots round the arc, three balls at each. Pull down on the picture to load the shot (farther = harder),
   slide left or right to aim, and let go. The dotted arc shows the start of the flight. */
G={P0:'khoops1-',TABLE:'hoops_scores',LV:['easy','medium','hard','insane'].map((n,i)=>({n,t:HP.CFG[n].t,sub:['Close in · long aiming arc','Mid-range','From the three-point line · short arc','Deep · barely any arc'][i]})),
  sub:(L,sv)=>sv&&sv.st==='done'?(sv.res==='w'?'Won · ':sv.res==='t'?'Tied · ':'')+sv.score+' pts':sv&&sv.st==='play'?'In progress · '+(sv.score||0)+' pts':'',
  fmtScore:p=>(100-p)+' pts',open:openLevel,again:()=>openLevel('medium',true),leave:()=>{ph='idle';tok++;SND.stopAll();},share:()=>shareTxt()};
let S=null,X=null,ph='idle',tok=0,drag=null,sh=null,mv=null,tails=[];
const aim={da:0,v:7,lo:6,hi:9};
function say(t,cls){const m=$('msg');m.textContent=t;m.className='status'+(cls?' '+cls:'');}
function big(t,cls,ms){const b=$('big');b.textContent=t;b.className='g3big on'+(cls?' '+cls:'');clearTimeout(big.t);big.t=setTimeout(()=>{b.className='g3big';},ms||1000);}
const secs=()=>Math.round(S.t+(Date.now()-S.t0)/1000),V3=a=>new THREE.Vector3(a[0],a[1],a[2]);
function save(){if(S.prac||S.st!=='play')return;ls.set(keyOf(S.lv),{st:'play',got:S.got,score:S.score,t:secs()});}
function openLevel(lv,prac){tok++;const seed=prac?newSeed()%100000+500:20261206+DAY,sv=prac?null:savedOf(lv),D=HP.day(seed,lv);
  S={lv,prac:!!prac,seed,D,st:sv&&sv.st==='done'?'done':'play',got:[],score:0,t:0,t0:Date.now(),sv,sol:[]};
  if(sv&&sv.got){S.got=sv.got.slice(0,D.total);S.score=S.got.reduce((a,g,i)=>a+(g?HP.worth(D,i):0),0);S.t=sv.t||0;}
  ph='idle';sh=null;mv=null;tails=[];$('dayChip').textContent=(prac?'Practice · ':'')+D.C.t+(prac?'':' · #'+(DAY+1));showGame();scene();hud();firstHow(G.P0);
  if(S.st==='done'){ph='over';camAt(4,1);setTimeout(()=>{if(S&&S.st==='done'&&!isHome())finish(true);},400);return;}
  camAt(spotNow(),1);if(!S.got.length)say('Beat '+D.rival.name+'’s '+D.rival.score+'. Pull down on the picture to load a shot, slide to aim, let go to shoot.');ready(true);}
const spotNow=()=>Math.min(4,Math.floor(S.got.length/S.D.per));
function hud(){const D=S.D,n=S.got.length,done=S.st==='done';$('gSpot').textContent=(Math.min(4,Math.floor(Math.min(n,D.total-1)/D.per))+1)+'/5';$('gScore').textContent=S.score;$('gRiv').textContent=D.rival.score;$('gRivN').textContent=D.rival.name;$('bRes').hidden=!done;
  const k=n%D.per;$('gBalls').innerHTML=done?'–':[0,1,2].map(i=>'<i class="'+(i<k?'used':i===D.per-1?'gold':'')+'"></i>').join('');const on=ph==='aim';['bAl','bAr','bPm','bPp','bGo'].forEach(id=>$(id).disabled=!on);}
/* ---------- the scene ---------- */
function courtTex(){/* 18 m square of floor centered 6 m out from the hoop */return S3D.tex(1024,1024,(x,W,H)=>{const sc=W/18,px=v=>W/2+v*sc,pz=z=>H/2+(z-6)*sc;
    for(let i=0;i<64;i++){const b=196+((i*37)%22);x.fillStyle='rgb('+b+','+(b-44)+','+(b-98)+')';x.fillRect(i*16,0,16,H);x.fillStyle='rgba(70,35,10,.25)';x.fillRect(i*16,0,1,H);}
    const R=S3D.rng(4);for(let i=0;i<500;i++){x.fillStyle='rgba(70,35,10,'+(.05+R()*.08)+')';x.fillRect(Math.floor(R()*64)*16,R()*H,16,1.5);}S3D.noise(x,W,H,5000,['rgba(255,255,255,.03)','rgba(0,0,0,.05)'],2,8);
    x.fillStyle='rgba(31,79,154,.85)';x.fillRect(px(-2.45),pz(-1.2),4.9*sc,5.8*sc);x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(px(-2.45),pz(-1.2),4.9*sc,5.8*sc);
    x.beginPath();x.arc(px(0),pz(4.6),1.8*sc,0,7);x.stroke();x.beginPath();x.arc(px(0),pz(0),1.25*sc,0,Math.PI);x.stroke();
    x.beginPath();x.arc(px(0),pz(0),6.75*sc,.2,Math.PI-.2);x.stroke();x.beginPath();x.moveTo(px(-6.62),pz(-1.2));x.lineTo(px(-6.62),pz(1.35));x.moveTo(px(6.62),pz(-1.2));x.lineTo(px(6.62),pz(1.35));x.stroke();
    x.beginPath();x.moveTo(0,pz(-1.2));x.lineTo(W,pz(-1.2));x.stroke();});}
function ballTex(){return S3D.tex(256,128,(x,W,H)=>{x.fillStyle='#d9661c';x.fillRect(0,0,W,H);S3D.noise(x,W,H,5000,['rgba(0,0,0,.14)','rgba(255,200,150,.08)'],1.2,2.4);x.strokeStyle='#1c1410';x.lineWidth=4;x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.moveTo(W/4,0);x.lineTo(W/4,H);x.moveTo(W*3/4,0);x.lineTo(W*3/4,H);x.stroke();
    x.beginPath();x.moveTo(0,H*.18);x.bezierCurveTo(W*.2,H*.4,W*.3,H*.4,W*.5,H*.18);x.bezierCurveTo(W*.7,H*-.04,W*.8,H*-.04,W,H*.18);x.moveTo(0,H*.82);x.bezierCurveTo(W*.2,H*.6,W*.3,H*.6,W*.5,H*.82);x.bezierCurveTo(W*.7,H*1.04,W*.8,H*1.04,W,H*.82);x.stroke();});}
/* real people in the lower rows of a stand: one body and one head each, drawn in two batches; they hop when the crowd cheers */
function crowd3D(st,w,o,nrows,sp,seed,dim){const T=THREE,R=S3D.rng(seed),n=Math.max(1,Math.floor((w-1)/sp)),tot=n*nrows,bg=new T.CylinderGeometry(.16,.21,.58,7),hg=new T.SphereGeometry(.125,9,7),ag=new T.CylinderGeometry(.045,.05,.42,5);
  const mk=g=>{const m=new T.InstancedMesh(g,S3D.std(0xffffff,{roughness:.9}),tot);m.castShadow=false;m.receiveShadow=false;st.add(m);return m;},bm=mk(bg),hm=mk(hg),am=mk(ag),M=new T.Matrix4(),C=new T.Color(),seats=[],cs=[0xc0392b,0xf2c94c,0xf4f4f0,0x2d6cdf,0x39404d,0x3f9b5b,0xe67e22,0x7b4fb0,0x8a9099,0x1e6e7a],sk=[0xf0c9a4,0xd9a47a,0xa8744f,0x6d4a32];let k=0;
  for(let i=0;i<nrows;i++)for(let j=0;j<n;j++){const x=-w/2+.5+(j+.5)*sp+(R()-.5)*.14,y=o.base+o.rise*i,z=-i*o.run+.1,s=.88+R()*.24,c=cs[Math.floor(R()*cs.length)];seats.push([x,y,z,s,R()*6.28,R()<.45?1:.35]);bm.setColorAt(k,C.setHex(c).multiplyScalar(dim||1));hm.setColorAt(k,C.setHex(sk[Math.floor(R()*4)]).multiplyScalar(dim||1));am.setColorAt(k,C.setHex(c).multiplyScalar((dim||1)*.9));k++;}
  [bm,hm,am].forEach(m=>{if(m.instanceColor)m.instanceColor.needsUpdate=true;});let pi=0;st.children.forEach(c=>{if(c.isMesh&&c.geometry&&c.geometry.type==='PlaneGeometry'){if(pi<nrows)c.visible=false;pi++;}});
  const cr={bm,hm,am,seats,M,live:true};crowdMove(cr,0,0);return cr;}
function crowdMove(cr,k,now){if(!cr.live&&k<=0)return;cr.live=k>0;const M=cr.M,S=cr.seats;for(let i=0;i<S.length;i++){const q=S[i],up=k>0?k*q[5]*Math.abs(Math.sin(now/140+q[4]))*.3:0,s=q[3];M.makeScale(s,s,s);M.setPosition(q[0],q[1]+.3*s+up,q[2]);cr.bm.setMatrixAt(i,M);M.setPosition(q[0],q[1]+.74*s+up,q[2]);cr.hm.setMatrixAt(i,M);
    /* one arm goes up when they cheer */if(k>0&&q[5]===1){M.makeScale(s,s,s);M.setPosition(q[0]+.2*s,q[1]+.86*s+up,q[2]);}else{M.makeScale(.001,.001,.001);M.setPosition(q[0],q[1],q[2]);}cr.am.setMatrixAt(i,M);}
  cr.bm.instanceMatrix.needsUpdate=cr.hm.instanceMatrix.needsUpdate=cr.am.instanceMatrix.needsUpdate=true;}
function scene(){const cv=$('cv');if(!window.S3D){say('3D could not load. Check your connection and reload.','warn');return;}const fit=()=>{const a=sizeCv(1.06,1.3),w=$('g3wrap').clientWidth||a[0];return [w,Math.round(a[1]*w/a[0])];};const [w,h]=fit();
  if(!X){X={st:S3D.stage(cv,{bloom:.1,exposure:1,live:()=>!isHome()&&X&&ph!=='idle'&&ph!=='over'}),key:''};X.st.tick=tick;bind(cv);window.addEventListener('resize',()=>{if(X.st.cam&&S){const [w,h]=fit();X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();}});
    const T=THREE,sc=new T.Scene();S3D.indoor(sc,X.st,{at:[0,0,3],pos:[-5,13,7],box:13,intensity:.75,key:1.5,amb:.45,hemi:.6,bg:0x1b1f27,fogNear:60,fogFar:160});S3D.lens(cv.parentNode);
    const fl=new T.Mesh(new T.PlaneGeometry(18,18),S3D.std(0xffffff,{map:courtTex(),roughness:.2,envMapIntensity:.9}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,6);fl.receiveShadow=true;sc.add(fl);
    const fl2=new T.Mesh(new T.PlaneGeometry(80,80),S3D.std(0x8a5a36,{roughness:.5}));fl2.rotation.x=-Math.PI/2;fl2.position.y=-.01;sc.add(fl2);
    /* walls: painted block with a stripe, bleachers with a crowd, a banner */
    const wallT=S3D.tex(256,256,(x,W,H)=>{x.fillStyle='#e7e1d2';x.fillRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=0;i<5;i++){x.strokeStyle='rgba(0,0,0,.1)';x.strokeRect((i+(j%2)*.5)*64-32,j*32,64,32);}x.fillStyle='#1f4f9a';x.fillRect(0,H*.6,W,H*.11);S3D.noise(x,W,H,2000,['rgba(0,0,0,.04)'],2,5);},[6,2]);
    const wm=S3D.std(0xffffff,{map:wallT,roughness:.9,side:T.DoubleSide});[[0,-5.9,0,26],[0,17,Math.PI,26],[-13,6,Math.PI/2,24],[13,6,-Math.PI/2,24]].forEach(([px,pz,ry,wd])=>{const wl=new T.Mesh(new T.PlaneGeometry(wd,9),wm);wl.position.set(px,4.5,pz);wl.rotation.y=ry;sc.add(wl);});
    const ceil=new T.Mesh(new T.PlaneGeometry(26,23),S3D.std(0x2a2f38,{roughness:.9}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,9,6);sc.add(ceil);for(let i=0;i<3;i++)for(let j=0;j<3;j++){const lp=new T.Mesh(new T.PlaneGeometry(2.6,.7),new T.MeshBasicMaterial({color:0xfff6dc}));lp.rotation.x=Math.PI/2;lp.position.set(-7+i*7,8.97,-1+j*6.5);sc.add(lp);}
    const so={rows:4,rise:.6,run:.72,base:.7,roof:false};X.crowd=[];const std1=S3D.stand(25,Object.assign({seed:4},so));std1.position.set(0,0,-2.75);sc.add(std1);X.crowd.push(crowd3D(std1,25,so,4,.58,5));[-1,1].forEach(sd=>{const st2=S3D.stand(20,Object.assign({seed:6+sd},so));st2.rotation.y=sd*Math.PI/2;st2.position.set(-sd*10.2,0,6);sc.add(st2);X.crowd.push(crowd3D(st2,20,so,4,.58,9+sd));});
    const ban=new T.Mesh(new T.PlaneGeometry(5,1.1),new T.MeshBasicMaterial({map:S3D.tex(512,112,(x,W,H)=>{x.fillStyle='#1f4f9a';x.fillRect(0,0,W,H);x.fillStyle='#ffd23f';x.fillRect(0,0,W,8);x.fillRect(0,H-8,W,8);x.font='900 62px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText('KIWI’S GYM',W/2,H/2+3);})}));ban.position.set(0,7.2,-5.85);sc.add(ban);
    /* the hoop: stanchion, glass board, ring, net */
    const steel=S3D.std(0x2b3038,{metalness:.7,roughness:.4}),pad=S3D.std(0x1f4f9a,{roughness:.7});sc.add(S3D.box(.2,3.3,.2,steel,0,1.65,-2.1));sc.add(S3D.box(.26,1.9,.26,pad,0,.95,-2.1));const arm=S3D.box(.14,.14,1.8,steel,0,3.3,-1.25);arm.rotation.x=.1;sc.add(arm);
    const bbT=S3D.tex(256,160,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='rgba(235,245,255,.2)';x.fillRect(0,0,W,H);x.strokeStyle='#fff';x.lineWidth=9;x.strokeRect(4,4,W-8,H-8);x.lineWidth=7;x.strokeRect(W/2-42,H-76,84,62);});
    const bb=new T.Mesh(new T.BoxGeometry(HP.BB_W*2,HP.BB_Y1-HP.BB_Y0,.03),[0,0,0,0,1,1].map(k=>k?new T.MeshStandardMaterial({map:bbT,transparent:true,roughness:.1,metalness:0,envMapIntensity:1.4}):S3D.std(0xdfe6ee,{roughness:.3})));bb.position.set(0,HP.RIM_Y+(HP.BB_Y0+HP.BB_Y1)/2-3.05,HP.BB_Z-.015);sc.add(bb);
    const rimM=S3D.std(0xf0561c,{metalness:.5,roughness:.35,emissive:0x551400,emissiveIntensity:.3});X.rim=new T.Mesh(new T.TorusGeometry(HP.RIM_R,.016,10,48),rimM);X.rim.rotation.x=Math.PI/2;X.rim.position.set(0,HP.RIM_Y,0);X.rim.castShadow=true;sc.add(X.rim);sc.add(S3D.box(.14,.04,-HP.BB_Z-HP.RIM_R+.03,rimM,0,HP.RIM_Y-.02,(HP.BB_Z-HP.RIM_R)/2));
    const netT=S3D.tex(128,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=3;for(let i=-4;i<8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32+64,H);x.moveTo(i*32+64,0);x.lineTo(i*32,H);x.stroke();}},[5,1.6]);
    X.net=new T.Mesh(new T.CylinderGeometry(HP.RIM_R-.008,HP.RIM_R*.6,.46,28,8,true),new T.MeshBasicMaterial({map:netT,transparent:true,side:T.DoubleSide,depthWrite:false}));X.net.position.set(0,HP.RIM_Y-.24,0);sc.add(X.net);X.netBase=Float32Array.from(X.net.geometry.attributes.position.array);
    /* ball, its shadow, the aiming dots, the spot marker */
    X.plain=S3D.std(0xffffff,{map:ballTex(),roughness:.7});X.gold=S3D.std(0xffd23f,{map:ballTex(),roughness:.45,emissive:0x7a5200,emissiveIntensity:.5});X.bg=new T.SphereGeometry(HP.BALL,28,20);X.balls=[0,1,2,3].map(()=>{const m=new T.Mesh(X.bg,X.plain);m.castShadow=true;m.visible=false;sc.add(m);return m;});X.ball=X.balls[0];
    /* the shooter, and a rack holding the balls still to come at this spot */
    X.shooter=S3D.person({h:1.92,shirt:0xf4f4f0,hoops:null,collar:0x1f4f9a,shorts:0x1f4f9a,sleeves:'short',socks:0xf4f4f0,boots:0xf4f4f0,seed:3,num:7,numCol:'#1f4f9a'});sc.add(X.shooter);X.dip=.25;{const u=X.shooter.userData,h=1.92,blue=S3D.std(0x1f4f9a,{roughness:.8}),hb=new T.Mesh(new T.TorusGeometry(.059*h,.011*h,8,24),blue);hb.rotation.x=Math.PI/2;hb.scale.set(.93,1,1);hb.position.y=.028*h;if(u.head)u.head.add(hb);[u.elL,u.elR].forEach(e=>{const wb=new T.Mesh(new T.CylinderGeometry(.027*h,.025*h,.035*h,12),blue);wb.position.y=-.135*h;e.add(wb);});
      [u.footL,u.footR].forEach(ft=>{if(!ft)return;const st=new T.Mesh(new T.BoxGeometry(.05*h,.012*h,.1*h),S3D.std(0x1f4f9a,{roughness:.6}));st.position.set(0,-.004*h,-.05*h);ft.add(st);});
      const nm=new T.Mesh(new T.PlaneGeometry(.2*h,.045*h),new T.MeshBasicMaterial({transparent:true,map:S3D.tex(256,64,(x,W,H)=>{x.clearRect(0,0,W,H);x.font='900 44px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1f4f9a';x.fillText('KIWI',W/2,H/2+2);})}));nm.position.set(0,.3*h,.062*h);u.spine.add(nm);}
    const chrome=S3D.std(0xcfd4da,{metalness:1,roughness:.25});X.rack=new T.Group();[[-.16],[.16]].forEach(([dx])=>X.rack.add(S3D.box(.02,.02,.86,chrome,dx*.6,1.02,0)));[[-.38],[.38]].forEach(([dz])=>{X.rack.add(S3D.box(.24,.02,.02,chrome,0,1.02,dz));[-.1,.1].forEach(dx=>X.rack.add(S3D.box(.02,1.02,.02,chrome,dx,.51,dz)));});X.rackBalls=[0,1].map(i=>{const m=new T.Mesh(X.bg,X.plain);m.position.set(0,1.02+HP.BALL*.75,-.14+i*.27);m.castShadow=true;X.rack.add(m);return m;});sc.add(X.rack);
    X.shadow=S3D.blob(.2,.4);sc.add(X.shadow);X.dots=[];for(let i=0;i<15;i++){const d=new T.Mesh(new T.SphereGeometry(.05,10,8),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.95}));d.visible=false;sc.add(d);X.dots.push(d);}
    X.mark=new T.Mesh(new T.RingGeometry(.3,.38,32),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.8,depthWrite:false}));X.mark.rotation.x=-Math.PI/2;X.mark.position.y=.012;sc.add(X.mark);
    X.sparks=S3D.spray(120,{size:.09,life:.6,gravity:5,color:0xffe9a0,opacity:1});sc.add(X.sparks);
    X.st.scene=sc;X.st.cam=new T.PerspectiveCamera(40,w/h,.1,300);}
  X.st.size(w,h);X.st.cam.aspect=w/h;X.st.cam.updateProjectionMatrix();X.st.dirty=true;}
/* the view from behind a spot */
function camPose(si){const s=S.D.spots[si],ux=s.x/s.d,uz=s.z/s.d;return {p:new THREE.Vector3(s.x+ux*4.4+uz*1.0,3.1,s.z+uz*4.4-ux*1.0),l:new THREE.Vector3(uz*.3,2.3,-ux*.3)};}
function camAt(si,snap){const c=X.st.cam,q=camPose(si);if(snap){c.position.copy(q.p);c.lookAt(q.l);X.look=q.l.clone();mv=null;}else mv={a:c.position.clone(),al:(X.look||q.l).clone(),b:q.p,bl:q.l,t:0};const s=S.D.spots[si];X.mark.position.set(s.x,.012,s.z);place(si);X.st.dirty=true;}
/* stand the shooter and the rack at a spot, facing the basket */
function place(si){const s=S.D.spots[si],ux=s.x/s.d,uz=s.z/s.d;X.shooter.position.set(s.x,0,s.z);X.shooter.rotation.y=Math.atan2(s.x,s.z);X.rack.position.set(s.x+uz*.72-ux*.55,0,s.z-ux*.72-uz*.55);X.rack.rotation.y=Math.atan2(s.x,s.z);X.fw=new THREE.Vector3(-ux,0,-uz);X.rt=new THREE.Vector3(uz,0,-ux);X.si=si;}
/* the shooter's body: dip is how far the knees are bent, rise how far through the shot, J the jump */
function pose(dip,rise,J,rel,fk){fk=fk||0;const p=X.shooter,u=p.userData,h=1.92,a=.05+.55*dip,k=.08+1.15*dip,drop=h*(.48-(.25*Math.cos(a)+.23*Math.cos(k-a)));p.position.y=-drop+J;
  u.hipL.rotation.set(-a,0,-.07);u.hipR.rotation.set(-a,0,.07);u.kneeL.rotation.x=k;u.kneeR.rotation.x=k;u.spine.rotation.x=-(.05+.16*dip)+.07*rise;p.updateMatrixWorld(true);
  const s=S.D.spots[X.si],hd=HP.hand(s),S1=new THREE.Vector3(hd[0],hd[1],hd[2]),S0=new THREE.Vector3(s.x,1.68-drop*.85,s.z).addScaledVector(X.fw,.27).addScaledVector(X.rt,.07),e=rise*rise*(3-2*rise),bw=S0.clone().lerp(S1,e);bw.y+=J*(1-e)+J*e*.0;
  const R=bw.clone().addScaledVector(X.fw,-.06+.2*fk).addScaledVector(X.rt,.03);R.y-=.1-.02*fk;
  /* the guide hand comes off the ball and settles in front of the chest */
  const L0=bw.clone().addScaledVector(X.rt,-.13),L1=new THREE.Vector3(s.x,1.42-drop+J,s.z).addScaledVector(X.rt,-.2).addScaledVector(X.fw,.3),L=L0.lerp(L1,fk*fk*(3-2*fk));L.y-=.03*(1-fk);
  try{S3D.reach(p,'R',p.worldToLocal(R),new THREE.Vector3(.5,-.5,.7));S3D.reach(p,'L',p.worldToLocal(L),new THREE.Vector3(-.6,-.5,.5));}catch(_){}return bw;}
function setRange(si){const sol=S.sol[si]||(S.sol[si]=HP.solve(S.D,si)),r=HP.rng(S.seed*31+si*7),lo=Math.max(HP.VMIN,(sol?sol.v:8)-1-r()*1.1);aim.lo=lo;aim.hi=lo+3;aim.v=lo+1.1;aim.da=0;}
function ready(first){if(!S||S.st!=='play')return;const n=S.got.length,D=S.D;if(n>=D.total){end();return;}const si=spotNow(),fresh=first||n%D.per===0;
  if(fresh){setRange(si);if(!first){camAt(si,0);ph='move';hud();say('On to spot '+(si+1)+'.');return;}}
  ph='aim';sh=null;const gold=HP.worth(D,n)===2;X.ball=X.balls.find(m=>!tails.some(t=>t.m===m))||X.balls[0];X.ball.material=gold?X.gold:X.plain;X.ball.visible=true;X.ball.scale.setScalar(1);const left=D.per-1-(n%D.per);X.rackBalls.forEach((m,i)=>{m.visible=i<left;m.material=i===left-1?X.gold:X.plain;});aimDraw();hud();if(!first&&gold)say('Gold ball: worth 2.');}
function aimDraw(){const si=spotNow(),D=S.D,az=HP.aimAt(D.spots[si])+aim.da,a=HP.arc(D,si,az,aim.v,D.show);X.dots.forEach((d,i)=>{d.visible=ph==='aim'&&i>0;if(a[i])d.position.set(a[i][0],a[i][1],a[i][2]);d.material.opacity=.95-i*.035;d.scale.setScalar(.45+.55*i/14);});X.st.dirty=true;}
function shoot(){if(!S||ph!=='aim')return;const si=spotNow(),D=S.D,az=HP.aimAt(D.spots[si])+aim.da,r=HP.shoot(D,si,az,aim.v);sh={r,t:0,si,az,rel:false,done:false,dip:X.dip};ph='fly';X.dots.forEach(d=>d.visible=false);hud();}
function miss(r,si,az){/* where did it come down relative to the ring */let q=null;for(let i=1;i<r.path.length;i++)if(r.path[i-1][1]>=HP.RIM_Y&&r.path[i][1]<HP.RIM_Y){q=r.path[i];break;}if(!q)return 'Well short.';const fx=Math.sin(az),fz=-Math.cos(az),al=q[0]*fx+q[2]*fz,la=q[0]*fz-q[2]*fx;
  return r.board&&!r.rim?'Off the glass and out.':r.rim?'Rattled out.':Math.abs(la)>Math.abs(al)?(la<0?'Wide right.':'Wide left.'):(al<0?'Short.':'Long.');}
function scored(){const r=sh.r,n=S.got.length,D=S.D,w=HP.worth(D,n),si=sh.si,az=sh.az;S.got.push(r.made?(r.swish?2:1):0);ph='rest';
  if(r.made){X.cheer=r.swish||w===2?1:.6;S.score+=w;big(r.swish?(w===2?'Swish! +2':'Swish!'):w===2?'Gold! +2':'Good!','',900);say((r.swish?'Nothing but net. ':r.board?'Off the glass and in. ':'It dropped. ')+'+'+w+'.','good');if(w===2&&!calm())confetti(18);}
  else say(miss(r,si,az),'warn');
  save();hud();const my=tok;setTimeout(()=>{if(tok===my&&S)ready();},r.made?520:420);}
function netMove(dt,now){const g=X.net.geometry,p=g.attributes.position,b0=X.netBase;let bq=null;for(const tl of tails){const q=tl.m.position;if(Math.hypot(q.x,q.z)<HP.RIM_R&&q.y<HP.RIM_Y+.12&&q.y>HP.RIM_Y-.78)bq=q;}
  if(bq)X.netK=1;else X.netK=Math.max(0,(X.netK||0)-dt*1.6);if(!bq&&X.netK<=0&&!X.netLive)return;X.netLive=X.netK>0||!!bq;const sw=Math.sin(now/60)*.03*X.netK,st=1+.2*X.netK*(.5+.5*Math.sin(now/95));
  for(let i=0;i<p.count;i++){let x=b0[i*3],y=b0[i*3+1],z=b0[i*3+2];const dp=(.23-y)/.46,r=Math.hypot(x,z)||1e-6;let k=1;if(bq){const dy=Math.abs(bq.y-(HP.RIM_Y-.24+y));if(dy<.18)k=Math.max(1,(HP.BALL+.014)*Math.sqrt(1-(dy/.18)*(dy/.18))/r+ (dy/.18)*.0);}
    p.setXYZ(i,x*k+sw*dp,.23-(.23-y)*(1+(st-1)*dp),z*k+sw*.5*dp);}p.needsUpdate=true;}
function tick(dt,now){if(!S||!X.st.cam)return;dt=Math.min(dt,.05);X.sparks.step(dt);const c=X.st.cam;
  if(mv){mv.t+=dt;const u=Math.min(1,mv.t/.95),e=u*u*u*(u*(u*6-15)+10);c.position.lerpVectors(mv.a,mv.b,e);X.look=mv.al.clone().lerp(mv.bl,e);c.lookAt(X.look);if(u>=1){mv=null;if(ph==='move')ready(true);}}
  /* the shooter: knees bend as the shot is loaded, then up through the ball and a held follow-through */
  if(X.si!=null&&S.st==='play'){let dip,rise=0,J=0,rel=false,fk=0;
    if(sh){sh.t+=dt;const t=sh.t;rise=Math.min(1,t/.24);dip=sh.dip*(1-rise);J=t<.08?0:t<.62?.2*Math.sin((t-.08)/.54*Math.PI):0;rel=sh.rel;fk=Math.max(0,Math.min(1,(t-.24)/.22));if(t>.95){const b=Math.min(1,(t-.95)/.45),e=b*b*(3-2*b);rise=1-e;dip=.22*e;fk=1-e;}}
    else{const goal=ph==='aim'?.2+(drag?.65*((aim.v-aim.lo)/(aim.hi-aim.lo)):0):.15;X.dip+=(goal-X.dip)*Math.min(1,dt*9);dip=X.dip;}
    const bw=pose(dip,rise,J,rel,fk);if(ph==='aim'||(sh&&!sh.rel)){X.ball.position.copy(bw);X.ball.rotation.set(0,0,0);}
    if(sh&&!sh.rel&&sh.t>=.24){sh.rel=true;tails.push({m:X.ball,r:sh.r,t:sh.t-.24,hi:0});SND.noise({f:500,f2:900,q:.6,d:.16,g:.07});}
    if(sh&&sh.rel&&!sh.done){const r=sh.r,tt=sh.t-.24;if(tt>=(r.made?r.madeT+.3:(r.floorT||r.T))){sh.done=true;scored();}}}
  /* balls in flight keep going after the call is made: through the net, onto the floor, and away */
  for(const A of tails){A.t+=dt;const r=A.r,P=r.path,f=A.t/r.step,i=Math.min(P.length-1,Math.floor(f)),j=Math.min(P.length-1,i+1),k=f-Math.floor(f),b=A.m;b.position.set(P[i][0]+(P[j][0]-P[i][0])*k,P[i][1]+(P[j][1]-P[i][1])*k,P[i][2]+(P[j][2]-P[i][2])*k);b.rotateX(dt*(r.floorT&&A.t>r.floorT?-5:7));
    while(A.hi<r.hits.length&&r.hits[A.hi].t<=A.t){const h=r.hits[A.hi++];if(h.k==='rim'){SND.tone({f:520,f2:380,d:.09,g:Math.min(.3,.1+h.v*.05),type:'triangle'});X.rimK=1;}else if(h.k==='board'){SND.thud(.3);SND.tone({f:180,d:.06,g:.12,type:'square'});X.bbK=1;}else{SND.thud(Math.min(.35,.08+h.v*.04));SND.tone({f:110,f2:70,d:.08,g:Math.min(.2,.04+h.v*.02),type:'sine'});}}
    if(r.made&&!A.netted&&A.t>=r.madeT){A.netted=true;SND.noise({f:2400,f2:900,q:.8,d:.24,g:.2});if(r.swish)SND.chime();X.sparks.emit(new THREE.Vector3(0,HP.RIM_Y-.2,0),new THREE.Vector3(0,1,0),1.4,r.swish?26:12);}
    if(f>=P.length-1){A.fade=(A.fade||0)+dt;b.scale.setScalar(Math.max(.01,1-A.fade*3));if(A.fade>.33){A.dead=true;b.visible=false;b.scale.setScalar(1);}}}
  if(tails.some(A=>A.dead))tails=tails.filter(A=>!A.dead);netMove(dt,now);if(X.cheer>0||X.crowd[0].live){X.cheer=Math.max(0,(X.cheer||0)-dt*.9);X.crowd.forEach(c=>crowdMove(c,Math.min(1,X.cheer*1.6),now));}
  if(X.rimK>0){X.rimK=Math.max(0,X.rimK-dt*4);X.rim.position.y=HP.RIM_Y+Math.sin(X.rimK*20)*.008*X.rimK;}
  /* the view leans gently after the ball */
  if(!mv&&X.si!=null){const base=camPose(X.si).l,fl=tails.length?tails[tails.length-1]:null,tg=fl&&!(fl.r.floorT&&fl.t>fl.r.floorT+.2)?base.clone().lerp(fl.m.position,.16):base;X.look=X.look||base.clone();X.look.lerp(tg,Math.min(1,dt*3.5));c.lookAt(X.look);}
  const lead=tails.length?tails[tails.length-1].m:X.ball;X.shadow.position.set(lead.position.x,.014,lead.position.z);X.shadow.visible=lead.visible;const sk=Math.max(.35,1-lead.position.y*.16);X.shadow.scale.set(sk,sk,sk);X.mark.material.opacity=.5+.3*Math.sin(now/300);
  X.st.dirty=true;}
function end(){const D=S.D,res=S.score>D.rival.score?'w':S.score===D.rival.score?'t':'l';S.st='done';S.sv={st:'done',res,score:S.score,got:S.got,p:Math.max(0,100-S.score),secs:secs()};if(!S.prac){ls.set(keyOf(S.lv),S.sv);dayDone();}ph='over';X.ball.visible=false;X.rackBalls.forEach(m=>m.visible=false);hud();
  if(res==='w'){SND.crowd(.2,2);if(!calm())confetti(70);}const s1=S;setTimeout(()=>{if(S===s1&&!isHome())finish(false);},900);}
function finish(quiet){const sv=S.sv,D=S.D,R=D.rival,got=sv.got||[];$('big').className='g3big';hud();if(!quiet)track('level_done',{level:S.lv,res:sv.res,score:sv.score});let run=0,best=0;got.forEach(g=>{run=g?run+1:0;best=Math.max(best,run);});
  endCard({eyebrow:(S.prac?'Practice · ':'')+D.C.t+' · #'+(DAY+1),title:sv.score>=D.max?'Perfect! Every ball.':sv.res==='w'?'You beat '+R.name+'!':sv.res==='t'?'Tied with '+R.name:R.name+' shot better',big:String(sv.score),badge:R.name+' '+R.score+' · out of '+D.max,
    stats:[[got.filter(Boolean).length+'/'+D.total,'Made'],[String(got.filter(g=>g===2).length),'Swishes'],[String(best),'Best run']],note:'The gold ball at the end of each rack is worth 2.',level:S.lv,putts:sv.p,secs:Math.max(5,sv.secs||5),canPost:!S.prac,again:'Practice round'});}
function shareTxt(){const sv=S.sv,R=S.D.rival,g=sv.got||[];let rows=[];for(let i=0;i<5;i++)rows.push(g.slice(i*3,i*3+3).map((v,k)=>v?(k===2?'🟡':'🟠'):'⚪').join(''));return `Hoops 🏀 ${S.prac?'practice':'#'+(DAY+1)} ${S.D.C.t}\n${rows.join(' ')}\n${sv.score}/${S.D.max} ${sv.res==='w'?'✅ beat '+R.name:sv.res==='t'?'tied with '+R.name:'· '+R.name+' had '+R.score}\nFive spots, three balls each. https://kiwisart.com/hoops/`;}
const clampAim=()=>{aim.v=Math.max(aim.lo,Math.min(aim.hi,aim.v));aim.da=Math.max(-.28,Math.min(.28,aim.da));};
function bind(cv){cv.addEventListener('pointerdown',e=>{if(!S||ph!=='aim')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}drag={x:e.clientX,y:e.clientY,da:aim.da,pull:0};});
  cv.addEventListener('pointermove',e=>{if(!drag||!S||ph!=='aim')return;const r=cv.getBoundingClientRect(),dy=Math.max(0,e.clientY-drag.y);drag.pull=dy;aim.v=aim.lo+Math.min(1,dy/(r.height*.6))*(aim.hi-aim.lo);aim.da=drag.da+(e.clientX-drag.x)/r.width*.5;clampAim();aimDraw();});
  const up=()=>{if(!drag)return;const pull=drag.pull;drag=null;if(S&&ph==='aim'&&pull>24){X.dip=.2+.65*((aim.v-aim.lo)/(aim.hi-aim.lo));shoot();}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=null;});
  const nud=(a,v)=>{if(!S||ph!=='aim')return;aim.da+=a;aim.v+=v;clampAim();aimDraw();SND.tone({f:500,d:.03,g:.05});};$('bAl').addEventListener('click',()=>nud(-.008,0));$('bAr').addEventListener('click',()=>nud(.008,0));$('bPm').addEventListener('click',()=>nud(0,-.04));$('bPp').addEventListener('click',()=>nud(0,.04));$('bGo').addEventListener('click',shoot);
  document.addEventListener('keydown',e=>{if(!S||isHome()||anyModal()||e.metaKey||e.ctrlKey||S.st!=='play')return;const k=e.key.toLowerCase();if(k==='arrowleft'){e.preventDefault();nud(-.008,0);}else if(k==='arrowright'){e.preventDefault();nud(.008,0);}else if(k==='arrowup'){e.preventDefault();nud(0,.04);}else if(k==='arrowdown'){e.preventDefault();nud(0,-.04);}else if(k===' '||k==='enter'){e.preventDefault();shoot();}});}
bindShell();homeTiles();
window.__g={get S(){return S;},get X(){return X;},get ph(){return ph;},get tails(){return tails;},aim,HP,shoot,spotNow,perfect:()=>{const s=S.sol[spotNow()]||(S.sol[spotNow()]=HP.solve(S.D,spotNow()));aim.da=0;aim.lo=Math.min(aim.lo,s.v);aim.hi=Math.max(aim.hi,s.v);aim.v=s.v;aimDraw();},open:openLevel};
